import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import type { TabScreenProps } from '../../navigation/types';
import type { CartLine } from '../../types';
import { Button } from '../../ui/Button';
import { EmptyState } from '../../ui/EmptyState';
import { formatPrice } from '../../ui/format';
import { QuantityStepper } from '../../ui/QuantityStepper';
import { colors } from '../../ui/theme';
import { cartTotal, useGetCartQuery, useSetCartItemMutation } from './cartApi';

export function CartScreen({ navigation }: TabScreenProps<'Cart'>) {
  // refetchOnMountOrArgChange: show the saved offline copy first, then refresh from the server.
  const { data: lines = [], isError } = useGetCartQuery(undefined, { refetchOnMountOrArgChange: true });
  const [setCartItem] = useSetCartItemMutation();

  if (!lines.length) {
    return (
      <EmptyState icon="cart-outline" title="Your cart is empty" message="Add something you like from the shop.">
        <Button title="Start shopping" onPress={() => navigation.navigate('Shop')} />
      </EmptyState>
    );
  }

  const renderItem = ({ item }: { item: CartLine }) => (
    <View style={styles.line}>
      <Pressable onPress={() => navigation.navigate('ProductDetail', { id: item.productId })}>
        <Image source={item.product.image} style={styles.thumb} cachePolicy="memory-disk" />
      </Pressable>
      <View style={styles.lineInfo}>
        <Text style={styles.lineTitle} numberOfLines={1}>
          {item.product.title}
        </Text>
        <Text style={styles.linePrice}>{formatPrice(item.product.price * item.quantity)}</Text>
        <QuantityStepper
          value={item.quantity}
          min={1}
          max={item.product.stock}
          onChange={(quantity) => setCartItem({ product: item.product, quantity })}
        />
      </View>
      <Pressable
        accessibilityLabel="Remove"
        hitSlop={8}
        onPress={() => setCartItem({ product: item.product, quantity: 0 })}
      >
        <Ionicons name="trash-outline" size={20} color={colors.muted} />
      </Pressable>
    </View>
  );

  return (
    <View style={styles.screen}>
      {isError ? <Text style={styles.offline}>Offline: showing your saved cart</Text> : null}
      <FlatList
        data={lines}
        keyExtractor={(l) => l.productId}
        renderItem={renderItem}
        contentContainerStyle={{ padding: 16, gap: 12 }}
      />
      <View style={styles.summary}>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Subtotal</Text>
          <Text style={styles.total}>{formatPrice(cartTotal(lines))}</Text>
        </View>
        <Button title="Checkout" onPress={() => navigation.navigate('Checkout')} disabled={isError} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  offline: { backgroundColor: '#FEF3C7', color: '#92400E', textAlign: 'center', padding: 8, fontSize: 13 },
  line: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: colors.card,
    borderRadius: 14,
    padding: 12,
    alignItems: 'center',
  },
  thumb: { width: 72, height: 72, borderRadius: 10, backgroundColor: colors.border },
  lineInfo: { flex: 1, gap: 6, alignItems: 'flex-start' },
  lineTitle: { fontSize: 15, fontWeight: '500', color: colors.text },
  linePrice: { fontSize: 15, fontWeight: '700', color: colors.text },
  summary: { padding: 16, gap: 12, backgroundColor: colors.card, borderTopWidth: 1, borderTopColor: colors.border },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between' },
  totalLabel: { fontSize: 16, color: colors.muted },
  total: { fontSize: 18, fontWeight: '700', color: colors.text },
});
