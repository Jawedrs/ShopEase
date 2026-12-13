import { baseApi } from '../../api/baseApi';

export const wishlistApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getWishlist: build.query<string[], void>({
      query: () => '/wishlist',
      providesTags: ['Wishlist'],
    }),
    toggleWishlist: build.mutation<string[], string>({
      query: (productId) => ({ url: `/wishlist/${productId}/toggle`, method: 'POST' }),
      // Same optimistic pattern as the cart: flip the heart immediately, undo on error.
      async onQueryStarted(productId, { dispatch, queryFulfilled }) {
        const patch = dispatch(
          wishlistApi.util.updateQueryData('getWishlist', undefined, (draft) => {
            const i = draft.indexOf(productId);
            if (i >= 0) draft.splice(i, 1);
            else draft.push(productId);
          }),
        );
        try {
          await queryFulfilled;
        } catch {
          patch.undo();
        }
      },
    }),
  }),
});

export const { useGetWishlistQuery, useToggleWishlistMutation } = wishlistApi;
