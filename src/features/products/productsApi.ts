import { baseApi } from '../../api/baseApi';
import type { Product, ProductFilters, ProductPage } from '../../types';

export const PAGE_SIZE = 20;

export const productsApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    /**
     * Infinite query: RTK Query keeps every loaded page in data.pages and
     * fetchNextPage() asks for the next one. Each filter combination gets its own cache entry.
     */
    getProducts: build.infiniteQuery<ProductPage, ProductFilters, number>({
      infiniteQueryOptions: {
        initialPageParam: 1,
        getNextPageParam: (lastPage) => (lastPage.hasMore ? lastPage.page + 1 : undefined),
      },
      query: ({ queryArg, pageParam }) => ({
        url: '/products',
        params: { ...queryArg, page: pageParam, limit: PAGE_SIZE },
      }),
      keepUnusedDataFor: 300, // cache a filter's results for 5 minutes
    }),
    getProduct: build.query<Product, string>({
      query: (id) => `/products/${id}`,
      keepUnusedDataFor: 600,
    }),
    getCategories: build.query<string[], void>({
      query: () => '/products/categories',
      keepUnusedDataFor: 3600,
    }),
  }),
});

export const { useGetProductsInfiniteQuery, useGetProductQuery, useGetCategoriesQuery } = productsApi;
