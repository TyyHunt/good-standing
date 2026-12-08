
export type ProviderFlowsItem = typeof ProviderFlowsItem[keyof typeof ProviderFlowsItem];


export const ProviderFlowsItem = {
  provider_redirect: 'provider_redirect',
  provider_token: 'provider_token',
} as const;
