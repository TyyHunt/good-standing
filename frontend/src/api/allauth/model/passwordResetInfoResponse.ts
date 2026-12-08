import type { PasswordResetInfoResponseData } from './passwordResetInfoResponseData';
import type { StatusOK } from './statusOK';

export type PasswordResetInfoResponse = {
  status: StatusOK;
  data: PasswordResetInfoResponseData;
};
