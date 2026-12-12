
export interface CredentialChangeIn {
  /** @pattern ^[^\x00-\x1f\x7f-\x9f\u2028\u2029]*$ */
  identifier: string;
  issued_on: string;
  expires_on: string;
}
