import { baseApi } from '../../api/baseApi';
import type { Order } from '../../types';

export const ordersApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    createPaymentIntent: build.mutation<{ clientSecret: string; id: string; amount: number; testMode: boolean }, void>({
      query: () => ({ url: '/orders/payment-intent', method: 'POST' }),
    }),
    placeOrder: build.mutation<Order, { address: string; paymentIntentId: string }>({
      query: (body) => ({ url: '/orders', method: 'POST', body }),
      // Placing an order empties the cart and adds to order history, so refetch both.
      invalidatesTags: ['Cart', 'Orders'],
    }),
    getOrders: build.query<Order[], void>({
      query: () => '/orders',
      providesTags: ['Orders'],
    }),
    getOrder: build.query<Order, string>({
      query: (id) => `/orders/${id}`,
      providesTags: (_r, _e, id) => [{ type: 'Orders', id }],
    }),
    advanceOrder: build.mutation<Order, string>({
      query: (id) => ({ url: `/orders/${id}/advance`, method: 'POST' }),
      invalidatesTags: (_r, _e, id) => ['Orders', { type: 'Orders', id }],
    }),
  }),
});

export const {
  useCreatePaymentIntentMutation,
  usePlaceOrderMutation,
  useGetOrdersQuery,
  useGetOrderQuery,
  useAdvanceOrderMutation,
} = ordersApi;
