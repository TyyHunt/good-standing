import { expect, test } from "vitest";
import { safeRedirect } from "./safeRedirect.ts";

test.each([
  ["/dashboard", "/dashboard"],
  ["/dashboard?tab=staff", "/dashboard?tab=staff"],
  ["https://evil.example/", undefined],
  ["//evil.example/", undefined],
  ["/\\evil.example/", undefined],
  ["/.//evil.example/", undefined],
  [undefined, undefined],
  [42, undefined],
  ["http://[", undefined],
])("safeRedirect(%j) is %j", (value, expected) => {
  expect(safeRedirect(value)).toBe(expected);
});
