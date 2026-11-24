const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS", "TRACE"]);

function readCookie(name: string): string | undefined {
  const prefix = `${name}=`;
  return document.cookie
    .split("; ")
    .find((cookie) => cookie.startsWith(prefix))
    ?.slice(prefix.length);
}

export async function apiFetch<T>(url: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");

  const method = (init.method ?? "GET").toUpperCase();
  if (!SAFE_METHODS.has(method)) {
    const token = readCookie("csrftoken");
    if (token) {
      headers.set("X-CSRFToken", token);
    }
  }

  const response = await fetch(url, { ...init, headers, credentials: "same-origin" });
  const data: unknown = response.status === 204 ? undefined : await response.json();
  return { data, status: response.status, headers: response.headers } as T;
}
