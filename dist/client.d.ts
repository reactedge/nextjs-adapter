import type { WidgetManifest, WidgetSsrArtifact } from "./types";
export type * from "./types";
/** Optional public runtime defaults supplied by the nearest integration provider. */
export type WidgetRuntimeResolver = (widget: string, contract: unknown) => object | undefined;
export declare const WidgetRuntimeContext: import("react").Context<WidgetRuntimeResolver | null>;
/** Optional application CSS for the open shadow root created by a widget. */
export type WidgetStyleResolver = (widget: string, container: HTMLElement) => string | undefined;
export declare const WidgetStyleContext: import("react").Context<WidgetStyleResolver | null>;
export declare function useWidgetManifest<T>(widget: string): WidgetManifest<T> | undefined;
export declare function useWidgetSSR(widget: string): WidgetSsrArtifact | undefined;
export declare function useWidgetStyles(widget: string, cssFile?: string): void;
export declare function applyWidgetStyles(shadowRoot: ShadowRoot | null, css: string): void;
export declare function isWidgetMountDisabled(): boolean;
