import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

/*
 * axe on every route, in both themes, at both viewports (via the two
 * projects). The theme is seeded through localStorage before any page script
 * runs, which is exactly what the pre-paint theme script reads.
 */
const routes = ["/", "/contact"];
const themes = ["light", "dark"] as const;

for (const route of routes) {
  for (const theme of themes) {
    test(`axe: ${route} in ${theme} mode has no violations`, async ({ page }) => {
      await page.addInitScript((value) => localStorage.setItem("theme", value), theme);
      // Settle animations so contrast is measured on final colors, not
      // mid-fade.
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(route);
      await expect(page.locator("main#main")).toBeVisible();

      const { violations } = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .analyze();

      // Compact summary, so a failure says what and where without a dump.
      const summary = violations.map(({ id, impact, nodes }) => ({
        id,
        impact,
        targets: nodes.map((node) => node.target.join(" ")),
      }));
      expect(summary).toEqual([]);
    });
  }
}
