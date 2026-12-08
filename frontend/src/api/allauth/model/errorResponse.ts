import type { ErrorResponseErrorsItem } from './errorResponseErrorsItem';
import type { ErrorResponseStatus } from './errorResponseStatus';

export interface ErrorResponse {
  status?: ErrorResponseStatus;
  errors?: ErrorResponseErrorsItem[];
}
