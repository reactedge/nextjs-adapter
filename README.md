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

When Next.js loads its configuration, `widgetAliases()` copies images from the store's `assets/` tree into `public/assets/`, preserving widget paths such as `/assets/megamenu/book.png`. Reserve matching paths for the store and ensure the destination is writable. Unchanged files are skipped. Restart development or rebuild after changing images. Remove obsolete copies when retiring assets.

## Components

Import components from a Next.js Server Component. Set up the manifest API route below before mounting widgets.

```tsx
import { Categoryfaq, ContactUs, ReactEdgeWidget } from "@reactedge/nextjs-adapter/components";

export default function Page() {
    return (
        <>
            <Categoryfaq entityId="integration" />
            <ContactUs />
            <ReactEdgeWidget widgetInstance="featured" />
        </>
    );
}
```

Named components include Categoryfaq, ContactUs, GoogleReviews, Megamenu, RegionMap, Usp and Vocabularytrainer. ContactUs renders the Turnstile target. Vocabularytrainer accepts random, beginner, intermediate or advanced as its widgetInstance. Pass only public, serializable values to runtime.

For a new widget, deploy its release at `release/source/<widget>/index.js` with a named `Widget` export. Provide `manifests/<instance>.json` with the widget name in `widget` and the configuration in `contract`. Use `<ReactEdgeWidget widgetInstance="..." />` with that instance name. Optional `entityId` selects the corresponding SSR artifact. Each widget loads on demand. Add `/.reactedge/` to the app's .gitignore and restart development or rebuild after adding bundles so the generated loader list is refreshed.

The adapter passes container, contract, bootstrap, runtime and hydrate to Widget. Use `?reactedge_mount=0` to inspect the server output alone.

## Widget integrations

The optional integrations entry point owns the widget-specific runtime and Shadow DOM rules. The Next.js app owns page CSS, including overrides for widget markup in the document. The shared renderer reads the manifest, resolves SSR and release assets, then calls the widget once. It has no list of services, API keys or theme selectors.

To use the packaged defaults, wrap the widget subtree once in your layout.

```tsx
import { ReactEdgeProvider } from "@reactedge/nextjs-adapter/integrations";

export default function Layout({ children }: { children: React.ReactNode }) {
    return <ReactEdgeProvider>{children}</ReactEdgeProvider>;
}
```

Both named components and ReactEdgeWidget follow the same rules. Omit the provider to use only explicit runtime props and widget-owned shadow styles.

### How runtime is selected

The server reads the instance's SSR output and publishes its release CSS. The browser fetches the instance manifest. Its `widget` field identifies the release bundle. If absent, the adapter uses the instance name. At mount time the following rules apply in order.

1. An explicit `runtime` prop replaces the entire generated object. The adapter does not merge it with defaults.
2. With the provider, an array in `contract.integration.requires` selects the registered services. An empty array opts out. Unknown names are ignored.
3. Without an array, the provider uses the release name to support older contracts. The fallback mappings are listed below.
4. If nothing matches, the widget receives undefined for runtime. The manifest contract and SSR bootstrap are still passed through.

For example, an instance named `enquiry` can select the Contact Us bundle and request only Turnstile.

```json
{
  "widget": "contactus",
  "contract": {
    "integration": { "requires": ["cloudflare"] }
  }
}
```

This manifest excerpt omits the widget's normal data. Render it with `<ContactUs widgetInstance="enquiry" />`. The named wrapper also supplies the Turnstile target. The integration name selects a factory in [runtime.ts](src/integrations/runtime.ts) and its result appears under `runtime.integrations.cloudflare.siteKey`.

| Requirement | Fallback bundles | Public build inputs and resulting fields |
| --- | --- | --- |
| cloudflare | contactus | NEXT_PUBLIC_CLOUDFLARE_KEY → siteKey |
| googleMaps | googlereviews, regionmap | NEXT_PUBLIC_GOOGLE_API_KEY → apiKey and NEXT_PUBLIC_GOOGLE_PLACE_ID → placeId |
| vocabularytrainerApi | vocabularytrainer | NEXT_PUBLIC_VOCABULARY_URL → baseUrl |
| magentoGraphql | Explicit requirement only | NEXT_PUBLIC_MAGENTO_URL → api with trailing slashes removed and /graphql appended |

Next.js embeds public inputs in browser JavaScript at build time. Rebuild after changing them. Use only public values, never credentials or Turnstile secrets. Filtering the object passed to a widget does not keep other public build values private. Missing inputs produce empty strings. Configure each service before using it.

Generated runtime includes `context.storeCode`, `context.sku` and `context.category` from NEXT_PUBLIC_STORE_CODE, NEXT_PUBLIC_SKU and NEXT_PUBLIC_CATEGORY. The store code defaults to `default`. SKU and category default to empty strings. For page-specific context, pass a complete public runtime object. Mounted widgets do not update in place when props change.

### How styles are applied

- Release CSS comes from the manifest. The adapter publishes it to public/reactedge and renders a stylesheet link.
- Keep layout, typography, responsive rules and ordinary widget selectors in the site stylesheets. For example, style the server-rendered heading in the page CSS so the provider can capture its font before mount. No adapter theme import is required.
- Page selectors cannot reach inside a shadow root. For Google Reviews and Region Map, [styles.ts](src/integrations/styles.ts) reads the computed heading font before mount, falling back to the host. It sets a custom property on that host. After the widget mounts, the adapter adds the matching CSS to its open shadow root through adoptedStyleSheets. The root must exist when the mount function returns. Other widgets receive no injected CSS.
- Use `?reactedge_mount=0` to inspect SSR and page styles alone. Remove it to verify the mounted widget and shadow styles.

### Adding a widget or service

If a widget consumes a registered service, declare it in the contract. A new widget with its own styles and no services needs no provider changes. For a new service, add a factory with explicit public environment references in [runtime.ts](src/integrations/runtime.ts), document its contract name and test it. Add a fallback only for releases unable to declare requirements. Put ordinary selectors in the Next.js app stylesheet and add a shadow rule only when the widget uses a shadow root and needs an override. Check both SSR and mounted output.

To replace a resolver for one subtree, provide `WidgetRuntimeContext` or `WidgetStyleContext` from `@reactedge/nextjs-adapter/client` inside the provider in a Client Component. The runtime callback receives the release name and contract. The style callback receives the release name and host element. Return a public runtime object or trusted CSS string respectively, or undefined to skip that concern.

## Lower-level server API

```tsx
import { ReactEdgeStyles, WidgetResourceResolver } from "@reactedge/nextjs-adapter/server";

const { html, bootstrap, css } = await new WidgetResourceResolver().resolve("categoryfaq", "integration");
```

Render `<ReactEdgeStyles css={css} />` and pass the HTML and bootstrap data to your widget client component. Use trusted store content only. Omit the entity argument to read the default SSR output.

## Client components

Import `useWidgetManifest`, `useWidgetSSR`, `useWidgetStyles`, `isWidgetMountDisabled` and `applyWidgetStyles` from `@reactedge/nextjs-adapter/client`.

Implement the routes used by your hooks with the server exports.

| GET route | JSON response |
| --- | --- |
| /api/reactedge/manifests/[widget] | Result of `new AssetsReader().getWidgetManifest(widget)` |
| /api/reactedge/ssr/[widget] | Result of `new AssetsReader().getWidgetSSR(widget)` or null |
| /api/reactedge/styles/[widget]/[cssFile] | `{ href }` from `new WidgetSourceFileReader(new AssetsReader(), new WidgetSourceFileWriter()).loadSourceFile(widget, cssFile)` |

Restrict the styles route to published CSS filenames for the requested widget.

## Development

Run `npm ci --omit=peer` and `npm test` with Node.js 22. Edit files in `src/`. TypeScript generates JavaScript and declarations in `dist/`. Commit the generated files alongside source changes because GitHub archive installs use the repository contents directly. Run `npm pack` to rebuild and create a package containing the compiled exports.

## Publishing to npm

In the npm settings for `@reactedge/nextjs-adapter`, configure a GitHub Actions
[trusted publisher](https://docs.npmjs.com/trusted-publishers/) for
`reactedge/nextjs-adapter` with workflow filename `publish.yml`. Leave the
environment blank and allow direct `npm publish`. No npm token is needed.

Commit the updated package version, lockfile and compiled `dist/` files before
tagging. Push a new tag matching the version in `package.json`, with an optional
`v` prefix. For example, for version `0.6.1` run

```sh
git tag v0.6.1
git push origin v0.6.1
```

GitHub Actions runs the tests and checks the compiled files before publishing.
Stable versions use the npm tag `latest` and prereleases such as `v0.7.0-rc.1`
use `next`. A branch push alone does not publish.
