import assert from "node:assert/strict";
import test from "node:test";
import {
  getIndexableSiteOrigin,
  getSitemapOrigin,
  getSiteOrigin,
  getSiteUrl,
} from "../../src/lib/site-url";

function withSiteUrl(value: string | undefined, run: () => void) {
  const previous = process.env.NEXT_PUBLIC_SITE_URL;
  if (value === undefined) delete process.env.NEXT_PUBLIC_SITE_URL;
  else process.env.NEXT_PUBLIC_SITE_URL = value;
  try {
    run();
  } finally {
    if (previous === undefined) delete process.env.NEXT_PUBLIC_SITE_URL;
    else process.env.NEXT_PUBLIC_SITE_URL = previous;
  }
}

test("getSiteOrigin falls back for missing, non-http(s), or opaque-origin env values", () => {
  for (const invalid of [
    undefined,
    "",
    "   ",
    "example.com:443",
    "javascript:alert(1)",
    "mailto:info@sunford.co.th",
    "not a url",
  ]) {
    withSiteUrl(invalid, () => {
      assert.equal(getSiteOrigin(), "https://sunford-web.vercel.app");
      assert.doesNotThrow(() => new URL(getSiteOrigin()));
    });
  }
});

test("getSiteOrigin and getSiteUrl accept valid http and https origins and normalize paths", () => {
  withSiteUrl("https://www.sunford.co/some/path?x=1", () => {
    assert.equal(getSiteOrigin(), "https://www.sunford.co");
    assert.equal(getSiteUrl("/"), "https://www.sunford.co/");
    assert.equal(getSiteUrl("/software"), "https://www.sunford.co/software");
    assert.equal(getSiteUrl("products/wps10ks"), "https://www.sunford.co/products/wps10ks");
  });

  withSiteUrl("http://127.0.0.1:3000/", () => {
    assert.equal(getSiteOrigin(), "http://127.0.0.1:3000");
    assert.equal(getSiteUrl("/scales"), "http://127.0.0.1:3000/scales");
  });
});

test("search indexing requires an explicit HTTPS company domain in production", () => {
  const production = { NODE_ENV: "production", VERCEL_ENV: "production" };
  const NEXT_PUBLIC_SITE_URL = "https://www.sunford.co.th/";
  assert.equal(
    getIndexableSiteOrigin({ ...production, NEXT_PUBLIC_SITE_URL }),
    "https://www.sunford.co.th",
  );
  assert.equal(getIndexableSiteOrigin(production), undefined);
  for (const url of [
    "https://sunford-web.vercel.app",
    "https://127.0.0.1",
    "https://localhost",
    "http://www.sunford.co.th",
    "https://www.sunford.co.th:3000",
  ]) {
    assert.equal(getIndexableSiteOrigin({ ...production, NEXT_PUBLIC_SITE_URL: url }), undefined);
  }
  assert.equal(
    getIndexableSiteOrigin({ ...production, VERCEL_ENV: "preview", NEXT_PUBLIC_SITE_URL }),
    undefined,
  );
  assert.equal(
    getIndexableSiteOrigin({ NODE_ENV: "development", NEXT_PUBLIC_SITE_URL }),
    undefined,
  );
  assert.equal(
    getIndexableSiteOrigin({ ...production, APP_ENV: "uat", NEXT_PUBLIC_SITE_URL }),
    undefined,
  );
});

test("the Sunford Vercel production sitemap can be inspected before indexing is enabled", () => {
  const production = {
    NODE_ENV: "production",
    VERCEL_ENV: "production",
    VERCEL_PROJECT_PRODUCTION_URL: "sunford-web.vercel.app",
  };
  assert.equal(getSitemapOrigin(production), "https://sunford-web.vercel.app");
  assert.equal(getIndexableSiteOrigin(production), undefined);
  assert.equal(getSitemapOrigin({ ...production, VERCEL_ENV: "preview" }), undefined);
  assert.equal(getSitemapOrigin({ ...production, APP_ENV: "uat" }), undefined);
  assert.equal(getSitemapOrigin({ ...production, NODE_ENV: "development" }), undefined);
  assert.equal(
    getSitemapOrigin({ ...production, VERCEL_PROJECT_PRODUCTION_URL: "another.vercel.app" }),
    undefined,
  );
  assert.equal(
    getSitemapOrigin({ ...production, NEXT_PUBLIC_SITE_URL: "https://www.sunford.co.th" }),
    "https://www.sunford.co.th",
  );
});
