import { expect, test } from "@playwright/test";
import {
  expectNoAxeViolations,
  failLogins,
  logIn,
  PASSWORD,
  signUp,
  uniqueEmail,
  verifiedAccount,
} from "./accounts.ts";

test("a wrong password shows the server's message beside the password field", async ({
  page,
  request,
}) => {
  const email = uniqueEmail("wrong-password");
  await verifiedAccount(request, email);
  await page.goto("/account/login");

  await logIn(page, email, "not-the-password");

  const password = page.getByLabel("Password");
  await expect(password).toHaveAttribute("aria-invalid", "true");
  await expect(password).toHaveAccessibleDescription(
    "The email address and/or password you specified are not correct.",
  );
  await expect(password).toBeFocused();
  await expect(page.getByRole("alert")).toHaveText(
    "The email address and/or password you specified are not correct.",
  );
  await expectNoAxeViolations(page);
});

test("five wrong passwords lock the account, even for the right one", async ({ page, request }) => {
  const email = uniqueEmail("locked");
  await verifiedAccount(request, email);
  await failLogins(request, email, 5);
  await page.goto("/account/login");

  await logIn(page, email);

  await expect(page.getByRole("alert")).toHaveText(
    "Too many failed login attempts. Try again later.",
  );
  await expect(page).toHaveURL("/account/login");
});

test("logs in and out by keyboard alone", async ({ page, request }) => {
  const email = uniqueEmail("keyboard");
  await verifiedAccount(request, email);
  await page.goto("/account/login");
  await expectNoAxeViolations(page);

  await page.keyboard.press("Tab");
  await expect(page.getByLabel("Email")).toBeFocused();
  await page.keyboard.type(email);
  await page.keyboard.press("Tab");
  await expect(page.getByLabel("Password")).toBeFocused();
  await page.keyboard.type(PASSWORD);
  await page.keyboard.press("Enter");

  await expect(page).toHaveURL("/dashboard");
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeFocused();
  await expect(page.getByText(`Signed in as ${email}`)).toBeVisible();
  await expect(page.getByTestId("route-announcer")).toHaveText("Dashboard");
  await expectNoAxeViolations(page);

  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Log out" })).toBeFocused();
  await page.keyboard.press("Enter");

  await expect(page).toHaveURL("/account/login");
  await expect(page.getByRole("heading", { name: "Log in" })).toBeFocused();
  await page.goto("/dashboard");
  await expect(page).toHaveURL("/account/login?redirect=%2Fdashboard");
});

test("offline shows the banner and disables submit", async ({ page, context }) => {
  await page.goto("/account/login");

  await context.setOffline(true);

  await expect(page.getByRole("status")).toHaveText(
    "You are offline. Log in once your connection is back.",
  );
  await expect(page.getByRole("button", { name: "Log in" })).toBeDisabled();
  await context.setOffline(false);
  await expect(page.getByRole("button", { name: "Log in" })).toBeEnabled();
});

test("an expired session returns to the same route after login", async ({
  page,
  context,
  request,
}) => {
  const email = uniqueEmail("expired");
  await verifiedAccount(request, email);
  await page.goto("/account/login");
  await logIn(page, email);
  await expect(page).toHaveURL("/dashboard");

  await context.clearCookies({ name: "sessionid" });
  await page.goto("/dashboard?from=expired");

  await expect(page).toHaveURL(/^[^?]*\/account\/login\?redirect=/);
  await logIn(page, email);
  await expect(page).toHaveURL("/dashboard?from=expired");
});

test("a login link that points off the site lands on the dashboard", async ({ page, request }) => {
  const email = uniqueEmail("off-site");
  await verifiedAccount(request, email);
  await page.goto("/account/login?redirect=https://evil.example/");

  await logIn(page, email);

  await expect(page).toHaveURL("/dashboard");
});

test("an unverified email is told to verify first", async ({ page, request }) => {
  const email = uniqueEmail("unverified");
  await signUp(request, email);
  await page.goto("/account/login");

  await logIn(page, email);

  await expect(page.getByRole("alert")).toHaveText(
    "Verify your email address first, using the link we emailed you.",
  );
});

test("an unreachable server keeps the form and says so", async ({ page }) => {
  await page.goto("/account/login");
  await page.route("**/_allauth/**", (route) => route.abort());

  await logIn(page, "ana@example.com");

  await expect(page.getByRole("alert")).toHaveText("Could not reach the server. Try again.");
  await expect(page.getByLabel("Email")).toHaveValue("ana@example.com");
});

test("a failed logout says so and stays signed in", async ({ page, request }) => {
  const email = uniqueEmail("failed-logout");
  await verifiedAccount(request, email);
  await page.goto("/account/login");
  await logIn(page, email);
  await expect(page).toHaveURL("/dashboard");
  await page.route("**/_allauth/browser/v1/auth/session", (route) => route.abort());

  await page.getByRole("button", { name: "Log out" }).click();

  await expect(page.getByRole("alert")).toHaveText("Could not reach the server. Try again.");
  await expect(page).toHaveURL("/dashboard");
});
