
export interface StaffMemberIn {
  /** @pattern ^[^\x00-\x1f\x7f-\x9f\u2028\u2029]*$ */
  full_name: string;
  /** @pattern ^[^\x00-\x1f\x7f-\x9f\u2028\u2029]*$ */
  email: string;
  /** @pattern ^[^\x00-\x1f\x7f-\x9f\u2028\u2029]*$ */
  job_title?: string;
}
