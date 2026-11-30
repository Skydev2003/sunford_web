import assert from "node:assert/strict";
import test from "node:test";
import { getSiteOrigin, getSiteUrl } from "../../src/lib/site-url";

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
