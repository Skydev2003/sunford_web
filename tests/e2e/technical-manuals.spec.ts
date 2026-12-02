import { expect, test } from "@playwright/test";

const index = "/guides";
const slugs = [
  "basic-usage",
  "lifestyle",
  "industry",
  "retail",
  "laboratory",
  "rls1100",
  "lp50",
  "sql-server",
];

for (const width of [390, 1440]) {
  test(`technical manuals switch in the same reading pane at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(`${index}/basic-usage`);
    const main = page.getByRole("main");
    const article = main.locator("#guide-content");
    const heading = article.getByRole("heading", { level: 1 });
    await expect(heading).toHaveText("การใช้งานและการดูแลรักษาเครื่องชั่ง");
    if (width === 390) await main.getByText("สารบัญคู่มือ", { exact: true }).click();
    const sidebar = main.getByRole("navigation", { name: "บทและคู่มือ" });
    const usage = sidebar.getByText("คู่มือการใช้งาน", { exact: true });
    const installation = sidebar.getByText("คู่มือติดตั้งและไฟล์ประกอบ", { exact: true });
    const usageLinks = sidebar.locator("li a:visible");
    await expect(usageLinks).toHaveText([
      "การใช้งานและการดูแลรักษาเครื่องชั่ง",
      "ครัวเรือนและบุคคล",
      "อุตสาหกรรม",
      "ร้านค้าและบริการ",
      "งานวิเคราะห์",
    ]);
    expect(
      await usageLinks.evaluateAll((items) => items.map((item) => item.getAttribute("href"))),
    ).toEqual(slugs.slice(0, 5).map((slug) => `${index}/${slug}#guide-content`));
    await page.evaluate(() => (document.documentElement.dataset.guidebookDocument = "original"));
    await installation.click();
    expect(
      await sidebar
        .locator("li a:visible")
        .evaluateAll((items) => items.map((item) => item.getAttribute("href"))),
    ).toEqual(slugs.map((slug) => `${index}/${slug}#guide-content`));
    await sidebar.getByRole("link", { name: /RLS1100/ }).click();
    await expect(page).toHaveURL(`${index}/rls1100#guide-content`);
    await expect(heading).toContainText(/RLS\s*1100/i);
    await expect(page.locator("html")).toHaveAttribute("data-guidebook-document", "original");
    expect(page.context().pages()).toEqual([page]);
    await expect(article.locator("ol").first()).toBeVisible();
    const image = article.locator("figure img").first();
    await image.scrollIntoViewIfNeeded();
    await expect(image).toBeVisible();
    await expect
      .poll(() => image.evaluate((element: HTMLImageElement) => element.naturalWidth))
      .toBeGreaterThan(0);
    for (const file of ["rls1100-products.xlsx", "rls1100-label.pdf"]) {
      const link = article.locator(`a[href="/downloads/manuals/${file}"]`).first();
      const [download] = await Promise.all([page.waitForEvent("download"), link.click()]);
      expect(download.suggestedFilename()).toBe(file);
      await expect(page).toHaveURL(`${index}/rls1100#guide-content`);
    }
    if (width === 1440) {
      const outline = main.getByRole("navigation", { name: "ในหน้านี้" });
      await outline.getByRole("link", { name: "ใส่ม้วนฉลากและทดลองพิมพ์" }).click();
      await expect(
        article.getByRole("heading", { name: "ใส่ม้วนฉลากและทดลองพิมพ์" }),
      ).toBeFocused();
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
    const industrial = sidebar.getByRole("link", { name: "อุตสาหกรรม", exact: true });
    if (!(await sidebar.isVisible())) await main.getByText("สารบัญคู่มือ", { exact: true }).click();
    if (!(await industrial.isVisible())) await usage.click();
    await industrial.click();
    await expect(heading).toContainText("อุตสาหกรรม");
    if (!(await sidebar.isVisible())) await main.getByText("สารบัญคู่มือ", { exact: true }).click();
    await expect(industrial).toHaveAttribute("aria-current", "page");
    await expect(article.getByRole("table").first()).toBeVisible();
    await page.goBack();
    await expect(heading).toContainText(/RLS\s*1100/i);
    await page.reload();
    await expect(heading).toContainText(/RLS\s*1100/i);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
  });
}

test("legacy manual paths redirect locally and unknown guides are not indexed", async ({
  page,
  request,
}) => {
  test.setTimeout(90_000);
  for (const [oldPath, slug] of [
    ["/support/Usage", "basic-usage"],
    ["/support/Technical-assistance/ห้องปฏิบัติการ", "laboratory"],
    ["/support/Technical-assistance/อุตสาหกรรม", "industry"],
    ["/support/Technical-assistance/พาณิชยกรรมและบริการ", "retail"],
    ["/support/Technical-assistance/ไลฟ์สไตล์", "lifestyle"],
    ["/software/download/sunford-lp50-label-printer/settings", "lp50"],
    ["/software/download/sunford-pos-smart-retail/sql-server-settings", "sql-server"],
    ["/service/technical-specification/guides/basic-usage", "basic-usage"],
  ]) {
    const redirect = await request.get(`${oldPath}?ref=legacy`, { maxRedirects: 0 });
    expect(redirect.status()).toBe(308);
    expect(redirect.headers().location).toBe(`${index}/${slug}?ref=legacy`);
    const res = await page.goto(oldPath);
    expect(res?.ok()).toBe(true);
    await expect(page).toHaveURL(`${index}/${slug}`);
  }
  const selected = await request.get("/service/technical-specification?guide=lp50&ref=legacy", {
    maxRedirects: 0,
  });
  expect(selected.status()).toBe(308);
  const target = new URL(selected.headers().location, selected.url());
  expect(target.pathname + target.search).toBe(`${index}/lp50?ref=legacy`);

  await page.goto(`${index}/unknown-manual`);
  const main = page.getByRole("main");
  await expect(main.getByRole("heading", { name: "ยังไม่พบหน้าที่คุณกำลังมองหา" })).toBeVisible();
  await expect(main.getByRole("article")).toHaveCount(0);
  await expect(page.locator('meta[name="robots"][content*="noindex"]').first()).toBeAttached();

  const workbook = await request.head("/downloads/manuals/rls1100-products.xlsx");
  const label = await request.head("/downloads/manuals/rls1100-label.pdf");
  expect(workbook.ok()).toBe(true);
  expect(workbook.headers()["content-type"]).toContain("spreadsheetml");
  expect(label.ok()).toBe(true);
  expect(label.headers()["content-type"]).toContain("application/pdf");
});
