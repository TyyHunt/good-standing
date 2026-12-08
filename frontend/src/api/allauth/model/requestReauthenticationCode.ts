import type { Email } from './email';
import type { Phone } from './phone';

export type RequestReauthenticationCode = {
  phone: Phone;
} | {
  email: Email;
};
