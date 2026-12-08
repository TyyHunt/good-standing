import type { Email } from './email';
import type { Phone } from './phone';

export type ReauthenticationCodeRecipient = {
  email: Email;
} | {
  phone: Phone;
};
