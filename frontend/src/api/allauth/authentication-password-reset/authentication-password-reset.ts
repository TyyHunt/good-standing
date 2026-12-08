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
  AuthenticatedByPasswordResponse,
  AuthenticationResponse,
  ConflictResponse,
  ErrorResponse,
  PasswordResetInfoResponse,
  RequestPasswordBody,
  ResetPasswordBody,
  StatusOKResponse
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

export type postAllauthBrowserV1AuthPasswordRequestResponse200 = {
  data: StatusOKResponse
  status: 200
}

export type postAllauthBrowserV1AuthPasswordRequestResponse400 = {
  data: ErrorResponse
  status: 400
}

export type postAllauthBrowserV1AuthPasswordRequestResponse401 = {
  data: AuthenticationResponse
  status: 401
}

export type postAllauthBrowserV1AuthPasswordRequestResponseSuccess = (postAllauthBrowserV1AuthPasswordRequestResponse200) & {
  headers: Headers;
};
export type postAllauthBrowserV1AuthPasswordRequestResponseError = (postAllauthBrowserV1AuthPasswordRequestResponse400 | postAllauthBrowserV1AuthPasswordRequestResponse401) & {
  headers: Headers;
};

export type postAllauthBrowserV1AuthPasswordRequestResponse = (postAllauthBrowserV1AuthPasswordRequestResponseSuccess | postAllauthBrowserV1AuthPasswordRequestResponseError)

export const getPostAllauthBrowserV1AuthPasswordRequestUrl = () => {




  return `/_allauth/browser/v1/auth/password/request`
}

/**
 * Initiates the password reset procedure. Depending on whether or not
 * `ACCOUNT_PASSWORD_RESET_BY_CODE_ENABLED` is `True`, the procedure is
 * either stateless or stateful.
 *
 * In case codes are used, it is stateful, and a new
 * `password_reset_by_code` flow is started. In this case, on a successful
 * password reset request, you will receive a 401 indicating the pending
 * status of this flow.
 *
 * In case password reset is configured to use (stateless) links, you will
 * receive a 200 on a successful password reset request.
 * @summary Request password
 */
export const postAllauthBrowserV1AuthPasswordRequest = async (requestPasswordBody: RequestPasswordBody, options?: Parameters<typeof apiFetch>[1]): Promise<postAllauthBrowserV1AuthPasswordRequestResponse> => {

  return apiFetch<postAllauthBrowserV1AuthPasswordRequestResponse>(getPostAllauthBrowserV1AuthPasswordRequestUrl(),
  {
    ...options,
    method: 'POST',
    headers: getHeaders({ 'Content-Type': 'application/json' }, options?.headers),
    body: JSON.stringify(requestPasswordBody)
  }
);}





export const getPostAllauthBrowserV1AuthPasswordRequestMutationKey = () => ['postAllauthBrowserV1AuthPasswordRequest'] as const;

export const getPostAllauthBrowserV1AuthPasswordRequestMutationOptions = <TError = ErrorResponse | AuthenticationResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof postAllauthBrowserV1AuthPasswordRequest>>, TError,PostAllauthBrowserV1AuthPasswordRequestMutationVariables, TContext>, request?: SecondParameter<typeof apiFetch>}
): UseMutationOptions<Awaited<ReturnType<typeof postAllauthBrowserV1AuthPasswordRequest>>, TError,PostAllauthBrowserV1AuthPasswordRequestMutationVariables, TContext> => {

const mutationKey = getPostAllauthBrowserV1AuthPasswordRequestMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof postAllauthBrowserV1AuthPasswordRequest>>, PostAllauthBrowserV1AuthPasswordRequestMutationVariables> = (props) => {
          const {data} = props ?? {};

          return  postAllauthBrowserV1AuthPasswordRequest(data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type PostAllauthBrowserV1AuthPasswordRequestMutationResult = NonNullable<Awaited<ReturnType<typeof postAllauthBrowserV1AuthPasswordRequest>>>
    export type PostAllauthBrowserV1AuthPasswordRequestMutationBody = RequestPasswordBody
    export type PostAllauthBrowserV1AuthPasswordRequestMutationError = ErrorResponse | AuthenticationResponse
    export type PostAllauthBrowserV1AuthPasswordRequestMutationVariables = {data: RequestPasswordBody}

    /**
 * Initiates the password reset procedure. Depending on whether or not
 * `ACCOUNT_PASSWORD_RESET_BY_CODE_ENABLED` is `True`, the procedure is
 * either stateless or stateful.
 *
 * In case codes are used, it is stateful, and a new
 * `password_reset_by_code` flow is started. In this case, on a successful
 * password reset request, you will receive a 401 indicating the pending
 * status of this flow.
 *
 * In case password reset is configured to use (stateless) links, you will
 * receive a 200 on a successful password reset request.
 * @summary Request password
 */
export const usePostAllauthBrowserV1AuthPasswordRequest = <TError = ErrorResponse | AuthenticationResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof postAllauthBrowserV1AuthPasswordRequest>>, TError,PostAllauthBrowserV1AuthPasswordRequestMutationVariables, TContext>, request?: SecondParameter<typeof apiFetch>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof postAllauthBrowserV1AuthPasswordRequest>>,
        TError,
        PostAllauthBrowserV1AuthPasswordRequestMutationVariables,
        TContext
      > => {
      return useMutation(getPostAllauthBrowserV1AuthPasswordRequestMutationOptions(options), queryClient);
    }
    export type getAllauthBrowserV1AuthPasswordResetResponse200 = {
  data: PasswordResetInfoResponse
  status: 200
}

export type getAllauthBrowserV1AuthPasswordResetResponse400 = {
  data: ErrorResponse
  status: 400
}

export type getAllauthBrowserV1AuthPasswordResetResponse409 = {
  data: ConflictResponse
  status: 409
}

export type getAllauthBrowserV1AuthPasswordResetResponseSuccess = (getAllauthBrowserV1AuthPasswordResetResponse200) & {
  headers: Headers;
};
export type getAllauthBrowserV1AuthPasswordResetResponseError = (getAllauthBrowserV1AuthPasswordResetResponse400 | getAllauthBrowserV1AuthPasswordResetResponse409) & {
  headers: Headers;
};

export type getAllauthBrowserV1AuthPasswordResetResponse = (getAllauthBrowserV1AuthPasswordResetResponseSuccess | getAllauthBrowserV1AuthPasswordResetResponseError)

export const getGetAllauthBrowserV1AuthPasswordResetUrl = () => {




  return `/_allauth/browser/v1/auth/password/reset`
}

/**
 * Used to obtain information on and validate a password reset key.  The
 * key passed is either the key encoded in the password reset URL that the
 * user has received per email, or, the password reset code in case of
 * `ACCOUNT_PASSWORD_RESET_BY_CODE_ENABLED`. Note that in case of a code,
 * the number of requests you can make is limited (by
 * `ACCOUNT_PASSWORD_RESET_BY_CODE_MAX_ATTEMPTS`).
 * @summary Get password reset information
 */
export const getAllauthBrowserV1AuthPasswordReset = async ( options?: Parameters<typeof apiFetch>[1]): Promise<getAllauthBrowserV1AuthPasswordResetResponse> => {

  return apiFetch<getAllauthBrowserV1AuthPasswordResetResponse>(getGetAllauthBrowserV1AuthPasswordResetUrl(),
  {
    ...options,
    method: 'GET'


  }
);}





export const getGetAllauthBrowserV1AuthPasswordResetQueryKey = () => {
    return [
    `/_allauth/browser/v1/auth/password/reset`
    ] as const;
    }


export const getGetAllauthBrowserV1AuthPasswordResetQueryOptions = <TData = Awaited<ReturnType<typeof getAllauthBrowserV1AuthPasswordReset>>, TError = ErrorResponse | ConflictResponse>( options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAllauthBrowserV1AuthPasswordReset>>, TError, TData>>, request?: SecondParameter<typeof apiFetch>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetAllauthBrowserV1AuthPasswordResetQueryKey();



    const queryFn: QueryFunction<Awaited<ReturnType<typeof getAllauthBrowserV1AuthPasswordReset>>> = ({ signal }) => getAllauthBrowserV1AuthPasswordReset({ signal, ...requestOptions });





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getAllauthBrowserV1AuthPasswordReset>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetAllauthBrowserV1AuthPasswordResetQueryResult = NonNullable<Awaited<ReturnType<typeof getAllauthBrowserV1AuthPasswordReset>>>
export type GetAllauthBrowserV1AuthPasswordResetQueryError = ErrorResponse | ConflictResponse


/**
 * Used to obtain information on and validate a password reset key.  The
 * key passed is either the key encoded in the password reset URL that the
 * user has received per email, or, the password reset code in case of
 * `ACCOUNT_PASSWORD_RESET_BY_CODE_ENABLED`. Note that in case of a code,
 * the number of requests you can make is limited (by
 * `ACCOUNT_PASSWORD_RESET_BY_CODE_MAX_ATTEMPTS`).
 * @summary Get password reset information
 */
export function useGetAllauthBrowserV1AuthPasswordReset<TData = Awaited<ReturnType<typeof getAllauthBrowserV1AuthPasswordReset>>, TError = ErrorResponse | ConflictResponse>(
  options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAllauthBrowserV1AuthPasswordReset>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getAllauthBrowserV1AuthPasswordReset>>,
          TError,
          Awaited<ReturnType<typeof getAllauthBrowserV1AuthPasswordReset>>
        > , 'initialData'
      >, request?: SecondParameter<typeof apiFetch>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Used to obtain information on and validate a password reset key.  The
 * key passed is either the key encoded in the password reset URL that the
 * user has received per email, or, the password reset code in case of
 * `ACCOUNT_PASSWORD_RESET_BY_CODE_ENABLED`. Note that in case of a code,
 * the number of requests you can make is limited (by
 * `ACCOUNT_PASSWORD_RESET_BY_CODE_MAX_ATTEMPTS`).
 * @summary Get password reset information
 */
export function useGetAllauthBrowserV1AuthPasswordReset<TData = Awaited<ReturnType<typeof getAllauthBrowserV1AuthPasswordReset>>, TError = ErrorResponse | ConflictResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAllauthBrowserV1AuthPasswordReset>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getAllauthBrowserV1AuthPasswordReset>>,
          TError,
          Awaited<ReturnType<typeof getAllauthBrowserV1AuthPasswordReset>>
        > , 'initialData'
      >, request?: SecondParameter<typeof apiFetch>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Used to obtain information on and validate a password reset key.  The
 * key passed is either the key encoded in the password reset URL that the
 * user has received per email, or, the password reset code in case of
 * `ACCOUNT_PASSWORD_RESET_BY_CODE_ENABLED`. Note that in case of a code,
 * the number of requests you can make is limited (by
 * `ACCOUNT_PASSWORD_RESET_BY_CODE_MAX_ATTEMPTS`).
 * @summary Get password reset information
 */
export function useGetAllauthBrowserV1AuthPasswordReset<TData = Awaited<ReturnType<typeof getAllauthBrowserV1AuthPasswordReset>>, TError = ErrorResponse | ConflictResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAllauthBrowserV1AuthPasswordReset>>, TError, TData>>, request?: SecondParameter<typeof apiFetch>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Used to obtain information on and validate a password reset key.  The
 * key passed is either the key encoded in the password reset URL that the
 * user has received per email, or, the password reset code in case of
 * `ACCOUNT_PASSWORD_RESET_BY_CODE_ENABLED`. Note that in case of a code,
 * the number of requests you can make is limited (by
 * `ACCOUNT_PASSWORD_RESET_BY_CODE_MAX_ATTEMPTS`).
 * @summary Get password reset information
 */
export function useGetAllauthBrowserV1AuthPasswordReset<TData = Awaited<ReturnType<typeof getAllauthBrowserV1AuthPasswordReset>>, TError = ErrorResponse | ConflictResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAllauthBrowserV1AuthPasswordReset>>, TError, TData>>, request?: SecondParameter<typeof apiFetch>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetAllauthBrowserV1AuthPasswordResetQueryOptions(options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






export type postAllauthBrowserV1AuthPasswordResetResponse200 = {
  data: AuthenticatedByPasswordResponse
  status: 200
}

export type postAllauthBrowserV1AuthPasswordResetResponse400 = {
  data: ErrorResponse
  status: 400
}

export type postAllauthBrowserV1AuthPasswordResetResponse401 = {
  data: AuthenticationResponse
  status: 401
}

export type postAllauthBrowserV1AuthPasswordResetResponse409 = {
  data: ConflictResponse
  status: 409
}

export type postAllauthBrowserV1AuthPasswordResetResponseSuccess = (postAllauthBrowserV1AuthPasswordResetResponse200) & {
  headers: Headers;
};
export type postAllauthBrowserV1AuthPasswordResetResponseError = (postAllauthBrowserV1AuthPasswordResetResponse400 | postAllauthBrowserV1AuthPasswordResetResponse401 | postAllauthBrowserV1AuthPasswordResetResponse409) & {
  headers: Headers;
};

export type postAllauthBrowserV1AuthPasswordResetResponse = (postAllauthBrowserV1AuthPasswordResetResponseSuccess | postAllauthBrowserV1AuthPasswordResetResponseError)

export const getPostAllauthBrowserV1AuthPasswordResetUrl = () => {




  return `/_allauth/browser/v1/auth/password/reset`
}

/**
 * Perform the password reset, by handing over the password reset key and
 * the new password. After successfully completing the password reset, the
 * user is either logged in (in case `ACCOUNT_LOGIN_ON_PASSWORD_RESET` is
 * `True`), or, the user will need to proceed to the login page.  In case
 * of the former, a `200` status code is returned, in case of the latter a
 * 401.
 * @summary Reset password
 */
export const postAllauthBrowserV1AuthPasswordReset = async (resetPasswordBody?: ResetPasswordBody, options?: Parameters<typeof apiFetch>[1]): Promise<postAllauthBrowserV1AuthPasswordResetResponse> => {

  return apiFetch<postAllauthBrowserV1AuthPasswordResetResponse>(getPostAllauthBrowserV1AuthPasswordResetUrl(),
  {
    ...options,
    method: 'POST',
    headers: getHeaders({ 'Content-Type': 'application/json' }, options?.headers),
    body: JSON.stringify(resetPasswordBody)
  }
);}





export const getPostAllauthBrowserV1AuthPasswordResetMutationKey = () => ['postAllauthBrowserV1AuthPasswordReset'] as const;

export const getPostAllauthBrowserV1AuthPasswordResetMutationOptions = <TError = ErrorResponse | AuthenticationResponse | ConflictResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof postAllauthBrowserV1AuthPasswordReset>>, TError,PostAllauthBrowserV1AuthPasswordResetMutationVariables, TContext>, request?: SecondParameter<typeof apiFetch>}
): UseMutationOptions<Awaited<ReturnType<typeof postAllauthBrowserV1AuthPasswordReset>>, TError,PostAllauthBrowserV1AuthPasswordResetMutationVariables, TContext> => {

const mutationKey = getPostAllauthBrowserV1AuthPasswordResetMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof postAllauthBrowserV1AuthPasswordReset>>, PostAllauthBrowserV1AuthPasswordResetMutationVariables> = (props) => {
          const {data} = props ?? {};

          return  postAllauthBrowserV1AuthPasswordReset(data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type PostAllauthBrowserV1AuthPasswordResetMutationResult = NonNullable<Awaited<ReturnType<typeof postAllauthBrowserV1AuthPasswordReset>>>
    export type PostAllauthBrowserV1AuthPasswordResetMutationBody = ResetPasswordBody | undefined
    export type PostAllauthBrowserV1AuthPasswordResetMutationError = ErrorResponse | AuthenticationResponse | ConflictResponse
    export type PostAllauthBrowserV1AuthPasswordResetMutationVariables = {data?: ResetPasswordBody}

    /**
 * Perform the password reset, by handing over the password reset key and
 * the new password. After successfully completing the password reset, the
 * user is either logged in (in case `ACCOUNT_LOGIN_ON_PASSWORD_RESET` is
 * `True`), or, the user will need to proceed to the login page.  In case
 * of the former, a `200` status code is returned, in case of the latter a
 * 401.
 * @summary Reset password
 */
export const usePostAllauthBrowserV1AuthPasswordReset = <TError = ErrorResponse | AuthenticationResponse | ConflictResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof postAllauthBrowserV1AuthPasswordReset>>, TError,PostAllauthBrowserV1AuthPasswordResetMutationVariables, TContext>, request?: SecondParameter<typeof apiFetch>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof postAllauthBrowserV1AuthPasswordReset>>,
        TError,
        PostAllauthBrowserV1AuthPasswordResetMutationVariables,
        TContext
      > => {
      return useMutation(getPostAllauthBrowserV1AuthPasswordResetMutationOptions(options), queryClient);
    }
