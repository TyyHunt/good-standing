import { expect, test } from "@playwright/test";

const expectedCommit = process.env.EXPECTED_COMMIT;

test("serves the commit it was built from", { tag: "@smoke" }, async ({ page, request }) => {
  if (!expectedCommit) {
    throw new Error("Set EXPECTED_COMMIT to the commit under test.");
  }

  const problems: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") {
      problems.push(message.text());
    }
  });
  page.on("pageerror", (error) => problems.push(error.message));

  const meta = await request.get("/api/meta");
  expect(meta.status()).toBe(200);
  expect(await meta.json()).toEqual({ commit: expectedCommit, database: "ok", demo: true });

  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Good Standing" })).toBeVisible();
  await expect(page.getByTestId("commit")).toHaveText(expectedCommit);
  expect(problems).toEqual([]);
});
