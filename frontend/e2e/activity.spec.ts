import { expect, test } from "@playwright/test";
import {
  expectNoAxeViolations,
  signInAsDemoViewer,
  signInToDemoClinic,
  uniqueEmail,
} from "./accounts.ts";

test("an admin reaches the activity page by keyboard and sees their change", async ({
  page,
  request,
}) => {
  const admin = await signInToDemoClinic(page, request, "activity");
  await page.goto("/staff/new");
  await page.getByLabel("Full name").fill("Robin Reyes");
  await page.getByLabel("Email").fill(uniqueEmail("robin"));
  await page.getByLabel("Job title").fill("Pharmacist");
  await page.getByRole("button", { name: "Add staff member" }).click();
  await expect(page).toHaveURL("/staff");

  await page.getByRole("link", { name: "Back to the dashboard" }).press("Enter");
  await page.getByRole("link", { name: "Staff", exact: true }).focus();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Activity" })).toBeFocused();
  await page.keyboard.press("Enter");

  await expect(page.getByRole("heading", { name: "Activity" })).toBeFocused();
  const row = page.getByRole("row").filter({ hasText: admin });
  await expect(row.filter({ hasText: "Added a staff member: Robin Reyes" })).toHaveCount(1);
  await expectNoAxeViolations(page);
});

test("the activity page says when there is nothing yet and when it cannot load", async ({
  page,
}) => {
  await signInAsDemoViewer(page);
  await page.route("**/api/organizations/*/activity", (route) => route.fulfill({ json: [] }));
  await page.goto("/activity");
  await expect(page.getByText("No activity yet.")).toBeVisible();

  await page.unroute("**/api/organizations/*/activity");
  await page.route("**/api/organizations/*/activity", (route) => route.abort());
  await page.reload();
  await expect(page.getByRole("alert")).toHaveText("Could not load the activity.");
  await page.unroute("**/api/organizations/*/activity");
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByRole("alert")).toHaveCount(0);
  await expectNoAxeViolations(page);
});

test("offline keeps what was loaded and says so", async ({ page, context }) => {
  await signInAsDemoViewer(page);
  await page.goto("/activity");
  await expect(page.getByRole("heading", { name: "Activity" })).toBeVisible();

  await context.setOffline(true);

  await expect(
    page.getByText("You are offline. The list shows what was last loaded."),
  ).toBeVisible();
  await context.setOffline(false);
});
