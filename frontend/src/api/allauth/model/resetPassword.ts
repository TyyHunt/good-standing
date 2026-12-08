import type { Password } from './password';

export interface ResetPassword {
  /** The password reset key */
  key: string;
  password: Password;
}
