import { type ErrorComponentProps, useRouter } from "@tanstack/react-router";

export function RouteError({ reset }: ErrorComponentProps) {
  const router = useRouter();

  function tryAgain() {
    reset();
    void router.invalidate();
  }

  return (
    <main className="mx-auto max-w-2xl px-6 py-16 text-slate-900">
      <h1 className="text-3xl font-semibold tracking-tight">Something went wrong</h1>
      <p role="alert" className="mt-2 text-slate-700">
        Could not reach the server.
      </p>
      <button
        type="button"
        onClick={tryAgain}
        className="mt-6 rounded-md bg-slate-900 px-4 py-2 font-medium text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
      >
        Try again
      </button>
    </main>
  );
}
