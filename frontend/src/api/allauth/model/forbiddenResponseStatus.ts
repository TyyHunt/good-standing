
export type ForbiddenResponseStatus = typeof ForbiddenResponseStatus[keyof typeof ForbiddenResponseStatus];


export const ForbiddenResponseStatus = {
  NUMBER_403: 403,
} as const;
