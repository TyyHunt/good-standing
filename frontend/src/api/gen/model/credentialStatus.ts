
export type CredentialStatus = typeof CredentialStatus[keyof typeof CredentialStatus];


export const CredentialStatus = {
  valid: 'valid',
  expiring: 'expiring',
  expired: 'expired',
} as const;
