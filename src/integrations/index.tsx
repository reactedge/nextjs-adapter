"use client";

import type { ReactNode } from "react";
import { WidgetRuntimeContext, WidgetStyleContext } from "../client";
import { getRuntime } from "./runtime";
import { getShadowCss } from "./styles";

/** Opt in to the ReactEdge widget conventions for this subtree. */
export function ReactEdgeProvider({ children }: { children: ReactNode }) {
    return (
        <WidgetRuntimeContext value={getRuntime}>
            <WidgetStyleContext value={getShadowCss}>
                {children}
            </WidgetStyleContext>
        </WidgetRuntimeContext>
    );
}
