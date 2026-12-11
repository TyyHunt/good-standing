import { getRouteApi, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { deleteAllauthBrowserV1AuthSession } from "../api/allauth/authentication-current-session/authentication-current-session.ts";
import { LINK } from "../classes.ts";
import { Credentials } from "../components/Credentials.tsx";
import { UNREACHABLE } from "../serverErrors.ts";

const route = getRouteApi("/authenticated/dashboard");

export function Dashboard() {
  const { me } = route.useRouteContext();
  const { status } = route.useSearch();
  const clinic = me.organizations[0];
  const navigate = useNavigate();
  const [error, setError] = useState<string>();

  async function logOut() {
    const response = await deleteAllauthBrowserV1AuthSession().catch(() => undefined);
    if (!response) {
      setError(UNREACHABLE);
      return;
    }
    await navigate({ to: "/account/login" });
  }

  return (
    <main className="mx-auto max-w-4xl px-6 py-16 text-slate-900">
      <h1 className="text-3xl font-semibold tracking-tight">Dashboard</h1>
      <p className="mt-2 text-slate-700">Signed in as {me.email}</p>
      <button
        type="button"
        onClick={() => void logOut()}
        className="mt-6 rounded-md bg-slate-900 px-4 py-2 font-medium text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
      >
        Log out
      </button>
      {error && (
        <p role="alert" className="mt-4 text-red-700">
          {error}
        </p>
      )}
      <section className="mt-10">
        {clinic ? (
          <>
            <h2 className="text-xl font-semibold">{clinic.name}</h2>
            {clinic.role === "viewer" && (
              <p className="mt-2 text-slate-700">
                Read-only: you can view this clinic but not change it.
              </p>
            )}
            <p className="mt-2 flex gap-6">
              <Link to="/staff" className={LINK}>
                Staff
              </Link>
              <Link to="/activity" className={LINK}>
                Activity
              </Link>
            </p>
            <Credentials clinicId={clinic.id} status={status} can={clinic.can} />
          </>
        ) : (
          <>
            <p>You have no clinic yet.</p>
            <p className="mt-2">
              <Link to="/onboarding" className={LINK}>
                Set up your clinic
              </Link>
            </p>
          </>
        )}
      </section>
    </main>
  );
}
