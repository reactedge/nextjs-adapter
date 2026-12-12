import path from "node:path";

const storeName = process.env.STORE_NAME?.trim() || "reactedge";

export const storePath = path.join(process.cwd(), "../reactedge", storeName);
export const releaseSourcePath = path.join(storePath, "release", "source");
