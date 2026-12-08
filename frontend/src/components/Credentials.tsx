import { keepPreviousData } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useCredentialList } from "../api/gen/credentials/credentials.ts";
import { CredentialStatus } from "../api/gen/model/credentialStatus.ts";
import { BUTTON, LINK } from "../classes.ts";
import { useOnline } from "../useOnline.ts";

const STATUSES = Object.values(CredentialStatus);

const LABELS: Record<CredentialStatus, string> = {
  valid: "Valid",
  expiring: "Expiring",
  expired: "Expired",
};

const ICONS: Record<CredentialStatus, string> = {
  valid: "✓",
  expiring: "!",
  expired: "✕",
};

const COLOURS: Record<CredentialStatus, string> = {
  valid: "text-green-800",
  expiring: "text-amber-800",
  expired: "text-red-700",
};

export function isCredentialStatus(value: unknown): value is CredentialStatus {
  return STATUSES.some((status) => status === value);
}

type CredentialsProps = { clinicId: number; status: CredentialStatus | undefined };

export function Credentials({ clinicId, status }: CredentialsProps) {
  const online = useOnline();
  const credentials = useCredentialList(clinicId, status ? { status } : undefined, {
    query: { placeholderData: keepPreviousData },
  });

  if (credentials.isPending) {
    return (
      <p role="status" className="mt-8 text-slate-700">
        Loading credentials
      </p>
    );
  }

  if (credentials.isError || credentials.data.status !== 200) {
    return (
      <div className="mt-8">
        <p role="alert">Could not load the credentials.</p>
        <button
          type="button"
          onClick={() => void credentials.refetch()}
          className={`mt-3 ${BUTTON}`}
        >
          Try again
        </button>
      </div>
    );
  }

  const { counts, credentials: rows } = credentials.data.data;
  const total = counts.valid + counts.expiring + counts.expired;

  return (
    <div className="mt-8">
      {!online && (
        <p role="status" className="mb-6 rounded-md bg-amber-100 px-4 py-3">
          You are offline. The list shows what was last loaded.
        </p>
      )}
      <nav aria-label="Filter by status">
        <ul className="flex flex-wrap gap-x-6 gap-y-2">
          <li>
            <Link
              to="/dashboard"
              search={{}}
              aria-current={status ? undefined : "page"}
              className={LINK}
            >
              All <span className="tabular-nums">{total}</span>
            </Link>
          </li>
          {STATUSES.map((option) => (
            <li key={option}>
              <Link
                to="/dashboard"
                search={{ status: option }}
                aria-current={status === option ? "page" : undefined}
                className={LINK}
              >
                {LABELS[option]} <span className="tabular-nums">{counts[option]}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      {rows.length === 0 ? (
        status ? (
          <div className="mt-6">
            <p>No {LABELS[status].toLowerCase()} credentials.</p>
            <p className="mt-2">
              <Link to="/dashboard" search={{}} className={LINK}>
                Clear filter
              </Link>
            </p>
          </div>
        ) : (
          <p className="mt-6">No credentials yet.</p>
        )
      ) : (
        <div className="mt-6 overflow-x-auto">
          <table className="w-full text-left">
            <caption className="sr-only">
              {status ? `${LABELS[status]} credentials` : "All credentials"}
            </caption>
            <thead>
              <tr className="border-b border-slate-300">
                <th scope="col" className="py-2 pr-4 font-semibold">
                  Staff member
                </th>
                <th scope="col" className="py-2 pr-4 font-semibold">
                  Status
                </th>
                <th scope="col" className="py-2 pr-4 font-semibold">
                  Credential
                </th>
                <th scope="col" className="py-2 pr-4 font-semibold">
                  Expires
                </th>
                <th scope="col" className="py-2 font-semibold">
                  Identifier
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-b border-slate-200">
                  <td className="py-2 pr-4">{row.staff_member}</td>
                  <td className={`whitespace-nowrap py-2 pr-4 font-medium ${COLOURS[row.status]}`}>
                    <span aria-hidden="true">{ICONS[row.status]}</span> {LABELS[row.status]}
                  </td>
                  <td className="py-2 pr-4">{row.credential_type}</td>
                  <td className="whitespace-nowrap py-2 pr-4 tabular-nums">{row.expires_on}</td>
                  <td className="whitespace-nowrap py-2 font-mono">{row.identifier}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
