import { useMetaRead } from "./api/gen/meta/meta.ts";
import { PAYLOAD } from "./payload.ts";

export function App() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-16 text-slate-900" data-payload={PAYLOAD.length}>
      <h1 className="text-3xl font-semibold tracking-tight">Good Standing</h1>
      <p className="mt-2 text-slate-700">
        Tracks the licenses and certifications a clinic's staff must keep current.
      </p>
      <ServerStatus />
    </main>
  );
}

function ServerStatus() {
  const meta = useMetaRead();

  if (meta.isPending) {
    return (
      <p role="status" className="mt-8 text-slate-700">
        Checking the server
      </p>
    );
  }

  if (meta.isError) {
    return (
      <div role="alert" className="mt-8">
        <p>Could not reach the server.</p>
        <button
          type="button"
          onClick={() => void meta.refetch()}
          className="mt-3 rounded-md bg-slate-900 px-4 py-2 text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
        >
          Try again
        </button>
      </div>
    );
  }

  const { commit, database } = meta.data.data;

  return (
    <dl className="mt-8 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2">
      <dt className="font-medium">Commit</dt>
      <dd className="font-mono" data-testid="commit">
        {commit}
      </dd>
      <dt className="font-medium">Database</dt>
      <dd>{database === "ok" ? "Connected" : "Unavailable"}</dd>
    </dl>
  );
}
