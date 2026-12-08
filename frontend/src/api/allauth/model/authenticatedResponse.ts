import type { Authenticated } from './authenticated';
import type { AuthenticationMeta } from './authenticationMeta';
import type { StatusOK } from './statusOK';

export interface AuthenticatedResponse {
  status: StatusOK;
  data: Authenticated;
  meta: AuthenticationMeta;
}
