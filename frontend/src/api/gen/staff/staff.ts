import {
  useMutation,
  useQuery
} from '@tanstack/react-query';
import type {
  DataTag,
  DefinedInitialDataOptions,
  DefinedUseQueryResult,
  MutationFunction,
  QueryClient,
  QueryFunction,
  QueryKey,
  UndefinedInitialDataOptions,
  UseMutationOptions,
  UseMutationResult,
  UseQueryOptions,
  UseQueryResult
} from '@tanstack/react-query';

import type {
  ErrorOut,
  ErrorsOut,
  StaffMemberIn,
  StaffMemberOut
} from '../model';

import { apiFetch } from '../../fetcher';


type SecondParameter<T extends (...args: never) => unknown> = Parameters<T>[1];


const getHeaders = (...sources: (RequestInit['headers'] | Record<string, string | number | boolean | bigint | readonly string[] | undefined>)[]) => {
  const seen = new Set<string>();
  const layers: [string, string | readonly string[]][][] = [];
  for (const source of sources.reverse()) {
    if (!source) continue;
    const entries = source instanceof Headers
      ? source.entries()
      : Symbol.iterator in source
        ? Array.from(source as Iterable<Iterable<string>>, (entry) => Array.from(entry) as [string, string])
        : Object.entries<string | number | boolean | bigint | readonly string[] | undefined>(source);
    const layer: [string, string | readonly string[]][] = [];
    for (const [name, value] of entries) {
      if (value !== undefined && !seen.has(name.toLowerCase())) layer.push([name, typeof value === 'object' ? value : String(value)]);
    }
    for (const [name] of layer) seen.add(name.toLowerCase());
    layers.push(layer);
  }
  return Object.fromEntries(layers.reverse().flat()) as Extract<RequestInit['headers'], Record<string, unknown>>;
};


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

export type staffCreateResponse201 = {
  data: StaffMemberOut
  status: 201
}

export type staffCreateResponse400 = {
  data: ErrorOut
  status: 400
}

export type staffCreateResponse401 = {
  data: ErrorOut
  status: 401
}

export type staffCreateResponse403 = {
  data: ErrorOut
  status: 403
}

export type staffCreateResponse404 = {
  data: ErrorOut
  status: 404
}

export type staffCreateResponse422 = {
  data: ErrorsOut
  status: 422
}

export type staffCreateResponseSuccess = (staffCreateResponse201) & {
  headers: Headers;
};
export type staffCreateResponseError = (staffCreateResponse400 | staffCreateResponse401 | staffCreateResponse403 | staffCreateResponse404 | staffCreateResponse422) & {
  headers: Headers;
};

export type staffCreateResponse = (staffCreateResponseSuccess | staffCreateResponseError)

export const getStaffCreateUrl = (organizationId: number,) => {




  return `/api/organizations/${organizationId}/staff`
}

/**
 * @summary Staff Create Endpoint
 */
export const staffCreate = async (organizationId: number,
    staffMemberIn: StaffMemberIn, options?: Parameters<typeof apiFetch>[1]): Promise<staffCreateResponse> => {

  return apiFetch<staffCreateResponse>(getStaffCreateUrl(organizationId),
  {
    ...options,
    method: 'POST',
    headers: getHeaders({ 'Content-Type': 'application/json' }, options?.headers),
    body: JSON.stringify(staffMemberIn)
  }
);}





export const getStaffCreateMutationKey = () => ['staffCreate'] as const;

export const getStaffCreateMutationOptions = <TError = ErrorOut | ErrorsOut,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof staffCreate>>, TError,StaffCreateMutationVariables, TContext>, request?: SecondParameter<typeof apiFetch>}
): UseMutationOptions<Awaited<ReturnType<typeof staffCreate>>, TError,StaffCreateMutationVariables, TContext> => {

const mutationKey = getStaffCreateMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof staffCreate>>, StaffCreateMutationVariables> = (props) => {
          const {organizationId,data} = props ?? {};

          return  staffCreate(organizationId,data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type StaffCreateMutationResult = NonNullable<Awaited<ReturnType<typeof staffCreate>>>
    export type StaffCreateMutationBody = StaffMemberIn
    export type StaffCreateMutationError = ErrorOut | ErrorsOut
    export type StaffCreateMutationVariables = {organizationId: number;data: StaffMemberIn}

    /** @summary Staff Create Endpoint */
export const useStaffCreate = <TError = ErrorOut | ErrorsOut,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof staffCreate>>, TError,StaffCreateMutationVariables, TContext>, request?: SecondParameter<typeof apiFetch>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof staffCreate>>,
        TError,
        StaffCreateMutationVariables,
        TContext
      > => {
      return useMutation(getStaffCreateMutationOptions(options), queryClient);
    }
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

export type staffListResponse422 = {
  data: ErrorsOut
  status: 422
}

export type staffListResponseSuccess = (staffListResponse200) & {
  headers: Headers;
};
export type staffListResponseError = (staffListResponse401 | staffListResponse404 | staffListResponse422) & {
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


export const getStaffListQueryOptions = <TData = Awaited<ReturnType<typeof staffList>>, TError = ErrorOut | ErrorsOut>(organizationId: number, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof staffList>>, TError, TData>>, request?: SecondParameter<typeof apiFetch>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getStaffListQueryKey(organizationId);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof staffList>>> = ({ signal }) => staffList(organizationId, { signal, ...requestOptions });





   return  { queryKey, queryFn, enabled: organizationId !== null && organizationId !== undefined, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof staffList>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type StaffListQueryResult = NonNullable<Awaited<ReturnType<typeof staffList>>>
export type StaffListQueryError = ErrorOut | ErrorsOut


/** @summary Staff List Endpoint */
export function useStaffList<TData = Awaited<ReturnType<typeof staffList>>, TError = ErrorOut | ErrorsOut>(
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
export function useStaffList<TData = Awaited<ReturnType<typeof staffList>>, TError = ErrorOut | ErrorsOut>(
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
export function useStaffList<TData = Awaited<ReturnType<typeof staffList>>, TError = ErrorOut | ErrorsOut>(
 organizationId: number, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof staffList>>, TError, TData>>, request?: SecondParameter<typeof apiFetch>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/** @summary Staff List Endpoint */
export function useStaffList<TData = Awaited<ReturnType<typeof staffList>>, TError = ErrorOut | ErrorsOut>(
 organizationId: number, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof staffList>>, TError, TData>>, request?: SecondParameter<typeof apiFetch>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getStaffListQueryOptions(organizationId,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






