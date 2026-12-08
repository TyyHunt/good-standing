import { expect, test } from "@playwright/test";
import { expectNoAxeViolations } from "./accounts.ts";

test("an unknown path shows a not-found page with a way home", async ({ page }) => {
  await page.goto("/no-such-page");

  await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
  await page.getByRole("link", { name: "Go to the home page" }).click();
  await expect(page.getByRole("heading", { name: "Good Standing" })).toBeFocused();
  await expectNoAxeViolations(page);
});

test("an unreachable server shows an error with a way to try again", async ({ page }) => {
  await page.route("**/api/me", (route) => route.abort());
  await page.goto("/dashboard");

  await expect(page.getByRole("heading", { name: "Something went wrong" })).toBeVisible();
  await page.unroute("**/api/me");
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page).toHaveURL("/account/login?redirect=%2Fdashboard");
});

test("trying again after an unreachable server moves focus to the page that loads", async ({
  page,
}) => {
  await page.route("**/_allauth/browser/v1/config", (route) => route.abort());
  await page.goto("/account/signup");
  await expect(page.getByRole("heading", { name: "Something went wrong" })).toBeVisible();
  await page.unroute("**/_allauth/browser/v1/config");

  await page.getByRole("button", { name: "Try again" }).click();

  await expect(page.getByRole("heading", { name: "Sign up" })).toBeFocused();
  await expect(page.getByTestId("route-announcer")).toHaveText("Sign up");
});
