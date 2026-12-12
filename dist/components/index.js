"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReactEdgeWidget = ReactEdgeWidget;
exports.Categoryfaq = Categoryfaq;
exports.ContactUs = ContactUs;
exports.Usp = Usp;
exports.Megamenu = Megamenu;
exports.GoogleReviews = GoogleReviews;
exports.RegionMap = RegionMap;
exports.Vocabularytrainer = Vocabularytrainer;
const jsx_runtime_1 = require("react/jsx-runtime");
const server_1 = require("../server");
const WidgetClient_1 = require("./WidgetClient");
async function ReactEdgeWidget({ widgetInstance, entityId, runtime }) {
    const { html, css, bootstrap } = await new server_1.WidgetResourceResolver().resolve(widgetInstance, entityId);
    return ((0, jsx_runtime_1.jsxs)(jsx_runtime_1.Fragment, { children: [(0, jsx_runtime_1.jsx)(server_1.ReactEdgeStyles, { css: css }), (0, jsx_runtime_1.jsx)(WidgetClient_1.WidgetClient, { widgetInstance: widgetInstance, html: html, bootstrap: bootstrap, runtime: runtime }, JSON.stringify([widgetInstance, entityId]))] }));
}
function Categoryfaq(props) {
    return (0, jsx_runtime_1.jsx)(ReactEdgeWidget, { widgetInstance: "categoryfaq", ...props });
}
function ContactUs({ widgetInstance = "contactus", ...props }) {
    return ((0, jsx_runtime_1.jsxs)(jsx_runtime_1.Fragment, { children: [(0, jsx_runtime_1.jsx)(ReactEdgeWidget, { widgetInstance: widgetInstance, ...props }), (0, jsx_runtime_1.jsx)("div", { id: "contactus-turnstile" })] }));
}
function Usp(props) {
    return (0, jsx_runtime_1.jsx)(ReactEdgeWidget, { widgetInstance: "usp", ...props });
}
function Megamenu(props) {
    return (0, jsx_runtime_1.jsx)(ReactEdgeWidget, { widgetInstance: "megamenu", ...props });
}
function GoogleReviews(props) {
    return (0, jsx_runtime_1.jsx)(ReactEdgeWidget, { widgetInstance: "googlereviews", ...props });
}
function RegionMap(props) {
    return (0, jsx_runtime_1.jsx)(ReactEdgeWidget, { widgetInstance: "regionmap", ...props });
}
const trainers = {
    random: "vocabularytrainer",
    beginner: "vocabularybeginnertrainer",
    intermediate: "vocabularyintermediatetrainer",
    advanced: "vocabularyadvancedtrainer",
};
function Vocabularytrainer({ widgetInstance = "random", ...props }) {
    return (0, jsx_runtime_1.jsx)(ReactEdgeWidget, { widgetInstance: trainers[widgetInstance], ...props });
}
