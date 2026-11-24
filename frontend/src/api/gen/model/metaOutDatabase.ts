
export type MetaOutDatabase = typeof MetaOutDatabase[keyof typeof MetaOutDatabase];


export const MetaOutDatabase = {
  ok: 'ok',
  unavailable: 'unavailable',
} as const;
