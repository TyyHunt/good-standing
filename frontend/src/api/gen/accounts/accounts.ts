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
  ErrorOut,
  MeOut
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

export type meReadResponse200 = {
  data: MeOut
  status: 200
}

export type meReadResponse401 = {
  data: ErrorOut
  status: 401
}

export type meReadResponseSuccess = (meReadResponse200) & {
  headers: Headers;
};
export type meReadResponseError = (meReadResponse401) & {
  headers: Headers;
};

export type meReadResponse = (meReadResponseSuccess | meReadResponseError)

export const getMeReadUrl = () => {




  return `/api/me`
}

/**
 * @summary Me Read
 */
export const meRead = async ( options?: Parameters<typeof apiFetch>[1]): Promise<meReadResponse> => {

  return apiFetch<meReadResponse>(getMeReadUrl(),
  {
    ...options,
    method: 'GET'


  }
);}





export const getMeReadQueryKey = () => {
    return [
    `/api/me`
    ] as const;
    }


export const getMeReadQueryOptions = <TData = Awaited<ReturnType<typeof meRead>>, TError = ErrorOut>( options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof meRead>>, TError, TData>>, request?: SecondParameter<typeof apiFetch>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getMeReadQueryKey();



    const queryFn: QueryFunction<Awaited<ReturnType<typeof meRead>>> = ({ signal }) => meRead({ signal, ...requestOptions });





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof meRead>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type MeReadQueryResult = NonNullable<Awaited<ReturnType<typeof meRead>>>
export type MeReadQueryError = ErrorOut


/** @summary Me Read */
export function useMeRead<TData = Awaited<ReturnType<typeof meRead>>, TError = ErrorOut>(
  options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof meRead>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof meRead>>,
          TError,
          Awaited<ReturnType<typeof meRead>>
        > , 'initialData'
      >, request?: SecondParameter<typeof apiFetch>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/** @summary Me Read */
export function useMeRead<TData = Awaited<ReturnType<typeof meRead>>, TError = ErrorOut>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof meRead>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof meRead>>,
          TError,
          Awaited<ReturnType<typeof meRead>>
        > , 'initialData'
      >, request?: SecondParameter<typeof apiFetch>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/** @summary Me Read */
export function useMeRead<TData = Awaited<ReturnType<typeof meRead>>, TError = ErrorOut>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof meRead>>, TError, TData>>, request?: SecondParameter<typeof apiFetch>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/** @summary Me Read */
export function useMeRead<TData = Awaited<ReturnType<typeof meRead>>, TError = ErrorOut>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof meRead>>, TError, TData>>, request?: SecondParameter<typeof apiFetch>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getMeReadQueryOptions(options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






