
export type ErrorResponseStatus = typeof ErrorResponseStatus[keyof typeof ErrorResponseStatus];


export const ErrorResponseStatus = {
  NUMBER_400: 400,
} as const;
