import { expect, test } from "@playwright/test";
import { signInToDemoClinic } from "./accounts.ts";

const SCREENS = "../docs/screens";

test("saves the screens the README shows", async ({ page, request }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await signInToDemoClinic(page, request, "screens");
  await expect(page.getByRole("table").getByRole("row").nth(1)).toBeVisible();
  await page.screenshot({ path: `${SCREENS}/dashboard.png` });

  await page.getByRole("link", { name: /^Expiring/ }).click();
  await expect(page).toHaveURL("/dashboard?status=expiring");
  await expect(
    page.getByRole("table").getByRole("cell", { name: "Valid", exact: true }),
  ).toHaveCount(0);
  await page.screenshot({ path: `${SCREENS}/dashboard-expiring.png` });

  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: `${SCREENS}/dashboard-390.png` });

  await page.setViewportSize({ width: 1280, height: 900 });
  await page.getByRole("link", { name: "Staff" }).click();
  await expect(page.getByRole("columnheader", { name: "Job title" })).toBeVisible();
  await page.screenshot({ path: `${SCREENS}/staff.png` });
});
