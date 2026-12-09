import { expect, type Page, test } from "@playwright/test";
import { expectNoAxeViolations, signInAsDemoViewer, signInToDemoClinic } from "./accounts.ts";

const ADMIN_ONLY = "Only an admin of this clinic can do that.";

async function apiGet<T>(page: Page, path: string): Promise<T> {
  return (await (await page.request.get(path)).json()) as T;
}

async function demoClinic(page: Page): Promise<string> {
  const me = await apiGet<{ organizations: { id: number }[] }>(page, "/api/me");
  return `/api/organizations/${me.organizations[0]?.id}`;
}

test("a viewer sees no write control", async ({ page }) => {
  await signInAsDemoViewer(page);

  await expect(page.getByRole("table", { name: "All credentials" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Add a credential" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: /^(Edit|Renew) / })).toHaveCount(0);
  await expect(page.getByRole("columnheader", { name: "Actions" })).toHaveCount(0);
  await expect(
    page.getByText("Read-only: you can view this clinic but not change it."),
  ).toBeVisible();
  await expectNoAxeViolations(page);

  await page.getByRole("link", { name: "Staff", exact: true }).click();
  await expect(page.getByRole("table", { name: /^Staff at / })).toBeVisible();
  await expect(page.getByRole("link", { name: "Add a staff member" })).toHaveCount(0);
  await expectNoAxeViolations(page);
});

test("a hand-made POST from the viewer's session still gets 403", async ({ page, context }) => {
  await signInAsDemoViewer(page);
  const clinic = await demoClinic(page);
  const token = (await context.cookies()).find((cookie) => cookie.name === "csrftoken")?.value;

  const response = await page.request.post(`${clinic}/staff`, {
    data: { full_name: "Robin Reyes", email: "robin@example.com" },
    headers: { "X-CSRFToken": token ?? "" },
  });

  expect(response.status()).toBe(403);
  expect(await response.json()).toEqual({ detail: ADMIN_ONLY });
});

test("a viewer who opens a form by its address is told only an admin can", async ({ page }) => {
  await signInAsDemoViewer(page);
  const clinic = await demoClinic(page);
  const list = await apiGet<{ credentials: { id: number }[] }>(page, `${clinic}/credentials`);
  const credential = list.credentials[0]?.id;
  const forms = [
    ["/staff/new", "Add a staff member"],
    ["/credentials/new", "Add a credential"],
    [`/credentials/${credential}/edit`, "Edit a credential"],
    [`/credentials/${credential}/renew`, "Renew a credential"],
  ] as const;

  for (const [path, title] of forms) {
    await page.goto(path);
    await expect(page.getByRole("heading", { name: title })).toBeVisible();
    await expect(page.getByText(ADMIN_ONLY)).toBeVisible();
    await expect(page.locator("form")).toHaveCount(0);
    await expect(page.getByRole("link", { name: "Back to the dashboard" })).toBeVisible();
  }
  await expectNoAxeViolations(page);
});

test("an admin sees every control", async ({ page, request }) => {
  await signInToDemoClinic(page, request, "admin-controls");

  await expect(page.getByRole("table", { name: "All credentials" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Add a credential" })).toBeVisible();
  await expect(page.getByRole("link", { name: /^Edit / }).first()).toBeVisible();
  await expect(page.getByRole("link", { name: /^Renew / }).first()).toBeVisible();
  await expect(page.getByText(/^Read-only/)).toHaveCount(0);

  await page.getByRole("link", { name: "Staff", exact: true }).click();
  await expect(page.getByRole("link", { name: "Add a staff member" })).toBeVisible();
});
