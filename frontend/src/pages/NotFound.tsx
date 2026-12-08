import { Link } from "@tanstack/react-router";
import { LINK } from "../classes.ts";

export function NotFound() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-16 text-slate-900">
      <h1 className="text-3xl font-semibold tracking-tight">Page not found</h1>
      <p className="mt-2 text-slate-700">Nothing lives at this address.</p>
      <p className="mt-6">
        <Link to="/" className={LINK}>
          Go to the home page
        </Link>
      </p>
    </main>
  );
}
