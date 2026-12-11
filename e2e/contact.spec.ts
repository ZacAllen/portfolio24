import { expect, test, type Page } from "@playwright/test";
import { MOCK_EMAILJS_URL } from "./ports";

interface EmailjsRequest {
  service_id: string;
  template_id: string;
  user_id: string;
  accessToken: string;
  template_params: { from_name: string; reply_to: string; message: string };
}

/** Requests the mock received whose message carries this test's token. */
const sentWith = async (token: string): Promise<EmailjsRequest[]> => {
  const response = await fetch(`${MOCK_EMAILJS_URL}/__requests`);
  const all = (await response.json()) as EmailjsRequest[];
  return all.filter((request) => request.template_params.message.includes(token));
};

/*
 * Scoped to the form: Next injects its own role="alert" route announcer
 * (#__next-route-announcer__), so an unscoped getByRole("alert") is ambiguous.
 */
const form = (page: Page) => page.locator("form");

const fillForm = async (page: Page, message: string) => {
  await page.getByLabel("Full Name").fill("Test Person");
  await page.getByLabel("Email Address").fill("test@example.com");
  await page.getByLabel("Message").fill(message);
};

// Unique per test and per project, since both projects share one mock.
const tokenFor = (title: string, project: string) => `[${project}:${title}:${Date.now()}]`;

test.describe("contact form", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/contact");
  });

  test("shows inline errors on an empty submit and focuses the first field", async ({ page }) => {
    await page.getByRole("button", { name: "Submit" }).click();

    await expect(page.getByText("Please enter your name.")).toBeVisible();
    await expect(page.getByText("Please enter your email.")).toBeVisible();
    await expect(page.getByText("Please enter a message.")).toBeVisible();
    await expect(page.getByLabel("Full Name")).toBeFocused();
    await expect(page.getByLabel("Full Name")).toHaveAttribute("aria-invalid", "true");
  });

  test("rejects a malformed email without sending", async ({ page }, testInfo) => {
    const token = tokenFor("bad-email", testInfo.project.name);
    await fillForm(page, `hello ${token}`);
    await page.getByLabel("Email Address").fill("not-an-email");
    await page.getByRole("button", { name: "Submit" }).click();

    await expect(page.getByText("Please enter a valid email address.")).toBeVisible();
    await expect(page.getByLabel("Email Address")).toBeFocused();
    expect(await sentWith(token)).toHaveLength(0);
  });

  test("sends a valid message through the server action", async ({ page }, testInfo) => {
    const token = tokenFor("happy", testInfo.project.name);
    await fillForm(page, `  Hello there ${token}  `);
    await page.getByRole("button", { name: "Submit" }).click();

    await expect(form(page).getByRole("status")).toHaveText("Message sent! I'll get back to you soon.");
    // React resets an action form after success.
    await expect(page.getByLabel("Message")).toHaveValue("");

    const [request] = await sentWith(token);
    expect(request).toBeDefined();
    expect(request.service_id).toBe("test_service");
    expect(request.template_id).toBe("test_template");
    expect(request.accessToken).toBe("test_private");
    // Trimmed by the schema before sending.
    expect(request.template_params).toEqual({
      from_name: "Test Person",
      reply_to: "test@example.com",
      message: `Hello there ${token}`,
    });
  });

  test("reports a send failure inline and keeps the input", async ({ page }, testInfo) => {
    const token = tokenFor("fail", testInfo.project.name);
    const message = `please [fail] ${token}`;
    await fillForm(page, message);
    await page.getByRole("button", { name: "Submit" }).click();

    await expect(form(page).getByRole("alert")).toContainText("couldn't be sent");
    await expect(page.getByLabel("Message")).toHaveValue(message);
    expect(await sentWith(token)).toHaveLength(1);
  });

  test("drops honeypot submissions without sending", async ({ page }, testInfo) => {
    const token = tokenFor("honeypot", testInfo.project.name);
    await fillForm(page, `buy now ${token}`);
    // Off-screen and aria-hidden, so a person never fills it; a bot would.
    await page.locator("#company").fill("Acme", { force: true });
    await page.getByRole("button", { name: "Submit" }).click();

    await expect(form(page).getByRole("status")).toHaveText("Message sent!");
    expect(await sentWith(token)).toHaveLength(0);
  });
});
