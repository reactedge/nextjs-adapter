"use client";
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WidgetClient = WidgetClient;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const nextjs_loaders_1 = require("@reactedge/nextjs-loaders");
const client_1 = require("../client");
function WidgetClient({ widgetInstance, html, bootstrap, runtime }) {
    const getRuntime = (0, react_1.useContext)(client_1.WidgetRuntimeContext);
    const getShadowCss = (0, react_1.useContext)(client_1.WidgetStyleContext);
    const ref = (0, react_1.useRef)(null);
    const mounted = (0, react_1.useRef)(false);
    const manifest = (0, client_1.useWidgetManifest)(widgetInstance);
    (0, react_1.useEffect)(() => {
        const container = ref.current;
        if (!container || mounted.current || !manifest?.contract || (0, client_1.isWidgetMountDisabled)())
            return;
        const name = manifest.widget ?? widgetInstance;
        const load = nextjs_loaders_1.loaders.get(name);
        if (!load) {
            console.error(`Missing ReactEdge bundle for "${name}". Install the release and rebuild.`);
            return;
        }
        let cancelled = false;
        load().then(({ Widget }) => {
            if (cancelled || mounted.current)
                return;
            const resolvedRuntime = runtime ?? getRuntime?.(name, manifest.contract);
            const shadowCss = getShadowCss?.(name, container);
            // The widget owns this DOM subtree after hydration.
            mounted.current = true;
            Widget({ container, contract: manifest.contract, bootstrap, runtime: resolvedRuntime, hydrate: !!html });
            if (shadowCss)
                (0, client_1.applyWidgetStyles)(container.shadowRoot, shadowCss);
        }).catch(error => {
            if (!cancelled)
                console.error(`Failed to mount ReactEdge widget "${name}"`, error);
        });
        return () => { cancelled = true; };
    }, [manifest, widgetInstance, html, bootstrap, runtime, getRuntime, getShadowCss]);
    return (0, jsx_runtime_1.jsx)("div", { ref: ref, dangerouslySetInnerHTML: { __html: html } });
}
