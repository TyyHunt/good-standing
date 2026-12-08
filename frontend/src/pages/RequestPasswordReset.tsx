import { useState } from "react";
import { useForm } from "react-hook-form";
import { postAllauthBrowserV1AuthPasswordRequest } from "../api/allauth/authentication-password-reset/authentication-password-reset.ts";
import { TextField } from "../components/TextField.tsx";
import { showServerErrors } from "../serverErrors.ts";
import { useOnline } from "../useOnline.ts";

type RequestFields = { email: string };

export function RequestPasswordReset() {
  const online = useOnline();
  const [sent, setSent] = useState(false);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RequestFields>();

  const onSubmit = handleSubmit(async (fields) => {
    setSent(false);
    const response = await postAllauthBrowserV1AuthPasswordRequest(fields).catch(() => undefined);
    if (!response) {
      setError("root", { message: "Could not reach the server. Try again." });
      return;
    }
    if (response.status === 200) {
      setSent(true);
      return;
    }
    if (response.status === 400) {
      showServerErrors(setError, ["email"], response.data.errors);
    }
  });

  return (
    <main className="mx-auto max-w-md px-6 py-16 text-slate-900">
      <h1 className="text-3xl font-semibold tracking-tight">Reset your password</h1>
      {!online && (
        <p id="offline" role="status" className="mt-6 rounded-md bg-amber-100 px-4 py-3">
          You are offline. Request a link once your connection is back.
        </p>
      )}
      <form noValidate onSubmit={onSubmit} className="mt-8 space-y-6">
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          required
          error={errors.email?.message}
          {...register("email")}
        />
        {errors.root && (
          <p role="alert" className="text-red-700">
            {errors.root.message}
          </p>
        )}
        <button
          type="submit"
          disabled={!online || isSubmitting}
          aria-describedby={online ? undefined : "offline"}
          className="rounded-md bg-slate-900 px-4 py-2 font-medium text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 disabled:bg-slate-500"
        >
          Email me a link
        </button>
      </form>
      <p role="status" className="mt-6">
        {sent ? "If an account uses that address, we sent it a link to reset the password." : ""}
      </p>
    </main>
  );
}
