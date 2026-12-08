import type { AuthenticatorType } from './authenticatorType';

/**
 * Configuration of the Django `allauth.mfa` app.
 */
export interface MFAConfiguration {
  /** Matches `settings.MFA_SUPPORTED_TYPES`. */
  supported_types: AuthenticatorType[];
}
