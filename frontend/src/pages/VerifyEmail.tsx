import { getRouteApi, Link, useNavigate, useRouter } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { postAllauthBrowserV1AuthEmailVerify } from "../api/allauth/authentication-account/authentication-account.ts";
import { UNREACHABLE } from "../serverErrors.ts";

const route = getRouteApi("/account/verify-email/$key");

export function VerifyEmail() {
  const { key } = route.useParams();
  const verification = route.useLoaderData();
  const navigate = useNavigate();
  const router = useRouter();
  const {
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm();

  const onSubmit = handleSubmit(async () => {
    const response = await postAllauthBrowserV1AuthEmailVerify({ key }).catch(() => undefined);
    if (!response) {
      setError("root", { message: UNREACHABLE });
      return;
    }
    if (response.status === 200) {
      await navigate({ to: "/dashboard" });
      return;
    }
    if (response.status === 401) {
      await navigate({ to: "/account/login" });
      return;
    }
    await router.invalidate();
  });

  if (verification.status !== 200) {
    return (
      <main className="mx-auto max-w-md px-6 py-16 text-slate-900">
        <h1 className="text-3xl font-semibold tracking-tight">This link has expired</h1>
        <p className="mt-6">
          A link works once, for three days. Log in, and if your address still needs confirming we
          will email you a new link.
        </p>
        <p className="mt-6">
          <Link
            to="/account/login"
            className="font-medium underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
          >
            Log in
          </Link>
        </p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-md px-6 py-16 text-slate-900">
      <h1 className="text-3xl font-semibold tracking-tight">Confirm your email</h1>
      <p className="mt-6">Confirm {verification.data.data.email} to finish signing up.</p>
      <form noValidate onSubmit={onSubmit} className="mt-8 space-y-6">
        {errors.root && (
          <p role="alert" className="text-red-700">
            {errors.root.message}
          </p>
        )}
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-md bg-slate-900 px-4 py-2 font-medium text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 disabled:bg-slate-500"
        >
          Confirm email
        </button>
      </form>
    </main>
  );
}
