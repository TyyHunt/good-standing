import { keepPreviousData } from "@tanstack/react-query";
import { Link, useRouter } from "@tanstack/react-router";
import { type ReactNode, useEffect, useRef } from "react";
import { useCredentialList } from "../api/gen/credentials/credentials.ts";
import type { CredentialListOut } from "../api/gen/model/credentialListOut.ts";
import { CredentialStatus } from "../api/gen/model/credentialStatus.ts";
import { BUTTON, LINK } from "../classes.ts";
import { useOnline } from "../useOnline.ts";

const STATUSES = Object.values(CredentialStatus);

const ACTIVE = { className: "decoration-2", style: { fontWeight: 700 } };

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

function nameOf(row: { identifier: string; credential_type: string; staff_member: string }) {
  const name = `${row.credential_type} for ${row.staff_member}`;
  return row.identifier ? `${name} (${row.identifier})` : name;
}

export function isCredentialStatus(value: unknown): value is CredentialStatus {
  return STATUSES.some((status) => status === value);
}

type CredentialsProps = {
  clinicId: number;
  status: CredentialStatus | undefined;
  can: string[];
};

export function Credentials({ clinicId, status, can }: CredentialsProps) {
  const online = useOnline();
  const router = useRouter();
  const region = useRef<HTMLElement>(null);
  const credentials = useCredentialList(clinicId, status ? { status } : undefined, {
    query: { placeholderData: keepPreviousData },
  });
  const answer = credentials.data?.status;

  useEffect(() => {
    if (answer === 401 || answer === 404) {
      void router.invalidate();
    }
  }, [answer, router]);

  function tryAgain() {
    region.current?.focus();
    void credentials.refetch();
  }

  return (
    <section ref={region} tabIndex={-1} aria-label="Credentials" className="mt-8">
      {credentials.isPending ? (
        <p role="status" className="text-slate-700">
          Loading credentials
        </p>
      ) : answer === 401 || answer === 404 ? (
        <p role="status" className="text-slate-700">
          Checking your access
        </p>
      ) : credentials.isError || credentials.data.status !== 200 ? (
        <>
          <p role="alert">Could not load the credentials.</p>
          <button type="button" onClick={tryAgain} className={`mt-3 ${BUTTON}`}>
            Try again
          </button>
        </>
      ) : (
        <CredentialView
          data={credentials.data.data}
          status={status}
          can={can}
          online={online}
          loading={credentials.isPlaceholderData}
        />
      )}
    </section>
  );
}

type CredentialViewProps = {
  data: CredentialListOut;
  status: CredentialStatus | undefined;
  can: string[];
  online: boolean;
  loading: boolean;
};

function CredentialView({ data, status, can, online, loading }: CredentialViewProps): ReactNode {
  const { counts, credentials: rows } = data;
  const canEdit = can.includes("credential_update");
  const canRenew = can.includes("credential_renew");
  const total = counts.valid + counts.expiring + counts.expired;

  return (
    <>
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
              activeOptions={{ exact: true }}
              activeProps={ACTIVE}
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
                activeOptions={{ exact: true }}
                activeProps={ACTIVE}
                className={LINK}
              >
                {LABELS[option]} <span className="tabular-nums">{counts[option]}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      {can.includes("credential_create") && (
        <p className="mt-4">
          <Link to="/credentials/new" className={LINK}>
            Add a credential
          </Link>
        </p>
      )}
      {loading ? (
        <p role="status" className="mt-6 text-slate-700">
          {status ? `Loading ${LABELS[status].toLowerCase()} credentials` : "Loading credentials"}
        </p>
      ) : rows.length === 0 ? (
        status ? (
          <div className="mt-6">
            <p>No {LABELS[status].toLowerCase()} credentials.</p>
            <p className="mt-2">
              <Link to="/dashboard" search={{}} activeOptions={{ exact: true }} className={LINK}>
                Clear filter
              </Link>
            </p>
          </div>
        ) : (
          <p className="mt-6">No credentials yet.</p>
        )
      ) : (
        <div className="mt-6">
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
                <th scope="col" className="hidden py-2 pr-4 font-semibold sm:table-cell">
                  Credential
                </th>
                <th scope="col" className="py-2 pr-4 font-semibold">
                  Expires
                </th>
                <th scope="col" className="hidden py-2 pr-4 font-semibold sm:table-cell">
                  Identifier
                </th>
                {(canEdit || canRenew) && (
                  <th scope="col" className="py-2 font-semibold">
                    Actions
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-b border-slate-200">
                  <td className="py-2 pr-4">
                    {row.staff_member}
                    <span className="block text-sm text-slate-600 sm:hidden">
                      {row.credential_type}
                    </span>
                  </td>
                  <td className={`whitespace-nowrap py-2 pr-4 font-medium ${COLOURS[row.status]}`}>
                    <span aria-hidden="true">{ICONS[row.status]}</span> {LABELS[row.status]}
                  </td>
                  <td className="hidden py-2 pr-4 sm:table-cell">{row.credential_type}</td>
                  <td className="py-2 pr-4 tabular-nums">{row.expires_on}</td>
                  <td className="hidden py-2 pr-4 font-mono sm:table-cell">{row.identifier}</td>
                  {(canEdit || canRenew) && (
                    <td className="py-2">
                      <span className="flex flex-col gap-1 sm:flex-row sm:gap-3">
                        {canEdit && (
                          <Link
                            to="/credentials/$credentialId/edit"
                            params={{ credentialId: String(row.id) }}
                            className={LINK}
                          >
                            Edit<span className="sr-only"> {nameOf(row)}</span>
                          </Link>
                        )}
                        {canRenew && (
                          <Link
                            to="/credentials/$credentialId/renew"
                            params={{ credentialId: String(row.id) }}
                            className={LINK}
                          >
                            Renew<span className="sr-only"> {nameOf(row)}</span>
                          </Link>
                        )}
                      </span>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
