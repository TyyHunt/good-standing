import type { CredentialOut } from './credentialOut';
import type { StatusCountsOut } from './statusCountsOut';

export interface CredentialListOut {
  counts: StatusCountsOut;
  credentials: CredentialOut[];
}
