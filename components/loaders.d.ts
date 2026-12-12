declare module "@reactedge/nextjs-loaders" {
    type MountOptions = {
        container: HTMLElement;
        contract: unknown;
        bootstrap?: unknown;
        runtime?: object;
        hydrate: boolean;
    };
    export const loaders: Map<string, () => Promise<{ Widget: (options: MountOptions) => void }>>;
}
