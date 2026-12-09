import type { ActivityOutChanges } from './activityOutChanges';

export interface ActivityOut {
  id: number;
  action: string;
  actor: string | null;
  target_type: string;
  target_id: number;
  changes: ActivityOutChanges;
  created_at: string;
}
