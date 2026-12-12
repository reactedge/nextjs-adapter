"use client";
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReactEdgeProvider = ReactEdgeProvider;
const jsx_runtime_1 = require("react/jsx-runtime");
const client_1 = require("../client");
const runtime_1 = require("./runtime");
const styles_1 = require("./styles");
/** Opt in to the ReactEdge widget conventions for this subtree. */
function ReactEdgeProvider({ children }) {
    return ((0, jsx_runtime_1.jsx)(client_1.WidgetRuntimeContext, { value: runtime_1.getRuntime, children: (0, jsx_runtime_1.jsx)(client_1.WidgetStyleContext, { value: styles_1.getShadowCss, children: children }) }));
}
