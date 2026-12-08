
export interface CredentialIn {
  staff_member_id: number;
  credential_type_id: number;
  /** @pattern ^[^\x00]*$ */
  identifier?: string;
  issued_on: string;
  expires_on: string;
}
