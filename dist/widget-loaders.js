"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
const node_fs_1 = __importDefault(require("node:fs"));
const node_path_1 = __importDefault(require("node:path"));
const config_1 = require("./config");
// Both SSR markup and hydrated widgets reference /assets/... directly.
function publishWidgetImages(source, destination) {
    if (!node_fs_1.default.existsSync(source))
        return;
    for (const entry of node_fs_1.default.readdirSync(source, { withFileTypes: true })) {
        if (entry.name.startsWith("."))
            continue;
        const from = node_path_1.default.join(source, entry.name);
        const to = node_path_1.default.join(destination, entry.name);
        if (entry.isDirectory()) {
            publishWidgetImages(from, to);
            continue;
        }
        if (!entry.isFile() || !/\.(avif|gif|ico|jpe?g|png|svg|webp)$/i.test(entry.name))
            continue;
        if (node_fs_1.default.existsSync(to) && node_fs_1.default.readFileSync(from).equals(node_fs_1.default.readFileSync(to)))
            continue;
        node_fs_1.default.mkdirSync(destination, { recursive: true });
        node_fs_1.default.copyFileSync(from, to);
    }
}
// Turbopack needs literal imports to split each installed widget into its own chunk.
function widgetAliases() {
    publishWidgetImages(node_path_1.default.join(config_1.storePath, "assets"), node_path_1.default.resolve("public/assets"));
    const directory = node_path_1.default.resolve(".reactedge");
    const file = node_path_1.default.join(directory, "loaders.js");
    const entries = node_fs_1.default.readdirSync(config_1.releaseSourcePath).sort()
        .filter(name => /^[a-zA-Z0-9_-]+$/.test(name) &&
        node_fs_1.default.existsSync(node_path_1.default.join(config_1.releaseSourcePath, name, "index.js")))
        .map(name => `  ["${name}", () => import("@reactedge/widget-${name}")],`);
    const source = ["export const loaders = new Map([", ...entries, "]);", ""].join("\n");
    if (!node_fs_1.default.existsSync(file) || node_fs_1.default.readFileSync(file, "utf8") !== source) {
        node_fs_1.default.mkdirSync(directory, { recursive: true });
        node_fs_1.default.writeFileSync(file, source);
    }
    return {
        "@reactedge/nextjs-loaders": "./.reactedge/loaders.js",
        "@reactedge/widget-*": node_path_1.default.relative(process.cwd(), node_path_1.default.join(config_1.releaseSourcePath, "*", "index.js")),
    };
}
module.exports = widgetAliases;
