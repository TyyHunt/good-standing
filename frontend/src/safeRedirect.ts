const BASE = "http://good-standing.invalid";

export function safeRedirect(value: unknown): string | undefined {
  const url = typeof value === "string" ? URL.parse(value, BASE) : null;
  return url?.origin === BASE && !url.pathname.startsWith("//")
    ? `${url.pathname}${url.search}${url.hash}`
    : undefined;
}
