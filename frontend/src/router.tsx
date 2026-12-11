import {
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  redirect,
} from "@tanstack/react-router";
import { getAllauthBrowserV1AuthEmailVerify } from "./api/allauth/authentication-account/authentication-account.ts";
import { getAllauthBrowserV1AuthPasswordReset } from "./api/allauth/authentication-password-reset/authentication-password-reset.ts";
import { getAllauthBrowserV1Config } from "./api/allauth/configuration/configuration.ts";
import { meRead } from "./api/gen/accounts/accounts.ts";
import type { CredentialStatus } from "./api/gen/model/credentialStatus.ts";
import { isCredentialStatus } from "./components/Credentials.tsx";
import { RequireOperation } from "./components/RequireOperation.tsx";
import { Activity } from "./pages/Activity.tsx";
import { AddStaff } from "./pages/AddStaff.tsx";
import { CheckEmail } from "./pages/CheckEmail.tsx";
import { AddCredential, EditCredential, RenewCredential } from "./pages/CredentialForms.tsx";
import { Dashboard } from "./pages/Dashboard.tsx";
import { Home } from "./pages/Home.tsx";
import { Login } from "./pages/Login.tsx";
import { NotFound } from "./pages/NotFound.tsx";
import { Onboarding } from "./pages/Onboarding.tsx";
import { RequestPasswordReset } from "./pages/RequestPasswordReset.tsx";
import { ResetPassword } from "./pages/ResetPassword.tsx";
import { RouteError } from "./pages/RouteError.tsx";
import { Signup } from "./pages/Signup.tsx";
import { Staff } from "./pages/Staff.tsx";
import { VerifyEmail } from "./pages/VerifyEmail.tsx";
import { RouteAnnouncer } from "./RouteAnnouncer.tsx";
import { safeRedirect } from "./safeRedirect.ts";

const rootRoute = createRootRoute({
  component: () => (
    <>
      <Outlet />
      <RouteAnnouncer />
    </>
  ),
});

const homeRoute = createRoute({ getParentRoute: () => rootRoute, path: "/", component: Home });

const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/account/login",
  validateSearch: (search: Record<string, unknown>): { redirect?: string | undefined } => ({
    redirect: safeRedirect(search.redirect),
  }),
  component: Login,
});

const signupRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/account/signup",
  loader: () => getAllauthBrowserV1Config(),
  component: Signup,
});

const checkEmailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/account/verify-email",
  component: CheckEmail,
});

const verifyEmailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/account/verify-email/$key",
  loader: ({ params }) =>
    getAllauthBrowserV1AuthEmailVerify({ headers: { "X-Email-Verification-Key": params.key } }),
  component: VerifyEmail,
});

const requestPasswordResetRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/account/password/reset",
  component: RequestPasswordReset,
});

const resetPasswordRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/account/password/reset/key/$key",
  loader: ({ params }) =>
    getAllauthBrowserV1AuthPasswordReset({ headers: { "X-Password-Reset-Key": params.key } }),
  component: ResetPassword,
});

const authenticatedRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: "authenticated",
  beforeLoad: async ({ location }) => {
    const me = await meRead();
    if (me.status !== 200) {
      throw redirect({ to: "/account/login", search: { redirect: location.href } });
    }
    return { me: me.data };
  },
});

const dashboardRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: "/dashboard",
  validateSearch: (search: Record<string, unknown>): { status?: CredentialStatus | undefined } => ({
    status: isCredentialStatus(search.status) ? search.status : undefined,
  }),
  component: Dashboard,
});

const onboardingRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: "/onboarding",
  beforeLoad: ({ context }) => {
    if (context.me.organizations[0]) {
      throw redirect({ to: "/dashboard" });
    }
  },
  component: Onboarding,
});

const clinicRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  id: "clinic",
  beforeLoad: ({ context }) => {
    const clinic = context.me.organizations[0];
    if (!clinic) {
      throw redirect({ to: "/onboarding" });
    }
    return { clinic };
  },
});

const staffRoute = createRoute({
  getParentRoute: () => clinicRoute,
  path: "/staff",
  component: Staff,
});

const activityRoute = createRoute({
  getParentRoute: () => clinicRoute,
  path: "/activity",
  component: Activity,
});

const addStaffRoute = createRoute({
  getParentRoute: () => clinicRoute,
  path: "/staff/new",
  component: () => (
    <RequireOperation operation="staff_create" title="Add a staff member">
      <AddStaff />
    </RequireOperation>
  ),
});

const addCredentialRoute = createRoute({
  getParentRoute: () => clinicRoute,
  path: "/credentials/new",
  component: () => (
    <RequireOperation operation="credential_create" title="Add a credential">
      <AddCredential />
    </RequireOperation>
  ),
});

const editCredentialRoute = createRoute({
  getParentRoute: () => clinicRoute,
  path: "/credentials/$credentialId/edit",
  component: () => (
    <RequireOperation operation="credential_update" title="Edit a credential">
      <EditCredential />
    </RequireOperation>
  ),
});

const renewCredentialRoute = createRoute({
  getParentRoute: () => clinicRoute,
  path: "/credentials/$credentialId/renew",
  component: () => (
    <RequireOperation operation="credential_renew" title="Renew a credential">
      <RenewCredential />
    </RequireOperation>
  ),
});

const routeTree = rootRoute.addChildren([
  homeRoute,
  loginRoute,
  signupRoute,
  checkEmailRoute,
  verifyEmailRoute,
  requestPasswordResetRoute,
  resetPasswordRoute,
  authenticatedRoute.addChildren([
    dashboardRoute,
    onboardingRoute,
    clinicRoute.addChildren([
      staffRoute,
      activityRoute,
      addStaffRoute,
      addCredentialRoute,
      editCredentialRoute,
      renewCredentialRoute,
    ]),
  ]),
]);

export const router = createRouter({
  routeTree,
  defaultErrorComponent: RouteError,
  defaultNotFoundComponent: NotFound,
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
