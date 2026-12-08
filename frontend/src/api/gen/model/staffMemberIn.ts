
export interface StaffMemberIn {
  /** @pattern ^[^\x00]*$ */
  full_name: string;
  /** @pattern ^[^\x00]*$ */
  email: string;
  /** @pattern ^[^\x00]*$ */
  job_title?: string;
}
