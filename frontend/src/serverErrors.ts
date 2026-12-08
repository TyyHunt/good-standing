import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import type { ErrorResponseErrorsItem } from "./api/allauth/model/errorResponseErrorsItem.ts";

export const UNREACHABLE = "Could not reach the server. Try again.";

type ServerAnswer = { status: number; data: unknown };

function errorsIn(data: unknown): readonly ErrorResponseErrorsItem[] {
  return typeof data === "object" && data !== null && "errors" in data && Array.isArray(data.errors)
    ? data.errors
    : [];
}

export function showServerErrors<Fields extends FieldValues>(
  setError: UseFormSetError<Fields>,
  fields: readonly Path<Fields>[],
  response: ServerAnswer,
): void {
  if (response.status === 429) {
    setError("root", { message: "Too many attempts. Wait a minute and try again." });
    return;
  }
  const messages = new Map<Path<Fields> | "root", string[]>();
  for (const error of errorsIn(response.data)) {
    const field = fields.find((name) => name === error.param) ?? "root";
    messages.set(field, [...(messages.get(field) ?? []), error.message]);
  }
  [...messages].forEach(([field, fieldMessages], index) => {
    setError(field, { message: fieldMessages.join(" ") }, { shouldFocus: index === 0 });
  });
}
