import { expect, test } from "@playwright/test";
import { load } from "cheerio";
import { getIndexableSiteOrigin, getSiteUrl } from "../../src/lib/site-url";

test("public pages and their UI queries declare their canonical in server HTML", async ({
  request,
}) => {
  const paths = [
    "/products",
    "/products?category=scales",
    "/about-us",
    "/solutions",
    "/service",
    "/service?section=contact",
    "/guides",
    "/guides/scales",
    "/guides/rls1100",
  ];
  for (const path of paths) {
    const response = await request.get(path, { headers: { "user-agent": "Twitterbot" } });
    expect(response.status(), path).toBe(200);
    const $ = load(await response.text());
    expect(
      $('head link[rel="canonical"]')
        .map((_, link) => $(link).attr("href"))
        .get(),
      path,
    ).toEqual([getSiteUrl(path.split("?")[0])]);
  }
});

test("solution links use the canonical indicator URL and the old URL redirects", async ({
  request,
}) => {
  const response = await request.get("/solutions/wireless");
  expect(response.status()).toBe(200);
  const $ = load(await response.text());
  expect($('main a[href="/platforms/indicators"]').length).toBeGreaterThan(0);
  expect($('main a[href="/indicators"]').length).toBe(0);
  const legacy = await request.get("/indicators", { maxRedirects: 0 });
  expect(legacy.status()).toBe(308);
  expect(new URL(legacy.headers().location, legacy.url()).pathname).toBe("/platforms/indicators");
});

test("product category navigation links directly to indicators", async ({ request }) => {
  const response = await request.get("/products");
  const $ = load(await response.text());
  const categories = $('nav[aria-label="เลือกหมวดผลิตภัณฑ์"]');
  expect(categories.find('a[href="/platforms/indicators"]')).toHaveLength(1);
  expect(categories.find('a[href="/indicators"]')).toHaveLength(0);
});

test("published printer models keep their own canonical URLs", async ({ request }) => {
  for (const slug of ["lp50", "lp51"]) {
    const path = `/products/${slug}`;
    const response = await request.get(path, {
      maxRedirects: 0,
      headers: { "user-agent": "Twitterbot" },
    });
    expect(response.status(), path).toBe(200);
    const $ = load(await response.text());
    expect($('head link[rel="canonical"]').attr("href"), path).toBe(getSiteUrl(path));
  }
});

test("an existing Thai product URL still opens but stays out of search indexing", async ({
  request,
}) => {
  const path = `/products/${encodeURIComponent("ชุดสายไฟ")}`;
  const response = await request.get(path, {
    maxRedirects: 0,
    headers: { "user-agent": "Twitterbot" },
  });
  expect(response.status()).toBe(200);
  const $ = load(await response.text());
  expect($('meta[name="robots"]').attr("content")).toContain("noindex");
  expect($("main h1").text()).toBe("ชุดสายไฟ");
});

test("robots permits public product images within the blocked API routes", async ({ request }) => {
  const response = await request.get("/robots.txt");
  expect(response.status()).toBe(200);
  const lines = (await response.text()).trim().split(/\r?\n/);
  expect(lines.filter((line) => /^User-agent:/i.test(line))).toEqual(["User-Agent: *"]);
  expect(lines).toEqual(
    expect.arrayContaining([
      "Allow: /api/products/*/image$",
      "Allow: /api/products/*/image?v=",
      "Disallow: /api/",
      "Disallow: /warehouse-products-test",
    ]),
  );
});

test("the sitemap only advertises product model paths on the indexable origin", async ({
  request,
}) => {
  const response = await request.get("/sitemap.xml");
  expect(response.status()).toBe(200);
  const $ = load(await response.text(), { xml: true });
  const urls = $("loc")
    .map((_, loc) => $(loc).text())
    .get();
  const origin = getIndexableSiteOrigin();
  if (!origin) {
    expect(urls).toEqual([]);
    return;
  }
  const paths = urls.map((url) => {
    const resolved = new URL(url);
    expect(resolved.origin).toBe(origin);
    return resolved.pathname;
  });
  expect(paths).toEqual(expect.arrayContaining(["/products/lp50", "/products/lp51"]));
  for (const path of paths.filter((value) => value.startsWith("/products/")))
    expect(path).toMatch(/^\/products\/[a-z0-9]+(?:-[a-z0-9]+)*$/);
});

test("catalog pages expose their main headings without JavaScript", async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    for (const [path, title] of [
      ["/scales", "เครื่องชั่ง"],
      ["/accessories", "อุปกรณ์เสริม"],
      ["/platforms/indicators?feature=waterproof", "อินดิเคเตอร์"],
      ["/products/wps10ks", "WPS10KS"],
    ]) {
      await page.goto(path);
      await expect(
        page.getByRole("main").getByRole("heading", { level: 1, name: title }),
      ).toBeVisible();
    }
  } finally {
    await context.close();
  }
});

test("clicking the homepage product CTA leaves one canonical for the destination", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator('[data-hero-scene] a[href="/products"]').click();
  await expect(page).toHaveURL("/products");
  const canonical = page.locator('link[rel="canonical"]');
  await expect(canonical).toHaveCount(1);
  await expect(canonical).toHaveAttribute("href", getSiteUrl("/products"));
});

test("homepage category links are available with JavaScript disabled", async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({
    baseURL,
    javaScriptEnabled: false,
    viewport: { width: 390, height: 844 },
  });
  try {
    const page = await context.newPage();
    await page.goto("/");
    const links = page.getByRole("navigation", { name: "หมวดหมู่สินค้าหลัก" }).getByRole("link");
    await expect(links).toHaveCount(4);
    for (const [index, path] of [
      "/scales",
      "/accessories",
      "/platforms",
      "/platforms/indicators",
    ].entries()) {
      await expect(links.nth(index)).toBeVisible();
      await expect(links.nth(index)).toHaveAttribute("href", path);
    }
  } finally {
    await context.close();
  }
});
