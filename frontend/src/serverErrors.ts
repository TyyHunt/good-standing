import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import type { ErrorResponseErrorsItem } from "./api/allauth/model/errorResponseErrorsItem.ts";

export const UNREACHABLE = "Could not reach the server. Try again.";

export function showServerErrors<Fields extends FieldValues>(
  setError: UseFormSetError<Fields>,
  fields: readonly Path<Fields>[],
  errors: readonly ErrorResponseErrorsItem[] = [],
): void {
  const messages = new Map<Path<Fields> | "root", string[]>();
  for (const error of errors) {
    const field = fields.find((name) => name === error.param) ?? "root";
    messages.set(field, [...(messages.get(field) ?? []), error.message]);
  }
  [...messages].forEach(([field, fieldMessages], index) => {
    setError(field, { message: fieldMessages.join(" ") }, { shouldFocus: index === 0 });
  });
}
