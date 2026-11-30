import { expect, test } from "@playwright/test";

for (const [path, width] of [
  ["/", 1440],
  ["/service", 390],
  ["/platforms/indicators", 768],
] as const) {
  test(`the first Tab skips to main content on ${path} at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(path);

    const main = page.locator("main#main-content:visible");
    await expect(main.getByRole("heading", { level: 1 })).toBeVisible();

    await page.keyboard.press("Tab");
    const skipLink = page.getByRole("link", { name: "ข้ามไปยังเนื้อหา", exact: true });
    await expect(skipLink).toBeFocused();
    await expect(skipLink).toBeInViewport();

    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#main-content$/);
    await expect(main).toBeFocused();

    await page.keyboard.press("Tab");
    await expect(main.locator(":focus")).toHaveCount(1);
  });
}
