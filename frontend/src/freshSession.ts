import { deleteAllauthBrowserV1AuthSession } from "./api/allauth/authentication-current-session/authentication-current-session.ts";

export async function inFreshSession<T extends { status: number }>(
  submit: () => Promise<T>,
): Promise<T> {
  const response = await submit();
  if (response.status !== 409) {
    return response;
  }
  await deleteAllauthBrowserV1AuthSession();
  return submit();
}
