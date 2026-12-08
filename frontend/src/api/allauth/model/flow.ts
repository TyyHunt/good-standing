import type { AuthenticatorType } from './authenticatorType';
import type { FlowId } from './flowId';
import type { Provider } from './provider';
import type { ReauthenticationCodeRecipient } from './reauthenticationCodeRecipient';

export interface Flow {
  id: FlowId;
  provider?: Provider;
  is_pending?: true;
  /** Matches `settings.MFA_SUPPORTED_TYPES`. */
  types?: AuthenticatorType[];
  /** Verified destinations that can receive a reauthentication code. */
  recipients?: ReauthenticationCodeRecipient[];
}
