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
  CredentialChangeIn,
  CredentialIn,
  CredentialListOut,
  CredentialListParams,
  CredentialSavedOut,
  ErrorOut,
  ErrorsOut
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






export type credentialCreateResponse201 = {
  data: CredentialSavedOut
  status: 201
}

export type credentialCreateResponse400 = {
  data: ErrorOut
  status: 400
}

export type credentialCreateResponse401 = {
  data: ErrorOut
  status: 401
}

export type credentialCreateResponse403 = {
  data: ErrorOut
  status: 403
}

export type credentialCreateResponse404 = {
  data: ErrorOut
  status: 404
}

export type credentialCreateResponse422 = {
  data: ErrorsOut
  status: 422
}

export type credentialCreateResponseSuccess = (credentialCreateResponse201) & {
  headers: Headers;
};
export type credentialCreateResponseError = (credentialCreateResponse400 | credentialCreateResponse401 | credentialCreateResponse403 | credentialCreateResponse404 | credentialCreateResponse422) & {
  headers: Headers;
};

export type credentialCreateResponse = (credentialCreateResponseSuccess | credentialCreateResponseError)

export const getCredentialCreateUrl = (organizationId: number,) => {




  return `/api/organizations/${organizationId}/credentials`
}

/**
 * @summary Credential Create Endpoint
 */
export const credentialCreate = async (organizationId: number,
    credentialIn: CredentialIn, options?: Parameters<typeof apiFetch>[1]): Promise<credentialCreateResponse> => {

  return apiFetch<credentialCreateResponse>(getCredentialCreateUrl(organizationId),
  {
    ...options,
    method: 'POST',
    headers: getHeaders({ 'Content-Type': 'application/json' }, options?.headers),
    body: JSON.stringify(credentialIn)
  }
);}





export const getCredentialCreateMutationKey = () => ['credentialCreate'] as const;

export const getCredentialCreateMutationOptions = <TError = ErrorOut | ErrorsOut,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof credentialCreate>>, TError,CredentialCreateMutationVariables, TContext>, request?: SecondParameter<typeof apiFetch>}
): UseMutationOptions<Awaited<ReturnType<typeof credentialCreate>>, TError,CredentialCreateMutationVariables, TContext> => {

const mutationKey = getCredentialCreateMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof credentialCreate>>, CredentialCreateMutationVariables> = (props) => {
          const {organizationId,data} = props ?? {};

          return  credentialCreate(organizationId,data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type CredentialCreateMutationResult = NonNullable<Awaited<ReturnType<typeof credentialCreate>>>
    export type CredentialCreateMutationBody = CredentialIn
    export type CredentialCreateMutationError = ErrorOut | ErrorsOut
    export type CredentialCreateMutationVariables = {organizationId: number;data: CredentialIn}

    /** @summary Credential Create Endpoint */
export const useCredentialCreate = <TError = ErrorOut | ErrorsOut,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof credentialCreate>>, TError,CredentialCreateMutationVariables, TContext>, request?: SecondParameter<typeof apiFetch>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof credentialCreate>>,
        TError,
        CredentialCreateMutationVariables,
        TContext
      > => {
      return useMutation(getCredentialCreateMutationOptions(options), queryClient);
    }
    export type credentialUpdateResponse200 = {
  data: CredentialSavedOut
  status: 200
}

export type credentialUpdateResponse400 = {
  data: ErrorOut
  status: 400
}

export type credentialUpdateResponse401 = {
  data: ErrorOut
  status: 401
}

export type credentialUpdateResponse403 = {
  data: ErrorOut
  status: 403
}

export type credentialUpdateResponse404 = {
  data: ErrorOut
  status: 404
}

export type credentialUpdateResponse409 = {
  data: ErrorOut
  status: 409
}

export type credentialUpdateResponse422 = {
  data: ErrorsOut
  status: 422
}

export type credentialUpdateResponseSuccess = (credentialUpdateResponse200) & {
  headers: Headers;
};
export type credentialUpdateResponseError = (credentialUpdateResponse400 | credentialUpdateResponse401 | credentialUpdateResponse403 | credentialUpdateResponse404 | credentialUpdateResponse409 | credentialUpdateResponse422) & {
  headers: Headers;
};

export type credentialUpdateResponse = (credentialUpdateResponseSuccess | credentialUpdateResponseError)

export const getCredentialUpdateUrl = (organizationId: number,
    credentialId: number,) => {




  return `/api/organizations/${organizationId}/credentials/${credentialId}`
}

/**
 * @summary Credential Update Endpoint
 */
export const credentialUpdate = async (organizationId: number,
    credentialId: number,
    credentialChangeIn: CredentialChangeIn, options?: Parameters<typeof apiFetch>[1]): Promise<credentialUpdateResponse> => {

  return apiFetch<credentialUpdateResponse>(getCredentialUpdateUrl(organizationId,credentialId),
  {
    ...options,
    method: 'PATCH',
    headers: getHeaders({ 'Content-Type': 'application/json' }, options?.headers),
    body: JSON.stringify(credentialChangeIn)
  }
);}





export const getCredentialUpdateMutationKey = () => ['credentialUpdate'] as const;

export const getCredentialUpdateMutationOptions = <TError = ErrorOut | ErrorsOut,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof credentialUpdate>>, TError,CredentialUpdateMutationVariables, TContext>, request?: SecondParameter<typeof apiFetch>}
): UseMutationOptions<Awaited<ReturnType<typeof credentialUpdate>>, TError,CredentialUpdateMutationVariables, TContext> => {

const mutationKey = getCredentialUpdateMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof credentialUpdate>>, CredentialUpdateMutationVariables> = (props) => {
          const {organizationId,credentialId,data} = props ?? {};

          return  credentialUpdate(organizationId,credentialId,data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type CredentialUpdateMutationResult = NonNullable<Awaited<ReturnType<typeof credentialUpdate>>>
    export type CredentialUpdateMutationBody = CredentialChangeIn
    export type CredentialUpdateMutationError = ErrorOut | ErrorsOut
    export type CredentialUpdateMutationVariables = {organizationId: number;credentialId: number;data: CredentialChangeIn}

    /** @summary Credential Update Endpoint */
export const useCredentialUpdate = <TError = ErrorOut | ErrorsOut,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof credentialUpdate>>, TError,CredentialUpdateMutationVariables, TContext>, request?: SecondParameter<typeof apiFetch>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof credentialUpdate>>,
        TError,
        CredentialUpdateMutationVariables,
        TContext
      > => {
      return useMutation(getCredentialUpdateMutationOptions(options), queryClient);
    }
    export type credentialRenewResponse201 = {
  data: CredentialSavedOut
  status: 201
}

export type credentialRenewResponse400 = {
  data: ErrorOut
  status: 400
}

export type credentialRenewResponse401 = {
  data: ErrorOut
  status: 401
}

export type credentialRenewResponse403 = {
  data: ErrorOut
  status: 403
}

export type credentialRenewResponse404 = {
  data: ErrorOut
  status: 404
}

export type credentialRenewResponse409 = {
  data: ErrorOut
  status: 409
}

export type credentialRenewResponse422 = {
  data: ErrorsOut
  status: 422
}

export type credentialRenewResponseSuccess = (credentialRenewResponse201) & {
  headers: Headers;
};
export type credentialRenewResponseError = (credentialRenewResponse400 | credentialRenewResponse401 | credentialRenewResponse403 | credentialRenewResponse404 | credentialRenewResponse409 | credentialRenewResponse422) & {
  headers: Headers;
};

export type credentialRenewResponse = (credentialRenewResponseSuccess | credentialRenewResponseError)

export const getCredentialRenewUrl = (organizationId: number,
    credentialId: number,) => {




  return `/api/organizations/${organizationId}/credentials/${credentialId}/renewal`
}

/**
 * @summary Credential Renew Endpoint
 */
export const credentialRenew = async (organizationId: number,
    credentialId: number,
    credentialChangeIn: CredentialChangeIn, options?: Parameters<typeof apiFetch>[1]): Promise<credentialRenewResponse> => {

  return apiFetch<credentialRenewResponse>(getCredentialRenewUrl(organizationId,credentialId),
  {
    ...options,
    method: 'POST',
    headers: getHeaders({ 'Content-Type': 'application/json' }, options?.headers),
    body: JSON.stringify(credentialChangeIn)
  }
);}





export const getCredentialRenewMutationKey = () => ['credentialRenew'] as const;

export const getCredentialRenewMutationOptions = <TError = ErrorOut | ErrorsOut,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof credentialRenew>>, TError,CredentialRenewMutationVariables, TContext>, request?: SecondParameter<typeof apiFetch>}
): UseMutationOptions<Awaited<ReturnType<typeof credentialRenew>>, TError,CredentialRenewMutationVariables, TContext> => {

const mutationKey = getCredentialRenewMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof credentialRenew>>, CredentialRenewMutationVariables> = (props) => {
          const {organizationId,credentialId,data} = props ?? {};

          return  credentialRenew(organizationId,credentialId,data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type CredentialRenewMutationResult = NonNullable<Awaited<ReturnType<typeof credentialRenew>>>
    export type CredentialRenewMutationBody = CredentialChangeIn
    export type CredentialRenewMutationError = ErrorOut | ErrorsOut
    export type CredentialRenewMutationVariables = {organizationId: number;credentialId: number;data: CredentialChangeIn}

    /** @summary Credential Renew Endpoint */
export const useCredentialRenew = <TError = ErrorOut | ErrorsOut,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof credentialRenew>>, TError,CredentialRenewMutationVariables, TContext>, request?: SecondParameter<typeof apiFetch>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof credentialRenew>>,
        TError,
        CredentialRenewMutationVariables,
        TContext
      > => {
      return useMutation(getCredentialRenewMutationOptions(options), queryClient);
    }
