import { getRouteApi, Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { LINK } from "../classes.ts";

const clinicRoute = getRouteApi("/authenticated/clinic");

type RequireOperationProps = { operation: string; title: string; children: ReactNode };

export function RequireOperation({ operation, title, children }: RequireOperationProps) {
  const { clinic } = clinicRoute.useRouteContext();

  if (clinic.can.includes(operation)) {
    return children;
  }

  return (
    <main className="mx-auto max-w-md px-6 py-16 text-slate-900">
      <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
      <p className="mt-2 text-slate-700">{clinic.name}</p>
      <p className="mt-8">Only an admin of this clinic can do that.</p>
      <p className="mt-4">
        <Link to="/dashboard" className={LINK}>
          Back to the dashboard
        </Link>
      </p>
    </main>
  );
}
