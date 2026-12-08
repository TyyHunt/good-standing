
export interface OrganizationIn {
  /**
     * @minLength 1
     * @maxLength 200
     * @pattern ^[^\x00]*$
     */
  name: string;
}
