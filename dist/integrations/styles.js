"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getShadowCss = getShadowCss;
const themes = new Map([
    ["googlereviews", {
            heading: "h3[data-googlereviews-title]",
            font: "--google-reviews-font-family",
            css: `h3[data-googlereviews-title="true"], .re-widget-reviews__author {
            font-family: var(--google-reviews-font-family);
            font-size: var(--typography-h3-size);
            line-height: var(--typography-h3-line-height);
            font-weight: var(--typography-h3-weight);
            color: var(--primary);
        }`,
        }],
    ["regionmap", {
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
        }],
]);
function getShadowCss(widget, container) {
    const theme = themes.get(widget);
    if (!theme)
        return;
    // Capture the site's heading font before the widget replaces the SSR markup.
    const heading = container.querySelector(theme.heading) ?? container;
    container.style.setProperty(theme.font, getComputedStyle(heading).fontFamily);
    return theme.css;
}
