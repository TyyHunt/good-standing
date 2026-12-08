import { useQueryClient } from "@tanstack/react-query";
import { getRouteApi, useNavigate, useRouter } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { getStaffListQueryKey, staffCreate } from "../api/gen/staff/staff.ts";
import { BUTTON } from "../classes.ts";
import { TextField } from "../components/TextField.tsx";
import { showServerErrors, UNREACHABLE } from "../serverErrors.ts";
import { useOnline } from "../useOnline.ts";

const route = getRouteApi("/authenticated/clinic/staff/new");

type StaffFields = { full_name: string; email: string; job_title: string };

export function AddStaff() {
  const { clinic } = route.useRouteContext();
  const navigate = useNavigate();
  const router = useRouter();
  const queryClient = useQueryClient();
  const online = useOnline();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<StaffFields>();

  const onSubmit = handleSubmit(async (fields) => {
    const response = await staffCreate(clinic.id, fields).catch(() => undefined);
    if (!response) {
      setError("root", { message: UNREACHABLE });
      return;
    }
    if (response.status === 201) {
      await navigate({ to: "/staff" });
      await queryClient.invalidateQueries({ queryKey: getStaffListQueryKey(clinic.id) });
      return;
    }
    if (response.status === 401) {
      await router.invalidate();
      return;
    }
    if (response.status === 404) {
      setError("root", { message: "This clinic is no longer available to you." });
      await router.invalidate();
      return;
    }
    if (response.status === 403) {
      setError("root", { message: response.data.detail });
      return;
    }
    showServerErrors(setError, ["full_name", "email", "job_title"], response);
  });

  return (
    <main className="mx-auto max-w-md px-6 py-16 text-slate-900">
      <h1 className="text-3xl font-semibold tracking-tight">Add a staff member</h1>
      <p className="mt-2 text-slate-700">{clinic.name}</p>
      {!online && (
        <p id="offline" role="status" className="mt-6 rounded-md bg-amber-100 px-4 py-3">
          You are offline. Add the staff member once your connection is back.
        </p>
      )}
      <form noValidate onSubmit={onSubmit} className="mt-8 space-y-6">
        <TextField
          label="Full name"
          autoComplete="name"
          required
          error={errors.full_name?.message}
          {...register("full_name")}
        />
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          required
          error={errors.email?.message}
          {...register("email")}
        />
        <TextField
          label="Job title"
          autoComplete="organization-title"
          error={errors.job_title?.message}
          {...register("job_title")}
        />
        {errors.root && (
          <p role="alert" className="text-red-700">
            {errors.root.message}
          </p>
        )}
        <button
          type="submit"
          disabled={!online || isSubmitting}
          aria-describedby={online ? undefined : "offline"}
          className={BUTTON}
        >
          Add staff member
        </button>
      </form>
    </main>
  );
}
