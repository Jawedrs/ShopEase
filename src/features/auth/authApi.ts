import { baseApi } from '../../api/baseApi';
import type { User } from '../../types';

type AuthResponse = { token: string; user: User };

export const authApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    login: build.mutation<AuthResponse, { email: string; password: string }>({
      query: (body) => ({ url: '/auth/login', method: 'POST', body }),
    }),
    register: build.mutation<AuthResponse, { name: string; email: string; password: string }>({
      query: (body) => ({ url: '/auth/register', method: 'POST', body }),
    }),
    savePushToken: build.mutation<{ ok: boolean }, string>({
      query: (token) => ({ url: '/auth/push-token', method: 'POST', body: { token } }),
    }),
  }),
});

export const { useLoginMutation, useRegisterMutation, useSavePushTokenMutation } = authApi;
