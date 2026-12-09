import type { Role } from './role';

export interface OrganizationOut {
  id: number;
  name: string;
  role: Role;
  can: string[];
}
