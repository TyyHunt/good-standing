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
  CredentialListOut,
  CredentialListParams,
  ErrorOut,
  ErrorsOut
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

export type credentialListResponse200 = {
  data: CredentialListOut
  status: 200
}

export type credentialListResponse401 = {
  data: ErrorOut
  status: 401
}

export type credentialListResponse404 = {
  data: ErrorOut
  status: 404
}

export type credentialListResponse422 = {
  data: ErrorsOut
  status: 422
}

export type credentialListResponseSuccess = (credentialListResponse200) & {
  headers: Headers;
};
export type credentialListResponseError = (credentialListResponse401 | credentialListResponse404 | credentialListResponse422) & {
  headers: Headers;
};

export type credentialListResponse = (credentialListResponseSuccess | credentialListResponseError)

export const getCredentialListUrl = (organizationId: number,
    params?: CredentialListParams,) => {
  const normalizedParams = new URLSearchParams();

  Object.entries(params || {}).forEach(([key, value]) => {

    if (value !== undefined) {
      normalizedParams.append(key, value === null ? 'null' : String(value))
    }
  });

  const stringifiedParams = normalizedParams.toString();

  return stringifiedParams.length > 0 ? `/api/organizations/${organizationId}/credentials?${stringifiedParams}` : `/api/organizations/${organizationId}/credentials`
}

/**
 * @summary Credential List Endpoint
 */
export const credentialList = async (organizationId: number,
    params?: CredentialListParams, options?: Parameters<typeof apiFetch>[1]): Promise<credentialListResponse> => {

  return apiFetch<credentialListResponse>(getCredentialListUrl(organizationId,params),
  {
    ...options,
    method: 'GET'


  }
);}





export const getCredentialListQueryKey = (organizationId: number,
    params?: CredentialListParams,) => {
    return [
    `/api/organizations/${organizationId}/credentials`, ...(params ? [params] : [])
    ] as const;
    }


export const getCredentialListQueryOptions = <TData = Awaited<ReturnType<typeof credentialList>>, TError = ErrorOut | ErrorsOut>(organizationId: number,
    params?: CredentialListParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof credentialList>>, TError, TData>>, request?: SecondParameter<typeof apiFetch>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getCredentialListQueryKey(organizationId,params);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof credentialList>>> = ({ signal }) => credentialList(organizationId,params, { signal, ...requestOptions });





   return  { queryKey, queryFn, enabled: organizationId !== null && organizationId !== undefined, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof credentialList>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type CredentialListQueryResult = NonNullable<Awaited<ReturnType<typeof credentialList>>>
export type CredentialListQueryError = ErrorOut | ErrorsOut


/** @summary Credential List Endpoint */
export function useCredentialList<TData = Awaited<ReturnType<typeof credentialList>>, TError = ErrorOut | ErrorsOut>(
 organizationId: number,
    params: undefined |  CredentialListParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof credentialList>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof credentialList>>,
          TError,
          Awaited<ReturnType<typeof credentialList>>
        > , 'initialData'
      >, request?: SecondParameter<typeof apiFetch>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/** @summary Credential List Endpoint */
export function useCredentialList<TData = Awaited<ReturnType<typeof credentialList>>, TError = ErrorOut | ErrorsOut>(
 organizationId: number,
    params?: CredentialListParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof credentialList>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof credentialList>>,
          TError,
          Awaited<ReturnType<typeof credentialList>>
        > , 'initialData'
      >, request?: SecondParameter<typeof apiFetch>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/** @summary Credential List Endpoint */
export function useCredentialList<TData = Awaited<ReturnType<typeof credentialList>>, TError = ErrorOut | ErrorsOut>(
 organizationId: number,
    params?: CredentialListParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof credentialList>>, TError, TData>>, request?: SecondParameter<typeof apiFetch>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/** @summary Credential List Endpoint */
export function useCredentialList<TData = Awaited<ReturnType<typeof credentialList>>, TError = ErrorOut | ErrorsOut>(
 organizationId: number,
    params?: CredentialListParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof credentialList>>, TError, TData>>, request?: SecondParameter<typeof apiFetch>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getCredentialListQueryOptions(organizationId,params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






