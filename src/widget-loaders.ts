import fs from "node:fs";
import path from "node:path";
import { releaseSourcePath, storePath } from "./config";

// Both SSR markup and hydrated widgets reference /assets/... directly.
function publishWidgetImages(source: string, destination: string): void {
    if (!fs.existsSync(source)) return;

    for (const entry of fs.readdirSync(source, { withFileTypes: true })) {
        if (entry.name.startsWith(".")) continue;
        const from = path.join(source, entry.name);
        const to = path.join(destination, entry.name);
        if (entry.isDirectory()) {
            publishWidgetImages(from, to);
            continue;
        }
        if (!entry.isFile() || !/\.(avif|gif|ico|jpe?g|png|svg|webp)$/i.test(entry.name)) continue;
        if (fs.existsSync(to) && fs.readFileSync(from).equals(fs.readFileSync(to))) continue;
        fs.mkdirSync(destination, { recursive: true });
        fs.copyFileSync(from, to);
    }
}

// Turbopack needs literal imports to split each installed widget into its own chunk.
function widgetAliases(): Record<string, string> {
    publishWidgetImages(path.join(storePath, "assets"), path.resolve("public/assets"));
    const directory = path.resolve(".reactedge");
    const file = path.join(directory, "loaders.js");
    const entries = fs.readdirSync(releaseSourcePath).sort()
        .filter(name => /^[a-zA-Z0-9_-]+$/.test(name) &&
            fs.existsSync(path.join(releaseSourcePath, name, "index.js")))
        .map(name => `  ["${name}", () => import("@reactedge/widget-${name}")],`);
    const source = ["export const loaders = new Map([", ...entries, "]);", ""].join("\n");
    if (!fs.existsSync(file) || fs.readFileSync(file, "utf8") !== source) {
        fs.mkdirSync(directory, { recursive: true });
        fs.writeFileSync(file, source);
    }
    return {
        "@reactedge/nextjs-loaders": "./.reactedge/loaders.js",
        "@reactedge/widget-*": path.relative(process.cwd(), path.join(releaseSourcePath, "*", "index.js")),
    };
}

export = widgetAliases;
