import { cache } from "react";
import path from "node:path";
import { constants } from "node:fs";
import { access, mkdir, readFile, writeFile } from "node:fs/promises";
import type { WidgetSsrArtifact } from "./types";
import { releaseSourcePath, storePath } from "./config";

export type * from "./types";

function fileSegment(value: string): string {
    if (!value || value === "." || value === ".." || /[\\/\0]/.test(value)) {
        throw new Error("Expected a single ReactEdge path segment");
    }
    return value;
}

export class AssetsReader {
    getRegistry = cache(async () => {
        const registryPath = path.join(storePath, "registry.json");

        try {
            const contents = await readFile(registryPath, "utf8");
            return JSON.parse(contents);
        } catch (error) {
            console.error("Error reading registry", error);
            return {};
        }
    });

    getWidgetManifest = cache(async (widgetInstanceName: string) => {
        const contractPath = path.join(storePath, "manifests", `${fileSegment(widgetInstanceName)}.json`);

        try {
            const contents = await readFile(contractPath, "utf8");
            return JSON.parse(contents);
        } catch (error) {
            console.error("Error reading widget manifest", error);
            return {};
        }
    });

    getWidgetSSR = cache(async (
        widgetInstanceName: string,
        entityId?: string
    ): Promise<WidgetSsrArtifact | undefined> => {
        const outputFileName = this.getOutputFileName(entityId);

        const ssrPath = path.join(
            storePath,
            "ssr",
            fileSegment(widgetInstanceName),
            outputFileName
        );

        try {
            const content = await readFile(ssrPath, "utf8");

            return JSON.parse(content);
        } catch (error) {
            console.error("Error reading widget SSR", error);

            return undefined;
        }
    });

    private getOutputFileName(entityId?: string): string {
        if (!entityId || !this.isSafeFileIdentifier(entityId)) {
            return "output.json";
        }

        return `output-${entityId}.json`;
    }

    private isSafeFileIdentifier(entityId: string): boolean {
        return /^[a-zA-Z0-9_-]+$/.test(entityId);
    }

    async readFileWidgetSourceContent(
        widgetName: string,
        filename: string
    ): Promise<string | undefined> {
        const assetPath = path.join(releaseSourcePath, fileSegment(widgetName), fileSegment(filename));

        try {
            return await readFile(assetPath, "utf8");
        } catch (error) {
            if (path.extname(filename) === ".css" &&
                (error as NodeJS.ErrnoException).code === "ENOENT") {
                return undefined;
            }

            throw new Error(
                `ReactEdge asset '${filename}' for widget '${widgetName}' was not found at '${assetPath}'.`,
                { cause: error }
            );
        }
    }

    readPublishedAsset = (filename: string) => {
        return `/reactedge/${filename}`;
    }
}

export class WidgetSourceFileWriter {
    private readonly publishRoot = path.join(
        process.cwd(),
        "public",
        "reactedge"
    );

    async publish(filename: string, content: string): Promise<void> {
        const destination = path.join(this.publishRoot, fileSegment(filename));

        await mkdir(path.dirname(destination), { recursive: true });

        await writeFile(destination, content, "utf8");
    }

    async isPublished(filename: string): Promise<boolean> {
        try {
            await access(
                path.join(this.publishRoot, fileSegment(filename)),
                constants.F_OK
            );

            return true;
        } catch {
            return false;
        }
    }
}

export class WidgetSourceFileReader {
    constructor(
        private readonly assetsReader: AssetsReader,
        private readonly writer: WidgetSourceFileWriter
    ) {}

    async loadSourceFile(
        widgetName: string,
        filename: string
    ): Promise<string | undefined> {

        if (!(await this.writer.isPublished(filename))) {
            const content = await this.assetsReader.readFileWidgetSourceContent(
                widgetName,
                filename
            );

            if (content === undefined) {
                return undefined;
            }

            await this.writer.publish(filename, content);
        }

        return this.assetsReader.readPublishedAsset(filename);
    }
}

export interface WidgetResources {
    html: string;
    bootstrap?: unknown;
    css?: string;
}

export class WidgetResourceResolver {
    private readonly assetReader: AssetsReader;
    private readonly sourceReader: WidgetSourceFileReader;

    constructor() {
        this.assetReader = new AssetsReader();

        this.sourceReader = new WidgetSourceFileReader(
            this.assetReader,
            new WidgetSourceFileWriter()
        );
    }

    async resolve(widget: string, entity?: string): Promise<WidgetResources> {
        const artifact = await this.assetReader.getWidgetSSR(widget, entity);
        const manifest = await this.assetReader.getWidgetManifest(widget);

        const css = manifest.css
            ? await this.sourceReader.loadSourceFile(
                // Release assets belong to the widget; `widget` may be an instance.
                manifest.widget ?? widget,
                manifest.css
            )
            : undefined;

        return {
            html: artifact?.html || '',
            bootstrap: artifact?.bootstrap,
            css,
        };
    }
}

export interface ReactEdgeStylesProps {
    css?: string;
}

export function ReactEdgeStyles({
    css,
}: ReactEdgeStylesProps) {
    if (!css) {
        return null;
    }

    return (
        <link
            rel="stylesheet"
            href={css}
        />
    );
}


export async function readContract(widget: string, contract: string) {
    const file = await readFile(
        path.join(storePath, "contracts", fileSegment(widget), fileSegment(contract)),
        "utf8"
    );

    return Response.json(JSON.parse(file));
}
