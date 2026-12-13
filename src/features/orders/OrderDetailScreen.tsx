import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { errorMessage } from '../../api/baseApi';
import type { RootScreenProps } from '../../navigation/types';
import { notifyLocally } from '../../services/notifications';
import type { OrderStatus } from '../../types';
import { Button } from '../../ui/Button';
import { formatDate, formatPrice } from '../../ui/format';
import { colors } from '../../ui/theme';
import { statusLabel } from './OrderStatusBadge';
import { useAdvanceOrderMutation, useGetOrderQuery } from './ordersApi';

const steps: OrderStatus[] = ['placed', 'shipped', 'out_for_delivery', 'delivered'];

export function OrderDetailScreen({ route }: RootScreenProps<'OrderDetail'>) {
  const { id, justPlaced } = route.params;
  const { data: order, isLoading } = useGetOrderQuery(id);
  const [advance, { isLoading: advancing }] = useAdvanceOrderMutation();

  if (isLoading || !order) return <ActivityIndicator style={{ marginTop: 48 }} color={colors.primary} />;
  const current = steps.indexOf(order.status);

  // Demo: pretend to be the warehouse. The server moves the order on and sends a push.
  const simulateNext = async () => {
    try {
      const updated = await advance(order.id).unwrap();
      await notifyLocally(
        'Order update',
        `Order #${order.id.slice(-8)} is now ${statusLabel[updated.status].toLowerCase()}.`,
      );
    } catch (e) {
      Alert.alert('Could not update', errorMessage(e));
    }
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={{ padding: 16, gap: 16 }}>
      {justPlaced ? (
        <View style={styles.success}>
          <Ionicons name="checkmark-circle" size={28} color={colors.success} />
          <Text style={styles.successText}>Thanks! Your order has been placed.</Text>
        </View>
      ) : null}

      <View style={styles.card}>
        <Text style={styles.heading}>Order #{order.id.slice(-8)}</Text>
        <Text style={styles.muted}>Placed on {formatDate(order.createdAt)}</Text>
        <View style={{ marginTop: 12, gap: 12 }}>
          {steps.map((s, i) => (
            <View key={s} style={styles.step}>
              <Ionicons
                name={i <= current ? 'checkmark-circle' : 'ellipse-outline'}
                size={20}
                color={i <= current ? colors.success : colors.border}
              />
              <Text style={[styles.stepText, i <= current && { color: colors.text, fontWeight: '600' }]}>
                {statusLabel[s]}
              </Text>
            </View>
          ))}
        </View>
        {order.status !== 'delivered' ? (
          <Button
            title="Simulate next status"
            variant="outline"
            onPress={simulateNext}
            loading={advancing}
            style={{ marginTop: 16 }}
          />
        ) : null}
      </View>

      <View style={styles.card}>
        <Text style={styles.heading}>Items</Text>
        {order.lines.map((l) => (
          <View key={l.productId} style={styles.line}>
            <Image source={l.image} style={styles.thumb} cachePolicy="memory-disk" />
            <Text style={styles.lineTitle} numberOfLines={1}>
              {l.quantity} × {l.title}
            </Text>
            <Text style={styles.lineTitle}>{formatPrice(l.price * l.quantity)}</Text>
          </View>
        ))}
        <View style={styles.totalRow}>
          <Text style={styles.heading}>Total paid</Text>
          <Text style={styles.heading}>{formatPrice(order.total)}</Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.heading}>Delivery address</Text>
        <Text style={styles.muted}>{order.address}</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  success: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#DCFCE7',
    borderRadius: 14,
    padding: 14,
  },
  successText: { fontSize: 15, fontWeight: '600', color: '#166534', flex: 1 },
  card: { backgroundColor: colors.card, borderRadius: 14, padding: 16, gap: 6 },
  heading: { fontSize: 16, fontWeight: '700', color: colors.text },
  muted: { fontSize: 14, color: colors.muted, lineHeight: 20 },
  step: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  stepText: { fontSize: 15, color: colors.muted },
  line: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 6 },
  thumb: { width: 44, height: 44, borderRadius: 8, backgroundColor: colors.border },
  lineTitle: { fontSize: 14, color: colors.text, flexShrink: 1, flexGrow: 1 },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 10,
    marginTop: 8,
  },
});
