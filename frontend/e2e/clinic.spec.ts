import { expect, type Page, test } from "@playwright/test";
import {
  expectNoAxeViolations,
  joinDemoClinic,
  logIn,
  uniqueEmail,
  verifiedAccount,
} from "./accounts.ts";

async function signedIn(page: Page, email: string): Promise<void> {
  await page.goto("/account/login");
  await logIn(page, email);
  await expect(page).toHaveURL("/dashboard");
}

test("a user with no clinic names one and lands on its empty staff list, by keyboard", async ({
  page,
  request,
}) => {
  const email = uniqueEmail("onboarding");
  await verifiedAccount(request, email);
  await signedIn(page, email);
  await expect(page.getByText("You have no clinic yet.")).toBeVisible();
  await expectNoAxeViolations(page);

  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Set up your clinic" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "Name your clinic" })).toBeFocused();
  await expectNoAxeViolations(page);
  await page.keyboard.press("Tab");
  await expect(page.getByLabel("Clinic name")).toBeFocused();
  await page.keyboard.type("Northside Clinic");
  await page.keyboard.press("Enter");

  await expect(page).toHaveURL("/staff");
  await expect(page.getByRole("heading", { name: "Staff" })).toBeFocused();
  await expect(page.getByText("Northside Clinic")).toBeVisible();
  await expect(page.getByText("No staff yet.")).toBeVisible();
  await expectNoAxeViolations(page);
});

test("a blank clinic name says what is missing", async ({ page, request }) => {
  const email = uniqueEmail("blank-clinic");
  await verifiedAccount(request, email);
  await signedIn(page, email);
  await page.goto("/onboarding");

  await page.getByRole("button", { name: "Create clinic" }).click();

  const name = page.getByLabel("Clinic name");
  await expect(name).toHaveAttribute("aria-invalid", "true");
  await expect(name).toHaveAccessibleDescription("Enter a name of 1 to 200 characters.");
  await expect(name).toBeFocused();
});

test("offline shows the banner and disables creating a clinic", async ({
  page,
  context,
  request,
}) => {
  const email = uniqueEmail("offline-clinic");
  await verifiedAccount(request, email);
  await signedIn(page, email);
  await page.goto("/onboarding");
  await expect(page.getByRole("button", { name: "Create clinic" })).toBeEnabled();

  await context.setOffline(true);

  await expect(
    page.getByText("You are offline. Create the clinic once your connection is back."),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "Create clinic" })).toBeDisabled();
  await context.setOffline(false);
  await expect(page.getByRole("button", { name: "Create clinic" })).toBeEnabled();
});

test("an unreachable server keeps the clinic form and says so", async ({ page, request }) => {
  const email = uniqueEmail("unreachable-clinic");
  await verifiedAccount(request, email);
  await signedIn(page, email);
  await page.goto("/onboarding");
  await expect(page.getByRole("button", { name: "Create clinic" })).toBeEnabled();
  await page.route("**/api/organizations", (route) => route.abort());

  await page.getByLabel("Clinic name").fill("Northside Clinic");
  await page.getByRole("button", { name: "Create clinic" }).click();

  await expect(page.getByRole("alert")).toHaveText("Could not reach the server. Try again.");
  await expect(page.getByLabel("Clinic name")).toHaveValue("Northside Clinic");
});

test("the staff list shows a clinic's staff by name", async ({ page, request }) => {
  const email = uniqueEmail("demo-staff");
  await verifiedAccount(request, email);
  joinDemoClinic(email);
  await signedIn(page, email);

  await page.getByRole("link", { name: "Staff" }).click();

  await expect(page.getByRole("heading", { name: "Staff" })).toBeFocused();
  await expect(page.getByRole("row").nth(1)).toContainText("Avery Ashford");
  await expectNoAxeViolations(page);
});

test("an unreachable server on the staff list offers to try again", async ({ page, request }) => {
  const email = uniqueEmail("staff-unreachable");
  await verifiedAccount(request, email);
  joinDemoClinic(email);
  await signedIn(page, email);
  await page.route("**/api/organizations/*/staff", (route) => route.abort());

  await page.getByRole("link", { name: "Staff" }).click();

  await expect(page.getByRole("alert")).toHaveText("Could not load the staff list.");
  await page.unroute("**/api/organizations/*/staff");
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByRole("row").nth(1)).toContainText("Avery Ashford");
});

test("a refused clinic that is not about the name says the clinic was not created", async ({
  page,
  request,
}) => {
  const email = uniqueEmail("refused-clinic");
  await verifiedAccount(request, email);
  await signedIn(page, email);
  await page.goto("/onboarding");
  await page.route("**/api/organizations", (route) =>
    route.fulfill({ status: 403, json: { detail: "CSRF check Failed" } }),
  );

  await page.getByLabel("Clinic name").fill("Northside Clinic");
  await page.getByRole("button", { name: "Create clinic" }).click();

  await expect(page.getByRole("alert")).toHaveText("Could not create the clinic. Try again.");
});

test("a user who has a clinic is sent from onboarding to the dashboard", async ({
  page,
  request,
}) => {
  const email = uniqueEmail("has-clinic");
  await verifiedAccount(request, email);
  joinDemoClinic(email);
  await signedIn(page, email);

  await page.goto("/onboarding");

  await expect(page).toHaveURL("/dashboard");
});
