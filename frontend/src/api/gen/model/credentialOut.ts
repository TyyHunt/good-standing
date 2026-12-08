import type { CredentialStatus } from './credentialStatus';

export interface CredentialOut {
  id: number;
  staff_member: string;
  credential_type: string;
  identifier: string;
  issued_on: string;
  expires_on: string;
  status: CredentialStatus;
}
