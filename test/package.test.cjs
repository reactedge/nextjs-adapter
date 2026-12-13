const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const pkg = require("../package.json");

test("all exports resolve to compiled JavaScript with declarations", () => {
    for (const [key, entry] of Object.entries(pkg.exports)) {
        const resolved = require.resolve(pkg.name + key.slice(1));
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

test("widget aliases publish and refresh nested store images before Next.js starts", t => {
    const root = fs.mkdtempSync(path.join(require("node:os").tmpdir(), "reactedge-"));
    t.after(() => fs.rmSync(root, { recursive: true, force: true }));
    const app = path.join(root, "app");
    const store = path.join(root, "reactedge", "demo");
    fs.mkdirSync(app);
    fs.mkdirSync(path.join(store, "release", "source"), { recursive: true });
    const loader = require.resolve("@reactedge/nextjs-adapter/widget-loaders");
    const publish = () => require("node:child_process").execFileSync(process.execPath,
        ["-e", "require(process.argv[1])()", loader], { cwd: app, env: { ...process.env, STORE_NAME: "demo" } });

    publish(); // Stores without images still work.
    const source = path.join(store, "assets", "megamenu");
    const output = path.join(app, "public", "assets", "megamenu", "book.png");
    fs.mkdirSync(source, { recursive: true });
    const bytes = Buffer.from([137, 80, 78, 71, 0, 255]);
    fs.writeFileSync(path.join(source, "book.png"), bytes);
    fs.writeFileSync(path.join(source, "private.json"), "{}");
    publish();
    assert.deepEqual(fs.readFileSync(output), bytes);
    assert.deepEqual(fs.readdirSync(path.dirname(output)), ["book.png"]);

    fs.utimesSync(output, 100, 100);
    publish();
    assert.equal(fs.statSync(output).mtimeMs, 100000);
    const changed = Buffer.from(bytes).reverse();
    fs.writeFileSync(path.join(source, "book.png"), changed);
    publish();
    assert.deepEqual(fs.readFileSync(output), changed);
});
