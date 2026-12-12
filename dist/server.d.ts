import type { WidgetSsrArtifact } from "./types";
export type * from "./types";
export declare class AssetsReader {
    getRegistry: () => Promise<any>;
    getWidgetManifest: (widgetInstanceName: string) => Promise<any>;
    getWidgetSSR: (widgetInstanceName: string, entityId?: string) => Promise<WidgetSsrArtifact | undefined>;
    private getOutputFileName;
    private isSafeFileIdentifier;
    readFileWidgetSourceContent(widgetName: string, filename: string): Promise<string | undefined>;
    readPublishedAsset: (filename: string) => string;
}
export declare class WidgetSourceFileWriter {
    private readonly publishRoot;
    publish(filename: string, content: string): Promise<void>;
    isPublished(filename: string): Promise<boolean>;
}
export declare class WidgetSourceFileReader {
    private readonly assetsReader;
    private readonly writer;
    constructor(assetsReader: AssetsReader, writer: WidgetSourceFileWriter);
    loadSourceFile(widgetName: string, filename: string): Promise<string | undefined>;
}
export interface WidgetResources {
    html: string;
    bootstrap?: unknown;
    css?: string;
}
export declare class WidgetResourceResolver {
    private readonly assetReader;
    private readonly sourceReader;
    constructor();
    resolve(widget: string, entity?: string): Promise<WidgetResources>;
}
export interface ReactEdgeStylesProps {
    css?: string;
}
export declare function ReactEdgeStyles({ css, }: ReactEdgeStylesProps): import("react").JSX.Element | null;
export declare function readContract(widget: string, contract: string): Promise<Response>;
