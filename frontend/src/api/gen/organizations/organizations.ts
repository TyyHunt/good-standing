import {
  useMutation
} from '@tanstack/react-query';
import type {
  MutationFunction,
  QueryClient,
  UseMutationOptions,
  UseMutationResult
} from '@tanstack/react-query';

import type {
  ErrorOut,
  ErrorsOut,
  OrganizationIn,
  OrganizationOut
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


export type organizationCreateResponse201 = {
  data: OrganizationOut
  status: 201
}

export type organizationCreateResponse400 = {
  data: ErrorOut
  status: 400
}

export type organizationCreateResponse401 = {
  data: ErrorOut
  status: 401
}

export type organizationCreateResponse403 = {
  data: ErrorOut
  status: 403
}

export type organizationCreateResponse422 = {
  data: ErrorsOut
  status: 422
}

export type organizationCreateResponseSuccess = (organizationCreateResponse201) & {
  headers: Headers;
};
export type organizationCreateResponseError = (organizationCreateResponse400 | organizationCreateResponse401 | organizationCreateResponse403 | organizationCreateResponse422) & {
  headers: Headers;
};

export type organizationCreateResponse = (organizationCreateResponseSuccess | organizationCreateResponseError)

export const getOrganizationCreateUrl = () => {




  return `/api/organizations`
}

/**
 * @summary Organization Create Endpoint
 */
export const organizationCreate = async (organizationIn: OrganizationIn, options?: Parameters<typeof apiFetch>[1]): Promise<organizationCreateResponse> => {

  return apiFetch<organizationCreateResponse>(getOrganizationCreateUrl(),
  {
    ...options,
    method: 'POST',
    headers: getHeaders({ 'Content-Type': 'application/json' }, options?.headers),
    body: JSON.stringify(organizationIn)
  }
);}





export const getOrganizationCreateMutationKey = () => ['organizationCreate'] as const;

export const getOrganizationCreateMutationOptions = <TError = ErrorOut | ErrorsOut,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof organizationCreate>>, TError,OrganizationCreateMutationVariables, TContext>, request?: SecondParameter<typeof apiFetch>}
): UseMutationOptions<Awaited<ReturnType<typeof organizationCreate>>, TError,OrganizationCreateMutationVariables, TContext> => {

const mutationKey = getOrganizationCreateMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof organizationCreate>>, OrganizationCreateMutationVariables> = (props) => {
          const {data} = props ?? {};

          return  organizationCreate(data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type OrganizationCreateMutationResult = NonNullable<Awaited<ReturnType<typeof organizationCreate>>>
    export type OrganizationCreateMutationBody = OrganizationIn
    export type OrganizationCreateMutationError = ErrorOut | ErrorsOut
    export type OrganizationCreateMutationVariables = {data: OrganizationIn}

    /** @summary Organization Create Endpoint */
export const useOrganizationCreate = <TError = ErrorOut | ErrorsOut,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof organizationCreate>>, TError,OrganizationCreateMutationVariables, TContext>, request?: SecondParameter<typeof apiFetch>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof organizationCreate>>,
        TError,
        OrganizationCreateMutationVariables,
        TContext
      > => {
      return useMutation(getOrganizationCreateMutationOptions(options), queryClient);
    }
