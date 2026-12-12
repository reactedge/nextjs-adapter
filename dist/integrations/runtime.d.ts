export declare function getRuntime(widget: string, contract: unknown): {
    integrations: {
        [k: string]: {
            siteKey: string;
        } | {
            apiKey: string;
            placeId: string;
        } | {
            baseUrl: string;
        } | {
            api: string;
        };
    };
    context: {
        storeCode: string;
        sku: string;
        category: string;
    };
} | undefined;
