import { expect, test } from "@playwright/test";
import { projects } from "../src/utils/helpers/projectsConfig";

test.describe("home", () => {
  test("renders the landing, tools, and every project card", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByRole("heading", { level: 1, name: "Zach Allen" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "My Tools" })).toBeVisible();

    const section = page.locator("#projects + div");
    await page.locator("#projects").scrollIntoViewIfNeeded();
    // Driven by the config rather than a hardcoded count, so adding a project
    // doesn't break the suite.
    for (const { name } of projects) {
      await expect(section.getByText(name, { exact: true }).first()).toBeAttached();
    }
  });

  test("project modal opens, then closes on Escape and on backdrop click", async ({ page }) => {
    await page.goto("/");
    await page.locator("#projects").scrollIntoViewIfNeeded();

    // The first project sits on top of the desktop fan and is the first
    // carousel slide on mobile, so it's clickable in both layouts.
    const [first] = projects;
    const card = page.locator("#projects + div").getByText(first.name, { exact: true }).first();
    const dialog = page.getByRole("dialog", { name: `${first.name} details` });

    await card.click();
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();

    await card.click();
    await expect(dialog).toBeVisible();
    // The top-left corner is outside the centered panel, so the click lands on
    // the ::backdrop, which the browser reports as a click on the <dialog>.
    await page.mouse.click(4, 4);
    await expect(dialog).toBeHidden();
  });

  test("skip link moves focus to the main content", async ({ page, isMobile }) => {
    test.skip(isMobile, "keyboard navigation");
    await page.goto("/");

    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Skip to content" });
    await expect(skip).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.locator("main#main")).toBeFocused();
  });
});
