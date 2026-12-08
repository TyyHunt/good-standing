import { useQueryClient } from "@tanstack/react-query";
import { getRouteApi, Link, useNavigate, useRouter } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { type FieldErrors, type UseFormRegister, useForm } from "react-hook-form";
import { useCredentialTypeList } from "../api/gen/credential-types/credential-types.ts";
import {
  credentialCreate,
  credentialRenew,
  credentialUpdate,
  getCredentialListQueryKey,
  useCredentialList,
} from "../api/gen/credentials/credentials.ts";
import type { CredentialOut } from "../api/gen/model/credentialOut.ts";
import { useStaffList } from "../api/gen/staff/staff.ts";
import { BUTTON, LINK } from "../classes.ts";
import { SelectField } from "../components/SelectField.tsx";
import { TextField } from "../components/TextField.tsx";
import { showServerErrors, UNREACHABLE } from "../serverErrors.ts";
import { useOnline } from "../useOnline.ts";

const addRoute = getRouteApi("/authenticated/clinic/credentials/new");
const editRoute = getRouteApi("/authenticated/clinic/credentials/$credentialId/edit");
const renewRoute = getRouteApi("/authenticated/clinic/credentials/$credentialId/renew");

type DateFields = { identifier: string; issued_on: string; expires_on: string };
type AddFields = DateFields & { staff_member_id: string; credential_type_id: string };
type Answer = { status: number; data: unknown } | undefined;

function detailOf(data: unknown): string {
  return typeof data === "object" && data !== null && "detail" in data
    ? String(data.detail)
    : UNREACHABLE;
}

function useAnswer(clinicId: number) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const router = useRouter();

  return async (
    answer: Answer,
    setError: (field: "root", error: { message: string }) => void,
    onFieldErrors: (answer: { status: number; data: unknown }) => void,
  ) => {
    if (!answer) {
      setError("root", { message: UNREACHABLE });
      return;
    }
    if (answer.status === 200 || answer.status === 201) {
      await queryClient.invalidateQueries({ queryKey: getCredentialListQueryKey(clinicId) });
      await navigate({ to: "/dashboard" });
      return;
    }
    if (answer.status === 401) {
      await router.invalidate();
      return;
    }
    if (answer.status === 403 || answer.status === 404 || answer.status === 409) {
      setError("root", { message: detailOf(answer.data) });
      return;
    }
    onFieldErrors(answer);
  };
}

function FormPage({
  title,
  clinic,
  children,
}: {
  title: string;
  clinic: string;
  children: ReactNode;
}) {
  const online = useOnline();
  return (
    <main className="mx-auto max-w-md px-6 py-16 text-slate-900">
      <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
      <p className="mt-2 text-slate-700">{clinic}</p>
      <p className="mt-4">
        <Link to="/dashboard" className={LINK}>
          Back to the dashboard
        </Link>
      </p>
      {!online && (
        <p id="offline" role="status" className="mt-6 rounded-md bg-amber-100 px-4 py-3">
          You are offline. Save the credential once your connection is back.
        </p>
      )}
      {children}
    </main>
  );
}

function DateInputs({
  register,
  errors,
}: {
  register: UseFormRegister<DateFields>;
  errors: FieldErrors<DateFields>;
}) {
  return (
    <>
      <TextField
        label="Identifier"
        error={errors.identifier?.message}
        {...register("identifier")}
      />
      <TextField
        label="Issued on"
        type="date"
        required
        error={errors.issued_on?.message}
        {...register("issued_on")}
      />
      <TextField
        label="Expires on"
        type="date"
        required
        error={errors.expires_on?.message}
        {...register("expires_on")}
      />
    </>
  );
}

function Submit({ label, root, busy }: { label: string; root: string | undefined; busy: boolean }) {
  const online = useOnline();
  return (
    <>
      {root && (
        <p role="alert" className="text-red-700">
          {root}
        </p>
      )}
      <button
        type="submit"
        disabled={!online || busy}
        aria-describedby={online ? undefined : "offline"}
        className={BUTTON}
      >
        {label}
      </button>
    </>
  );
}

export function AddCredential() {
  const { clinic } = addRoute.useRouteContext();
  const staff = useStaffList(clinic.id);
  const types = useCredentialTypeList();
  const answer = useAnswer(clinic.id);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<AddFields>();

  const onSubmit = handleSubmit(async (fields) => {
    const response = await credentialCreate(clinic.id, {
      ...fields,
      staff_member_id: Number(fields.staff_member_id),
      credential_type_id: Number(fields.credential_type_id),
    }).catch(() => undefined);
    await answer(response, setError, (reply) =>
      showServerErrors(
        setError,
        ["staff_member_id", "credential_type_id", "identifier", "issued_on", "expires_on"],
        reply,
      ),
    );
  });

  const staffMembers = staff.data?.status === 200 ? staff.data.data : undefined;
  const credentialTypes = types.data?.status === 200 ? types.data.data : undefined;

  return (
    <FormPage title="Add a credential" clinic={clinic.name}>
      {!staffMembers || !credentialTypes ? (
        <p role="status" className="mt-8 text-slate-700">
          {staff.isError || types.isError ? UNREACHABLE : "Loading the form"}
        </p>
      ) : (
        <form noValidate onSubmit={onSubmit} className="mt-8 space-y-6">
          <SelectField
            label="Staff member"
            required
            error={errors.staff_member_id?.message}
            {...register("staff_member_id")}
          >
            <option value="">Choose a staff member</option>
            {staffMembers.map((member) => (
              <option key={member.id} value={member.id}>
                {member.full_name}
              </option>
            ))}
          </SelectField>
          <SelectField
            label="Credential type"
            required
            error={errors.credential_type_id?.message}
            {...register("credential_type_id")}
          >
            <option value="">Choose a credential type</option>
            {credentialTypes.map((type) => (
              <option key={type.id} value={type.id}>
                {type.name}
              </option>
            ))}
          </SelectField>
          <TextField
            label="Identifier"
            error={errors.identifier?.message}
            {...register("identifier")}
          />
          <TextField
            label="Issued on"
            type="date"
            required
            error={errors.issued_on?.message}
            {...register("issued_on")}
          />
          <TextField
            label="Expires on"
            type="date"
            required
            error={errors.expires_on?.message}
            {...register("expires_on")}
          />
          <Submit label="Add credential" root={errors.root?.message} busy={isSubmitting} />
        </form>
      )}
    </FormPage>
  );
}

function useClinicCredential(clinicId: number, credentialId: string) {
  const list = useCredentialList(clinicId);
  const credential =
    list.data?.status === 200
      ? list.data.data.credentials.find((row) => row.id === Number(credentialId))
      : undefined;
  return { list, credential };
}

function CredentialMissing({ pending }: { pending: boolean }) {
  return (
    <p role="status" className="mt-8 text-slate-700">
      {pending ? "Loading the credential" : "This credential is not in your clinic's current list."}
    </p>
  );
}

export function EditCredential() {
  const { clinic } = editRoute.useRouteContext();
  const { credentialId } = editRoute.useParams();
  const { list, credential } = useClinicCredential(clinic.id, credentialId);
  return (
    <FormPage title="Edit a credential" clinic={clinic.name}>
      {credential ? (
        <EditForm clinicId={clinic.id} credential={credential} />
      ) : (
        <CredentialMissing pending={list.isPending} />
      )}
    </FormPage>
  );
}

function EditForm({ clinicId, credential }: { clinicId: number; credential: CredentialOut }) {
  const answer = useAnswer(clinicId);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<DateFields>({
    defaultValues: {
      identifier: credential.identifier,
      issued_on: credential.issued_on,
      expires_on: credential.expires_on,
    },
  });

  const onSubmit = handleSubmit(async (fields) => {
    const response = await credentialUpdate(clinicId, credential.id, fields).catch(() => undefined);
    await answer(response, setError, (reply) =>
      showServerErrors(setError, ["identifier", "issued_on", "expires_on"], reply),
    );
  });

  return (
    <form noValidate onSubmit={onSubmit} className="mt-8 space-y-6">
      <p>
        {credential.credential_type} for {credential.staff_member}
      </p>
      <DateInputs register={register} errors={errors} />
      <Submit label="Save changes" root={errors.root?.message} busy={isSubmitting} />
    </form>
  );
}

export function RenewCredential() {
  const { clinic } = renewRoute.useRouteContext();
  const { credentialId } = renewRoute.useParams();
  const { list, credential } = useClinicCredential(clinic.id, credentialId);
  return (
    <FormPage title="Renew a credential" clinic={clinic.name}>
      {credential ? (
        <RenewForm clinicId={clinic.id} credential={credential} />
      ) : (
        <CredentialMissing pending={list.isPending} />
      )}
    </FormPage>
  );
}

function RenewForm({ clinicId, credential }: { clinicId: number; credential: CredentialOut }) {
  const answer = useAnswer(clinicId);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<DateFields>();

  const onSubmit = handleSubmit(async (fields) => {
    const response = await credentialRenew(clinicId, credential.id, fields).catch(() => undefined);
    await answer(response, setError, (reply) =>
      showServerErrors(setError, ["identifier", "issued_on", "expires_on"], reply),
    );
  });

  return (
    <form noValidate onSubmit={onSubmit} className="mt-8 space-y-6">
      <p>
        Renewing {credential.credential_type} for {credential.staff_member}, which expires on{" "}
        {credential.expires_on}.
      </p>
      <DateInputs register={register} errors={errors} />
      <Submit label="Renew credential" root={errors.root?.message} busy={isSubmitting} />
    </form>
  );
}
