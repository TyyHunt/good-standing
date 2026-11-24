import { afterEach, expect, test, vi } from "vitest";
import { apiFetch } from "./fetcher.ts";

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
});

test("returns the body, status and headers", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse({ commit: "abc" }, 503)));

  const result = await apiFetch<{ data: unknown; status: number }>("/api/meta");

  expect(result.status).toBe(500);
  expect(result.data).toEqual({ commit: "abc" });
});

test("sends the CSRF token on writes", async () => {
  const fetchMock = vi.fn().mockResolvedValue(jsonResponse({}));
  vi.stubGlobal("fetch", fetchMock);
  vi.stubGlobal("document", { cookie: "sessionid=s; csrftoken=t0ken" });

  await apiFetch("/api/things", { method: "POST" });

  const init = fetchMock.mock.calls[0]?.[1] as RequestInit;
  expect(new Headers(init.headers).get("X-CSRFToken")).toBe("t0ken");
  expect(init.credentials).toBe("same-origin");
});

test("leaves the CSRF token off reads", async () => {
  const fetchMock = vi.fn().mockResolvedValue(jsonResponse({}));
  vi.stubGlobal("fetch", fetchMock);
  vi.stubGlobal("document", { cookie: "csrftoken=t0ken" });

  await apiFetch("/api/meta");

  const init = fetchMock.mock.calls[0]?.[1] as RequestInit;
  expect(new Headers(init.headers).has("X-CSRFToken")).toBe(false);
});
