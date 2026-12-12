"use client";
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WidgetStyleContext = exports.WidgetRuntimeContext = void 0;
exports.useWidgetManifest = useWidgetManifest;
exports.useWidgetSSR = useWidgetSSR;
exports.useWidgetStyles = useWidgetStyles;
exports.applyWidgetStyles = applyWidgetStyles;
exports.isWidgetMountDisabled = isWidgetMountDisabled;
const react_1 = require("react");
exports.WidgetRuntimeContext = (0, react_1.createContext)(null);
exports.WidgetStyleContext = (0, react_1.createContext)(null);
function useWidgetManifest(widget) {
    const [manifest, setManifest] = (0, react_1.useState)();
    (0, react_1.useEffect)(() => {
        let cancelled = false;
        fetch(`/api/reactedge/manifests/${widget}`)
            .then((response) => response.json())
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
function useWidgetSSR(widget) {
    const [config, setConfig] = (0, react_1.useState)();
    (0, react_1.useEffect)(() => {
        let cancelled = false;
        fetch(`/api/reactedge/ssr/${widget}`)
            .then((response) => response.json())
            .then((config) => {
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
function useWidgetStyles(widget, cssFile) {
    (0, react_1.useEffect)(() => {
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
function applyWidgetStyles(shadowRoot, css) {
    if (!shadowRoot || !("adoptedStyleSheets" in shadowRoot)) {
        return;
    }
    // Keep the stylesheet separate from the nodes managed by the widget.
    const stylesheet = new CSSStyleSheet();
    stylesheet.replaceSync(css);
    shadowRoot.adoptedStyleSheets = [...shadowRoot.adoptedStyleSheets, stylesheet];
}
function isWidgetMountDisabled() {
    return new URLSearchParams(window.location.search).get("reactedge_mount") === "0";
}
