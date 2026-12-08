import type { AuthenticationMeta } from './authenticationMeta';
import type { AuthenticationResponseData } from './authenticationResponseData';
import type { AuthenticationResponseStatus } from './authenticationResponseStatus';

/**
 * An authentication related response.
 */
export interface AuthenticationResponse {
  status: AuthenticationResponseStatus;
  data: AuthenticationResponseData;
  meta: AuthenticationMeta;
}
