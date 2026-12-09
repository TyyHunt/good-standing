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
  ActivityOut,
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

export type activityListResponse200 = {
  data: ActivityOut[]
  status: 200
}

export type activityListResponse401 = {
  data: ErrorOut
  status: 401
}

export type activityListResponse404 = {
  data: ErrorOut
  status: 404
}

export type activityListResponse422 = {
  data: ErrorsOut
  status: 422
}

export type activityListResponseSuccess = (activityListResponse200) & {
  headers: Headers;
};
export type activityListResponseError = (activityListResponse401 | activityListResponse404 | activityListResponse422) & {
  headers: Headers;
};

export type activityListResponse = (activityListResponseSuccess | activityListResponseError)

export const getActivityListUrl = (organizationId: number,) => {




  return `/api/organizations/${organizationId}/activity`
}

/**
 * @summary Activity List Endpoint
 */
export const activityList = async (organizationId: number, options?: Parameters<typeof apiFetch>[1]): Promise<activityListResponse> => {

  return apiFetch<activityListResponse>(getActivityListUrl(organizationId),
  {
    ...options,
    method: 'GET'


  }
);}





export const getActivityListQueryKey = (organizationId: number,) => {
    return [
    `/api/organizations/${organizationId}/activity`
    ] as const;
    }


export const getActivityListQueryOptions = <TData = Awaited<ReturnType<typeof activityList>>, TError = ErrorOut | ErrorsOut>(organizationId: number, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof activityList>>, TError, TData>>, request?: SecondParameter<typeof apiFetch>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getActivityListQueryKey(organizationId);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof activityList>>> = ({ signal }) => activityList(organizationId, { signal, ...requestOptions });





   return  { queryKey, queryFn, enabled: organizationId !== null && organizationId !== undefined, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof activityList>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type ActivityListQueryResult = NonNullable<Awaited<ReturnType<typeof activityList>>>
export type ActivityListQueryError = ErrorOut | ErrorsOut


/** @summary Activity List Endpoint */
export function useActivityList<TData = Awaited<ReturnType<typeof activityList>>, TError = ErrorOut | ErrorsOut>(
 organizationId: number, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof activityList>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof activityList>>,
          TError,
          Awaited<ReturnType<typeof activityList>>
        > , 'initialData'
      >, request?: SecondParameter<typeof apiFetch>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/** @summary Activity List Endpoint */
export function useActivityList<TData = Awaited<ReturnType<typeof activityList>>, TError = ErrorOut | ErrorsOut>(
 organizationId: number, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof activityList>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof activityList>>,
          TError,
          Awaited<ReturnType<typeof activityList>>
        > , 'initialData'
      >, request?: SecondParameter<typeof apiFetch>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/** @summary Activity List Endpoint */
export function useActivityList<TData = Awaited<ReturnType<typeof activityList>>, TError = ErrorOut | ErrorsOut>(
 organizationId: number, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof activityList>>, TError, TData>>, request?: SecondParameter<typeof apiFetch>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/** @summary Activity List Endpoint */
export function useActivityList<TData = Awaited<ReturnType<typeof activityList>>, TError = ErrorOut | ErrorsOut>(
 organizationId: number, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof activityList>>, TError, TData>>, request?: SecondParameter<typeof apiFetch>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getActivityListQueryOptions(organizationId,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






