import { useNavigate } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { organizationCreate } from "../api/gen/organizations/organizations.ts";
import { BUTTON } from "../classes.ts";
import { TextField } from "../components/TextField.tsx";
import { UNREACHABLE } from "../serverErrors.ts";
import { useOnline } from "../useOnline.ts";

type ClinicFields = { name: string };

export function Onboarding() {
  const navigate = useNavigate();
  const online = useOnline();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ClinicFields>();

  const onSubmit = handleSubmit(async (fields) => {
    const response = await organizationCreate(fields).catch(() => undefined);
    if (!response) {
      setError("root", { message: UNREACHABLE });
      return;
    }
    const status: number = response.status;
    if (response.status === 201) {
      await navigate({ to: "/staff" });
      return;
    }
    if (response.status === 401) {
      await navigate({ to: "/account/login", search: { redirect: "/onboarding" } });
      return;
    }
    if (status === 422) {
      setError("name", { message: "Enter a name of 1 to 200 characters." }, { shouldFocus: true });
      return;
    }
    setError("root", { message: "Could not create the clinic. Try again." });
  });

  return (
    <main className="mx-auto max-w-md px-6 py-16 text-slate-900">
      <h1 className="text-3xl font-semibold tracking-tight">Name your clinic</h1>
      {!online && (
        <p id="offline" role="status" className="mt-6 rounded-md bg-amber-100 px-4 py-3">
          You are offline. Create the clinic once your connection is back.
        </p>
      )}
      <form noValidate onSubmit={onSubmit} className="mt-8 space-y-6">
        <TextField
          label="Clinic name"
          autoComplete="organization"
          maxLength={200}
          required
          error={errors.name?.message}
          {...register("name")}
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
          Create clinic
        </button>
      </form>
    </main>
  );
}
