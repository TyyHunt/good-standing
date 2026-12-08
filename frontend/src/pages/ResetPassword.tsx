import { getRouteApi, Link, useNavigate } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { postAllauthBrowserV1AuthPasswordReset } from "../api/allauth/authentication-password-reset/authentication-password-reset.ts";
import { BUTTON, LINK } from "../classes.ts";
import { TextField } from "../components/TextField.tsx";
import { showServerErrors, UNREACHABLE } from "../serverErrors.ts";

const route = getRouteApi("/account/password/reset/key/$key");

type ResetFields = { password: string };

export function ResetPassword() {
  const { key } = route.useParams();
  const reset = route.useLoaderData();
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ResetFields>();

  const onSubmit = handleSubmit(async ({ password }) => {
    const response = await postAllauthBrowserV1AuthPasswordReset({ key, password }).catch(
      () => undefined,
    );
    if (!response) {
      setError("root", { message: UNREACHABLE });
      return;
    }
    if (response.status === 401) {
      await navigate({ to: "/account/login" });
      return;
    }
    showServerErrors(setError, ["password"], response);
  });

  if (reset.status !== 200) {
    return (
      <main className="mx-auto max-w-md px-6 py-16 text-slate-900">
        <h1 className="text-3xl font-semibold tracking-tight">This link has expired</h1>
        <p className="mt-6">A reset link works once, for three days.</p>
        <p className="mt-6">
          <Link to="/account/password/reset" className={LINK}>
            Request a new link
          </Link>
        </p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-md px-6 py-16 text-slate-900">
      <h1 className="text-3xl font-semibold tracking-tight">Choose a new password</h1>
      <form noValidate onSubmit={onSubmit} className="mt-8 space-y-6">
        <TextField
          label="New password"
          type="password"
          autoComplete="new-password"
          required
          error={errors.password?.message}
          {...register("password")}
        />
        {errors.root && (
          <p role="alert" className="text-red-700">
            {errors.root.message}
          </p>
        )}
        <button type="submit" disabled={isSubmitting} className={BUTTON}>
          Set password
        </button>
      </form>
    </main>
  );
}
