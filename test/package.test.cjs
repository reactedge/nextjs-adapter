const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const pkg = require("../package.json");

test("all exports resolve to compiled JavaScript with declarations", () => {
    for (const [key, entry] of Object.entries(pkg.exports)) {
        const resolved = require.resolve(pkg.name + key.slice(1));
        if (key === "./theme.css") {
            assert.equal(resolved, path.resolve(__dirname, "..", entry));
            continue;
        }
        assert.equal(resolved, path.resolve(__dirname, "..", entry.default));
        assert.match(resolved, /\.js$/);
        assert.ok(fs.existsSync(resolved.replace(/\.js$/, ".d.ts")));
        assert.equal(entry.types, entry.default.replace(/\.js$/, ".d.ts"));
    }
});

test("Next.js can load configuration helpers before bundling", () => {
    assert.equal(typeof require("@reactedge/nextjs-adapter/widget-loaders"), "function");
    assert.ok(path.isAbsolute(require("@reactedge/nextjs-adapter/config").releaseSourcePath));
});

test("compiled client modules retain the React client directive", () => {
    for (const file of ["client.js", "components/WidgetClient.js", "integrations/index.js"]) {
        const output = fs.readFileSync(path.resolve(__dirname, "../dist", file), "utf8");
        assert.match(output, /^["']use client["'];/);
    }
});
