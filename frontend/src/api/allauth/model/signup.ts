import type { BaseSignup } from './baseSignup';
import type { Password } from './password';

export type Signup = BaseSignup & {
  password: Password;
};
