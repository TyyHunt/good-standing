import { expect, test } from "@playwright/test";
import { signInToDemoClinic, uniqueEmail } from "./accounts.ts";

const SCREENS = "../docs/screens";

test("saves the screens the README shows", async ({ page, request }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await signInToDemoClinic(page, request, "screens");
  await expect(page.getByRole("table").getByRole("row").nth(1)).toBeVisible();
  await page.screenshot({ path: `${SCREENS}/dashboard.png` });

  await page.getByRole("link", { name: /^Expiring/ }).click();
  await expect(page).toHaveURL("/dashboard?status=expiring");
  await expect(page.getByRole("table", { name: "Expiring credentials" })).toBeVisible();
  await page.screenshot({ path: `${SCREENS}/dashboard-expiring.png` });

  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: `${SCREENS}/dashboard-390.png` });

  await page.setViewportSize({ width: 1280, height: 900 });
  await page.getByRole("link", { name: "Staff" }).click();
  await expect(page.getByRole("columnheader", { name: "Job title" })).toBeVisible();
  await page.screenshot({ path: `${SCREENS}/staff.png` });

  await page.getByRole("link", { name: "Add a staff member" }).click();
  await page.getByLabel("Full name").fill("Robin Reyes");
  await page.getByLabel("Email").fill(uniqueEmail("robin"));
  await page.getByLabel("Job title").fill("Pharmacist");
  await page.getByRole("button", { name: "Add staff member" }).click();
  await page.getByRole("link", { name: "Back to the dashboard" }).click();
  await page.getByRole("link", { name: "Activity" }).click();
  await expect(
    page.getByRole("cell", { name: "Added a staff member: Robin Reyes" }).first(),
  ).toBeVisible();
  await page.screenshot({ path: `${SCREENS}/activity.png` });
});

test("saves the screens of the demo", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/");
  await expect(page.getByRole("button", { name: "View the demo" })).toBeVisible();
  await expect(page.getByTestId("commit")).toBeVisible();
  await page.screenshot({ path: `${SCREENS}/home.png` });

  await page.getByRole("button", { name: "View the demo" }).click();
  await expect(
    page.getByRole("table", { name: "All credentials" }).getByRole("row").nth(1),
  ).toBeVisible();
  await page.screenshot({ path: `${SCREENS}/demo.png` });
});
