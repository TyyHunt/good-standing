import { getRouteApi, Link, useRouter } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import type { StaffMemberOut } from "../api/gen/model/staffMemberOut.ts";
import { useStaffList } from "../api/gen/staff/staff.ts";
import { BUTTON, LINK } from "../classes.ts";

const route = getRouteApi("/authenticated/clinic/staff");

export function Staff() {
  const { clinic } = route.useRouteContext();

  return (
    <main className="mx-auto max-w-4xl px-6 py-16 text-slate-900">
      <h1 className="text-3xl font-semibold tracking-tight">Staff</h1>
      <p className="mt-2 text-slate-700">{clinic.name}</p>
      <p className="mt-4">
        <Link to="/dashboard" className={LINK}>
          Back to the dashboard
        </Link>
      </p>
      {clinic.can.includes("staff_create") && (
        <p className="mt-2">
          <Link to="/staff/new" className={LINK}>
            Add a staff member
          </Link>
        </p>
      )}
      <StaffTable clinicId={clinic.id} clinicName={clinic.name} />
    </main>
  );
}

function StaffTable({ clinicId, clinicName }: { clinicId: number; clinicName: string }) {
  const router = useRouter();
  const region = useRef<HTMLElement>(null);
  const staff = useStaffList(clinicId);
  const answer = staff.data?.status;

  useEffect(() => {
    if (answer === 401 || answer === 404) {
      void router.invalidate();
    }
  }, [answer, router]);

  function tryAgain() {
    region.current?.focus();
    void staff.refetch();
  }

  return (
    <section ref={region} tabIndex={-1} aria-label="Staff list" className="mt-8">
      {staff.isPending ? (
        <p role="status" className="text-slate-700">
          Loading staff
        </p>
      ) : answer === 401 || answer === 404 ? (
        <p role="status" className="text-slate-700">
          Checking your access
        </p>
      ) : staff.isError || staff.data.status !== 200 ? (
        <>
          <p role="alert">Could not load the staff list.</p>
          <button type="button" onClick={tryAgain} className={`mt-3 ${BUTTON}`}>
            Try again
          </button>
        </>
      ) : (
        <StaffRows staff={staff.data.data} clinicName={clinicName} />
      )}
    </section>
  );
}

function StaffRows({ staff, clinicName }: { staff: StaffMemberOut[]; clinicName: string }) {
  if (staff.length === 0) {
    return <p>No staff yet.</p>;
  }

  return (
    <table className="w-full text-left">
      <caption className="sr-only">Staff at {clinicName}</caption>
      <thead>
        <tr className="border-b border-slate-300">
          <th scope="col" className="py-2 pr-4 font-semibold">
            Name
          </th>
          <th scope="col" className="py-2 pr-4 font-semibold">
            Email
          </th>
          <th scope="col" className="py-2 pr-4 font-semibold">
            Job title
          </th>
          <th scope="col" className="py-2 font-semibold">
            Status
          </th>
        </tr>
      </thead>
      <tbody>
        {staff.map((member) => (
          <tr key={member.id} className="border-b border-slate-200">
            <td className="py-2 pr-4">{member.full_name}</td>
            <td className="break-all py-2 pr-4">{member.email}</td>
            <td className="py-2 pr-4">{member.job_title}</td>
            <td className="py-2">{member.is_active ? "Active" : "Inactive"}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
