// Keep these references static so Next.js can inline public values at build time.
const integrationFactories = {
    cloudflare: () => ({ siteKey: process.env.NEXT_PUBLIC_CLOUDFLARE_KEY ?? "" }),
    googleMaps: () => ({
        apiKey: process.env.NEXT_PUBLIC_GOOGLE_API_KEY ?? "",
        placeId: process.env.NEXT_PUBLIC_GOOGLE_PLACE_ID ?? "",
    }),
    vocabularytrainerApi: () => ({ baseUrl: process.env.NEXT_PUBLIC_VOCABULARY_URL ?? "" }),
    magentoGraphql: () => {
        const base = process.env.NEXT_PUBLIC_MAGENTO_URL?.replace(/\/+$/, "");
        return { api: base ? `${base}/graphql` : "" };
    },
};

type Integration = keyof typeof integrationFactories;

// Older releases may omit contract.integration.requires. Match the bundle, not its instance.
const defaults = new Map<string, Integration[]>([
    ["contactus", ["cloudflare"]],
    ["googlereviews", ["googleMaps"]],
    ["regionmap", ["googleMaps"]],
    ["vocabularytrainer", ["vocabularytrainerApi"]],
]);

export function getRuntime(widget: string, contract: unknown) {
    const { requires } = (contract as { integration?: { requires?: unknown } } | null)?.integration ?? {};
    const requested = Array.isArray(requires) ? requires : defaults.get(widget) ?? [];
    const integrations = Object.fromEntries(
        Object.entries(integrationFactories)
            .filter(([name]) => requested.includes(name))
            .map(([name, create]) => [name, create()])
    );

    if (!Object.keys(integrations).length) return undefined;
    return {
        integrations,
        context: {
            storeCode: process.env.NEXT_PUBLIC_STORE_CODE ?? "default",
            sku: process.env.NEXT_PUBLIC_SKU ?? "",
            category: process.env.NEXT_PUBLIC_CATEGORY ?? "",
        },
    };
}
