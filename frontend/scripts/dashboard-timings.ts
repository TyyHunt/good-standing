import { execFile } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import { chromium } from "@playwright/test";

const BASE_URL = process.env.BASE_URL ?? "http://localhost:8000";
const LIGHTHOUSE = "lighthouse@13.6.0";
const DASHBOARD = `${BASE_URL}/dashboard`;

type Report = { finalDisplayedUrl: string; audits: Record<string, { numericValue: number }> };

const profile = mkdtempSync(join(tmpdir(), "dashboard-timings-"));
const browser = await chromium.launchPersistentContext(profile, {
  baseURL: BASE_URL,
  args: ["--remote-debugging-port=0"],
});

try {
  const page = await browser.newPage();
  await page.goto("/");
  await page.getByRole("button", { name: "View the demo" }).click();
  await page.waitForURL(DASHBOARD);
  const port = readFileSync(join(profile, "DevToolsActivePort"), "utf8").split("\n")[0] ?? "";

  const lighthouse = await promisify(execFile)(
    "npx",
    [
      "--yes",
      LIGHTHOUSE,
      DASHBOARD,
      `--port=${port}`,
      "--disable-storage-reset",
      "--only-categories=performance",
      "--output=json",
      "--output-path=stdout",
      "--quiet",
    ],
    { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 },
  );
  const report = JSON.parse(lighthouse.stdout) as Report;

  if (report.finalDisplayedUrl !== DASHBOARD) {
    throw new Error(`Lighthouse ended on ${report.finalDisplayedUrl}, not the dashboard.`);
  }
  const value = (audit: string) => report.audits[audit]?.numericValue ?? Number.NaN;
  const lcp = value("largest-contentful-paint");
  const cls = value("cumulative-layout-shift");
  const tbt = value("total-blocking-time");

  console.log(`Dashboard through "View the demo", ${LIGHTHOUSE} defaults, ${BASE_URL}`);
  console.log(`Largest Contentful Paint: ${(lcp / 1000).toFixed(1)} s (budget 2.5 s)`);
  console.log(`Cumulative Layout Shift: ${cls.toFixed(3)} (budget 0.1)`);
  console.log(`Total Blocking Time: ${Math.round(tbt)} ms (budget 200 ms)`);
  if (!(lcp <= 2500 && cls <= 0.1 && tbt <= 200)) {
    process.exitCode = 1;
  }
} finally {
  await browser.close();
  rmSync(profile, { recursive: true, force: true });
}
