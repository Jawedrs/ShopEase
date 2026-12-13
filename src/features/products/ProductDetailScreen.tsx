import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { errorMessage } from '../../api/baseApi';
import type { RootScreenProps } from '../../navigation/types';
import { Button } from '../../ui/Button';
import { formatPrice } from '../../ui/format';
import { QuantityStepper } from '../../ui/QuantityStepper';
import { colors } from '../../ui/theme';
import { useGetCartQuery, useSetCartItemMutation } from '../cart/cartApi';
import { useGetWishlistQuery, useToggleWishlistMutation } from '../wishlist/wishlistApi';
import { useGetProductQuery } from './productsApi';

export function ProductDetailScreen({ route, navigation }: RootScreenProps<'ProductDetail'>) {
  const { id } = route.params;
  const insets = useSafeAreaInsets();
  const { data: product, isLoading } = useGetProductQuery(id);
  const { data: cart = [] } = useGetCartQuery();
  const { data: wishlist = [] } = useGetWishlistQuery();
  const [toggleWish] = useToggleWishlistMutation();
  const [setCartItem] = useSetCartItemMutation();
  const [qty, setQty] = useState(1);

  if (isLoading || !product) return <ActivityIndicator style={{ marginTop: 48 }} color={colors.primary} />;

  const inCart = cart.find((l) => l.productId === id)?.quantity ?? 0;
  const canAdd = Math.max(0, product.stock - inCart);
  const wished = wishlist.includes(id);

  const addToCart = async () => {
    try {
      // Optimistic: the cart badge updates before the server replies.
      await setCartItem({ product, quantity: inCart + qty }).unwrap();
      setQty(1);
    } catch (e) {
      Alert.alert("Couldn't add to cart", errorMessage(e));
    }
  };

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={{ paddingBottom: 120 }}>
        <Image source={product.image} style={styles.image} contentFit="cover" cachePolicy="memory-disk" />
        <View style={styles.body}>
          <View style={styles.titleRow}>
            <Text style={styles.title}>{product.title}</Text>
            <Pressable onPress={() => toggleWish(id)} hitSlop={8} accessibilityLabel="Toggle wishlist">
              <Ionicons
                name={wished ? 'heart' : 'heart-outline'}
                size={26}
                color={wished ? colors.danger : colors.text}
              />
            </Pressable>
          </View>
          <Text style={styles.category}>{product.category}</Text>
          <Text style={styles.price}>{formatPrice(product.price)}</Text>
          <View style={styles.meta}>
            <Ionicons name="star" size={14} color={colors.star} />
            <Text style={styles.metaText}>{product.rating.toFixed(1)}</Text>
            <Text style={[styles.metaText, { color: product.stock ? colors.success : colors.danger }]}>
              {product.stock ? `${product.stock} in stock` : 'Out of stock'}
            </Text>
          </View>
          <Text style={styles.description}>{product.description}</Text>
          {inCart ? <Text style={styles.inCart}>{inCart} already in your cart</Text> : null}
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 12 }]}>
        <QuantityStepper
          value={Math.min(qty, Math.max(canAdd, 1))}
          min={1}
          max={Math.max(canAdd, 1)}
          onChange={setQty}
        />
        <Button
          title={canAdd ? 'Add to cart' : 'No more stock'}
          onPress={addToCart}
          disabled={!canAdd}
          style={{ flex: 1 }}
        />
        {inCart ? (
          <Button
            title="Go to cart"
            variant="outline"
            onPress={() => navigation.navigate('Tabs', { screen: 'Cart' })}
          />
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.card },
  image: { width: '100%', aspectRatio: 1, backgroundColor: colors.border },
  body: { padding: 16, gap: 8 },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  title: { fontSize: 22, fontWeight: '700', color: colors.text, flex: 1 },
  category: { fontSize: 13, color: colors.muted, textTransform: 'uppercase', letterSpacing: 0.5 },
  price: { fontSize: 24, fontWeight: '700', color: colors.primary },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  metaText: { fontSize: 14, color: colors.muted, marginRight: 8 },
  description: { fontSize: 15, lineHeight: 22, color: colors.text, marginTop: 8 },
  inCart: { fontSize: 14, color: colors.success, fontWeight: '500' },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 12,
    backgroundColor: colors.card,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
});
