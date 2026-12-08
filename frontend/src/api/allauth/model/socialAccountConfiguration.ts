import type { ProviderList } from './providerList';

/**
 * Configuration of the Django `allauth.socialaccount` app.
 */
export interface SocialAccountConfiguration {
  providers: ProviderList;
}
