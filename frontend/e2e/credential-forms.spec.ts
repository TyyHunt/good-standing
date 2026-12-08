import { expect, type Page, test } from "@playwright/test";
import { expectNoAxeViolations, signInToDemoClinic } from "./accounts.ts";

async function typeInto(page: Page, label: string, text: string): Promise<void> {
  await page.getByLabel(label).focus();
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.type(text);
}

async function renewalUrl(page: Page, identifier: string): Promise<string> {
  const href = await page.getByRole("link", { name: `Renew ${identifier}` }).getAttribute("href");
  const match = href?.match(/\/credentials\/(\d+)\/renew/);
  if (!match) {
    throw new Error(`No renew link for ${identifier}.`);
  }
  return `/credentials/${match[1]}`;
}

test("a second renewal of one credential says it was already renewed", async ({
  page,
  context,
  request,
}) => {
  await signInToDemoClinic(page, request, "second-renewal");
  const table = page.getByRole("table", { name: "All credentials" });
  const identifier =
    (await table.getByRole("row").nth(1).getByRole("cell").nth(4).textContent()) ?? "";
  const credential = await renewalUrl(page, identifier);
  await page.goto(`${credential}/renew`);
  await expect(page.getByRole("heading", { name: "Renew a credential" })).toBeVisible();
  const me = await page.request.get("/api/me");
  const clinicId = ((await me.json()) as { organizations: { id: number }[] }).organizations[0]?.id;
  const token =
    (await context.cookies()).find((cookie) => cookie.name === "csrftoken")?.value ?? "";
  const first = await page.request.post(`/api/organizations/${clinicId}${credential}/renewal`, {
    data: { identifier: "FIRST", issued_on: "2026-01-01", expires_on: "2028-01-01" },
    headers: { "X-CSRFToken": token },
  });
  expect(first.status()).toBe(201);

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
  await page.getByRole("link", { name: "Add a credential" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "Add a credential" })).toBeFocused();
  await expectNoAxeViolations(page);

  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Back to the dashboard" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByLabel("Staff member")).toBeFocused();
  await page.keyboard.type("Avery Ashford");
  await page.keyboard.press("Tab");
  await page.keyboard.type("Basic Life");
  await page.keyboard.press("Tab");
  await page.keyboard.type(added);
  await typeInto(page, "Issued on", "01012026");
  await typeInto(page, "Expires on", "01012028");
  await page.keyboard.press("Enter");

  await expect(page).toHaveURL("/dashboard");
  await expect(page.getByRole("cell", { name: added, exact: true })).toBeVisible();

  await page.getByRole("link", { name: `Edit ${added}` }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "Edit a credential" })).toBeFocused();
  await expect(page.getByLabel("Identifier")).toHaveValue(added);
  await expectNoAxeViolations(page);
  await typeInto(page, "Identifier", edited);
  await page.keyboard.press("Enter");

  await expect(page).toHaveURL("/dashboard");
  await expect(page.getByRole("cell", { name: edited, exact: true })).toBeVisible();

  await page.getByRole("link", { name: `Renew ${edited}` }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "Renew a credential" })).toBeFocused();
  await typeInto(page, "Identifier", renewed);
  await typeInto(page, "Issued on", "01012028");
  await typeInto(page, "Expires on", "01012030");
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
