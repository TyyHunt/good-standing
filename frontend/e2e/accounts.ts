import AxeBuilder from "@axe-core/playwright";
import { type APIRequestContext, expect, type Page } from "@playwright/test";

const MAILPIT_URL = process.env.MAILPIT_URL ?? "http://localhost:8025";
const ALLAUTH = "/_allauth/browser/v1";

export const PASSWORD = "correct-horse-battery-staple";

export function uniqueEmail(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@example.com`;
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

export async function emailedLink(request: APIRequestContext, email: string): Promise<string> {
  let id: string | undefined;
  await expect
    .poll(async () => {
      const response = await request.get(`${MAILPIT_URL}/api/v1/messages`);
      const { messages } = (await response.json()) as { messages: MailpitMessage[] };
      id = messages.find((message) => message.To.some((to) => to.Address === email))?.ID;
      return id;
    })
    .toBeDefined();

  const response = await request.get(`${MAILPIT_URL}/api/v1/message/${id}`);
  const { Text } = (await response.json()) as { Text: string };
  const link = Text.match(/https?:\/\/\S+/)?.[0];
  if (!link) {
    throw new Error(`The message to ${email} has no link.`);
  }
  return link;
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
