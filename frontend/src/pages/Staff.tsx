import { getRouteApi, Link } from "@tanstack/react-router";
import { useStaffList } from "../api/gen/staff/staff.ts";

const route = getRouteApi("/authenticated/staff");

export function Staff() {
  const { clinic } = route.useRouteContext();

  return (
    <main className="mx-auto max-w-4xl px-6 py-16 text-slate-900">
      <h1 className="text-3xl font-semibold tracking-tight">Staff</h1>
      <p className="mt-2 text-slate-700">{clinic.name}</p>
      <p className="mt-4">
        <Link
          to="/dashboard"
          className="font-medium underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
        >
          Back to the dashboard
        </Link>
      </p>
      <StaffTable clinicId={clinic.id} clinicName={clinic.name} />
    </main>
  );
}

function StaffTable({ clinicId, clinicName }: { clinicId: number; clinicName: string }) {
  const staff = useStaffList(clinicId);

  if (staff.isPending) {
    return (
      <p role="status" className="mt-8 text-slate-700">
        Loading staff
      </p>
    );
  }

  if (staff.isError || staff.data.status !== 200) {
    return (
      <div className="mt-8">
        <p role="alert">Could not load the staff list.</p>
        <button
          type="button"
          onClick={() => void staff.refetch()}
          className="mt-3 rounded-md bg-slate-900 px-4 py-2 font-medium text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
        >
          Try again
        </button>
      </div>
    );
  }

  if (staff.data.data.length === 0) {
    return <p className="mt-8">No staff yet.</p>;
  }

  return (
    <table className="mt-8 w-full text-left">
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
        {staff.data.data.map((member) => (
          <tr key={member.id} className="border-b border-slate-200">
            <td className="py-2 pr-4">{member.full_name}</td>
            <td className="py-2 pr-4">{member.email}</td>
            <td className="py-2 pr-4">{member.job_title}</td>
            <td className="py-2">{member.is_active ? "Active" : "Inactive"}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
