import type { Email } from './email';
import type { User } from './user';

export type EmailVerificationInfoData = {
  email: Email;
  user: User;
};
