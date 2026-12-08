import { getRouteApi, Link, useNavigate } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { postAllauthBrowserV1AuthLogin } from "../api/allauth/authentication-account/authentication-account.ts";
import { TextField } from "../components/TextField.tsx";
import { showServerErrors } from "../serverErrors.ts";
import { useOnline } from "../useOnline.ts";

const route = getRouteApi("/account/login");

type LoginFields = { email: string; password: string };

export function Login() {
  const { redirect } = route.useSearch();
  const navigate = useNavigate();
  const online = useOnline();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginFields>();

  const onSubmit = handleSubmit(async (fields) => {
    const response = await postAllauthBrowserV1AuthLogin(fields).catch(() => undefined);
    if (!response) {
      setError("root", { message: "Could not reach the server. Try again." });
      return;
    }
    if (response.status === 200 || response.status === 409) {
      await navigate({ href: redirect ?? "/dashboard" });
      return;
    }
    if (response.status === 401) {
      setError("root", {
        message: "Verify your email address first, using the link we emailed you.",
      });
      return;
    }
    showServerErrors(setError, ["email", "password"], response.data.errors);
  });

  return (
    <main className="mx-auto max-w-md px-6 py-16 text-slate-900">
      <h1 className="text-3xl font-semibold tracking-tight">Log in</h1>
      {!online && (
        <p id="offline" role="status" className="mt-6 rounded-md bg-amber-100 px-4 py-3">
          You are offline. Log in once your connection is back.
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
        <TextField
          label="Password"
          type="password"
          autoComplete="current-password"
          required
          error={errors.password?.message}
          {...register("password")}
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
          Log in
        </button>
      </form>
      <p className="mt-6">
        <Link
          to="/account/password/reset"
          className="font-medium underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
        >
          Forgot your password?
        </Link>
      </p>
    </main>
  );
}
