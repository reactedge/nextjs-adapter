"use client";

import { useContext, useEffect, useRef } from "react";
import { loaders } from "@reactedge/nextjs-loaders";
import { WidgetRuntimeContext, WidgetStyleContext, applyWidgetStyles, isWidgetMountDisabled, useWidgetManifest } from "../client";

type Props = {
    widgetInstance: string;
    html: string;
    bootstrap?: unknown;
    runtime?: object;
};

export function WidgetClient({ widgetInstance, html, bootstrap, runtime }: Props) {
    const getRuntime = useContext(WidgetRuntimeContext);
    const getShadowCss = useContext(WidgetStyleContext);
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
            const resolvedRuntime = runtime ?? getRuntime?.(name, manifest.contract);
            const shadowCss = getShadowCss?.(name, container);

            // The widget owns this DOM subtree after hydration.
            mounted.current = true;
            Widget({ container, contract: manifest.contract, bootstrap, runtime: resolvedRuntime, hydrate: !!html });
            if (shadowCss) applyWidgetStyles(container.shadowRoot, shadowCss);
        }).catch(error => {
            if (!cancelled) console.error(`Failed to mount ReactEdge widget "${name}"`, error);
        });

        return () => { cancelled = true; };
    }, [manifest, widgetInstance, html, bootstrap, runtime, getRuntime, getShadowCss]);

    return <div ref={ref} dangerouslySetInnerHTML={{ __html: html }} />;
}
