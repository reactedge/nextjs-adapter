import fs from "node:fs";
import path from "node:path";
import { releaseSourcePath } from "./config";

// Turbopack needs literal imports to split each installed widget into its own chunk.
function widgetAliases(): Record<string, string> {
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
