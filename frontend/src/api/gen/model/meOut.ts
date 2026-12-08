import type { OrganizationOut } from './organizationOut';

export interface MeOut {
  id: number;
  email: string;
  organizations: OrganizationOut[];
}
