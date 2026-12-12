import { execFileSync } from "node:child_process";
import AxeBuilder from "@axe-core/playwright";
import { type APIRequestContext, expect, type Page } from "@playwright/test";

const MAILPIT_URL = process.env.MAILPIT_URL ?? "http://localhost:8025";
const ALLAUTH = "/_allauth/browser/v1";
const SEED_DEMO = (process.env.SEED_DEMO_COMMAND ?? "uv run python manage.py seed_demo").split(" ");

export const PASSWORD = "correct-horse-battery-staple";

const LETTERS = "abcdefghijklmnopqrstuvwxyz";

export function uniqueEmail(prefix: string): string {
  const suffix = Array.from(
    { length: 12 },
    () => LETTERS[Math.floor(Math.random() * LETTERS.length)],
  ).join("");
  return `${prefix}-${suffix}@example.com`;
}

async function csrfToken(request: APIRequestContext): Promise<string> {
  await request.get(`${ALLAUTH}/config`);
  const { cookies } = await request.storageState();
  const token = cookies.find((cookie) => cookie.name === "csrftoken")?.value;
  if (!token) {
    throw new Error("The server set no csrftoken cookie.");
  }
  return token;
}

async function post(request: APIRequestContext, path: string, data: object): Promise<number> {
  const response = await request.post(`${ALLAUTH}${path}`, {
    data,
    headers: { "X-CSRFToken": await csrfToken(request) },
  });
  return response.status();
}

type MailpitMessage = { ID: string; To: { Address: string }[] };

export async function emailedLink(
  request: APIRequestContext,
  email: string,
  path = "/account/verify-email/",
): Promise<string> {
  let link: string | undefined;
  await expect
    .poll(async () => {
      const response = await request.get(`${MAILPIT_URL}/api/v1/messages`);
      const { messages } = (await response.json()) as { messages: MailpitMessage[] };
      for (const message of messages.filter((m) => m.To.some((to) => to.Address === email))) {
        const detail = await request.get(`${MAILPIT_URL}/api/v1/message/${message.ID}`);
        const { Text } = (await detail.json()) as { Text: string };
        link = Text.match(/https?:\/\/\S+/g)?.find((url) => new URL(url).pathname.startsWith(path));
        if (link) {
          return link;
        }
      }
      return link;
    })
    .toBeDefined();
  if (!link) {
    throw new Error(`No message to ${email} has a link to ${path}.`);
  }
  return link;
}

export async function messagesTo(
  request: APIRequestContext,
  email: string,
  subject: string,
): Promise<number> {
  const response = await request.get(`${MAILPIT_URL}/api/v1/search`, {
    params: { query: `to:"${email}"` },
  });
  const { messages } = (await response.json()) as { messages: { Subject: string }[] };
  return messages.filter((message) => message.Subject === subject).length;
}

export async function signUp(request: APIRequestContext, email: string): Promise<void> {
  expect(await post(request, "/auth/signup", { email, password: PASSWORD })).toBe(401);
}

export async function verifiedAccount(request: APIRequestContext, email: string): Promise<string> {
  await signUp(request, email);
  const link = await emailedLink(request, email);
  const key = decodeURIComponent(link.split("/").at(-1) ?? "");
  expect(await post(request, "/auth/email/verify", { key })).toBe(200);
  return link;
}

export async function requestPasswordReset(
  request: APIRequestContext,
  email: string,
): Promise<string> {
  expect(await post(request, "/auth/password/request", { email })).toBe(200);
  return emailedLink(request, email, "/account/password/reset/key/");
}

export async function resetPassword(
  request: APIRequestContext,
  link: string,
  password: string,
): Promise<void> {
  const key = link.split("/").at(-1) ?? "";
  expect(await post(request, "/auth/password/reset", { key, password })).toBe(401);
}

export async function failLogins(
  request: APIRequestContext,
  email: string,
  times: number,
): Promise<void> {
  for (let attempt = 0; attempt < times; attempt += 1) {
    expect(await post(request, "/auth/login", { email, password: "not-the-password" })).toBe(400);
  }
}

export function joinDemoClinic(email: string): void {
  const [command, ...args] = SEED_DEMO;
  if (!command) {
    throw new Error("SEED_DEMO_COMMAND is empty.");
  }
  execFileSync(command, [...args, "--staff", "40", "--admin-email", email], {
    cwd: "..",
    stdio: "ignore",
  });
}

export async function logIn(page: Page, email: string, password = PASSWORD): Promise<void> {
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Log in" }).click();
}

export async function expectNoAxeViolations(page: Page): Promise<void> {
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(results.violations).toEqual([]);
}

export async function signInToDemoClinic(
  page: Page,
  request: APIRequestContext,
  prefix: string,
): Promise<string> {
  const email = uniqueEmail(prefix);
  await verifiedAccount(request, email);
  joinDemoClinic(email);
  await page.goto("/account/login");
  await logIn(page, email);
  await expect(page).toHaveURL("/dashboard");
  return email;
}

export async function signInAsDemoViewer(page: Page): Promise<void> {
  const response = await page.request.post("/api/demo/session", {
    headers: { "X-CSRFToken": await csrfToken(page.request) },
  });
  expect(response.status()).toBe(204);
  await page.goto("/dashboard");
}
