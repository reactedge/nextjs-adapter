# @reactedge/nextjs-adapter

Use ReactEdge widget releases in a Next.js 16 App Router app with React 19.

Install with `pnpm add @reactedge/nextjs-adapter@github:reactedge/nextjs-adapter`. Pin a commit for reproducible deployments.

The package ships compiled JavaScript and TypeScript declarations. Configure Turbopack to resolve widget bundles from the store.

```ts
import path from "node:path";
import widgetAliases from "@reactedge/nextjs-adapter/widget-loaders";

export default {
  turbopack: {
    root: path.resolve(process.cwd(), ".."),
    resolveAlias: widgetAliases(),
  },
};
```

Deploy the generated store at `../reactedge/<STORE_NAME>` relative to the app directory. The store name defaults to `reactedge`. The Node.js server reads manifests, SSR output and release/source assets from this store. It needs write access to `public/reactedge` when publishing CSS. Clear stale published CSS when switching releases.

## Components

Import components from a Next.js Server Component. Set up the manifest API route below before mounting widgets.

```tsx
import { Categoryfaq, ContactUs, ReactEdgeWidget } from "@reactedge/nextjs-adapter/components";

export default function Page() {
    return (
        <>
            <Categoryfaq entityId="integration" />
            <ContactUs runtime={{ integrations: { cloudflare: { siteKey: "public-site-key" } } }} />
            <ReactEdgeWidget widgetInstance="featured" />
        </>
    );
}
```

Named components include Categoryfaq, ContactUs, GoogleReviews, Megamenu, RegionMap, Usp and Vocabularytrainer. ContactUs renders the Turnstile target. Vocabularytrainer accepts random, beginner, intermediate or advanced as its widgetInstance. Pass only public, serializable values to runtime.

For a new widget, deploy its release at `release/source/<widget>/index.js` with a named `Widget` export. Provide `manifests/<instance>.json` with the widget name in `widget` and the configuration in `contract`. Use `<ReactEdgeWidget widgetInstance="..." />` with that instance name. Optional `entityId` selects the corresponding SSR artifact. Each widget loads on demand. Add `/.reactedge/` to the app's .gitignore and restart development or rebuild after adding bundles so the generated loader list is refreshed.

The adapter passes container, contract, bootstrap, runtime and hydrate to Widget. Use `?reactedge_mount=0` to inspect the server output alone.

## Application styles

Use the app stylesheet for light DOM markup. For an open shadow root, wrap the relevant subtree in a Client Component that provides `WidgetStyleContext` from `@reactedge/nextjs-adapter/client`. Its value is a function that receives the release widget name and host element immediately before mount. Return a trusted CSS string to apply after synchronous mount, or undefined to leave the widget alone. Without a provider, the adapter adds no shadow styles.

## Lower-level server API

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

## Development

Run `npm ci --omit=peer` and `npm test` with Node.js 22. Edit files in `src/`. TypeScript generates JavaScript and declarations in `dist/`. Commit the generated files alongside source changes because GitHub archive installs use the repository contents directly. Run `npm pack` to rebuild and create a package containing the compiled exports.
