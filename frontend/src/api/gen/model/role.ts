
export type Role = typeof Role[keyof typeof Role];


export const Role = {
  admin: 'admin',
  viewer: 'viewer',
} as const;
