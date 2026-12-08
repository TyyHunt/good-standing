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
  CredentialTypeOut,
  ErrorOut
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

export type credentialTypeListResponse200 = {
  data: CredentialTypeOut[]
  status: 200
}

export type credentialTypeListResponse401 = {
  data: ErrorOut
  status: 401
}

export type credentialTypeListResponseSuccess = (credentialTypeListResponse200) & {
  headers: Headers;
};
export type credentialTypeListResponseError = (credentialTypeListResponse401) & {
  headers: Headers;
};

export type credentialTypeListResponse = (credentialTypeListResponseSuccess | credentialTypeListResponseError)

export const getCredentialTypeListUrl = () => {




  return `/api/credential-types`
}

/**
 * @summary Credential Type List Endpoint
 */
export const credentialTypeList = async ( options?: Parameters<typeof apiFetch>[1]): Promise<credentialTypeListResponse> => {

  return apiFetch<credentialTypeListResponse>(getCredentialTypeListUrl(),
  {
    ...options,
    method: 'GET'


  }
);}





export const getCredentialTypeListQueryKey = () => {
    return [
    `/api/credential-types`
    ] as const;
    }


export const getCredentialTypeListQueryOptions = <TData = Awaited<ReturnType<typeof credentialTypeList>>, TError = ErrorOut>( options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof credentialTypeList>>, TError, TData>>, request?: SecondParameter<typeof apiFetch>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getCredentialTypeListQueryKey();



    const queryFn: QueryFunction<Awaited<ReturnType<typeof credentialTypeList>>> = ({ signal }) => credentialTypeList({ signal, ...requestOptions });





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof credentialTypeList>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type CredentialTypeListQueryResult = NonNullable<Awaited<ReturnType<typeof credentialTypeList>>>
export type CredentialTypeListQueryError = ErrorOut


/** @summary Credential Type List Endpoint */
export function useCredentialTypeList<TData = Awaited<ReturnType<typeof credentialTypeList>>, TError = ErrorOut>(
  options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof credentialTypeList>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof credentialTypeList>>,
          TError,
          Awaited<ReturnType<typeof credentialTypeList>>
        > , 'initialData'
      >, request?: SecondParameter<typeof apiFetch>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/** @summary Credential Type List Endpoint */
export function useCredentialTypeList<TData = Awaited<ReturnType<typeof credentialTypeList>>, TError = ErrorOut>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof credentialTypeList>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof credentialTypeList>>,
          TError,
          Awaited<ReturnType<typeof credentialTypeList>>
        > , 'initialData'
      >, request?: SecondParameter<typeof apiFetch>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/** @summary Credential Type List Endpoint */
export function useCredentialTypeList<TData = Awaited<ReturnType<typeof credentialTypeList>>, TError = ErrorOut>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof credentialTypeList>>, TError, TData>>, request?: SecondParameter<typeof apiFetch>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/** @summary Credential Type List Endpoint */
export function useCredentialTypeList<TData = Awaited<ReturnType<typeof credentialTypeList>>, TError = ErrorOut>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof credentialTypeList>>, TError, TData>>, request?: SecondParameter<typeof apiFetch>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getCredentialTypeListQueryOptions(options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






