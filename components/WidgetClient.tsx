/// <reference path="./loaders.d.ts" />
"use client";

import { useEffect, useRef } from "react";
import { loaders } from "@reactedge/nextjs-loaders";
import { applyWidgetStyles, isWidgetMountDisabled, useWidgetManifest } from "../client";

const themes = {
    googlereviews: {
        heading: "h3[data-googlereviews-title]",
        font: "--google-reviews-font-family",
        css: `h3[data-googlereviews-title="true"], .re-widget-reviews__author {
            font-family: var(--google-reviews-font-family);
            font-size: var(--typography-h3-size);
            line-height: var(--typography-h3-line-height);
            font-weight: var(--typography-h3-weight);
            color: var(--primary);
        }`,
    },
    regionmap: {
        heading: 'h3[data-regionmap-title="true"]',
        font: "--regionmap-title-font-family",
        css: `h3[data-regionmap-title="true"] {
            font-family: var(--regionmap-title-font-family);
            font-size: var(--text-sm);
            line-height: var(--text-sm--line-height);
            font-weight: var(--font-weight-medium);
            letter-spacing: var(--tracking-widest);
            text-transform: uppercase;
            color: var(--accent);
        }`,
    },
};

type Props = {
    widgetInstance: string;
    html: string;
    bootstrap?: unknown;
    runtime?: object;
};

export function WidgetClient({ widgetInstance, html, bootstrap, runtime }: Props) {
    const ref = useRef<HTMLDivElement>(null);
    const mounted = useRef(false);
    const manifest = useWidgetManifest(widgetInstance);

    useEffect(() => {
        const container = ref.current;
        if (!container || mounted.current || !manifest?.contract || isWidgetMountDisabled()) return;

        const name = manifest.widget ?? widgetInstance;
        const load = loaders.get(name);
        if (!load) {
            console.error(`Missing ReactEdge bundle for "${name}". Install the release and rebuild.`);
            return;
        }

        let cancelled = false;
        load().then(({ Widget }) => {
            if (cancelled || mounted.current) return;
            const theme = name === "googlereviews" || name === "regionmap" ? themes[name] : undefined;
            if (theme) {
                const heading = container.querySelector(theme.heading) ?? container;
                container.style.setProperty(theme.font, getComputedStyle(heading).fontFamily);
            }

            // The widget owns this DOM subtree after hydration.
            mounted.current = true;
            Widget({ container, contract: manifest.contract, bootstrap, runtime, hydrate: !!html });
            if (theme) applyWidgetStyles(container.shadowRoot, theme.css);
        }).catch(error => {
            if (!cancelled) console.error(`Failed to mount ReactEdge widget "${name}"`, error);
        });

        return () => { cancelled = true; };
    }, [manifest, widgetInstance, html, bootstrap, runtime]);

    return <div ref={ref} dangerouslySetInnerHTML={{ __html: html }} />;
}
