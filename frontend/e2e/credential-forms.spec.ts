import { type BrowserContext, expect, type Locator, type Page, test } from "@playwright/test";
import {
  expectNoAxeViolations,
  logIn,
  signInToDemoClinic,
  uniqueEmail,
  verifiedAccount,
} from "./accounts.ts";

async function tabTo(page: Page, target: Locator, limit = 600): Promise<void> {
  for (let press = 0; press < limit; press += 1) {
    if (await target.evaluate((element) => element === element.ownerDocument.activeElement)) {
      return;
    }
    await page.keyboard.press("Tab");
  }
  throw new Error("Tab never reached the control.");
}

async function retype(page: Page, field: Locator, text: string): Promise<void> {
  await tabTo(page, field);
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.type(text);
}

async function api(page: Page, context: BrowserContext, path: string, data?: object) {
  const token =
    (await context.cookies()).find((cookie) => cookie.name === "csrftoken")?.value ?? "";
  const response = data
    ? await page.request.post(path, { data, headers: { "X-CSRFToken": token } })
    : await page.request.get(path);
  return { status: response.status(), json: (await response.json()) as unknown };
}

test("a second renewal of one credential says it was already renewed", async ({
  page,
  context,
  request,
}) => {
  await signInToDemoClinic(page, request, "second-renewal");
  const me = (await api(page, context, "/api/me")).json as { organizations: { id: number }[] };
  const clinic = `/api/organizations/${me.organizations[0]?.id}`;
  const staff = (await api(page, context, `${clinic}/staff`)).json as { id: number }[];
  const types = (await api(page, context, "/api/credential-types")).json as { id: number }[];
  const created = await api(page, context, `${clinic}/credentials`, {
    staff_member_id: staff[0]?.id,
    credential_type_id: types[0]?.id,
    identifier: "TO-RENEW",
    issued_on: "2025-01-01",
    expires_on: "2027-01-01",
  });
  const credentialId = (created.json as { id: number }).id;
  await page.goto(`/credentials/${credentialId}/renew`);
  await expect(page.getByRole("heading", { name: "Renew a credential" })).toBeVisible();
  const first = await api(page, context, `${clinic}/credentials/${credentialId}/renewal`, {
    identifier: "FIRST",
    issued_on: "2026-01-01",
    expires_on: "2028-01-01",
  });
  expect(first.status).toBe(201);

  await page.getByLabel("Identifier").fill("SECOND");
  await page.getByLabel("Issued on").fill("2026-01-01");
  await page.getByLabel("Expires on").fill("2028-01-01");
  await page.getByRole("button", { name: "Renew credential" }).click();

  await expect(page.getByRole("alert")).toHaveText("This credential has already been renewed.");
  await expect(page.getByRole("link", { name: "Back to the dashboard" })).toBeVisible();
  await expectNoAxeViolations(page);
});

test("an admin adds, edits and renews a credential by keyboard", async ({ page, request }) => {
  const tag = Math.random().toString(36).slice(2, 8).toUpperCase();
  const [added, edited, renewed] = [`A-${tag}`, `B-${tag}`, `C-${tag}`];
  await signInToDemoClinic(page, request, "credential-journey");
  await tabTo(page, page.getByRole("link", { name: "Add a credential" }));
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "Add a credential" })).toBeFocused();
  await expectNoAxeViolations(page);

  await tabTo(page, page.getByLabel("Staff member"));
  await page.keyboard.type("Avery Ashford");
  await page.keyboard.press("Tab");
  await page.keyboard.type("Basic Life");
  await page.keyboard.press("Tab");
  await page.keyboard.type(added);
  await retype(page, page.getByLabel("Issued on"), "01012020");
  await retype(page, page.getByLabel("Expires on"), "01012021");
  await page.keyboard.press("Enter");

  await expect(page).toHaveURL("/dashboard");
  await expect(page.getByRole("cell", { name: added, exact: true })).toBeVisible();

  await tabTo(page, page.getByRole("link", { name: new RegExp(`^Edit .*\\(${added}\\)$`) }));
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "Edit a credential" })).toBeFocused();
  await expect(page.getByLabel("Identifier")).toHaveValue(added);
  await expectNoAxeViolations(page);
  await retype(page, page.getByLabel("Identifier"), edited);
  await page.keyboard.press("Enter");

  await expect(page).toHaveURL("/dashboard");
  await expect(page.getByRole("cell", { name: edited, exact: true })).toBeVisible();

  await tabTo(page, page.getByRole("link", { name: new RegExp(`^Renew .*\\(${edited}\\)$`) }));
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "Renew a credential" })).toBeFocused();
  await retype(page, page.getByLabel("Identifier"), renewed);
  await retype(page, page.getByLabel("Issued on"), "01012028");
  await retype(page, page.getByLabel("Expires on"), "01012030");
  await page.keyboard.press("Enter");

  await expect(page).toHaveURL("/dashboard");
  await expect(page.getByRole("cell", { name: renewed, exact: true })).toBeVisible();
  await expect(page.getByRole("cell", { name: edited, exact: true })).toHaveCount(0);
});

test("an expiry before issue shows the server's message beside the field", async ({
  page,
  request,
}) => {
  await signInToDemoClinic(page, request, "credential-dates");
  await page.goto("/credentials/new");
  await page.getByLabel("Staff member").selectOption({ label: "Avery Ashford" });
  await page.getByLabel("Credential type").selectOption({ label: "Basic Life Support" });
  await page.getByLabel("Issued on").fill("2026-01-01");
  await page.getByLabel("Expires on").fill("2025-01-01");

  await page.getByRole("button", { name: "Add credential" }).click();

  const expires = page.getByLabel("Expires on");
  await expect(expires).toHaveAttribute("aria-invalid", "true");
  await expect(expires).toHaveAccessibleDescription(
    "The expiry date must come after the issue date.",
  );
  await expect(expires).toBeFocused();
});

test("offline shows the banner and disables adding a credential", async ({
  page,
  context,
  request,
}) => {
  await signInToDemoClinic(page, request, "credential-offline");
  await page.goto("/credentials/new");
  await expect(page.getByRole("button", { name: "Add credential" })).toBeEnabled();

  await context.setOffline(true);

  await expect(
    page.getByText("You are offline. Save the credential once your connection is back."),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "Add credential" })).toBeDisabled();
});

test("a clinic with no staff is told to add staff before a credential", async ({
  page,
  request,
}) => {
  const email = uniqueEmail("no-staff");
  await verifiedAccount(request, email);
  await page.goto("/account/login");
  await logIn(page, email);
  await expect(page).toHaveURL("/dashboard");
  await page.goto("/onboarding");
  await page.getByLabel("Clinic name").fill("Northside Clinic");
  await page.getByRole("button", { name: "Create clinic" }).click();
  await expect(page).toHaveURL("/staff");

  await page.goto("/credentials/new");

  await expect(page.getByText("This clinic has no staff yet.")).toBeVisible();
  await page.getByRole("link", { name: "Add a staff member" }).click();
  await expect(page).toHaveURL("/staff/new");
});

test("an unreachable server on a credential form offers to try again", async ({
  page,
  request,
}) => {
  await signInToDemoClinic(page, request, "form-unreachable");
  await page.route("**/api/organizations/*/staff", (route) => route.abort());

  await page.goto("/credentials/new");

  await expect(page.getByRole("alert")).toHaveText("Could not load the form.");
  await page.unroute("**/api/organizations/*/staff");
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByLabel("Staff member")).toBeVisible();
});

test("an unreachable server on the edit form says so instead of a missing credential", async ({
  page,
  request,
}) => {
  await signInToDemoClinic(page, request, "edit-unreachable");
  const href =
    (await page
      .getByRole("link", { name: /^Edit / })
      .first()
      .getAttribute("href")) ?? "";
  await page.route("**/api/organizations/*/credentials", (route) => route.abort());

  await page.goto(href);

  await expect(page.getByRole("alert")).toHaveText("Could not load the credential.");
  await expect(page.getByText("not in your clinic's current list")).toHaveCount(0);
});
