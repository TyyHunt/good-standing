import { expect, test } from "@playwright/test";
import {
  expectNoAxeViolations,
  logIn,
  signInToDemoClinic,
  uniqueEmail,
  verifiedAccount,
} from "./accounts.ts";

const CREDENTIALS = "**/api/organizations/*/credentials*";

test("the expiring filter shows only expiring credentials and says how many", async ({
  page,
  request,
}) => {
  await signInToDemoClinic(page, request, "expiring-filter");
  const filter = page.getByRole("link", { name: /^Expiring/ });
  const count = Number((await filter.textContent())?.match(/\d+/)?.[0]);

  await filter.click();

  await expect(page).toHaveURL("/dashboard?status=expiring");
  await expect(filter).toHaveAttribute("aria-current", "page");
  const table = page.getByRole("table");
  await expect(table.getByRole("row")).toHaveCount(count + 1);
  await expect(table.getByRole("cell", { name: "Expiring", exact: true })).toHaveCount(count);
});

test("the filter and the table work by keyboard", async ({ page, request }) => {
  await signInToDemoClinic(page, request, "keyboard-dashboard");
  await expectNoAxeViolations(page);

  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Staff" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: /^All/ })).toBeFocused();
  for (let step = 0; step < 3; step += 1) {
    await page.keyboard.press("Tab");
  }
  const expired = page.getByRole("link", { name: /^Expired/ });
  await expect(expired).toBeFocused();
  await page.keyboard.press("Enter");

  await expect(page).toHaveURL("/dashboard?status=expired");
  await expect(expired).toHaveAttribute("aria-current", "page");
  await expect(expired).toBeFocused();
  await expect(
    page.getByRole("table").getByRole("cell", { name: "Expired", exact: true }).first(),
  ).toBeVisible();
  await expectNoAxeViolations(page);
});

test("a clinic with no credentials says so, and an empty filter offers to clear it", async ({
  page,
  request,
}) => {
  const email = uniqueEmail("empty-dashboard");
  await verifiedAccount(request, email);
  await page.goto("/account/login");
  await logIn(page, email);
  await expect(page).toHaveURL("/dashboard");
  await page.goto("/onboarding");
  await page.getByLabel("Clinic name").fill("Northside Clinic");
  await page.getByRole("button", { name: "Create clinic" }).click();
  await expect(page).toHaveURL("/staff");

  await page.goto("/dashboard");
  await expect(page.getByText("No credentials yet.")).toBeVisible();
  await page.goto("/dashboard?status=expired");
  await expect(page.getByText("No expired credentials.")).toBeVisible();
  await page.getByRole("link", { name: "Clear filter" }).click();

  await expect(page).toHaveURL("/dashboard");
  await expect(page.getByText("No credentials yet.")).toBeVisible();
  await expectNoAxeViolations(page);
});

test("an unreachable server on the dashboard offers to try again", async ({ page, request }) => {
  await page.route(CREDENTIALS, (route) => route.abort());
  await signInToDemoClinic(page, request, "dashboard-unreachable");

  await expect(page.getByRole("alert")).toHaveText("Could not load the credentials.");
  await page.unroute(CREDENTIALS);
  await page.getByRole("button", { name: "Try again" }).click();

  await expect(page.getByRole("table").getByRole("row").nth(1)).toBeVisible();
});

test("offline shows a banner over the last loaded list", async ({ page, context, request }) => {
  await signInToDemoClinic(page, request, "dashboard-offline");
  await expect(page.getByRole("table").getByRole("row").nth(1)).toBeVisible();

  await context.setOffline(true);

  const banner = page.getByText("You are offline. The list shows what was last loaded.");
  await expect(banner).toBeVisible();
  await expect(page.getByRole("table")).toBeVisible();
  await context.setOffline(false);
  await expect(banner).toBeHidden();
});
