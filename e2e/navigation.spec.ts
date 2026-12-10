import { expect, test } from "@playwright/test";

test.describe("theme", () => {
  // Starts from the system preference with nothing stored, which is what a
  // first-time visitor gets.
  test.use({ colorScheme: "dark" });

  test("desktop toggle flips the theme and the choice survives a reload", async ({ page, isMobile }) => {
    test.skip(isMobile, "the desktop toggle is hidden below md; mobile is covered below");
    await page.goto("/");
    const html = page.locator("html");

    await expect(html).toHaveClass(/\bdark\b/);
    await page.getByRole("button", { name: "Switch to light mode" }).click();
    await expect(html).not.toHaveClass(/\bdark\b/);

    await page.reload();
    await expect(html).not.toHaveClass(/\bdark\b/);
    expect(await page.evaluate(() => localStorage.getItem("theme"))).toBe("light");
  });

  test("mobile menu theme buttons set the theme", async ({ page, isMobile }) => {
    test.skip(!isMobile, "mobile-only control");
    await page.goto("/");
    const html = page.locator("html");

    await page.getByRole("button", { name: "Open menu" }).click();
    // A segmented Dark | Light switch: the label names the option, and
    // aria-pressed says which one is current.
    const menu = page.locator("#mobile-menu");
    await expect(menu.getByRole("button", { name: "Dark" })).toHaveAttribute("aria-pressed", "true");
    await menu.getByRole("button", { name: "Light" }).click();
    await expect(html).not.toHaveClass(/\bdark\b/);
    await expect(menu.getByRole("button", { name: "Light" })).toHaveAttribute("aria-pressed", "true");

    await page.reload();
    await expect(html).not.toHaveClass(/\bdark\b/);
  });
});

test.describe("mobile menu", () => {
  test("opens, navigates, and closes", async ({ page, isMobile }) => {
    test.skip(!isMobile, "the menu only exists below md");
    await page.goto("/");

    const toggle = page.getByRole("button", { name: "Open menu" });
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await toggle.click();

    const menu = page.locator("#mobile-menu");
    await expect(menu).toBeVisible();
    await expect(page.getByRole("button", { name: "Close menu" })).toHaveAttribute("aria-expanded", "true");

    await menu.getByRole("link", { name: "Contact" }).click();
    await expect(page).toHaveURL(/\/contact$/);
    await expect(page.getByRole("heading", { name: "Get In Touch" })).toBeVisible();
    await expect(menu).toBeHidden();
    await expect(page.getByRole("button", { name: "Open menu" })).toHaveAttribute("aria-expanded", "false");
  });
});
