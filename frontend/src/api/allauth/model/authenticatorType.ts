
/**
 * The type of authenticator.
 */
export type AuthenticatorType = typeof AuthenticatorType[keyof typeof AuthenticatorType];


export const AuthenticatorType = {
  recovery_codes: 'recovery_codes',
  totp: 'totp',
  webauthn: 'webauthn',
} as const;
