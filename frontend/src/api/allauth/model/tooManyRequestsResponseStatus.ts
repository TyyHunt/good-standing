
export type TooManyRequestsResponseStatus = typeof TooManyRequestsResponseStatus[keyof typeof TooManyRequestsResponseStatus];


export const TooManyRequestsResponseStatus = {
  NUMBER_429: 429,
} as const;
