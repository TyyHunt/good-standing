import type { AuthenticatorType } from './authenticatorType';
import type { Email } from './email';
import type { Phone } from './phone';
import type { ProviderAccountID } from './providerAccountID';
import type { ProviderID } from './providerID';
import type { Timestamp } from './timestamp';
import type { Username } from './username';

export type AuthenticationMethod = {
  method: 'password';
  at: Timestamp;
  email?: Email;
  username?: Username;
} | {
  method: 'password_reset';
  at: Timestamp;
  email: Email;
} | {
  method: 'code';
  at: Timestamp;
  email: Email;
  reauthenticated?: true;
} | {
  method: 'code';
  at: Timestamp;
  phone: Phone;
  reauthenticated?: true;
} | {
  method: 'password';
  at: Timestamp;
  reauthenticated: true;
} | {
  method: 'socialaccount';
  at: Timestamp;
  provider: ProviderID;
  uid: ProviderAccountID;
} | {
  method: 'mfa';
  at: Timestamp;
  type: AuthenticatorType;
  reauthenticated?: boolean;
};
