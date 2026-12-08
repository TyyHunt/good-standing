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
import { CheckEmail } from "./pages/CheckEmail.tsx";
import { Dashboard } from "./pages/Dashboard.tsx";
import { Home } from "./pages/Home.tsx";
import { Login } from "./pages/Login.tsx";
import { NotFound } from "./pages/NotFound.tsx";
import { RequestPasswordReset } from "./pages/RequestPasswordReset.tsx";
import { ResetPassword } from "./pages/ResetPassword.tsx";
import { RouteError } from "./pages/RouteError.tsx";
import { Signup } from "./pages/Signup.tsx";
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
  validateSearch: (search: Record<string, unknown>): { redirect?: string } => {
    const redirect = safeRedirect(search.redirect);
    return redirect ? { redirect } : {};
  },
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
  component: Dashboard,
});

const routeTree = rootRoute.addChildren([
  homeRoute,
  loginRoute,
  signupRoute,
  checkEmailRoute,
  verifyEmailRoute,
  requestPasswordResetRoute,
  resetPasswordRoute,
  authenticatedRoute.addChildren([dashboardRoute]),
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
