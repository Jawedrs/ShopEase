import { StyleSheet, Text } from 'react-native';
import type { OrderStatus } from '../../types';

export const statusLabel: Record<OrderStatus, string> = {
  placed: 'Placed',
  shipped: 'Shipped',
  out_for_delivery: 'Out for delivery',
  delivered: 'Delivered',
};

const tint: Record<OrderStatus, [string, string]> = {
  placed: ['#EEF2FF', '#4338CA'],
  shipped: ['#FEF3C7', '#92400E'],
  out_for_delivery: ['#E0F2FE', '#075985'],
  delivered: ['#DCFCE7', '#166534'],
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const [bg, fg] = tint[status];
  return <Text style={[styles.badge, { backgroundColor: bg, color: fg }]}>{statusLabel[status]}</Text>;
}

const styles = StyleSheet.create({
  badge: {
    fontSize: 12,
    fontWeight: '600',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    overflow: 'hidden',
  },
});
