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
  StaffMemberOut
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

export type staffListResponse200 = {
  data: StaffMemberOut[]
  status: 200
}

export type staffListResponse401 = {
  data: ErrorOut
  status: 401
}

export type staffListResponse404 = {
  data: ErrorOut
  status: 404
}

export type staffListResponseSuccess = (staffListResponse200) & {
  headers: Headers;
};
export type staffListResponseError = (staffListResponse401 | staffListResponse404) & {
  headers: Headers;
};

export type staffListResponse = (staffListResponseSuccess | staffListResponseError)

export const getStaffListUrl = (organizationId: number,) => {




  return `/api/organizations/${organizationId}/staff`
}

/**
 * @summary Staff List Endpoint
 */
export const staffList = async (organizationId: number, options?: Parameters<typeof apiFetch>[1]): Promise<staffListResponse> => {

  return apiFetch<staffListResponse>(getStaffListUrl(organizationId),
  {
    ...options,
    method: 'GET'


  }
);}





export const getStaffListQueryKey = (organizationId: number,) => {
    return [
    `/api/organizations/${organizationId}/staff`
    ] as const;
    }


export const getStaffListQueryOptions = <TData = Awaited<ReturnType<typeof staffList>>, TError = ErrorOut>(organizationId: number, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof staffList>>, TError, TData>>, request?: SecondParameter<typeof apiFetch>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getStaffListQueryKey(organizationId);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof staffList>>> = ({ signal }) => staffList(organizationId, { signal, ...requestOptions });





   return  { queryKey, queryFn, enabled: organizationId !== null && organizationId !== undefined, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof staffList>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type StaffListQueryResult = NonNullable<Awaited<ReturnType<typeof staffList>>>
export type StaffListQueryError = ErrorOut


/** @summary Staff List Endpoint */
export function useStaffList<TData = Awaited<ReturnType<typeof staffList>>, TError = ErrorOut>(
 organizationId: number, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof staffList>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof staffList>>,
          TError,
          Awaited<ReturnType<typeof staffList>>
        > , 'initialData'
      >, request?: SecondParameter<typeof apiFetch>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/** @summary Staff List Endpoint */
export function useStaffList<TData = Awaited<ReturnType<typeof staffList>>, TError = ErrorOut>(
 organizationId: number, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof staffList>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof staffList>>,
          TError,
          Awaited<ReturnType<typeof staffList>>
        > , 'initialData'
      >, request?: SecondParameter<typeof apiFetch>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/** @summary Staff List Endpoint */
export function useStaffList<TData = Awaited<ReturnType<typeof staffList>>, TError = ErrorOut>(
 organizationId: number, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof staffList>>, TError, TData>>, request?: SecondParameter<typeof apiFetch>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/** @summary Staff List Endpoint */
export function useStaffList<TData = Awaited<ReturnType<typeof staffList>>, TError = ErrorOut>(
 organizationId: number, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof staffList>>, TError, TData>>, request?: SecondParameter<typeof apiFetch>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getStaffListQueryOptions(organizationId,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






