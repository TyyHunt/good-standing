
export interface BaseAuthenticationMeta {
  /** The session token (`app` clients only). */
  session_token?: string;
  /** The access token (`app` clients only). */
  access_token?: string;
}
