"use client";

import { createContext, useEffect, useState } from "react";
import type { WidgetManifest, WidgetSsrArtifact } from "./types";

export type * from "./types";

/** Optional public runtime defaults supplied by the nearest integration provider. */
export type WidgetRuntimeResolver = (widget: string, contract: unknown) => object | undefined;
export const WidgetRuntimeContext = createContext<WidgetRuntimeResolver | null>(null);

/** Optional application CSS for the open shadow root created by a widget. */
export type WidgetStyleResolver = (widget: string, container: HTMLElement) => string | undefined;
export const WidgetStyleContext = createContext<WidgetStyleResolver | null>(null);

export function useWidgetManifest<T>(
    widget: string
): WidgetManifest<T> | undefined {
    const [manifest, setManifest] = useState<WidgetManifest<T>>();

    useEffect(() => {
        let cancelled = false;

        fetch(`/api/reactedge/manifests/${widget}`)
            .then((response) => response.json() as Promise<WidgetManifest<T>>)
            .then((manifest) => {
                if (!cancelled) {
                    setManifest(manifest);
                }
            })
            .catch(error => {
                if (!cancelled) {
                    console.error(error);
                }
            });

        return () => {
            cancelled = true;
        };
    }, [widget]);

    return manifest;
}

export function useWidgetSSR(
    widget: string
): WidgetSsrArtifact | undefined {
    const [config, setConfig] = useState<WidgetSsrArtifact>();

    useEffect(() => {
        let cancelled = false;

        fetch(`/api/reactedge/ssr/${widget}`)
            .then((response) => response.json())
            .then((config: WidgetSsrArtifact) => {
                if (!cancelled) {
                    setConfig(config);
                }
            });

        return () => {
            cancelled = true;
        };
    }, [widget]);

    return config;
}

export function useWidgetStyles(widget: string, cssFile?: string) {
    useEffect(() => {
        if (!cssFile) {
            return;
        }

        let cancelled = false;

        fetch(`/api/reactedge/styles/${widget}/${cssFile}`)
            .then((response) => response.json())
            .then(({ href }) => {
                if (cancelled || !href) {
                    return;
                }

                if (!document.querySelector(`link[href="${href}"]`)) {
                    const link = document.createElement("link");
                    link.rel = "stylesheet";
                    link.href = href;
                    document.head.appendChild(link);
                }
            });

        return () => {
            cancelled = true;
        };
    }, [widget, cssFile]);
}

export function applyWidgetStyles(shadowRoot: ShadowRoot | null, css: string) {
    if (!shadowRoot || !("adoptedStyleSheets" in shadowRoot)) {
        return;
    }

    // Keep the stylesheet separate from the nodes managed by the widget.
    const stylesheet = new CSSStyleSheet();
    stylesheet.replaceSync(css);
    shadowRoot.adoptedStyleSheets = [...shadowRoot.adoptedStyleSheets, stylesheet];
}

export function isWidgetMountDisabled(): boolean {
    return new URLSearchParams(window.location.search).get("reactedge_mount") === "0";
}
