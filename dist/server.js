"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WidgetResourceResolver = exports.WidgetSourceFileReader = exports.WidgetSourceFileWriter = exports.AssetsReader = void 0;
exports.ReactEdgeStyles = ReactEdgeStyles;
exports.readContract = readContract;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const node_path_1 = __importDefault(require("node:path"));
const node_fs_1 = require("node:fs");
const promises_1 = require("node:fs/promises");
const config_1 = require("./config");
function fileSegment(value) {
    if (!value || value === "." || value === ".." || /[\\/\0]/.test(value)) {
        throw new Error("Expected a single ReactEdge path segment");
    }
    return value;
}
class AssetsReader {
    getRegistry = (0, react_1.cache)(async () => {
        const registryPath = node_path_1.default.join(config_1.storePath, "registry.json");
        try {
            const contents = await (0, promises_1.readFile)(registryPath, "utf8");
            return JSON.parse(contents);
        }
        catch (error) {
            console.error("Error reading registry", error);
            return {};
        }
    });
    getWidgetManifest = (0, react_1.cache)(async (widgetInstanceName) => {
        const contractPath = node_path_1.default.join(config_1.storePath, "manifests", `${fileSegment(widgetInstanceName)}.json`);
        try {
            const contents = await (0, promises_1.readFile)(contractPath, "utf8");
            return JSON.parse(contents);
        }
        catch (error) {
            console.error("Error reading widget manifest", error);
            return {};
        }
    });
    getWidgetSSR = (0, react_1.cache)(async (widgetInstanceName, entityId) => {
        const outputFileName = this.getOutputFileName(entityId);
        const ssrPath = node_path_1.default.join(config_1.storePath, "ssr", fileSegment(widgetInstanceName), outputFileName);
        try {
            const content = await (0, promises_1.readFile)(ssrPath, "utf8");
            return JSON.parse(content);
        }
        catch (error) {
            console.error("Error reading widget SSR", error);
            return undefined;
        }
    });
    getOutputFileName(entityId) {
        if (!entityId || !this.isSafeFileIdentifier(entityId)) {
            return "output.json";
        }
        return `output-${entityId}.json`;
    }
    isSafeFileIdentifier(entityId) {
        return /^[a-zA-Z0-9_-]+$/.test(entityId);
    }
    async readFileWidgetSourceContent(widgetName, filename) {
        const assetPath = node_path_1.default.join(config_1.releaseSourcePath, fileSegment(widgetName), fileSegment(filename));
        try {
            return await (0, promises_1.readFile)(assetPath, "utf8");
        }
        catch (error) {
            if (node_path_1.default.extname(filename) === ".css" &&
                error.code === "ENOENT") {
                return undefined;
            }
            throw new Error(`ReactEdge asset '${filename}' for widget '${widgetName}' was not found at '${assetPath}'.`, { cause: error });
        }
    }
    readPublishedAsset = (filename) => {
        return `/reactedge/${filename}`;
    };
}
exports.AssetsReader = AssetsReader;
class WidgetSourceFileWriter {
    publishRoot = node_path_1.default.join(process.cwd(), "public", "reactedge");
    async publish(filename, content) {
        const destination = node_path_1.default.join(this.publishRoot, fileSegment(filename));
        await (0, promises_1.mkdir)(node_path_1.default.dirname(destination), { recursive: true });
        await (0, promises_1.writeFile)(destination, content, "utf8");
    }
    async isPublished(filename) {
        try {
            await (0, promises_1.access)(node_path_1.default.join(this.publishRoot, fileSegment(filename)), node_fs_1.constants.F_OK);
            return true;
        }
        catch {
            return false;
        }
    }
}
exports.WidgetSourceFileWriter = WidgetSourceFileWriter;
class WidgetSourceFileReader {
    assetsReader;
    writer;
    constructor(assetsReader, writer) {
        this.assetsReader = assetsReader;
        this.writer = writer;
    }
    async loadSourceFile(widgetName, filename) {
        if (!(await this.writer.isPublished(filename))) {
            const content = await this.assetsReader.readFileWidgetSourceContent(widgetName, filename);
            if (content === undefined) {
                return undefined;
            }
            await this.writer.publish(filename, content);
        }
        return this.assetsReader.readPublishedAsset(filename);
    }
}
exports.WidgetSourceFileReader = WidgetSourceFileReader;
class WidgetResourceResolver {
    assetReader;
    sourceReader;
    constructor() {
        this.assetReader = new AssetsReader();
        this.sourceReader = new WidgetSourceFileReader(this.assetReader, new WidgetSourceFileWriter());
    }
    async resolve(widget, entity) {
        const artifact = await this.assetReader.getWidgetSSR(widget, entity);
        const manifest = await this.assetReader.getWidgetManifest(widget);
        const css = manifest.css
            ? await this.sourceReader.loadSourceFile(
            // Release assets belong to the widget; `widget` may be an instance.
            manifest.widget ?? widget, manifest.css)
            : undefined;
        return {
            html: artifact?.html || '',
            bootstrap: artifact?.bootstrap,
            css,
        };
    }
}
exports.WidgetResourceResolver = WidgetResourceResolver;
function ReactEdgeStyles({ css, }) {
    if (!css) {
        return null;
    }
    return ((0, jsx_runtime_1.jsx)("link", { rel: "stylesheet", href: css }));
}
async function readContract(widget, contract) {
    const file = await (0, promises_1.readFile)(node_path_1.default.join(config_1.storePath, "contracts", fileSegment(widget), fileSegment(contract)), "utf8");
    return Response.json(JSON.parse(file));
}
