const path = require("node:path");

const storeName = process.env.STORE_NAME?.trim() || "reactedge";

const storePath = path.join(process.cwd(), "../reactedge", storeName);
const releaseSourcePath = path.join(storePath, "release", "source");

module.exports = { storePath, releaseSourcePath };
