import { getRouteApi, Link, useNavigate, useRouter } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { postAllauthBrowserV1AuthSignup } from "../api/allauth/authentication-account/authentication-account.ts";
import { BUTTON, LINK } from "../classes.ts";
import { TextField } from "../components/TextField.tsx";
import { inFreshSession } from "../freshSession.ts";
import { showServerErrors, UNREACHABLE } from "../serverErrors.ts";
import { useOnline } from "../useOnline.ts";

const route = getRouteApi("/account/signup");

type SignupFields = { email: string; password: string };

export function Signup() {
  const config = route.useLoaderData();
  const navigate = useNavigate();
  const router = useRouter();
  const online = useOnline();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SignupFields>();

  const onSubmit = handleSubmit(async (fields) => {
    const response = await inFreshSession(() => postAllauthBrowserV1AuthSignup(fields)).catch(
      () => undefined,
    );
    if (!response) {
      setError("root", { message: UNREACHABLE });
      return;
    }
    if (response.status === 401) {
      await navigate({ to: "/account/verify-email" });
      return;
    }
    if (response.status === 200) {
      await navigate({ to: "/dashboard" });
      return;
    }
    if (response.status === 403) {
      await router.invalidate();
      return;
    }
    showServerErrors(setError, ["email", "password"], response);
  });

  if (!config.data.data.account.is_open_for_signup) {
    return (
      <main className="mx-auto max-w-md px-6 py-16 text-slate-900">
        <h1 className="text-3xl font-semibold tracking-tight">Sign-up opens soon</h1>
        <p className="mt-6">
          New accounts are not open yet. If you already have one,{" "}
          <Link to="/account/login" className={LINK}>
            log in
          </Link>
          .
        </p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-md px-6 py-16 text-slate-900">
      <h1 className="text-3xl font-semibold tracking-tight">Sign up</h1>
      {!online && (
        <p id="offline" role="status" className="mt-6 rounded-md bg-amber-100 px-4 py-3">
          You are offline. Sign up once your connection is back.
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
        <button
          type="submit"
          disabled={!online || isSubmitting}
          aria-describedby={online ? undefined : "offline"}
          className={BUTTON}
        >
          Sign up
        </button>
      </form>
    </main>
  );
}
