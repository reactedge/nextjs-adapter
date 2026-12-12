# @reactedge/nextjs-adapter

Use ReactEdge widget releases in a Next.js 16 App Router app with React 19.

Install with `pnpm add @reactedge/nextjs-adapter@github:reactedge/nextjs-adapter`. Pin a commit for reproducible deployments.

The package ships TypeScript. Configure Next.js to compile it and resolve widget bundles from the store.

```ts
import path from "node:path";
import { releaseSourcePath } from "@reactedge/nextjs-adapter/config";

export default {
  transpilePackages: ["@reactedge/nextjs-adapter"],
  turbopack: {
    root: path.resolve(process.cwd(), ".."),
    resolveAlias: {
      "@reactedge/widget-*": path.relative(process.cwd(), path.join(releaseSourcePath, "*", "index.js")),
    },
  },
};
```

Deploy the generated store at `../reactedge/<STORE_NAME>` relative to the app directory. The store name defaults to `reactedge`. The Node.js server reads manifests, SSR output and release/source assets from this store. It needs write access to `public/reactedge` when publishing CSS. Clear stale published CSS when switching releases.

## Server components

```tsx
import { ReactEdgeStyles, WidgetResourceResolver } from "@reactedge/nextjs-adapter/server";

const { html, bootstrap, css } = await new WidgetResourceResolver().resolve("categoryfaq", "integration");
```

Render `<ReactEdgeStyles css={css} />` and pass the HTML and bootstrap data to your widget client component. Use trusted store content only. Omit the entity argument to read the default SSR output.

## Client components

Import `useWidgetManifest`, `useWidgetSSR`, `useWidgetStyles`, `isWidgetMountDisabled` and `applyWidgetStyles` from `@reactedge/nextjs-adapter/client`. Supply the widget runtime configuration in your app.

Implement the routes used by your hooks with the server exports.

| GET route | JSON response |
| --- | --- |
| /api/reactedge/manifests/[widget] | Result of `new AssetsReader().getWidgetManifest(widget)` |
| /api/reactedge/ssr/[widget] | Result of `new AssetsReader().getWidgetSSR(widget)` or null |
| /api/reactedge/styles/[widget]/[cssFile] | `{ href }` from `new WidgetSourceFileReader(new AssetsReader(), new WidgetSourceFileWriter()).loadSourceFile(widget, cssFile)` |

Restrict the styles route to published CSS filenames for the requested widget.
