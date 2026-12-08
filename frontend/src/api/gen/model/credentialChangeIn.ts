
export interface CredentialChangeIn {
  /** @pattern ^[^\x00]*$ */
  identifier?: string;
  issued_on: string;
  expires_on: string;
}
