const assert = require("node:assert/strict");
const test = require("node:test");
const { getRuntime } = require("../dist/integrations/runtime");
const { getShadowCss } = require("../dist/integrations/styles");

test("contract requirements select only registered integrations", () => {
    process.env.NEXT_PUBLIC_MAGENTO_URL = "https://example.test/shop/";
    const runtime = getRuntime("contactus", {
        integration: { requires: ["magentoGraphql", "unknown", "__proto__"] },
    });
    assert.deepEqual(runtime.integrations, { magentoGraphql: { api: "https://example.test/shop/graphql" } });
    assert.equal(getRuntime("contactus", { integration: { requires: [] } }), undefined);
});

test("older bundles use their own defaults and unlisted widgets get none", () => {
    delete process.env.NEXT_PUBLIC_CLOUDFLARE_KEY;
    assert.deepEqual(getRuntime("contactus", {}).integrations, { cloudflare: { siteKey: "" } });
    for (const widget of ["googlereviews", "regionmap"]) {
        assert.deepEqual(Object.keys(getRuntime(widget, {}).integrations), ["googleMaps"]);
    }
    assert.deepEqual(Object.keys(getRuntime("vocabularytrainer", {}).integrations), ["vocabularytrainerApi"]);
    assert.equal(getRuntime("categoryfaq", {}), undefined);
    assert.equal(getRuntime("unknown", null), undefined);
    assert.equal(getShadowCss("unknown", null), undefined);
});
