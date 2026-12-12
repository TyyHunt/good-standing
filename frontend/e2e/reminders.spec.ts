import { expect, test } from "@playwright/test";
import { logIn, messagesTo, uniqueEmail, verifiedAccount } from "./accounts.ts";

const FIRST_REMINDER_MS = 180_000;
const ONE_MORE_TICK_MS = 75_000;

function inDays(days: number): string {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

test("a credential expiring inside 30 days reaches the admin's inbox once", {
  tag: "@smoke",
}, async ({ page, request }) => {
  test.setTimeout(FIRST_REMINDER_MS + ONE_MORE_TICK_MS + 60_000);
  const email = uniqueEmail("reminder");
  await verifiedAccount(request, email);
  await page.goto("/account/login");
  await logIn(page, email);
  await expect(page).toHaveURL("/dashboard");

  await page.goto("/onboarding");
  await page.getByLabel("Clinic name").fill("Lakeside Clinic");
  await page.getByRole("button", { name: "Create clinic" }).click();
  await expect(page).toHaveURL("/staff");

  await page.goto("/staff/new");
  await page.getByLabel("Full name").fill("Sam Ortiz");
  await page.getByLabel("Email").fill(uniqueEmail("sam"));
  await page.getByLabel("Job title").fill("Pharmacist");
  await page.getByRole("button", { name: "Add staff member" }).click();
  await expect(page).toHaveURL("/staff");

  await page.goto("/credentials/new");
  await page.getByLabel("Staff member").selectOption({ label: "Sam Ortiz" });
  await page.getByLabel("Credential type").selectOption({ label: "Basic Life Support" });
  await page.getByLabel("Issued on").fill(inDays(-700));
  await page.getByLabel("Expires on").fill(inDays(20));
  await page.getByRole("button", { name: "Add credential" }).click();
  await expect(page).toHaveURL("/dashboard");

  const subject = `Sam Ortiz's Basic Life Support expires on ${inDays(20)}`;
  await expect
    .poll(() => messagesTo(request, email, subject), {
      timeout: FIRST_REMINDER_MS,
      intervals: [5_000],
    })
    .toBe(1);
  await page.waitForTimeout(ONE_MORE_TICK_MS);
  expect(await messagesTo(request, email, subject)).toBe(1);
});
