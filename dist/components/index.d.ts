type Options = {
    /** Public, serializable configuration passed to the browser. */
    runtime?: object;
    entityId?: string;
};
export type ReactEdgeWidgetProps = Options & {
    /** Store manifest name, which can differ from the release bundle name. */
    widgetInstance: string;
};
export declare function ReactEdgeWidget({ widgetInstance, entityId, runtime }: ReactEdgeWidgetProps): Promise<import("react").JSX.Element>;
export declare function Categoryfaq(props: Options & {
    entityId: string;
}): import("react").JSX.Element;
export declare function ContactUs({ widgetInstance, ...props }: Options & {
    widgetInstance?: string;
}): import("react").JSX.Element;
export declare function Usp(props: Options): import("react").JSX.Element;
export declare function Megamenu(props: Options): import("react").JSX.Element;
export declare function GoogleReviews(props: Options): import("react").JSX.Element;
export declare function RegionMap(props: Options): import("react").JSX.Element;
declare const trainers: {
    random: string;
    beginner: string;
    intermediate: string;
    advanced: string;
};
export declare function Vocabularytrainer({ widgetInstance, ...props }: Options & {
    widgetInstance?: keyof typeof trainers;
}): import("react").JSX.Element;
export {};
