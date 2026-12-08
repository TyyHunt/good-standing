import type { Email } from './email';
import type { Password } from './password';
import type { Phone } from './phone';
import type { Username } from './username';

export type Login = ({
  username: Username;
} | {
  email: Email;
} | {
  phone: Phone;
}) & {
  password: Password;
};
