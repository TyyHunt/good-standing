import {
  useQuery
} from '@tanstack/react-query';
import type {
  DataTag,
  DefinedInitialDataOptions,
  DefinedUseQueryResult,
  QueryClient,
  QueryFunction,
  QueryKey,
  UndefinedInitialDataOptions,
  UseQueryOptions,
  UseQueryResult
} from '@tanstack/react-query';

import type {
  ConfigurationResponse
} from '../model';

import { apiFetch } from '../../fetcher';


type SecondParameter<T extends (...args: never) => unknown> = Parameters<T>[1];



const withQueryKey = <T extends object, K>(query: T, queryKey: K): T & { queryKey: K } => {
  const result = { queryKey } as T & { queryKey: K };
  for (const key of Object.keys(query)) {
    // The explicit queryKey always wins, matching the previous
    // `{ ...query, queryKey }` spread where it was set last.
    if (key === 'queryKey') continue;
    Object.defineProperty(result, key, {
      enumerable: true,
      configurable: true,
      get: () => (query as Record<string, unknown>)[key],
    });
  }
  return result;
};

export type getAllauthBrowserV1ConfigResponse200 = {
  data: ConfigurationResponse
  status: 200
}

export type getAllauthBrowserV1ConfigResponseSuccess = (getAllauthBrowserV1ConfigResponse200) & {
  headers: Headers;
};
;

export type getAllauthBrowserV1ConfigResponse = (getAllauthBrowserV1ConfigResponseSuccess)

export const getGetAllauthBrowserV1ConfigUrl = () => {




  return `/_allauth/browser/v1/config`
}

/**
 * There are many configuration options that alter the functionality
 * and behavior of django-allauth, some of which can also impact the
 * frontend. Therefore, relevant configuration options are exposed via
 * this endpoint. The data returned is not user/authentication
 * dependent. Hence, it suffices to only fetch this data once at boot
 * time of your application.
 * @summary Get configuration
 */
export const getAllauthBrowserV1Config = async ( options?: Parameters<typeof apiFetch>[1]): Promise<getAllauthBrowserV1ConfigResponse> => {

  return apiFetch<getAllauthBrowserV1ConfigResponse>(getGetAllauthBrowserV1ConfigUrl(),
  {
    ...options,
    method: 'GET'


  }
);}





export const getGetAllauthBrowserV1ConfigQueryKey = () => {
    return [
    `/_allauth/browser/v1/config`
    ] as const;
    }


export const getGetAllauthBrowserV1ConfigQueryOptions = <TData = Awaited<ReturnType<typeof getAllauthBrowserV1Config>>, TError = unknown>( options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAllauthBrowserV1Config>>, TError, TData>>, request?: SecondParameter<typeof apiFetch>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetAllauthBrowserV1ConfigQueryKey();



    const queryFn: QueryFunction<Awaited<ReturnType<typeof getAllauthBrowserV1Config>>> = ({ signal }) => getAllauthBrowserV1Config({ signal, ...requestOptions });





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getAllauthBrowserV1Config>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetAllauthBrowserV1ConfigQueryResult = NonNullable<Awaited<ReturnType<typeof getAllauthBrowserV1Config>>>
export type GetAllauthBrowserV1ConfigQueryError = unknown


/**
 * There are many configuration options that alter the functionality
 * and behavior of django-allauth, some of which can also impact the
 * frontend. Therefore, relevant configuration options are exposed via
 * this endpoint. The data returned is not user/authentication
 * dependent. Hence, it suffices to only fetch this data once at boot
 * time of your application.
 * @summary Get configuration
 */
export function useGetAllauthBrowserV1Config<TData = Awaited<ReturnType<typeof getAllauthBrowserV1Config>>, TError = unknown>(
  options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAllauthBrowserV1Config>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getAllauthBrowserV1Config>>,
          TError,
          Awaited<ReturnType<typeof getAllauthBrowserV1Config>>
        > , 'initialData'
      >, request?: SecondParameter<typeof apiFetch>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * There are many configuration options that alter the functionality
 * and behavior of django-allauth, some of which can also impact the
 * frontend. Therefore, relevant configuration options are exposed via
 * this endpoint. The data returned is not user/authentication
 * dependent. Hence, it suffices to only fetch this data once at boot
 * time of your application.
 * @summary Get configuration
 */
export function useGetAllauthBrowserV1Config<TData = Awaited<ReturnType<typeof getAllauthBrowserV1Config>>, TError = unknown>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAllauthBrowserV1Config>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getAllauthBrowserV1Config>>,
          TError,
          Awaited<ReturnType<typeof getAllauthBrowserV1Config>>
        > , 'initialData'
      >, request?: SecondParameter<typeof apiFetch>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * There are many configuration options that alter the functionality
 * and behavior of django-allauth, some of which can also impact the
 * frontend. Therefore, relevant configuration options are exposed via
 * this endpoint. The data returned is not user/authentication
 * dependent. Hence, it suffices to only fetch this data once at boot
 * time of your application.
 * @summary Get configuration
 */
export function useGetAllauthBrowserV1Config<TData = Awaited<ReturnType<typeof getAllauthBrowserV1Config>>, TError = unknown>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAllauthBrowserV1Config>>, TError, TData>>, request?: SecondParameter<typeof apiFetch>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * There are many configuration options that alter the functionality
 * and behavior of django-allauth, some of which can also impact the
 * frontend. Therefore, relevant configuration options are exposed via
 * this endpoint. The data returned is not user/authentication
 * dependent. Hence, it suffices to only fetch this data once at boot
 * time of your application.
 * @summary Get configuration
 */
export function useGetAllauthBrowserV1Config<TData = Awaited<ReturnType<typeof getAllauthBrowserV1Config>>, TError = unknown>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAllauthBrowserV1Config>>, TError, TData>>, request?: SecondParameter<typeof apiFetch>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetAllauthBrowserV1ConfigQueryOptions(options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






