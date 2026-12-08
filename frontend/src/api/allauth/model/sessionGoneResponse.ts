import type { AuthenticationMeta } from './authenticationMeta';
import type { SessionGoneResponseData } from './sessionGoneResponseData';
import type { SessionGoneResponseStatus } from './sessionGoneResponseStatus';

/**
 * The session is expired or invalid.
 */
export interface SessionGoneResponse {
  status: SessionGoneResponseStatus;
  data: SessionGoneResponseData;
  meta: AuthenticationMeta;
}
