
export type ConflictResponseStatus = typeof ConflictResponseStatus[keyof typeof ConflictResponseStatus];


export const ConflictResponseStatus = {
  NUMBER_409: 409,
} as const;
