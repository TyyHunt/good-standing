import { expect, type Page, test } from "@playwright/test";
import {
  emailedLink,
  expectNoAxeViolations,
  logIn,
  requestPasswordReset,
  resetPassword,
  uniqueEmail,
  verifiedAccount,
} from "./accounts.ts";

const NEW_PASSWORD = "a-new-horse-battery-staple";
const SENT = "If an account uses that address, we sent it a link to reset the password.";

async function setNewPassword(page: Page, password: string): Promise<void> {
  await page.getByLabel("New password").fill(password);
  await page.getByRole("button", { name: "Set password" }).click();
}

test("an expired reset link shows its message and a way to request a new one", async ({
  page,
  request,
}) => {
  const email = uniqueEmail("used-reset");
  await verifiedAccount(request, email);
  const link = await requestPasswordReset(request, email);
  await resetPassword(request, link, NEW_PASSWORD);

  await page.goto(link);

  await expect(page.getByRole("heading", { name: "This link has expired" })).toBeVisible();
  await expectNoAxeViolations(page);
  await page.getByRole("link", { name: "Request a new link" }).click();
  await expect(page.getByRole("heading", { name: "Reset your password" })).toBeFocused();
});

test("a weak new password shows every server message beside the field", async ({
  page,
  request,
}) => {
  const email = uniqueEmail("weak-reset");
  await verifiedAccount(request, email);
  await page.goto(await requestPasswordReset(request, email));

  await setNewPassword(page, "12345678");

  const password = page.getByLabel("New password");
  await expect(password).toHaveAttribute("aria-invalid", "true");
  await expect(password).toHaveAccessibleDescription(
    "This password is too common. This password is entirely numeric.",
  );
  await expect(password).toBeFocused();
  await expectNoAxeViolations(page);
});

test("resets a password through the emailed link by keyboard, then logs in with the new one", async ({
  page,
  request,
}) => {
  const email = uniqueEmail("reset");
  await verifiedAccount(request, email);
  await page.goto("/account/password/reset");
  await expectNoAxeViolations(page);

  await page.keyboard.press("Tab");
  await expect(page.getByLabel("Email")).toBeFocused();
  await page.keyboard.type(email);
  await page.keyboard.press("Enter");
  await expect(page.getByRole("status")).toHaveText(SENT);

  await page.goto(await emailedLink(request, email, "/account/password/reset/key/"));
  await expect(page.getByRole("heading", { name: "Choose a new password" })).toBeVisible();
  await expectNoAxeViolations(page);
  await page.keyboard.press("Tab");
  await expect(page.getByLabel("New password")).toBeFocused();
  await page.keyboard.type(NEW_PASSWORD);
  await page.keyboard.press("Enter");

  await expect(page).toHaveURL("/account/login");
  await expect(page.getByRole("heading", { name: "Log in" })).toBeFocused();
  await logIn(page, email, NEW_PASSWORD);
  await expect(page).toHaveURL("/dashboard");
});

test("the request screen answers the same for an unknown address", async ({ page }) => {
  await page.goto("/account/password/reset");

  await page.getByLabel("Email").fill(uniqueEmail("nobody"));
  await page.getByRole("button", { name: "Email me a link" }).click();

  await expect(page.getByRole("status")).toHaveText(SENT);
});

test("a sixth request in a minute says to wait", async ({ page }) => {
  await page.goto("/account/password/reset");
  await page.getByLabel("Email").fill(uniqueEmail("many-requests"));

  for (let request = 0; request < 5; request += 1) {
    await page.getByRole("button", { name: "Email me a link" }).click();
    await expect(page.getByRole("status")).toHaveText(SENT);
  }
  await page.getByRole("button", { name: "Email me a link" }).click();

  await expect(page.getByRole("alert")).toHaveText(
    "Too many attempts. Wait a minute and try again.",
  );
});

test("offline shows the banner and disables the request", async ({ page, context }) => {
  await page.goto("/account/password/reset");
  await expect(page.getByRole("button", { name: "Email me a link" })).toBeEnabled();

  await context.setOffline(true);

  await expect(
    page.getByText("You are offline. Request a link once your connection is back."),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "Email me a link" })).toBeDisabled();
  await context.setOffline(false);
  await expect(page.getByRole("button", { name: "Email me a link" })).toBeEnabled();
});

test("an unreachable server keeps the request form and says so", async ({ page }) => {
  await page.goto("/account/password/reset");
  await expect(page.getByRole("button", { name: "Email me a link" })).toBeEnabled();
  await page.route("**/_allauth/browser/v1/auth/password/request", (route) => route.abort());

  await page.getByLabel("Email").fill("ana@example.com");
  await page.getByRole("button", { name: "Email me a link" }).click();

  await expect(page.getByRole("alert")).toHaveText("Could not reach the server. Try again.");
  await expect(page.getByLabel("Email")).toHaveValue("ana@example.com");
});

test("an unreachable server on the new password says so and keeps the form", async ({
  page,
  request,
}) => {
  const email = uniqueEmail("reset-unreachable");
  await verifiedAccount(request, email);
  await page.goto(await requestPasswordReset(request, email));
  await expect(page.getByRole("button", { name: "Set password" })).toBeEnabled();
  await page.route("**/_allauth/browser/v1/auth/password/reset", (route) => route.abort());

  await setNewPassword(page, NEW_PASSWORD);

  await expect(page.getByRole("alert")).toHaveText("Could not reach the server. Try again.");
  await expect(page.getByRole("button", { name: "Set password" })).toBeEnabled();
});

test("the login screen links to password reset", async ({ page }) => {
  await page.goto("/account/login");

  await page.getByRole("link", { name: "Forgot your password?" }).click();

  await expect(page.getByRole("heading", { name: "Reset your password" })).toBeFocused();
});
