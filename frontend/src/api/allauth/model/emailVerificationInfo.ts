import type { EmailVerificationInfoData } from './emailVerificationInfoData';
import type { EmailVerificationInfoMeta } from './emailVerificationInfoMeta';
import type { StatusOK } from './statusOK';

export interface EmailVerificationInfo {
  status: StatusOK;
  data: EmailVerificationInfoData;
  meta: EmailVerificationInfoMeta;
}
