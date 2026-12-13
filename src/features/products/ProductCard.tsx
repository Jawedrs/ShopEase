import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Product } from '../../types';
import { formatPrice } from '../../ui/format';
import { colors } from '../../ui/theme';

// Fixed size so FlatList can use getItemLayout (no measuring while scrolling).
export const CARD_HEIGHT = 250;
export const CARD_GAP = 12;

interface Props {
  product: Product;
  wished: boolean;
  onPress: (product: Product) => void;
  onToggleWish: (productId: string) => void;
}

/**
 * memo() means a card only re-renders when its own props change, e.g. its heart
 * is toggled, not when another card changes or a new page loads.
 * The parent must pass stable callbacks (useCallback) for this to work.
 */
export const ProductCard = memo(function ProductCard({ product, wished, onPress, onToggleWish }: Props) {
  return (
    <Pressable style={styles.card} onPress={() => onPress(product)} accessibilityLabel={product.title}>
      <Image
        source={product.image}
        style={styles.image}
        contentFit="cover"
        cachePolicy="memory-disk" // decoded images stay cached in memory and on disk
        recyclingKey={product.id} // lets expo-image reuse views safely in a recycled list
        transition={150}
      />
      <Pressable
        hitSlop={8}
        style={styles.heart}
        onPress={() => onToggleWish(product.id)}
        accessibilityLabel={wished ? 'Remove from wishlist' : 'Add to wishlist'}
      >
        <Ionicons name={wished ? 'heart' : 'heart-outline'} size={20} color={wished ? colors.danger : colors.text} />
      </Pressable>
      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={1}>
          {product.title}
        </Text>
        <Text style={styles.price}>{formatPrice(product.price)}</Text>
        <View style={styles.ratingRow}>
          <Ionicons name="star" size={12} color={colors.star} />
          <Text style={styles.rating}>{product.rating.toFixed(1)}</Text>
          {product.stock === 0 ? <Text style={styles.out}>Out of stock</Text> : null}
        </View>
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  card: { flex: 1, height: CARD_HEIGHT, backgroundColor: colors.card, borderRadius: 14, overflow: 'hidden' },
  image: { width: '100%', height: 160, backgroundColor: colors.border },
  heart: { position: 'absolute', top: 8, right: 8, backgroundColor: '#ffffffdd', borderRadius: 16, padding: 6 },
  info: { padding: 10, gap: 4 },
  title: { fontSize: 14, fontWeight: '500', color: colors.text },
  price: { fontSize: 15, fontWeight: '700', color: colors.text },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  rating: { fontSize: 12, color: colors.muted },
  out: { fontSize: 12, color: colors.danger, marginLeft: 'auto' },
});
