
export interface User {
  /** The user ID. */
  id?: number;
  /** The display name for the user. */
  display: string;
  /** The email address. */
  email?: string;
  /** Whether or not the account has a password set. */
  has_usable_password: boolean;
  /** The username. */
  username: string;
}
