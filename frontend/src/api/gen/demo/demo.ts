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
  ErrorOut
} from '../model';

import { apiFetch } from '../../fetcher';


type SecondParameter<T extends (...args: never) => unknown> = Parameters<T>[1];



export type demoSessionCreateResponse204 = {
  data: void
  status: 204
}

export type demoSessionCreateResponse403 = {
  data: ErrorOut
  status: 403
}

export type demoSessionCreateResponse404 = {
  data: ErrorOut
  status: 404
}

export type demoSessionCreateResponse429 = {
  data: ErrorOut
  status: 429
}

export type demoSessionCreateResponseSuccess = (demoSessionCreateResponse204) & {
  headers: Headers;
};
export type demoSessionCreateResponseError = (demoSessionCreateResponse403 | demoSessionCreateResponse404 | demoSessionCreateResponse429) & {
  headers: Headers;
};

export type demoSessionCreateResponse = (demoSessionCreateResponseSuccess | demoSessionCreateResponseError)

export const getDemoSessionCreateUrl = () => {




  return `/api/demo/session`
}

/**
 * @summary Demo Session Create
 */
export const demoSessionCreate = async ( options?: Parameters<typeof apiFetch>[1]): Promise<demoSessionCreateResponse> => {

  return apiFetch<demoSessionCreateResponse>(getDemoSessionCreateUrl(),
  {
    ...options,
    method: 'POST'


  }
);}





export const getDemoSessionCreateMutationKey = () => ['demoSessionCreate'] as const;

export const getDemoSessionCreateMutationOptions = <TError = ErrorOut,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof demoSessionCreate>>, TError,void, TContext>, request?: SecondParameter<typeof apiFetch>}
): UseMutationOptions<Awaited<ReturnType<typeof demoSessionCreate>>, TError,void, TContext> => {

const mutationKey = getDemoSessionCreateMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof demoSessionCreate>>, void> = () => {


          return  demoSessionCreate(requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type DemoSessionCreateMutationResult = NonNullable<Awaited<ReturnType<typeof demoSessionCreate>>>

    export type DemoSessionCreateMutationError = ErrorOut


    /** @summary Demo Session Create */
export const useDemoSessionCreate = <TError = ErrorOut,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof demoSessionCreate>>, TError,void, TContext>, request?: SecondParameter<typeof apiFetch>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof demoSessionCreate>>,
        TError,
        void,
        TContext
      > => {
      return useMutation(getDemoSessionCreateMutationOptions(options), queryClient);
    }
