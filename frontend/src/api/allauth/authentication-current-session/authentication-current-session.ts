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
  AuthenticatedResponse,
  AuthenticationResponse,
  SessionGoneResponse,
  UnauthenticatedResponse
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

export type getAllauthBrowserV1AuthSessionResponse200 = {
  data: AuthenticatedResponse
  status: 200
}

export type getAllauthBrowserV1AuthSessionResponse401 = {
  data: AuthenticationResponse
  status: 401
}

export type getAllauthBrowserV1AuthSessionResponse410 = {
  data: SessionGoneResponse
  status: 410
}

export type getAllauthBrowserV1AuthSessionResponseSuccess = (getAllauthBrowserV1AuthSessionResponse200) & {
  headers: Headers;
};
export type getAllauthBrowserV1AuthSessionResponseError = (getAllauthBrowserV1AuthSessionResponse401 | getAllauthBrowserV1AuthSessionResponse410) & {
  headers: Headers;
};

export type getAllauthBrowserV1AuthSessionResponse = (getAllauthBrowserV1AuthSessionResponseSuccess | getAllauthBrowserV1AuthSessionResponseError)

export const getGetAllauthBrowserV1AuthSessionUrl = () => {




  return `/_allauth/browser/v1/auth/session`
}

/**
 * Retrieve information about the authentication status for the current
 * session.
 * @summary Get authentication status

 */
export const getAllauthBrowserV1AuthSession = async ( options?: Parameters<typeof apiFetch>[1]): Promise<getAllauthBrowserV1AuthSessionResponse> => {

  return apiFetch<getAllauthBrowserV1AuthSessionResponse>(getGetAllauthBrowserV1AuthSessionUrl(),
  {
    ...options,
    method: 'GET'


  }
);}





export const getGetAllauthBrowserV1AuthSessionQueryKey = () => {
    return [
    `/_allauth/browser/v1/auth/session`
    ] as const;
    }


export const getGetAllauthBrowserV1AuthSessionQueryOptions = <TData = Awaited<ReturnType<typeof getAllauthBrowserV1AuthSession>>, TError = AuthenticationResponse | SessionGoneResponse>( options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAllauthBrowserV1AuthSession>>, TError, TData>>, request?: SecondParameter<typeof apiFetch>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetAllauthBrowserV1AuthSessionQueryKey();



    const queryFn: QueryFunction<Awaited<ReturnType<typeof getAllauthBrowserV1AuthSession>>> = ({ signal }) => getAllauthBrowserV1AuthSession({ signal, ...requestOptions });





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getAllauthBrowserV1AuthSession>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetAllauthBrowserV1AuthSessionQueryResult = NonNullable<Awaited<ReturnType<typeof getAllauthBrowserV1AuthSession>>>
export type GetAllauthBrowserV1AuthSessionQueryError = AuthenticationResponse | SessionGoneResponse


/**
 * Retrieve information about the authentication status for the current
 * session.
 * @summary Get authentication status

 */
export function useGetAllauthBrowserV1AuthSession<TData = Awaited<ReturnType<typeof getAllauthBrowserV1AuthSession>>, TError = AuthenticationResponse | SessionGoneResponse>(
  options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAllauthBrowserV1AuthSession>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getAllauthBrowserV1AuthSession>>,
          TError,
          Awaited<ReturnType<typeof getAllauthBrowserV1AuthSession>>
        > , 'initialData'
      >, request?: SecondParameter<typeof apiFetch>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Retrieve information about the authentication status for the current
 * session.
 * @summary Get authentication status

 */
export function useGetAllauthBrowserV1AuthSession<TData = Awaited<ReturnType<typeof getAllauthBrowserV1AuthSession>>, TError = AuthenticationResponse | SessionGoneResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAllauthBrowserV1AuthSession>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getAllauthBrowserV1AuthSession>>,
          TError,
          Awaited<ReturnType<typeof getAllauthBrowserV1AuthSession>>
        > , 'initialData'
      >, request?: SecondParameter<typeof apiFetch>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Retrieve information about the authentication status for the current
 * session.
 * @summary Get authentication status

 */
export function useGetAllauthBrowserV1AuthSession<TData = Awaited<ReturnType<typeof getAllauthBrowserV1AuthSession>>, TError = AuthenticationResponse | SessionGoneResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAllauthBrowserV1AuthSession>>, TError, TData>>, request?: SecondParameter<typeof apiFetch>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Retrieve information about the authentication status for the current
 * session.
 * @summary Get authentication status

 */
export function useGetAllauthBrowserV1AuthSession<TData = Awaited<ReturnType<typeof getAllauthBrowserV1AuthSession>>, TError = AuthenticationResponse | SessionGoneResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAllauthBrowserV1AuthSession>>, TError, TData>>, request?: SecondParameter<typeof apiFetch>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetAllauthBrowserV1AuthSessionQueryOptions(options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






export type deleteAllauthBrowserV1AuthSessionResponse401 = {
  data: UnauthenticatedResponse
  status: 401
}

;
export type deleteAllauthBrowserV1AuthSessionResponseError = (deleteAllauthBrowserV1AuthSessionResponse401) & {
  headers: Headers;
};

export type deleteAllauthBrowserV1AuthSessionResponse = (deleteAllauthBrowserV1AuthSessionResponseError)

export const getDeleteAllauthBrowserV1AuthSessionUrl = () => {




  return `/_allauth/browser/v1/auth/session`
}

/**
 * Logs out the user from the current session.
 * @summary Logout
 */
export const deleteAllauthBrowserV1AuthSession = async ( options?: Parameters<typeof apiFetch>[1]): Promise<deleteAllauthBrowserV1AuthSessionResponse> => {

  return apiFetch<deleteAllauthBrowserV1AuthSessionResponse>(getDeleteAllauthBrowserV1AuthSessionUrl(),
  {
    ...options,
    method: 'DELETE'


  }
);}





export const getDeleteAllauthBrowserV1AuthSessionMutationKey = () => ['deleteAllauthBrowserV1AuthSession'] as const;

export const getDeleteAllauthBrowserV1AuthSessionMutationOptions = <TError = UnauthenticatedResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteAllauthBrowserV1AuthSession>>, TError,void, TContext>, request?: SecondParameter<typeof apiFetch>}
): UseMutationOptions<Awaited<ReturnType<typeof deleteAllauthBrowserV1AuthSession>>, TError,void, TContext> => {

const mutationKey = getDeleteAllauthBrowserV1AuthSessionMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof deleteAllauthBrowserV1AuthSession>>, void> = () => {


          return  deleteAllauthBrowserV1AuthSession(requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type DeleteAllauthBrowserV1AuthSessionMutationResult = NonNullable<Awaited<ReturnType<typeof deleteAllauthBrowserV1AuthSession>>>

    export type DeleteAllauthBrowserV1AuthSessionMutationError = UnauthenticatedResponse


    /**
 * Logs out the user from the current session.
 * @summary Logout
 */
export const useDeleteAllauthBrowserV1AuthSession = <TError = UnauthenticatedResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteAllauthBrowserV1AuthSession>>, TError,void, TContext>, request?: SecondParameter<typeof apiFetch>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof deleteAllauthBrowserV1AuthSession>>,
        TError,
        void,
        TContext
      > => {
      return useMutation(getDeleteAllauthBrowserV1AuthSessionMutationOptions(options), queryClient);
    }
