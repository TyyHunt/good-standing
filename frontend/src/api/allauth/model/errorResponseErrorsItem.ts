
export type ErrorResponseErrorsItem = {
  /** An error code. */
  code: string;
  /** The name of the input parameter that was incorrect. */
  param?: string;
  /** A human readable error message. */
  message: string;
};
