import type { AuthenticationMethod } from './authenticationMethod';
import type { User } from './user';

export interface Authenticated {
  user: User;
  /** A list of methods used to authenticate. */
  methods: AuthenticationMethod[];
}
