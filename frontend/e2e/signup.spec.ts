import { expect, type Page, test } from "@playwright/test";
import {
  emailedLink,
  expectNoAxeViolations,
  logIn,
  PASSWORD,
  signUp,
  uniqueEmail,
  verifiedAccount,
} from "./accounts.ts";

type Config = { data: { account: { is_open_for_signup: boolean } } };

async function signUpInBrowser(page: Page, email: string, password = PASSWORD): Promise<void> {
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign up" }).click();
}

test("the home page links to sign-up", async ({ page }) => {
  await page.goto("/");

  await page.getByRole("link", { name: "Sign up" }).click();

  await expect(page.getByRole("heading", { name: "Sign up" })).toBeFocused();
});

test("with sign-up closed, the page says Sign-up opens soon and shows no form", async ({
  page,
}) => {
  await page.route("**/_allauth/browser/v1/config", async (route) => {
    const response = await route.fetch();
    const config = (await response.json()) as Config;
    config.data.account.is_open_for_signup = false;
    await route.fulfill({ response, json: config });
  });

  await page.goto("/account/signup");

  await expect(page.getByRole("heading", { name: "Sign-up opens soon" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Sign up" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "log in" })).toBeVisible();
  await expectNoAxeViolations(page);
});

test("a weak password shows every server message beside the password field", async ({ page }) => {
  await page.goto("/account/signup");

  await signUpInBrowser(page, uniqueEmail("weak"), "12345678");

  const password = page.getByLabel("Password");
  await expect(password).toHaveAttribute("aria-invalid", "true");
  await expect(password).toHaveAccessibleDescription(
    "This password is too common. This password is entirely numeric.",
  );
  await expect(password).toBeFocused();
  await expectNoAxeViolations(page);
});

test("offline shows the banner and disables sign-up", async ({ page, context }) => {
  await page.goto("/account/signup");
  await expect(page.getByRole("button", { name: "Sign up" })).toBeEnabled();

  await context.setOffline(true);

  await expect(page.getByRole("status")).toHaveText(
    "You are offline. Sign up once your connection is back.",
  );
  await expect(page.getByRole("button", { name: "Sign up" })).toBeDisabled();
  await context.setOffline(false);
  await expect(page.getByRole("button", { name: "Sign up" })).toBeEnabled();
});

test("an unreachable server keeps the sign-up form and says so", async ({ page }) => {
  await page.goto("/account/signup");
  await expect(page.getByRole("button", { name: "Sign up" })).toBeEnabled();
  await page.route("**/_allauth/browser/v1/auth/signup", (route) => route.abort());

  await signUpInBrowser(page, "ana@example.com");

  await expect(page.getByRole("alert")).toHaveText("Could not reach the server. Try again.");
  await expect(page.getByLabel("Email")).toHaveValue("ana@example.com");
});

test("a new account waits on Check your email and cannot open the dashboard", async ({ page }) => {
  await page.goto("/account/signup");

  await signUpInBrowser(page, uniqueEmail("waiting"));

  await expect(page).toHaveURL("/account/verify-email");
  await expect(page.getByRole("heading", { name: "Check your email" })).toBeFocused();
  await page.goto("/dashboard");
  await expect(page).toHaveURL("/account/login?redirect=%2Fdashboard");
});

test("signs up, opens the emailed link and lands signed in, by keyboard alone", {
  tag: "@smoke",
}, async ({ page, request }) => {
  const email = uniqueEmail("journey");
  await page.goto("/account/signup");
  await expect(page.getByRole("heading", { name: "Sign up" })).toBeVisible();
  await expectNoAxeViolations(page);

  await page.keyboard.press("Tab");
  await expect(page.getByLabel("Email")).toBeFocused();
  await page.keyboard.type(email);
  await page.keyboard.press("Tab");
  await expect(page.getByLabel("Password")).toBeFocused();
  await page.keyboard.type(PASSWORD);
  await page.keyboard.press("Enter");

  await expect(page.getByRole("heading", { name: "Check your email" })).toBeFocused();
  await expectNoAxeViolations(page);

  await page.goto(await emailedLink(request, email));
  await expect(page.getByText(`Confirm ${email} to finish signing up.`)).toBeVisible();
  await expectNoAxeViolations(page);
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Confirm email" })).toBeFocused();
  await page.keyboard.press("Enter");

  await expect(page).toHaveURL("/dashboard");
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeFocused();
  await expect(page.getByText(`Signed in as ${email}`)).toBeVisible();
});

test("a used link says it has expired and offers login", async ({ page, request }) => {
  const link = await verifiedAccount(request, uniqueEmail("used-link"));

  await page.goto(link);

  await expect(page.getByRole("heading", { name: "This link has expired" })).toBeVisible();
  await expectNoAxeViolations(page);
  await page.getByRole("link", { name: "Log in" }).click();
  await expect(page).toHaveURL("/account/login");
});

test("a link opened in another browser confirms the email and asks to log in", async ({
  page,
  request,
}) => {
  const email = uniqueEmail("other-browser");
  await signUp(request, email);
  await page.goto(await emailedLink(request, email));

  await page.getByRole("button", { name: "Confirm email" }).click();

  await expect(page).toHaveURL("/account/login");
  await expect(page.getByRole("heading", { name: "Log in" })).toBeFocused();
  await logIn(page, email);
  await expect(page).toHaveURL("/dashboard");
});

test("an unreachable server on confirm says so and keeps the button", async ({ page, request }) => {
  const email = uniqueEmail("confirm-unreachable");
  await signUp(request, email);
  await page.goto(await emailedLink(request, email));
  await expect(page.getByRole("button", { name: "Confirm email" })).toBeEnabled();
  await page.route("**/_allauth/browser/v1/auth/email/verify", (route) => route.abort());

  await page.getByRole("button", { name: "Confirm email" }).click();

  await expect(page.getByRole("alert")).toHaveText("Could not reach the server. Try again.");
  await expect(page.getByRole("button", { name: "Confirm email" })).toBeEnabled();
});
