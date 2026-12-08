import type { ConfigurationResponseData } from './configurationResponseData';
import type { StatusOK } from './statusOK';

export interface ConfigurationResponse {
  data: ConfigurationResponseData;
  status: StatusOK;
}
