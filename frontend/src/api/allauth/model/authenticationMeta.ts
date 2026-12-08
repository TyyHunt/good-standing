import type { BaseAuthenticationMeta } from './baseAuthenticationMeta';

export type AuthenticationMeta = BaseAuthenticationMeta & {
  is_authenticated: boolean;
};
