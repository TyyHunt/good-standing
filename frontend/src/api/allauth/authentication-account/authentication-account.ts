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
  AuthenticatedByCodeResponse,
  AuthenticatedByPasswordResponse,
  AuthenticatedResponse,
  AuthenticationResponse,
  ConfirmLoginCodeBody,
  ConflictResponse,
  EmailVerificationInfoResponse,
  ErrorResponse,
  ForbiddenResponse,
  LoginBody,
  ReauthenticateBody,
  RequestReauthenticationCodeBody,
  SignupBody,
  StatusOKResponse,
  TooManyRequestsResponse,
  UnauthenticatedResponse,
  VerifyEmailBody,
  VerifyPhoneBody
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

export type postAllauthBrowserV1AuthLoginResponse200 = {
  data: AuthenticatedByPasswordResponse
  status: 200
}

export type postAllauthBrowserV1AuthLoginResponse400 = {
  data: ErrorResponse
  status: 400
}

export type postAllauthBrowserV1AuthLoginResponse401 = {
  data: AuthenticationResponse
  status: 401
}

export type postAllauthBrowserV1AuthLoginResponse409 = {
  data: ConflictResponse
  status: 409
}

export type postAllauthBrowserV1AuthLoginResponseSuccess = (postAllauthBrowserV1AuthLoginResponse200) & {
  headers: Headers;
};
export type postAllauthBrowserV1AuthLoginResponseError = (postAllauthBrowserV1AuthLoginResponse400 | postAllauthBrowserV1AuthLoginResponse401 | postAllauthBrowserV1AuthLoginResponse409) & {
  headers: Headers;
};

export type postAllauthBrowserV1AuthLoginResponse = (postAllauthBrowserV1AuthLoginResponseSuccess | postAllauthBrowserV1AuthLoginResponseError)

export const getPostAllauthBrowserV1AuthLoginUrl = () => {




  return `/_allauth/browser/v1/auth/login`
}

/**
 * Login using a username-password or email-password combination.
 * @summary Login
 */
export const postAllauthBrowserV1AuthLogin = async (loginBody: LoginBody, options?: Parameters<typeof apiFetch>[1]): Promise<postAllauthBrowserV1AuthLoginResponse> => {

  return apiFetch<postAllauthBrowserV1AuthLoginResponse>(getPostAllauthBrowserV1AuthLoginUrl(),
  {
    ...options,
    method: 'POST',
    headers: getHeaders({ 'Content-Type': 'application/json' }, options?.headers),
    body: JSON.stringify(loginBody)
  }
);}





export const getPostAllauthBrowserV1AuthLoginMutationKey = () => ['postAllauthBrowserV1AuthLogin'] as const;

export const getPostAllauthBrowserV1AuthLoginMutationOptions = <TError = ErrorResponse | AuthenticationResponse | ConflictResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof postAllauthBrowserV1AuthLogin>>, TError,PostAllauthBrowserV1AuthLoginMutationVariables, TContext>, request?: SecondParameter<typeof apiFetch>}
): UseMutationOptions<Awaited<ReturnType<typeof postAllauthBrowserV1AuthLogin>>, TError,PostAllauthBrowserV1AuthLoginMutationVariables, TContext> => {

const mutationKey = getPostAllauthBrowserV1AuthLoginMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof postAllauthBrowserV1AuthLogin>>, PostAllauthBrowserV1AuthLoginMutationVariables> = (props) => {
          const {data} = props ?? {};

          return  postAllauthBrowserV1AuthLogin(data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type PostAllauthBrowserV1AuthLoginMutationResult = NonNullable<Awaited<ReturnType<typeof postAllauthBrowserV1AuthLogin>>>
    export type PostAllauthBrowserV1AuthLoginMutationBody = LoginBody
    export type PostAllauthBrowserV1AuthLoginMutationError = ErrorResponse | AuthenticationResponse | ConflictResponse
    export type PostAllauthBrowserV1AuthLoginMutationVariables = {data: LoginBody}

    /**
 * Login using a username-password or email-password combination.
 * @summary Login
 */
export const usePostAllauthBrowserV1AuthLogin = <TError = ErrorResponse | AuthenticationResponse | ConflictResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof postAllauthBrowserV1AuthLogin>>, TError,PostAllauthBrowserV1AuthLoginMutationVariables, TContext>, request?: SecondParameter<typeof apiFetch>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof postAllauthBrowserV1AuthLogin>>,
        TError,
        PostAllauthBrowserV1AuthLoginMutationVariables,
        TContext
      > => {
      return useMutation(getPostAllauthBrowserV1AuthLoginMutationOptions(options), queryClient);
    }
    export type postAllauthBrowserV1AuthSignupResponse200 = {
  data: AuthenticatedByPasswordResponse
  status: 200
}

export type postAllauthBrowserV1AuthSignupResponse400 = {
  data: ErrorResponse
  status: 400
}

export type postAllauthBrowserV1AuthSignupResponse401 = {
  data: AuthenticationResponse
  status: 401
}

export type postAllauthBrowserV1AuthSignupResponse403 = {
  data: ForbiddenResponse
  status: 403
}

export type postAllauthBrowserV1AuthSignupResponse409 = {
  data: ConflictResponse
  status: 409
}

export type postAllauthBrowserV1AuthSignupResponseSuccess = (postAllauthBrowserV1AuthSignupResponse200) & {
  headers: Headers;
};
export type postAllauthBrowserV1AuthSignupResponseError = (postAllauthBrowserV1AuthSignupResponse400 | postAllauthBrowserV1AuthSignupResponse401 | postAllauthBrowserV1AuthSignupResponse403 | postAllauthBrowserV1AuthSignupResponse409) & {
  headers: Headers;
};

export type postAllauthBrowserV1AuthSignupResponse = (postAllauthBrowserV1AuthSignupResponseSuccess | postAllauthBrowserV1AuthSignupResponseError)

export const getPostAllauthBrowserV1AuthSignupUrl = () => {




  return `/_allauth/browser/v1/auth/signup`
}

/**
 * Whether or not `username`, `email`, `phone` or combination of those are
 * required depends on the configuration of django-allauth. Additionally,
 * if a custom signup form is used there may be other custom properties
 * required.
 * @summary Signup
 */
export const postAllauthBrowserV1AuthSignup = async (signupBody: SignupBody, options?: Parameters<typeof apiFetch>[1]): Promise<postAllauthBrowserV1AuthSignupResponse> => {

  return apiFetch<postAllauthBrowserV1AuthSignupResponse>(getPostAllauthBrowserV1AuthSignupUrl(),
  {
    ...options,
    method: 'POST',
    headers: getHeaders({ 'Content-Type': 'application/json' }, options?.headers),
    body: JSON.stringify(signupBody)
  }
);}





export const getPostAllauthBrowserV1AuthSignupMutationKey = () => ['postAllauthBrowserV1AuthSignup'] as const;

export const getPostAllauthBrowserV1AuthSignupMutationOptions = <TError = ErrorResponse | AuthenticationResponse | ForbiddenResponse | ConflictResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof postAllauthBrowserV1AuthSignup>>, TError,PostAllauthBrowserV1AuthSignupMutationVariables, TContext>, request?: SecondParameter<typeof apiFetch>}
): UseMutationOptions<Awaited<ReturnType<typeof postAllauthBrowserV1AuthSignup>>, TError,PostAllauthBrowserV1AuthSignupMutationVariables, TContext> => {

const mutationKey = getPostAllauthBrowserV1AuthSignupMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof postAllauthBrowserV1AuthSignup>>, PostAllauthBrowserV1AuthSignupMutationVariables> = (props) => {
          const {data} = props ?? {};

          return  postAllauthBrowserV1AuthSignup(data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type PostAllauthBrowserV1AuthSignupMutationResult = NonNullable<Awaited<ReturnType<typeof postAllauthBrowserV1AuthSignup>>>
    export type PostAllauthBrowserV1AuthSignupMutationBody = SignupBody
    export type PostAllauthBrowserV1AuthSignupMutationError = ErrorResponse | AuthenticationResponse | ForbiddenResponse | ConflictResponse
    export type PostAllauthBrowserV1AuthSignupMutationVariables = {data: SignupBody}

    /**
 * Whether or not `username`, `email`, `phone` or combination of those are
 * required depends on the configuration of django-allauth. Additionally,
 * if a custom signup form is used there may be other custom properties
 * required.
 * @summary Signup
 */
export const usePostAllauthBrowserV1AuthSignup = <TError = ErrorResponse | AuthenticationResponse | ForbiddenResponse | ConflictResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof postAllauthBrowserV1AuthSignup>>, TError,PostAllauthBrowserV1AuthSignupMutationVariables, TContext>, request?: SecondParameter<typeof apiFetch>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof postAllauthBrowserV1AuthSignup>>,
        TError,
        PostAllauthBrowserV1AuthSignupMutationVariables,
        TContext
      > => {
      return useMutation(getPostAllauthBrowserV1AuthSignupMutationOptions(options), queryClient);
    }
    export type getAllauthBrowserV1AuthEmailVerifyResponse200 = {
  data: EmailVerificationInfoResponse
  status: 200
}

export type getAllauthBrowserV1AuthEmailVerifyResponse400 = {
  data: ErrorResponse
  status: 400
}

export type getAllauthBrowserV1AuthEmailVerifyResponse409 = {
  data: ConflictResponse
  status: 409
}

export type getAllauthBrowserV1AuthEmailVerifyResponseSuccess = (getAllauthBrowserV1AuthEmailVerifyResponse200) & {
  headers: Headers;
};
export type getAllauthBrowserV1AuthEmailVerifyResponseError = (getAllauthBrowserV1AuthEmailVerifyResponse400 | getAllauthBrowserV1AuthEmailVerifyResponse409) & {
  headers: Headers;
};

export type getAllauthBrowserV1AuthEmailVerifyResponse = (getAllauthBrowserV1AuthEmailVerifyResponseSuccess | getAllauthBrowserV1AuthEmailVerifyResponseError)

export const getGetAllauthBrowserV1AuthEmailVerifyUrl = () => {




  return `/_allauth/browser/v1/auth/email/verify`
}

/**
 * Obtain email verification information, given the token that was sent to
 * the user by email.
 * @summary Get email verification information
 */
export const getAllauthBrowserV1AuthEmailVerify = async ( options?: Parameters<typeof apiFetch>[1]): Promise<getAllauthBrowserV1AuthEmailVerifyResponse> => {

  return apiFetch<getAllauthBrowserV1AuthEmailVerifyResponse>(getGetAllauthBrowserV1AuthEmailVerifyUrl(),
  {
    ...options,
    method: 'GET'


  }
);}





export const getGetAllauthBrowserV1AuthEmailVerifyQueryKey = () => {
    return [
    `/_allauth/browser/v1/auth/email/verify`
    ] as const;
    }


export const getGetAllauthBrowserV1AuthEmailVerifyQueryOptions = <TData = Awaited<ReturnType<typeof getAllauthBrowserV1AuthEmailVerify>>, TError = ErrorResponse | ConflictResponse>( options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAllauthBrowserV1AuthEmailVerify>>, TError, TData>>, request?: SecondParameter<typeof apiFetch>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetAllauthBrowserV1AuthEmailVerifyQueryKey();



    const queryFn: QueryFunction<Awaited<ReturnType<typeof getAllauthBrowserV1AuthEmailVerify>>> = ({ signal }) => getAllauthBrowserV1AuthEmailVerify({ signal, ...requestOptions });





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getAllauthBrowserV1AuthEmailVerify>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetAllauthBrowserV1AuthEmailVerifyQueryResult = NonNullable<Awaited<ReturnType<typeof getAllauthBrowserV1AuthEmailVerify>>>
export type GetAllauthBrowserV1AuthEmailVerifyQueryError = ErrorResponse | ConflictResponse


/**
 * Obtain email verification information, given the token that was sent to
 * the user by email.
 * @summary Get email verification information
 */
export function useGetAllauthBrowserV1AuthEmailVerify<TData = Awaited<ReturnType<typeof getAllauthBrowserV1AuthEmailVerify>>, TError = ErrorResponse | ConflictResponse>(
  options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAllauthBrowserV1AuthEmailVerify>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getAllauthBrowserV1AuthEmailVerify>>,
          TError,
          Awaited<ReturnType<typeof getAllauthBrowserV1AuthEmailVerify>>
        > , 'initialData'
      >, request?: SecondParameter<typeof apiFetch>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Obtain email verification information, given the token that was sent to
 * the user by email.
 * @summary Get email verification information
 */
export function useGetAllauthBrowserV1AuthEmailVerify<TData = Awaited<ReturnType<typeof getAllauthBrowserV1AuthEmailVerify>>, TError = ErrorResponse | ConflictResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAllauthBrowserV1AuthEmailVerify>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getAllauthBrowserV1AuthEmailVerify>>,
          TError,
          Awaited<ReturnType<typeof getAllauthBrowserV1AuthEmailVerify>>
        > , 'initialData'
      >, request?: SecondParameter<typeof apiFetch>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Obtain email verification information, given the token that was sent to
 * the user by email.
 * @summary Get email verification information
 */
export function useGetAllauthBrowserV1AuthEmailVerify<TData = Awaited<ReturnType<typeof getAllauthBrowserV1AuthEmailVerify>>, TError = ErrorResponse | ConflictResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAllauthBrowserV1AuthEmailVerify>>, TError, TData>>, request?: SecondParameter<typeof apiFetch>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Obtain email verification information, given the token that was sent to
 * the user by email.
 * @summary Get email verification information
 */
export function useGetAllauthBrowserV1AuthEmailVerify<TData = Awaited<ReturnType<typeof getAllauthBrowserV1AuthEmailVerify>>, TError = ErrorResponse | ConflictResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAllauthBrowserV1AuthEmailVerify>>, TError, TData>>, request?: SecondParameter<typeof apiFetch>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetAllauthBrowserV1AuthEmailVerifyQueryOptions(options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






export type postAllauthBrowserV1AuthEmailVerifyResponse200 = {
  data: AuthenticatedResponse
  status: 200
}

export type postAllauthBrowserV1AuthEmailVerifyResponse400 = {
  data: ErrorResponse
  status: 400
}

export type postAllauthBrowserV1AuthEmailVerifyResponse401 = {
  data: UnauthenticatedResponse
  status: 401
}

export type postAllauthBrowserV1AuthEmailVerifyResponse409 = {
  data: ConflictResponse
  status: 409
}

export type postAllauthBrowserV1AuthEmailVerifyResponseSuccess = (postAllauthBrowserV1AuthEmailVerifyResponse200) & {
  headers: Headers;
};
export type postAllauthBrowserV1AuthEmailVerifyResponseError = (postAllauthBrowserV1AuthEmailVerifyResponse400 | postAllauthBrowserV1AuthEmailVerifyResponse401 | postAllauthBrowserV1AuthEmailVerifyResponse409) & {
  headers: Headers;
};

export type postAllauthBrowserV1AuthEmailVerifyResponse = (postAllauthBrowserV1AuthEmailVerifyResponseSuccess | postAllauthBrowserV1AuthEmailVerifyResponseError)

export const getPostAllauthBrowserV1AuthEmailVerifyUrl = () => {




  return `/_allauth/browser/v1/auth/email/verify`
}

/**
 * Complete the email verification process. Depending on the configuration,
 * email addresses are either verified by opening a link that is sent to
 * their email address, or, by inputting a code that is sent. On the API,
 * both cases are handled identically. Meaning, the required key is either
 * the one from the link, or, the code itself.
 *
 * Note that a status code of 401 does not imply failure. It indicates that
 * the email verification was successful, yet, the user is still not signed
 * in. For example, in case `ACCOUNT_LOGIN_ON_EMAIL_CONFIRMATION` is set to
 * `False`, a 401 is returned when verifying as part of login/signup.
 * @summary Verify an email
 */
export const postAllauthBrowserV1AuthEmailVerify = async (verifyEmailBody?: VerifyEmailBody, options?: Parameters<typeof apiFetch>[1]): Promise<postAllauthBrowserV1AuthEmailVerifyResponse> => {

  return apiFetch<postAllauthBrowserV1AuthEmailVerifyResponse>(getPostAllauthBrowserV1AuthEmailVerifyUrl(),
  {
    ...options,
    method: 'POST',
    headers: getHeaders({ 'Content-Type': 'application/json' }, options?.headers),
    body: JSON.stringify(verifyEmailBody)
  }
);}





export const getPostAllauthBrowserV1AuthEmailVerifyMutationKey = () => ['postAllauthBrowserV1AuthEmailVerify'] as const;

export const getPostAllauthBrowserV1AuthEmailVerifyMutationOptions = <TError = ErrorResponse | UnauthenticatedResponse | ConflictResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof postAllauthBrowserV1AuthEmailVerify>>, TError,PostAllauthBrowserV1AuthEmailVerifyMutationVariables, TContext>, request?: SecondParameter<typeof apiFetch>}
): UseMutationOptions<Awaited<ReturnType<typeof postAllauthBrowserV1AuthEmailVerify>>, TError,PostAllauthBrowserV1AuthEmailVerifyMutationVariables, TContext> => {

const mutationKey = getPostAllauthBrowserV1AuthEmailVerifyMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof postAllauthBrowserV1AuthEmailVerify>>, PostAllauthBrowserV1AuthEmailVerifyMutationVariables> = (props) => {
          const {data} = props ?? {};

          return  postAllauthBrowserV1AuthEmailVerify(data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type PostAllauthBrowserV1AuthEmailVerifyMutationResult = NonNullable<Awaited<ReturnType<typeof postAllauthBrowserV1AuthEmailVerify>>>
    export type PostAllauthBrowserV1AuthEmailVerifyMutationBody = VerifyEmailBody | undefined
    export type PostAllauthBrowserV1AuthEmailVerifyMutationError = ErrorResponse | UnauthenticatedResponse | ConflictResponse
    export type PostAllauthBrowserV1AuthEmailVerifyMutationVariables = {data?: VerifyEmailBody}

    /**
 * Complete the email verification process. Depending on the configuration,
 * email addresses are either verified by opening a link that is sent to
 * their email address, or, by inputting a code that is sent. On the API,
 * both cases are handled identically. Meaning, the required key is either
 * the one from the link, or, the code itself.
 *
 * Note that a status code of 401 does not imply failure. It indicates that
 * the email verification was successful, yet, the user is still not signed
 * in. For example, in case `ACCOUNT_LOGIN_ON_EMAIL_CONFIRMATION` is set to
 * `False`, a 401 is returned when verifying as part of login/signup.
 * @summary Verify an email
 */
export const usePostAllauthBrowserV1AuthEmailVerify = <TError = ErrorResponse | UnauthenticatedResponse | ConflictResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof postAllauthBrowserV1AuthEmailVerify>>, TError,PostAllauthBrowserV1AuthEmailVerifyMutationVariables, TContext>, request?: SecondParameter<typeof apiFetch>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof postAllauthBrowserV1AuthEmailVerify>>,
        TError,
        PostAllauthBrowserV1AuthEmailVerifyMutationVariables,
        TContext
      > => {
      return useMutation(getPostAllauthBrowserV1AuthEmailVerifyMutationOptions(options), queryClient);
    }
    export type postAllauthBrowserV1AuthEmailVerifyResendResponse200 = {
  data: StatusOKResponse
  status: 200
}

export type postAllauthBrowserV1AuthEmailVerifyResendResponse409 = {
  data: ConflictResponse
  status: 409
}

export type postAllauthBrowserV1AuthEmailVerifyResendResponse429 = {
  data: TooManyRequestsResponse
  status: 429
}

export type postAllauthBrowserV1AuthEmailVerifyResendResponseSuccess = (postAllauthBrowserV1AuthEmailVerifyResendResponse200) & {
  headers: Headers;
};
export type postAllauthBrowserV1AuthEmailVerifyResendResponseError = (postAllauthBrowserV1AuthEmailVerifyResendResponse409 | postAllauthBrowserV1AuthEmailVerifyResendResponse429) & {
  headers: Headers;
};

export type postAllauthBrowserV1AuthEmailVerifyResendResponse = (postAllauthBrowserV1AuthEmailVerifyResendResponseSuccess | postAllauthBrowserV1AuthEmailVerifyResendResponseError)

export const getPostAllauthBrowserV1AuthEmailVerifyResendUrl = () => {




  return `/_allauth/browser/v1/auth/email/verify/resend`
}

/**
 * Requests a new email verification code.
 * Requires `ACCOUNT_EMAIL_VERIFICATION_SUPPORTS_RESEND = True`.
 * @summary Resend email verification code
 */
export const postAllauthBrowserV1AuthEmailVerifyResend = async ( options?: Parameters<typeof apiFetch>[1]): Promise<postAllauthBrowserV1AuthEmailVerifyResendResponse> => {

  return apiFetch<postAllauthBrowserV1AuthEmailVerifyResendResponse>(getPostAllauthBrowserV1AuthEmailVerifyResendUrl(),
  {
    ...options,
    method: 'POST'


  }
);}





export const getPostAllauthBrowserV1AuthEmailVerifyResendMutationKey = () => ['postAllauthBrowserV1AuthEmailVerifyResend'] as const;

export const getPostAllauthBrowserV1AuthEmailVerifyResendMutationOptions = <TError = ConflictResponse | TooManyRequestsResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof postAllauthBrowserV1AuthEmailVerifyResend>>, TError,void, TContext>, request?: SecondParameter<typeof apiFetch>}
): UseMutationOptions<Awaited<ReturnType<typeof postAllauthBrowserV1AuthEmailVerifyResend>>, TError,void, TContext> => {

const mutationKey = getPostAllauthBrowserV1AuthEmailVerifyResendMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof postAllauthBrowserV1AuthEmailVerifyResend>>, void> = () => {


          return  postAllauthBrowserV1AuthEmailVerifyResend(requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type PostAllauthBrowserV1AuthEmailVerifyResendMutationResult = NonNullable<Awaited<ReturnType<typeof postAllauthBrowserV1AuthEmailVerifyResend>>>

    export type PostAllauthBrowserV1AuthEmailVerifyResendMutationError = ConflictResponse | TooManyRequestsResponse


    /**
 * Requests a new email verification code.
 * Requires `ACCOUNT_EMAIL_VERIFICATION_SUPPORTS_RESEND = True`.
 * @summary Resend email verification code
 */
export const usePostAllauthBrowserV1AuthEmailVerifyResend = <TError = ConflictResponse | TooManyRequestsResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof postAllauthBrowserV1AuthEmailVerifyResend>>, TError,void, TContext>, request?: SecondParameter<typeof apiFetch>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof postAllauthBrowserV1AuthEmailVerifyResend>>,
        TError,
        void,
        TContext
      > => {
      return useMutation(getPostAllauthBrowserV1AuthEmailVerifyResendMutationOptions(options), queryClient);
    }
    export type postAllauthBrowserV1AuthPhoneVerifyResponse200 = {
  data: AuthenticatedResponse
  status: 200
}

export type postAllauthBrowserV1AuthPhoneVerifyResponse400 = {
  data: ErrorResponse
  status: 400
}

export type postAllauthBrowserV1AuthPhoneVerifyResponse401 = {
  data: UnauthenticatedResponse
  status: 401
}

export type postAllauthBrowserV1AuthPhoneVerifyResponse409 = {
  data: ConflictResponse
  status: 409
}

export type postAllauthBrowserV1AuthPhoneVerifyResponseSuccess = (postAllauthBrowserV1AuthPhoneVerifyResponse200) & {
  headers: Headers;
};
export type postAllauthBrowserV1AuthPhoneVerifyResponseError = (postAllauthBrowserV1AuthPhoneVerifyResponse400 | postAllauthBrowserV1AuthPhoneVerifyResponse401 | postAllauthBrowserV1AuthPhoneVerifyResponse409) & {
  headers: Headers;
};

export type postAllauthBrowserV1AuthPhoneVerifyResponse = (postAllauthBrowserV1AuthPhoneVerifyResponseSuccess | postAllauthBrowserV1AuthPhoneVerifyResponseError)

export const getPostAllauthBrowserV1AuthPhoneVerifyUrl = () => {




  return `/_allauth/browser/v1/auth/phone/verify`
}

/**
 * Complete the phone number verification process. Note that a status code
 * of 401 does not imply failure. It merely indicates that the phone number
 * verification was successful, yet, the user is still not signed in.
 * @summary Verify a phone number
 */
export const postAllauthBrowserV1AuthPhoneVerify = async (verifyPhoneBody?: VerifyPhoneBody, options?: Parameters<typeof apiFetch>[1]): Promise<postAllauthBrowserV1AuthPhoneVerifyResponse> => {

  return apiFetch<postAllauthBrowserV1AuthPhoneVerifyResponse>(getPostAllauthBrowserV1AuthPhoneVerifyUrl(),
  {
    ...options,
    method: 'POST',
    headers: getHeaders({ 'Content-Type': 'application/json' }, options?.headers),
    body: JSON.stringify(verifyPhoneBody)
  }
);}





export const getPostAllauthBrowserV1AuthPhoneVerifyMutationKey = () => ['postAllauthBrowserV1AuthPhoneVerify'] as const;

export const getPostAllauthBrowserV1AuthPhoneVerifyMutationOptions = <TError = ErrorResponse | UnauthenticatedResponse | ConflictResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof postAllauthBrowserV1AuthPhoneVerify>>, TError,PostAllauthBrowserV1AuthPhoneVerifyMutationVariables, TContext>, request?: SecondParameter<typeof apiFetch>}
): UseMutationOptions<Awaited<ReturnType<typeof postAllauthBrowserV1AuthPhoneVerify>>, TError,PostAllauthBrowserV1AuthPhoneVerifyMutationVariables, TContext> => {

const mutationKey = getPostAllauthBrowserV1AuthPhoneVerifyMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof postAllauthBrowserV1AuthPhoneVerify>>, PostAllauthBrowserV1AuthPhoneVerifyMutationVariables> = (props) => {
          const {data} = props ?? {};

          return  postAllauthBrowserV1AuthPhoneVerify(data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type PostAllauthBrowserV1AuthPhoneVerifyMutationResult = NonNullable<Awaited<ReturnType<typeof postAllauthBrowserV1AuthPhoneVerify>>>
    export type PostAllauthBrowserV1AuthPhoneVerifyMutationBody = VerifyPhoneBody | undefined
    export type PostAllauthBrowserV1AuthPhoneVerifyMutationError = ErrorResponse | UnauthenticatedResponse | ConflictResponse
    export type PostAllauthBrowserV1AuthPhoneVerifyMutationVariables = {data?: VerifyPhoneBody}

    /**
 * Complete the phone number verification process. Note that a status code
 * of 401 does not imply failure. It merely indicates that the phone number
 * verification was successful, yet, the user is still not signed in.
 * @summary Verify a phone number
 */
export const usePostAllauthBrowserV1AuthPhoneVerify = <TError = ErrorResponse | UnauthenticatedResponse | ConflictResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof postAllauthBrowserV1AuthPhoneVerify>>, TError,PostAllauthBrowserV1AuthPhoneVerifyMutationVariables, TContext>, request?: SecondParameter<typeof apiFetch>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof postAllauthBrowserV1AuthPhoneVerify>>,
        TError,
        PostAllauthBrowserV1AuthPhoneVerifyMutationVariables,
        TContext
      > => {
      return useMutation(getPostAllauthBrowserV1AuthPhoneVerifyMutationOptions(options), queryClient);
    }
    export type postAllauthBrowserV1AuthPhoneVerifyResendResponse200 = {
  data: StatusOKResponse
  status: 200
}

export type postAllauthBrowserV1AuthPhoneVerifyResendResponse409 = {
  data: ConflictResponse
  status: 409
}

export type postAllauthBrowserV1AuthPhoneVerifyResendResponse429 = {
  data: TooManyRequestsResponse
  status: 429
}

export type postAllauthBrowserV1AuthPhoneVerifyResendResponseSuccess = (postAllauthBrowserV1AuthPhoneVerifyResendResponse200) & {
  headers: Headers;
};
export type postAllauthBrowserV1AuthPhoneVerifyResendResponseError = (postAllauthBrowserV1AuthPhoneVerifyResendResponse409 | postAllauthBrowserV1AuthPhoneVerifyResendResponse429) & {
  headers: Headers;
};

export type postAllauthBrowserV1AuthPhoneVerifyResendResponse = (postAllauthBrowserV1AuthPhoneVerifyResendResponseSuccess | postAllauthBrowserV1AuthPhoneVerifyResendResponseError)

export const getPostAllauthBrowserV1AuthPhoneVerifyResendUrl = () => {




  return `/_allauth/browser/v1/auth/phone/verify/resend`
}

/**
 * Requests a new phone number verification code.
 * Requires `ACCOUNT_PHONE_VERIFICATION_SUPPORTS_RESEND = True`.
 * @summary Resend phone number verification code
 */
export const postAllauthBrowserV1AuthPhoneVerifyResend = async ( options?: Parameters<typeof apiFetch>[1]): Promise<postAllauthBrowserV1AuthPhoneVerifyResendResponse> => {

  return apiFetch<postAllauthBrowserV1AuthPhoneVerifyResendResponse>(getPostAllauthBrowserV1AuthPhoneVerifyResendUrl(),
  {
    ...options,
    method: 'POST'


  }
);}





export const getPostAllauthBrowserV1AuthPhoneVerifyResendMutationKey = () => ['postAllauthBrowserV1AuthPhoneVerifyResend'] as const;

export const getPostAllauthBrowserV1AuthPhoneVerifyResendMutationOptions = <TError = ConflictResponse | TooManyRequestsResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof postAllauthBrowserV1AuthPhoneVerifyResend>>, TError,void, TContext>, request?: SecondParameter<typeof apiFetch>}
): UseMutationOptions<Awaited<ReturnType<typeof postAllauthBrowserV1AuthPhoneVerifyResend>>, TError,void, TContext> => {

const mutationKey = getPostAllauthBrowserV1AuthPhoneVerifyResendMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof postAllauthBrowserV1AuthPhoneVerifyResend>>, void> = () => {


          return  postAllauthBrowserV1AuthPhoneVerifyResend(requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type PostAllauthBrowserV1AuthPhoneVerifyResendMutationResult = NonNullable<Awaited<ReturnType<typeof postAllauthBrowserV1AuthPhoneVerifyResend>>>

    export type PostAllauthBrowserV1AuthPhoneVerifyResendMutationError = ConflictResponse | TooManyRequestsResponse


    /**
 * Requests a new phone number verification code.
 * Requires `ACCOUNT_PHONE_VERIFICATION_SUPPORTS_RESEND = True`.
 * @summary Resend phone number verification code
 */
export const usePostAllauthBrowserV1AuthPhoneVerifyResend = <TError = ConflictResponse | TooManyRequestsResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof postAllauthBrowserV1AuthPhoneVerifyResend>>, TError,void, TContext>, request?: SecondParameter<typeof apiFetch>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof postAllauthBrowserV1AuthPhoneVerifyResend>>,
        TError,
        void,
        TContext
      > => {
      return useMutation(getPostAllauthBrowserV1AuthPhoneVerifyResendMutationOptions(options), queryClient);
    }
    export type postAllauthBrowserV1AuthReauthenticateResponse200 = {
  data: AuthenticatedByPasswordResponse
  status: 200
}

export type postAllauthBrowserV1AuthReauthenticateResponse400 = {
  data: ErrorResponse
  status: 400
}

export type postAllauthBrowserV1AuthReauthenticateResponse403 = {
  data: ForbiddenResponse
  status: 403
}

export type postAllauthBrowserV1AuthReauthenticateResponseSuccess = (postAllauthBrowserV1AuthReauthenticateResponse200) & {
  headers: Headers;
};
export type postAllauthBrowserV1AuthReauthenticateResponseError = (postAllauthBrowserV1AuthReauthenticateResponse400 | postAllauthBrowserV1AuthReauthenticateResponse403) & {
  headers: Headers;
};

export type postAllauthBrowserV1AuthReauthenticateResponse = (postAllauthBrowserV1AuthReauthenticateResponseSuccess | postAllauthBrowserV1AuthReauthenticateResponseError)

export const getPostAllauthBrowserV1AuthReauthenticateUrl = () => {




  return `/_allauth/browser/v1/auth/reauthenticate`
}

/**
 * In order to safeguard the account, some actions require the user to be
 * recently authenticated.  If you try to perform such an action without
 * having been recently authenticated, a `401` status is returned, listing
 * flows that can be performed to reauthenticate. One such flow is the flow
 * with ID `reauthenticate`, which allows for the user to input the
 * password. This is the endpoint related towards that flow.
 * @summary Reauthenticate
 */
export const postAllauthBrowserV1AuthReauthenticate = async (reauthenticateBody: ReauthenticateBody, options?: Parameters<typeof apiFetch>[1]): Promise<postAllauthBrowserV1AuthReauthenticateResponse> => {

  return apiFetch<postAllauthBrowserV1AuthReauthenticateResponse>(getPostAllauthBrowserV1AuthReauthenticateUrl(),
  {
    ...options,
    method: 'POST',
    headers: getHeaders({ 'Content-Type': 'application/json' }, options?.headers),
    body: JSON.stringify(reauthenticateBody)
  }
);}





export const getPostAllauthBrowserV1AuthReauthenticateMutationKey = () => ['postAllauthBrowserV1AuthReauthenticate'] as const;

export const getPostAllauthBrowserV1AuthReauthenticateMutationOptions = <TError = ErrorResponse | ForbiddenResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof postAllauthBrowserV1AuthReauthenticate>>, TError,PostAllauthBrowserV1AuthReauthenticateMutationVariables, TContext>, request?: SecondParameter<typeof apiFetch>}
): UseMutationOptions<Awaited<ReturnType<typeof postAllauthBrowserV1AuthReauthenticate>>, TError,PostAllauthBrowserV1AuthReauthenticateMutationVariables, TContext> => {

const mutationKey = getPostAllauthBrowserV1AuthReauthenticateMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof postAllauthBrowserV1AuthReauthenticate>>, PostAllauthBrowserV1AuthReauthenticateMutationVariables> = (props) => {
          const {data} = props ?? {};

          return  postAllauthBrowserV1AuthReauthenticate(data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type PostAllauthBrowserV1AuthReauthenticateMutationResult = NonNullable<Awaited<ReturnType<typeof postAllauthBrowserV1AuthReauthenticate>>>
    export type PostAllauthBrowserV1AuthReauthenticateMutationBody = ReauthenticateBody
    export type PostAllauthBrowserV1AuthReauthenticateMutationError = ErrorResponse | ForbiddenResponse
    export type PostAllauthBrowserV1AuthReauthenticateMutationVariables = {data: ReauthenticateBody}

    /**
 * In order to safeguard the account, some actions require the user to be
 * recently authenticated.  If you try to perform such an action without
 * having been recently authenticated, a `401` status is returned, listing
 * flows that can be performed to reauthenticate. One such flow is the flow
 * with ID `reauthenticate`, which allows for the user to input the
 * password. This is the endpoint related towards that flow.
 * @summary Reauthenticate
 */
export const usePostAllauthBrowserV1AuthReauthenticate = <TError = ErrorResponse | ForbiddenResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof postAllauthBrowserV1AuthReauthenticate>>, TError,PostAllauthBrowserV1AuthReauthenticateMutationVariables, TContext>, request?: SecondParameter<typeof apiFetch>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof postAllauthBrowserV1AuthReauthenticate>>,
        TError,
        PostAllauthBrowserV1AuthReauthenticateMutationVariables,
        TContext
      > => {
      return useMutation(getPostAllauthBrowserV1AuthReauthenticateMutationOptions(options), queryClient);
    }
    export type postAllauthBrowserV1AuthReauthenticateCodeRequestResponse200 = {
  data: StatusOKResponse
  status: 200
}

export type postAllauthBrowserV1AuthReauthenticateCodeRequestResponse400 = {
  data: ErrorResponse
  status: 400
}

export type postAllauthBrowserV1AuthReauthenticateCodeRequestResponse401 = {
  data: AuthenticationResponse
  status: 401
}

export type postAllauthBrowserV1AuthReauthenticateCodeRequestResponse403 = {
  data: ForbiddenResponse
  status: 403
}

export type postAllauthBrowserV1AuthReauthenticateCodeRequestResponse429 = {
  data: TooManyRequestsResponse
  status: 429
}

export type postAllauthBrowserV1AuthReauthenticateCodeRequestResponseSuccess = (postAllauthBrowserV1AuthReauthenticateCodeRequestResponse200) & {
  headers: Headers;
};
export type postAllauthBrowserV1AuthReauthenticateCodeRequestResponseError = (postAllauthBrowserV1AuthReauthenticateCodeRequestResponse400 | postAllauthBrowserV1AuthReauthenticateCodeRequestResponse401 | postAllauthBrowserV1AuthReauthenticateCodeRequestResponse403 | postAllauthBrowserV1AuthReauthenticateCodeRequestResponse429) & {
  headers: Headers;
};

export type postAllauthBrowserV1AuthReauthenticateCodeRequestResponse = (postAllauthBrowserV1AuthReauthenticateCodeRequestResponseSuccess | postAllauthBrowserV1AuthReauthenticateCodeRequestResponseError)

export const getPostAllauthBrowserV1AuthReauthenticateCodeRequestUrl = () => {




  return `/_allauth/browser/v1/auth/reauthenticate/code/request`
}

/**
 * Send a reauthentication code to one of the verified email addresses or
 * the verified phone number listed on the `reauthenticate_by_code` flow.
 * @summary Request a reauthentication code
 */
export const postAllauthBrowserV1AuthReauthenticateCodeRequest = async (requestReauthenticationCodeBody: RequestReauthenticationCodeBody, options?: Parameters<typeof apiFetch>[1]): Promise<postAllauthBrowserV1AuthReauthenticateCodeRequestResponse> => {

  return apiFetch<postAllauthBrowserV1AuthReauthenticateCodeRequestResponse>(getPostAllauthBrowserV1AuthReauthenticateCodeRequestUrl(),
  {
    ...options,
    method: 'POST',
    headers: getHeaders({ 'Content-Type': 'application/json' }, options?.headers),
    body: JSON.stringify(requestReauthenticationCodeBody)
  }
);}





export const getPostAllauthBrowserV1AuthReauthenticateCodeRequestMutationKey = () => ['postAllauthBrowserV1AuthReauthenticateCodeRequest'] as const;

export const getPostAllauthBrowserV1AuthReauthenticateCodeRequestMutationOptions = <TError = ErrorResponse | AuthenticationResponse | ForbiddenResponse | TooManyRequestsResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof postAllauthBrowserV1AuthReauthenticateCodeRequest>>, TError,PostAllauthBrowserV1AuthReauthenticateCodeRequestMutationVariables, TContext>, request?: SecondParameter<typeof apiFetch>}
): UseMutationOptions<Awaited<ReturnType<typeof postAllauthBrowserV1AuthReauthenticateCodeRequest>>, TError,PostAllauthBrowserV1AuthReauthenticateCodeRequestMutationVariables, TContext> => {

const mutationKey = getPostAllauthBrowserV1AuthReauthenticateCodeRequestMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof postAllauthBrowserV1AuthReauthenticateCodeRequest>>, PostAllauthBrowserV1AuthReauthenticateCodeRequestMutationVariables> = (props) => {
          const {data} = props ?? {};

          return  postAllauthBrowserV1AuthReauthenticateCodeRequest(data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type PostAllauthBrowserV1AuthReauthenticateCodeRequestMutationResult = NonNullable<Awaited<ReturnType<typeof postAllauthBrowserV1AuthReauthenticateCodeRequest>>>
    export type PostAllauthBrowserV1AuthReauthenticateCodeRequestMutationBody = RequestReauthenticationCodeBody
    export type PostAllauthBrowserV1AuthReauthenticateCodeRequestMutationError = ErrorResponse | AuthenticationResponse | ForbiddenResponse | TooManyRequestsResponse
    export type PostAllauthBrowserV1AuthReauthenticateCodeRequestMutationVariables = {data: RequestReauthenticationCodeBody}

    /**
 * Send a reauthentication code to one of the verified email addresses or
 * the verified phone number listed on the `reauthenticate_by_code` flow.
 * @summary Request a reauthentication code
 */
export const usePostAllauthBrowserV1AuthReauthenticateCodeRequest = <TError = ErrorResponse | AuthenticationResponse | ForbiddenResponse | TooManyRequestsResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof postAllauthBrowserV1AuthReauthenticateCodeRequest>>, TError,PostAllauthBrowserV1AuthReauthenticateCodeRequestMutationVariables, TContext>, request?: SecondParameter<typeof apiFetch>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof postAllauthBrowserV1AuthReauthenticateCodeRequest>>,
        TError,
        PostAllauthBrowserV1AuthReauthenticateCodeRequestMutationVariables,
        TContext
      > => {
      return useMutation(getPostAllauthBrowserV1AuthReauthenticateCodeRequestMutationOptions(options), queryClient);
    }
    export type postAllauthBrowserV1AuthReauthenticateCodeConfirmResponse200 = {
  data: AuthenticatedByCodeResponse
  status: 200
}

export type postAllauthBrowserV1AuthReauthenticateCodeConfirmResponse400 = {
  data: ErrorResponse
  status: 400
}

export type postAllauthBrowserV1AuthReauthenticateCodeConfirmResponse401 = {
  data: AuthenticationResponse
  status: 401
}

export type postAllauthBrowserV1AuthReauthenticateCodeConfirmResponse403 = {
  data: ForbiddenResponse
  status: 403
}

export type postAllauthBrowserV1AuthReauthenticateCodeConfirmResponse409 = {
  data: ConflictResponse
  status: 409
}

export type postAllauthBrowserV1AuthReauthenticateCodeConfirmResponseSuccess = (postAllauthBrowserV1AuthReauthenticateCodeConfirmResponse200) & {
  headers: Headers;
};
export type postAllauthBrowserV1AuthReauthenticateCodeConfirmResponseError = (postAllauthBrowserV1AuthReauthenticateCodeConfirmResponse400 | postAllauthBrowserV1AuthReauthenticateCodeConfirmResponse401 | postAllauthBrowserV1AuthReauthenticateCodeConfirmResponse403 | postAllauthBrowserV1AuthReauthenticateCodeConfirmResponse409) & {
  headers: Headers;
};

export type postAllauthBrowserV1AuthReauthenticateCodeConfirmResponse = (postAllauthBrowserV1AuthReauthenticateCodeConfirmResponseSuccess | postAllauthBrowserV1AuthReauthenticateCodeConfirmResponseError)

export const getPostAllauthBrowserV1AuthReauthenticateCodeConfirmUrl = () => {




  return `/_allauth/browser/v1/auth/reauthenticate/code/confirm`
}

/**
 * Complete the pending `reauthenticate_by_code` flow using the code sent
 * to the selected email address or phone number.
 * @summary Confirm a reauthentication code
 */
export const postAllauthBrowserV1AuthReauthenticateCodeConfirm = async (confirmLoginCodeBody: ConfirmLoginCodeBody, options?: Parameters<typeof apiFetch>[1]): Promise<postAllauthBrowserV1AuthReauthenticateCodeConfirmResponse> => {

  return apiFetch<postAllauthBrowserV1AuthReauthenticateCodeConfirmResponse>(getPostAllauthBrowserV1AuthReauthenticateCodeConfirmUrl(),
  {
    ...options,
    method: 'POST',
    headers: getHeaders({ 'Content-Type': 'application/json' }, options?.headers),
    body: JSON.stringify(confirmLoginCodeBody)
  }
);}





export const getPostAllauthBrowserV1AuthReauthenticateCodeConfirmMutationKey = () => ['postAllauthBrowserV1AuthReauthenticateCodeConfirm'] as const;

export const getPostAllauthBrowserV1AuthReauthenticateCodeConfirmMutationOptions = <TError = ErrorResponse | AuthenticationResponse | ForbiddenResponse | ConflictResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof postAllauthBrowserV1AuthReauthenticateCodeConfirm>>, TError,PostAllauthBrowserV1AuthReauthenticateCodeConfirmMutationVariables, TContext>, request?: SecondParameter<typeof apiFetch>}
): UseMutationOptions<Awaited<ReturnType<typeof postAllauthBrowserV1AuthReauthenticateCodeConfirm>>, TError,PostAllauthBrowserV1AuthReauthenticateCodeConfirmMutationVariables, TContext> => {

const mutationKey = getPostAllauthBrowserV1AuthReauthenticateCodeConfirmMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof postAllauthBrowserV1AuthReauthenticateCodeConfirm>>, PostAllauthBrowserV1AuthReauthenticateCodeConfirmMutationVariables> = (props) => {
          const {data} = props ?? {};

          return  postAllauthBrowserV1AuthReauthenticateCodeConfirm(data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type PostAllauthBrowserV1AuthReauthenticateCodeConfirmMutationResult = NonNullable<Awaited<ReturnType<typeof postAllauthBrowserV1AuthReauthenticateCodeConfirm>>>
    export type PostAllauthBrowserV1AuthReauthenticateCodeConfirmMutationBody = ConfirmLoginCodeBody
    export type PostAllauthBrowserV1AuthReauthenticateCodeConfirmMutationError = ErrorResponse | AuthenticationResponse | ForbiddenResponse | ConflictResponse
    export type PostAllauthBrowserV1AuthReauthenticateCodeConfirmMutationVariables = {data: ConfirmLoginCodeBody}

    /**
 * Complete the pending `reauthenticate_by_code` flow using the code sent
 * to the selected email address or phone number.
 * @summary Confirm a reauthentication code
 */
export const usePostAllauthBrowserV1AuthReauthenticateCodeConfirm = <TError = ErrorResponse | AuthenticationResponse | ForbiddenResponse | ConflictResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof postAllauthBrowserV1AuthReauthenticateCodeConfirm>>, TError,PostAllauthBrowserV1AuthReauthenticateCodeConfirmMutationVariables, TContext>, request?: SecondParameter<typeof apiFetch>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof postAllauthBrowserV1AuthReauthenticateCodeConfirm>>,
        TError,
        PostAllauthBrowserV1AuthReauthenticateCodeConfirmMutationVariables,
        TContext
      > => {
      return useMutation(getPostAllauthBrowserV1AuthReauthenticateCodeConfirmMutationOptions(options), queryClient);
    }
    export type postAllauthBrowserV1AuthReauthenticateCodeResendResponse200 = {
  data: StatusOKResponse
  status: 200
}

export type postAllauthBrowserV1AuthReauthenticateCodeResendResponse401 = {
  data: AuthenticationResponse
  status: 401
}

export type postAllauthBrowserV1AuthReauthenticateCodeResendResponse403 = {
  data: ForbiddenResponse
  status: 403
}

export type postAllauthBrowserV1AuthReauthenticateCodeResendResponse409 = {
  data: ConflictResponse
  status: 409
}

export type postAllauthBrowserV1AuthReauthenticateCodeResendResponse429 = {
  data: TooManyRequestsResponse
  status: 429
}

export type postAllauthBrowserV1AuthReauthenticateCodeResendResponseSuccess = (postAllauthBrowserV1AuthReauthenticateCodeResendResponse200) & {
  headers: Headers;
};
export type postAllauthBrowserV1AuthReauthenticateCodeResendResponseError = (postAllauthBrowserV1AuthReauthenticateCodeResendResponse401 | postAllauthBrowserV1AuthReauthenticateCodeResendResponse403 | postAllauthBrowserV1AuthReauthenticateCodeResendResponse409 | postAllauthBrowserV1AuthReauthenticateCodeResendResponse429) & {
  headers: Headers;
};

export type postAllauthBrowserV1AuthReauthenticateCodeResendResponse = (postAllauthBrowserV1AuthReauthenticateCodeResendResponseSuccess | postAllauthBrowserV1AuthReauthenticateCodeResendResponseError)

export const getPostAllauthBrowserV1AuthReauthenticateCodeResendUrl = () => {




  return `/_allauth/browser/v1/auth/reauthenticate/code/resend`
}

/**
 * Send a new code for the pending `reauthenticate_by_code` flow.
 * Requires `ACCOUNT_LOGIN_BY_CODE_SUPPORTS_RESEND` to be enabled.
 * @summary Resend a reauthentication code
 */
export const postAllauthBrowserV1AuthReauthenticateCodeResend = async ( options?: Parameters<typeof apiFetch>[1]): Promise<postAllauthBrowserV1AuthReauthenticateCodeResendResponse> => {

  return apiFetch<postAllauthBrowserV1AuthReauthenticateCodeResendResponse>(getPostAllauthBrowserV1AuthReauthenticateCodeResendUrl(),
  {
    ...options,
    method: 'POST'


  }
);}





export const getPostAllauthBrowserV1AuthReauthenticateCodeResendMutationKey = () => ['postAllauthBrowserV1AuthReauthenticateCodeResend'] as const;

export const getPostAllauthBrowserV1AuthReauthenticateCodeResendMutationOptions = <TError = AuthenticationResponse | ForbiddenResponse | ConflictResponse | TooManyRequestsResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof postAllauthBrowserV1AuthReauthenticateCodeResend>>, TError,void, TContext>, request?: SecondParameter<typeof apiFetch>}
): UseMutationOptions<Awaited<ReturnType<typeof postAllauthBrowserV1AuthReauthenticateCodeResend>>, TError,void, TContext> => {

const mutationKey = getPostAllauthBrowserV1AuthReauthenticateCodeResendMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof postAllauthBrowserV1AuthReauthenticateCodeResend>>, void> = () => {


          return  postAllauthBrowserV1AuthReauthenticateCodeResend(requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type PostAllauthBrowserV1AuthReauthenticateCodeResendMutationResult = NonNullable<Awaited<ReturnType<typeof postAllauthBrowserV1AuthReauthenticateCodeResend>>>

    export type PostAllauthBrowserV1AuthReauthenticateCodeResendMutationError = AuthenticationResponse | ForbiddenResponse | ConflictResponse | TooManyRequestsResponse


    /**
 * Send a new code for the pending `reauthenticate_by_code` flow.
 * Requires `ACCOUNT_LOGIN_BY_CODE_SUPPORTS_RESEND` to be enabled.
 * @summary Resend a reauthentication code
 */
export const usePostAllauthBrowserV1AuthReauthenticateCodeResend = <TError = AuthenticationResponse | ForbiddenResponse | ConflictResponse | TooManyRequestsResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof postAllauthBrowserV1AuthReauthenticateCodeResend>>, TError,void, TContext>, request?: SecondParameter<typeof apiFetch>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof postAllauthBrowserV1AuthReauthenticateCodeResend>>,
        TError,
        void,
        TContext
      > => {
      return useMutation(getPostAllauthBrowserV1AuthReauthenticateCodeResendMutationOptions(options), queryClient);
    }
