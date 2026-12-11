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
  const table = page.getByRole("table", { name: "Expiring credentials" });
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
  await expect(page.getByRole("link", { name: "Activity" })).toBeFocused();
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
  const table = page.getByRole("table", { name: "Expired credentials" });
  await expect(table.getByRole("cell", { name: "Expired", exact: true }).first()).toBeVisible();
  await expect(table.getByRole("cell", { name: "Valid", exact: true })).toHaveCount(0);
  await expect(table.getByRole("cell", { name: "Expiring", exact: true })).toHaveCount(0);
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

test("only the chosen filter is marked as the current one", async ({ page, request }) => {
  await signInToDemoClinic(page, request, "current-filter");

  await page.getByRole("link", { name: /^Expired/ }).click();

  await expect(page.getByRole("link", { name: /^Expired/ })).toHaveAttribute(
    "aria-current",
    "page",
  );
  await expect(page.getByRole("link", { name: /^All/ })).not.toHaveAttribute(
    "aria-current",
    "page",
  );
});

test("changing the filter says it is loading the new one", async ({ page, request }) => {
  await signInToDemoClinic(page, request, "filter-loading");
  await expect(page.getByRole("table").getByRole("row").nth(1)).toBeVisible();
  await page.route(CREDENTIALS, async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 1500));
    await route.continue();
  });

  await page.getByRole("link", { name: /^Expired/ }).click();

  await expect(page.getByRole("status")).toHaveText("Loading expired credentials");
  await expect(page.getByRole("table")).toHaveCount(0);
  await expect(page.getByRole("table")).toBeVisible();
});

test("a session that ends while the dashboard is open goes to login", async ({
  page,
  context,
  request,
}) => {
  await signInToDemoClinic(page, request, "session-ends");
  await expect(page.getByRole("table").getByRole("row").nth(1)).toBeVisible();
  await context.clearCookies({ name: "sessionid" });

  await page.evaluate('window.dispatchEvent(new Event("visibilitychange"))');

  await expect(page).toHaveURL(/\/account\/login\?redirect=/);
});

test("trying again keeps focus on the credentials", async ({ page, request }) => {
  await page.route(CREDENTIALS, (route) => route.abort());
  await signInToDemoClinic(page, request, "focus-retry");
  await expect(page.getByRole("alert")).toHaveText("Could not load the credentials.");
  await page.unroute(CREDENTIALS);

  await page.getByRole("button", { name: "Try again" }).focus();
  await page.keyboard.press("Enter");

  await expect(page.getByRole("region", { name: "Credentials" })).toBeFocused();
  await expect(page.getByRole("table").getByRole("row").nth(1)).toBeVisible();
});

test("the dashboard passes axe at 390 pixels wide", async ({ page, request }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await signInToDemoClinic(page, request, "narrow-dashboard");
  await expect(page.getByRole("table").getByRole("row").nth(1)).toBeVisible();

  await expectNoAxeViolations(page);
});
