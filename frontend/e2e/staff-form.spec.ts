import { expect, type Page, test } from "@playwright/test";
import { expectNoAxeViolations, logIn, uniqueEmail, verifiedAccount } from "./accounts.ts";

async function clinicAdmin(page: Page, request: Parameters<typeof verifiedAccount>[0]) {
  const email = uniqueEmail("staff-admin");
  await verifiedAccount(request, email);
  await page.goto("/account/login");
  await logIn(page, email);
  await expect(page).toHaveURL("/dashboard");
  await page.goto("/onboarding");
  await page.getByLabel("Clinic name").fill("Northside Clinic");
  await page.getByRole("button", { name: "Create clinic" }).click();
  await expect(page).toHaveURL("/staff");
}

async function addStaff(page: Page, email: string): Promise<void> {
  await page.getByLabel("Full name").fill("Ana Diaz");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Job title").fill("Nurse");
  await page.getByRole("button", { name: "Add staff member" }).click();
}

test("an admin adds a staff member by keyboard and sees them in the list", async ({
  page,
  request,
}) => {
  await clinicAdmin(page, request);
  await expect(page.getByRole("heading", { name: "Staff" })).toBeFocused();

  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Add a staff member" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "Add a staff member" })).toBeFocused();
  await expectNoAxeViolations(page);
  await page.keyboard.press("Tab");
  await page.keyboard.type("Ana Diaz");
  await page.keyboard.press("Tab");
  await page.keyboard.type("ana@example.com");
  await page.keyboard.press("Tab");
  await page.keyboard.type("Nurse");
  await page.keyboard.press("Enter");

  await expect(page).toHaveURL("/staff");
  await expect(page.getByRole("heading", { name: "Staff" })).toBeFocused();
  await expect(page.getByRole("row").nth(1)).toContainText("Ana Diaz");
});

test("a duplicate email shows the server's message beside the field", async ({ page, request }) => {
  await clinicAdmin(page, request);
  await page.goto("/staff/new");
  await addStaff(page, "ana@example.com");
  await expect(page).toHaveURL("/staff");
  await page.goto("/staff/new");

  await addStaff(page, "Ana@Example.com");

  const email = page.getByLabel("Email");
  await expect(email).toHaveAttribute("aria-invalid", "true");
  await expect(email).toHaveAccessibleDescription(
    "A staff member with this email already exists in this clinic.",
  );
  await expect(email).toBeFocused();
  await expect(page.getByRole("alert")).toHaveText(
    "A staff member with this email already exists in this clinic.",
  );
  await expectNoAxeViolations(page);
});

test("offline shows the banner and disables adding staff", async ({ page, context, request }) => {
  await clinicAdmin(page, request);
  await page.goto("/staff/new");
  await expect(page.getByRole("button", { name: "Add staff member" })).toBeEnabled();

  await context.setOffline(true);

  await expect(
    page.getByText("You are offline. Add the staff member once your connection is back."),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "Add staff member" })).toBeDisabled();
});

test("an unreachable server keeps the staff form and says so", async ({ page, request }) => {
  await clinicAdmin(page, request);
  await page.goto("/staff/new");
  await expect(page.getByRole("button", { name: "Add staff member" })).toBeEnabled();
  await page.route("**/api/organizations/*/staff", (route) => route.abort());

  await addStaff(page, "ana@example.com");

  await expect(page.getByRole("alert")).toHaveText("Could not reach the server. Try again.");
  await expect(page.getByLabel("Full name")).toHaveValue("Ana Diaz");
});

test("a refused write says only an admin can add staff", async ({ page, request }) => {
  await clinicAdmin(page, request);
  await page.goto("/staff/new");
  await expect(page.getByRole("button", { name: "Add staff member" })).toBeEnabled();
  await page.route("**/api/organizations/*/staff", (route) =>
    route.fulfill({
      status: 403,
      json: { detail: "Only an admin of this clinic can do that." },
    }),
  );

  await addStaff(page, "ana@example.com");

  await expect(page.getByRole("alert")).toHaveText("Only an admin of this clinic can do that.");
});

test("a clinic that is no longer available says so", async ({ page, request }) => {
  await clinicAdmin(page, request);
  await page.goto("/staff/new");
  await expect(page.getByRole("button", { name: "Add staff member" })).toBeEnabled();
  await page.route("**/api/organizations/*/staff", (route) =>
    route.fulfill({ status: 404, json: { detail: "Not Found" } }),
  );

  await addStaff(page, "ana@example.com");

  await expect(page.getByRole("alert")).toHaveText("This clinic is no longer available to you.");
});
