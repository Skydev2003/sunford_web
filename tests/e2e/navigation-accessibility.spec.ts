import { expect, test } from "@playwright/test";

test("the site header and footer mark link groups as lists", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/products");

  const header = page.locator("header[data-products-header]");
  const menuLinks = header.locator("nav > ul.desktop-nav > li > a[href]");
  await expect(menuLinks.first()).toBeVisible();
  await expect(menuLinks.filter({ hasText: "เครื่องชั่ง" }).first()).toBeVisible();

  const footer = page.locator("footer.site-footer");
  await expect(footer.locator("nav.footer-links > ul > li > a[href]").first()).toBeVisible();
  await expect(footer.locator("nav.footer-legal > ul > li > a[href]").first()).toBeVisible();
});

test("published articles expose ordered headings and meaningful image descriptions", async ({
  page,
}) => {
  await page.goto("/service/articles/before-using-a-price-computing-scale");
  const main = page.getByRole("main");
  await expect(main.getByRole("heading", { level: 1 })).toHaveCount(1);
  await expect(main.getByRole("heading", { level: 2 }).first()).toBeVisible();
  await expect(
    main.getByRole("img", { name: "แผ่นภาพข้อควรระวังก่อนใช้งานเครื่องชั่งคำนวณราคา" }),
  ).toBeVisible();
});

test("static site pages expose their main heading with JavaScript disabled", async ({
  browser,
  baseURL,
}) => {
  const page = await browser.newPage({ baseURL, javaScriptEnabled: false });
  try {
    for (const [href, heading] of [
      ["/mes", "ระบบ MES"],
      ["/service/warranty/policy", "เงื่อนไขรับประกัน"],
    ]) {
      const response = await page.goto(href, { waitUntil: "domcontentloaded" });
      expect(response?.ok()).toBe(true);
      await expect(page.getByRole("heading", { level: 1, name: heading })).toBeVisible();
    }
  } finally {
    await page.close();
  }
});

for (const [href, content] of [
  ["/", "main p"],
  ["/products", 'main a[href^="/products/"]'],
  ["/scales", 'main a[href^="/products/"]'],
  ["/scales/industrial?feature=water-resistant", 'main article a[href^="/products/"] > h3'],
  ["/products/wps10ks", "main #product-specifications dl dd"],
  ["/service/warranty/policy", "main p"],
  ["/guides", 'main a[href="/guides/basic-usage"]'],
  ["/guides/scales", "main #guide-content section h2"],
]) {
  test(`${href} reads from navigation to footer without styles or JavaScript`, async ({
    browser,
    baseURL,
  }) => {
    const page = await browser.newPage({ baseURL, javaScriptEnabled: false });
    try {
      await page.route("**/*", (route) =>
        route.request().resourceType() === "stylesheet" ? route.abort() : route.continue(),
      );
      const response = await page.goto(href, { waitUntil: "domcontentloaded" });
      expect(response?.ok(), href).toBe(true);
      await expect(
        page.locator("header nav > ul.desktop-nav > li > a[href]").first(),
      ).toBeVisible();
      await expect(page.locator("main h1")).toHaveCount(1);
      await expect(page.locator("main h1")).toBeVisible();
      await expect(page.locator(content).first()).toBeVisible();
      await expect(page.locator("footer nav.footer-links li a[href]").first()).toBeVisible();
      const landmarks = await page
        .locator("header[data-products-header], main, footer.site-footer")
        .evaluateAll((elements) => elements.map((element) => element.localName));
      expect(landmarks).toEqual(["header", "main", "footer"]);
    } finally {
      await page.close();
    }
  });
}

test.use({ reducedMotion: "reduce" });

test("desktop keyboard reaches submenu destinations and Escape returns focus", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const products = page
    .locator(".desktop-nav")
    .getByRole("link", { name: "เครื่องชั่ง", exact: true });
  await products.focus();
  await page.keyboard.press("ArrowDown");
  const panel = page.locator("[data-nav-menu]");
  await expect(panel.getByRole("link", { name: "ห้องปฏิบัติการ", exact: true })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(panel.getByRole("link", { name: "อุตสาหกรรม", exact: true })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(panel.getByRole("link", { name: "ร้านค้าและบริการ", exact: true })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(products).toBeFocused();
  await expect(page.locator("#products-navigation-panel")).toBeHidden();
  await page
    .locator(".desktop-nav")
    .getByRole("link", { name: "บริการช่วยเหลือ", exact: true })
    .focus();
  await page.keyboard.press("ArrowDown");
  await expect(panel.getByRole("link", { name: "ลงทะเบียนรับประกัน", exact: true })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/service\/warranty\/register$/);
});

test("touch navigation expands scales and follows the household destination", async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({
    baseURL,
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  try {
    const page = await context.newPage();
    await page.goto("/");
    await page.getByRole("button", { name: "เปิดเมนู", exact: true }).tap();
    await page.getByLabel("เปิดเมนูย่อยเครื่องชั่ง", { exact: true }).tap();
    await page
      .locator("#products-navigation-panel")
      .getByRole("link", { name: "ครัวเรือนและบุคคล", exact: true })
      .tap();
    await expect(page).toHaveURL(/\/scales\/household$/);
    await expect(page.locator('[data-product-subcategory-page="scale-kitchen"]')).toBeVisible();
    await expect(page.locator('#mock-product-results a[href^="/products/"]').first()).toBeVisible();
    await expect(page.locator("#products-navigation-panel")).toHaveCount(0);
  } finally {
    await context.close();
  }
});

for (const width of [390, 834, 1440]) {
  test(`software menu opens its dedicated category pages and contact at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto(width === 834 ? "/service?section=contact" : "/");

    const categories = [
      ["การพาณิชย์และค้าปลีก", "retail-software"],
      ["การผลิตอุตสาหกรรม", "industrial-software"],
      ["ครัวเรือนและสุขภาพ", "household-software"],
    ] as const;
    const panel = page.locator('[data-nav-menu="/software"]:visible');
    const openSoftware = async () => {
      if (width < 1024) {
        await page.getByRole("button", { name: "เปิดเมนู", exact: true }).click();
        await page.getByRole("button", { name: "เปิดเมนูย่อยซอฟต์แวร์", exact: true }).click();
      } else {
        await page
          .locator(".desktop-nav")
          .getByRole("link", {
            name: "ซอฟต์แวร์",
            exact: true,
          })
          .press("ArrowDown");
      }
      await expect(panel).toBeVisible();
    };

    for (const [label, section] of categories) {
      await openSoftware();
      const columns = panel.locator("[data-nav-column]");
      await expect(columns.locator(":scope > p")).toHaveText(["ซอฟต์แวร์", "ช่วยเหลือ"]);
      await expect(columns.nth(0).getByRole("link")).toHaveText(categories.map(([label]) => label));
      await expect(columns.nth(1).getByRole("link")).toHaveText(["ติดต่อเรา"]);
      const href = `/software/${section.replace("-software", "")}`;
      const link = panel.getByRole("link", { name: label, exact: true });
      await expect(link).toHaveAttribute("href", href);
      await link.click();
      await expect(page).toHaveURL(href);
      await expect(page.getByRole("main").getByRole("heading", { level: 1 })).toHaveText(label);
      await expect(panel).toHaveCount(0);
    }

    await openSoftware();
    await panel.getByRole("link", { name: "ติดต่อเรา", exact: true }).click();
    await expect(page).toHaveURL("/service?section=contact");
    await expect(panel).toHaveCount(0);
  });
}
