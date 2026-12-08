
export type AuthenticationResponseStatus = typeof AuthenticationResponseStatus[keyof typeof AuthenticationResponseStatus];


export const AuthenticationResponseStatus = {
  NUMBER_401: 401,
} as const;
