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
  MetaOut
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

export type metaReadResponse200 = {
  data: MetaOut
  status: 200
}

export type metaReadResponse503 = {
  data: MetaOut
  status: 503
}

export type metaReadResponseSuccess = (metaReadResponse200) & {
  headers: Headers;
};
export type metaReadResponseError = (metaReadResponse503) & {
  headers: Headers;
};

export type metaReadResponse = (metaReadResponseSuccess | metaReadResponseError)

export const getMetaReadUrl = () => {




  return `/api/meta`
}

/**
 * @summary Meta Read
 */
export const metaRead = async ( options?: Parameters<typeof apiFetch>[1]): Promise<metaReadResponse> => {

  return apiFetch<metaReadResponse>(getMetaReadUrl(),
  {
    ...options,
    method: 'GET'


  }
);}





export const getMetaReadQueryKey = () => {
    return [
    `/api/meta`
    ] as const;
    }


export const getMetaReadQueryOptions = <TData = Awaited<ReturnType<typeof metaRead>>, TError = MetaOut>( options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof metaRead>>, TError, TData>>, request?: SecondParameter<typeof apiFetch>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getMetaReadQueryKey();



    const queryFn: QueryFunction<Awaited<ReturnType<typeof metaRead>>> = ({ signal }) => metaRead({ signal, ...requestOptions });





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof metaRead>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type MetaReadQueryResult = NonNullable<Awaited<ReturnType<typeof metaRead>>>
export type MetaReadQueryError = MetaOut


/** @summary Meta Read */
export function useMetaRead<TData = Awaited<ReturnType<typeof metaRead>>, TError = MetaOut>(
  options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof metaRead>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof metaRead>>,
          TError,
          Awaited<ReturnType<typeof metaRead>>
        > , 'initialData'
      >, request?: SecondParameter<typeof apiFetch>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/** @summary Meta Read */
export function useMetaRead<TData = Awaited<ReturnType<typeof metaRead>>, TError = MetaOut>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof metaRead>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof metaRead>>,
          TError,
          Awaited<ReturnType<typeof metaRead>>
        > , 'initialData'
      >, request?: SecondParameter<typeof apiFetch>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/** @summary Meta Read */
export function useMetaRead<TData = Awaited<ReturnType<typeof metaRead>>, TError = MetaOut>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof metaRead>>, TError, TData>>, request?: SecondParameter<typeof apiFetch>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/** @summary Meta Read */
export function useMetaRead<TData = Awaited<ReturnType<typeof metaRead>>, TError = MetaOut>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof metaRead>>, TError, TData>>, request?: SecondParameter<typeof apiFetch>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getMetaReadQueryOptions(options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






