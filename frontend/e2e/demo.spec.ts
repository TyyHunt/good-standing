import { expect, test } from "@playwright/test";

test('"View the demo" lands on the seeded dashboard, read-only', { tag: "@smoke" }, async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "View the demo" }).click();

  await expect(page).toHaveURL("/dashboard");
  await expect(page.getByRole("heading", { name: "Demo clinic" })).toBeVisible();
  await expect(
    page.getByText("Read-only: you can view this clinic but not change it."),
  ).toBeVisible();
  await expect(
    page.getByRole("table", { name: "All credentials" }).getByRole("row").nth(1),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "Add a credential" })).toHaveCount(0);
});

test("a refused demo visit says why and stays on the page", async ({ page }) => {
  await page.route("**/api/demo/session", (route) =>
    route.fulfill({ status: 429, json: { detail: "Too many requests." } }),
  );
  await page.goto("/");

  await page.getByRole("button", { name: "View the demo" }).click();

  await expect(page.getByRole("alert")).toHaveText(
    "Too many demo visits from here. Wait a minute and try again.",
  );
  await expect(page).toHaveURL("/");
});

test("an unreachable server keeps the visitor on the page", async ({ page }) => {
  await page.route("**/api/demo/session", (route) => route.abort());
  await page.goto("/");

  await page.getByRole("button", { name: "View the demo" }).click();

  await expect(page.getByRole("alert")).toHaveText("Could not reach the server. Try again.");
  await expect(page).toHaveURL("/");
});
