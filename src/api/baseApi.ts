import {
  createApi,
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from '@reduxjs/toolkit/query/react';
import { API_URL } from '../config';
import type { RootState } from '../app/store';
import { signedOut } from '../features/auth/authSlice';

const rawBaseQuery = fetchBaseQuery({
  baseUrl: API_URL,
  // Attach the JWT from the auth slice to every request.
  prepareHeaders: (headers, { getState }) => {
    const token = (getState() as RootState).auth.token;
    if (token) headers.set('Authorization', `Bearer ${token}`);
    return headers;
  },
});

/** If the server says 401 the token expired, so sign the user out everywhere. */
const baseQuery: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (args, api, extra) => {
  const result = await rawBaseQuery(args, api, extra);
  if (result.error?.status === 401) api.dispatch(signedOut());
  return result;
};

/**
 * One API slice for the whole app. Each feature adds its endpoints with
 * injectEndpoints (see features/*\/…Api.ts), which keeps files small but shares one cache.
 */
export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery,
  tagTypes: ['Cart', 'Wishlist', 'Orders'],
  endpoints: () => ({}),
});

/** Pulls a readable message out of an RTK Query error. */
export function errorMessage(error: unknown): string {
  const e = error as { data?: { message?: string }; error?: string } | undefined;
  return e?.data?.message ?? e?.error ?? 'Something went wrong';
}
