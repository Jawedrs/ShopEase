import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import type { TabScreenProps } from '../../navigation/types';
import { Button } from '../../ui/Button';
import { EmptyState } from '../../ui/EmptyState';
import { formatPrice } from '../../ui/format';
import { colors } from '../../ui/theme';
import { useGetProductQuery } from '../products/productsApi';
import { useGetWishlistQuery, useToggleWishlistMutation } from './wishlistApi';

/** Each row loads its own product; RTK Query caches it, so the detail screen opens instantly. */
function WishlistRow({ id, onOpen }: { id: string; onOpen: (id: string) => void }) {
  const { data: product } = useGetProductQuery(id);
  const [toggle] = useToggleWishlistMutation();
  if (!product) return <View style={[styles.row, { height: 96 }]} />;
  return (
    <Pressable style={styles.row} onPress={() => onOpen(id)}>
      <Image source={product.image} style={styles.thumb} cachePolicy="memory-disk" />
      <View style={{ flex: 1, gap: 4 }}>
        <Text style={styles.title} numberOfLines={1}>
          {product.title}
        </Text>
        <Text style={styles.price}>{formatPrice(product.price)}</Text>
      </View>
      <Pressable hitSlop={8} onPress={() => toggle(id)} accessibilityLabel="Remove from wishlist">
        <Ionicons name="heart" size={22} color={colors.danger} />
      </Pressable>
    </Pressable>
  );
}

export function WishlistScreen({ navigation }: TabScreenProps<'Wishlist'>) {
  const { data: ids = [] } = useGetWishlistQuery();
  if (!ids.length) {
    return (
      <EmptyState icon="heart-outline" title="No favourites yet" message="Tap the heart on a product to save it here.">
        <Button title="Browse products" onPress={() => navigation.navigate('Shop')} />
      </EmptyState>
    );
  }
  return (
    <FlatList
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={{ padding: 16, gap: 12 }}
      data={ids}
      keyExtractor={(id) => id}
      renderItem={({ item }) => <WishlistRow id={item} onOpen={(id) => navigation.navigate('ProductDetail', { id })} />}
    />
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.card,
    borderRadius: 14,
    padding: 12,
  },
  thumb: { width: 72, height: 72, borderRadius: 10, backgroundColor: colors.border },
  title: { fontSize: 15, fontWeight: '500', color: colors.text },
  price: { fontSize: 15, fontWeight: '700', color: colors.text },
});
