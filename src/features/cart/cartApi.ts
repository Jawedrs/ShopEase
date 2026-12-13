import { baseApi } from '../../api/baseApi';
import type { CartLine, Product } from '../../types';

export const cartApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getCart: build.query<CartLine[], void>({
      query: () => '/cart',
      providesTags: ['Cart'],
    }),

    /**
     * Sets one product's quantity (0 removes it).
     * Optimistic update: we change the cached cart right away so the UI feels instant,
     * then replace it with the server's answer, or roll back if the request fails.
     */
    setCartItem: build.mutation<CartLine[], { product: Product; quantity: number }>({
      query: ({ product, quantity }) => ({
        url: '/cart/items',
        method: 'PUT',
        body: { productId: product.id, quantity },
      }),
      async onQueryStarted({ product, quantity }, { dispatch, queryFulfilled }) {
        const patch = dispatch(
          cartApi.util.updateQueryData('getCart', undefined, (draft) => {
            const index = draft.findIndex((line) => line.productId === product.id);
            if (quantity === 0) {
              if (index >= 0) draft.splice(index, 1);
            } else if (index >= 0) {
              draft[index].quantity = quantity;
            } else {
              draft.push({ productId: product.id, quantity, product });
            }
          }),
        );
        try {
          const { data } = await queryFulfilled;
          dispatch(cartApi.util.upsertQueryData('getCart', undefined, data));
        } catch {
          patch.undo();
        }
      },
    }),
  }),
});

export const { useGetCartQuery, useSetCartItemMutation } = cartApi;

export const cartCount = (lines: CartLine[] = []) => lines.reduce((n, l) => n + l.quantity, 0);
export const cartTotal = (lines: CartLine[] = []) => lines.reduce((n, l) => n + l.quantity * l.product.price, 0);
