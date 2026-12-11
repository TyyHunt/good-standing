import { getRouteApi, Link, useRouter } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import { useActivityList } from "../api/gen/activity/activity.ts";
import type { ActivityOut } from "../api/gen/model/activityOut.ts";
import { BUTTON, LINK } from "../classes.ts";
import { useOnline } from "../useOnline.ts";

const route = getRouteApi("/authenticated/clinic/activity");

const ACTIONS: Record<string, string> = {
  "organization.created": "Created the clinic",
  "staff.created": "Added a staff member",
  "credential.created": "Added a credential",
  "credential.updated": "Edited a credential",
  "credential.renewed": "Renewed a credential",
};

const WHEN = new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" });

function summary({ action, changes }: ActivityOut): string {
  const label = ACTIONS[action] ?? action;
  const subject = [changes.full_name, changes.name, changes.identifier].find(
    (value): value is string => typeof value === "string" && value !== "",
  );
  return subject ? `${label}: ${subject}` : label;
}

export function Activity() {
  const { clinic } = route.useRouteContext();

  return (
    <main className="mx-auto max-w-4xl px-6 py-16 text-slate-900">
      <h1 className="text-3xl font-semibold tracking-tight">Activity</h1>
      <p className="mt-2 text-slate-700">{clinic.name}</p>
      <p className="mt-4">
        <Link to="/dashboard" className={LINK}>
          Back to the dashboard
        </Link>
      </p>
      <ActivityTable clinicId={clinic.id} clinicName={clinic.name} />
    </main>
  );
}

function ActivityTable({ clinicId, clinicName }: { clinicId: number; clinicName: string }) {
  const online = useOnline();
  const router = useRouter();
  const region = useRef<HTMLElement>(null);
  const activity = useActivityList(clinicId);
  const answer = activity.data?.status;

  useEffect(() => {
    if (answer === 401 || answer === 404) {
      void router.invalidate();
    }
  }, [answer, router]);

  function tryAgain() {
    region.current?.focus();
    void activity.refetch();
  }

  return (
    <section ref={region} tabIndex={-1} aria-label="Activity list" className="mt-8">
      {!online && (
        <p role="status" className="mb-6 rounded-md bg-amber-100 px-4 py-3">
          You are offline. The list shows what was last loaded.
        </p>
      )}
      {activity.isPending ? (
        <p role="status" className="text-slate-700">
          Loading activity
        </p>
      ) : answer === 401 || answer === 404 ? (
        <p role="status" className="text-slate-700">
          Checking your access
        </p>
      ) : activity.isError || activity.data.status !== 200 ? (
        <>
          <p role="alert">Could not load the activity.</p>
          <button type="button" onClick={tryAgain} className={`mt-3 ${BUTTON}`}>
            Try again
          </button>
        </>
      ) : (
        <ActivityRows events={activity.data.data} clinicName={clinicName} />
      )}
    </section>
  );
}

function ActivityRows({ events, clinicName }: { events: ActivityOut[]; clinicName: string }) {
  if (events.length === 0) {
    return <p>No activity yet.</p>;
  }

  return (
    <table className="w-full text-left">
      <caption className="sr-only">Activity at {clinicName}, newest first</caption>
      <thead>
        <tr className="border-b border-slate-300">
          <th scope="col" className="py-2 pr-4 font-semibold">
            When
          </th>
          <th scope="col" className="py-2 pr-4 font-semibold">
            Who
          </th>
          <th scope="col" className="py-2 font-semibold">
            What
          </th>
        </tr>
      </thead>
      <tbody>
        {events.map((event) => (
          <tr key={event.id} className="border-b border-slate-200">
            <td className="whitespace-nowrap py-2 pr-4">
              <time dateTime={event.created_at}>{WHEN.format(new Date(event.created_at))}</time>
            </td>
            <td className="break-all py-2 pr-4">{event.actor ?? "A removed account"}</td>
            <td className="py-2">{summary(event)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
