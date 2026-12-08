
export type FlowId = typeof FlowId[keyof typeof FlowId];


export const FlowId = {
  login: 'login',
  login_by_code: 'login_by_code',
  mfa_authenticate: 'mfa_authenticate',
  mfa_reauthenticate: 'mfa_reauthenticate',
  provider_redirect: 'provider_redirect',
  provider_signup: 'provider_signup',
  provider_token: 'provider_token',
  reauthenticate: 'reauthenticate',
  reauthenticate_by_code: 'reauthenticate_by_code',
  signup: 'signup',
  verify_email: 'verify_email',
  verify_phone: 'verify_phone',
} as const;
