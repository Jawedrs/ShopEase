import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import type { TabScreenProps } from '../../navigation/types';
import type { Product, SortOption } from '../../types';
import { Button } from '../../ui/Button';
import { EmptyState } from '../../ui/EmptyState';
import { colors } from '../../ui/theme';
import { useGetWishlistQuery, useToggleWishlistMutation } from '../wishlist/wishlistApi';
import { CARD_GAP, CARD_HEIGHT, ProductCard } from './ProductCard';
import { FilterBar } from './FilterBar';
import { useGetProductsInfiniteQuery } from './productsApi';
import { useDebounce } from './useDebounce';

const ROW_HEIGHT = CARD_HEIGHT + CARD_GAP;

export function ProductListScreen({ navigation }: TabScreenProps<'Shop'>) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState<SortOption>('');
  const q = useDebounce(search.trim(), 300);

  const { data, isLoading, isError, isFetching, isFetchingNextPage, hasNextPage, fetchNextPage, refetch } =
    useGetProductsInfiniteQuery({ q, category, sort });
  const products = useMemo(() => data?.pages.flatMap((p) => p.items) ?? [], [data]);

  const { data: wishlist = [] } = useGetWishlistQuery();
  const wished = useMemo(() => new Set(wishlist), [wishlist]);
  const [toggleWish] = useToggleWishlistMutation();

  // Stable callbacks so memoized cards don't re-render.
  const openProduct = useCallback(
    (p: Product) => navigation.navigate('ProductDetail', { id: p.id, title: p.title }),
    [navigation],
  );
  const onToggleWish = useCallback((id: string) => toggleWish(id), [toggleWish]);

  const renderItem = useCallback(
    ({ item }: { item: Product }) => (
      <ProductCard product={item} wished={wished.has(item.id)} onPress={openProduct} onToggleWish={onToggleWish} />
    ),
    [wished, openProduct, onToggleWish],
  );

  const loadMore = () => {
    if (hasNextPage && !isFetchingNextPage) fetchNextPage();
  };

  return (
    <View style={styles.screen}>
      <FilterBar
        search={search}
        onSearch={setSearch}
        category={category}
        onCategory={setCategory}
        sort={sort}
        onSort={setSort}
      />
      {isLoading ? (
        <ActivityIndicator style={styles.center} color={colors.primary} />
      ) : isError && !products.length ? (
        <EmptyState
          icon="cloud-offline-outline"
          title="Can't reach the store"
          message="Check your connection and try again."
        >
          <Button
            title="Retry"
            onPress={() => {
              refetch();
            }}
          />
        </EmptyState>
      ) : (
        <FlatList
          data={products}
          renderItem={renderItem}
          keyExtractor={(p) => p.id}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.list}
          // With numColumns, FlatList renders rows, so this index is a row index.
          getItemLayout={(_d, index) => ({ length: ROW_HEIGHT, offset: ROW_HEIGHT * index, index })}
          initialNumToRender={6}
          maxToRenderPerBatch={8}
          windowSize={7}
          removeClippedSubviews
          onEndReached={loadMore}
          onEndReachedThreshold={0.5}
          refreshControl={
            <RefreshControl
              refreshing={isFetching && !isFetchingNextPage && !isLoading}
              onRefresh={() => {
                refetch();
              }}
            />
          }
          ListFooterComponent={
            isFetchingNextPage ? <ActivityIndicator style={{ margin: 16 }} color={colors.primary} /> : undefined
          }
          ListEmptyComponent={
            <EmptyState icon="search-outline" title="No products found" message="Try another search or category." />
          }
          keyboardDismissMode="on-drag"
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  center: { marginTop: 48 },
  list: { padding: 16, paddingTop: 8 },
  row: { gap: CARD_GAP, marginBottom: CARD_GAP },
});
