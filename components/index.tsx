import { ReactEdgeStyles, WidgetResourceResolver } from "../server";
import { WidgetClient } from "./WidgetClient";

type Options = {
    /** Public, serializable configuration passed to the browser. */
    runtime?: object;
    entityId?: string;
};

export type ReactEdgeWidgetProps = Options & {
    /** Store manifest name, which can differ from the release bundle name. */
    widgetInstance: string;
};

export async function ReactEdgeWidget({ widgetInstance, entityId, runtime }: ReactEdgeWidgetProps) {
    const { html, css, bootstrap } = await new WidgetResourceResolver().resolve(widgetInstance, entityId);
    return (
        <>
            <ReactEdgeStyles css={css} />
            <WidgetClient
                key={JSON.stringify([widgetInstance, entityId])}
                widgetInstance={widgetInstance}
                html={html}
                bootstrap={bootstrap}
                runtime={runtime}
            />
        </>
    );
}

export function Categoryfaq(props: Options & { entityId: string }) {
    return <ReactEdgeWidget widgetInstance="categoryfaq" {...props} />;
}

export function ContactUs({ widgetInstance = "contactus", ...props }: Options & { widgetInstance?: string }) {
    return (
        <>
            <ReactEdgeWidget widgetInstance={widgetInstance} {...props} />
            <div id="contactus-turnstile" />
        </>
    );
}

export function Usp(props: Options) {
    return <ReactEdgeWidget widgetInstance="usp" {...props} />;
}

export function Megamenu(props: Options) {
    return <ReactEdgeWidget widgetInstance="megamenu" {...props} />;
}

export function GoogleReviews(props: Options) {
    return <ReactEdgeWidget widgetInstance="googlereviews" {...props} />;
}

export function RegionMap(props: Options) {
    return <ReactEdgeWidget widgetInstance="regionmap" {...props} />;
}

const trainers = {
    random: "vocabularytrainer",
    beginner: "vocabularybeginnertrainer",
    intermediate: "vocabularyintermediatetrainer",
    advanced: "vocabularyadvancedtrainer",
};

export function Vocabularytrainer({ widgetInstance = "random", ...props }: Options & {
    widgetInstance?: keyof typeof trainers;
}) {
    return <ReactEdgeWidget widgetInstance={trainers[widgetInstance]} {...props} />;
}
