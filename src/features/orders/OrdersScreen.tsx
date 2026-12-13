import { ActivityIndicator, FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import type { TabScreenProps } from '../../navigation/types';
import { EmptyState } from '../../ui/EmptyState';
import { formatDate, formatPrice } from '../../ui/format';
import { colors } from '../../ui/theme';
import { OrderStatusBadge } from './OrderStatusBadge';
import { useGetOrdersQuery } from './ordersApi';

export function OrdersScreen({ navigation }: TabScreenProps<'Orders'>) {
  const { data: orders = [], isLoading, isFetching, refetch } = useGetOrdersQuery();
  if (isLoading) return <ActivityIndicator style={{ marginTop: 48 }} color={colors.primary} />;
  return (
    <FlatList
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={{ padding: 16, gap: 12, flexGrow: 1 }}
      data={orders}
      keyExtractor={(o) => o.id}
      refreshControl={
        <RefreshControl
          refreshing={isFetching}
          onRefresh={() => {
            refetch();
          }}
        />
      }
      ListEmptyComponent={
        <EmptyState icon="receipt-outline" title="No orders yet" message="Your order history will show up here." />
      }
      renderItem={({ item }) => (
        <Pressable style={styles.card} onPress={() => navigation.navigate('OrderDetail', { id: item.id })}>
          <View style={styles.row}>
            <Text style={styles.id}>Order #{item.id.slice(-8)}</Text>
            <OrderStatusBadge status={item.status} />
          </View>
          <Text style={styles.meta}>
            {formatDate(item.createdAt)} · {item.lines.reduce((n, l) => n + l.quantity, 0)} items
          </Text>
          <Text style={styles.total}>{formatPrice(item.total)}</Text>
        </Pressable>
      )}
    />
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.card, borderRadius: 14, padding: 16, gap: 6 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  id: { fontSize: 15, fontWeight: '600', color: colors.text },
  meta: { fontSize: 13, color: colors.muted },
  total: { fontSize: 16, fontWeight: '700', color: colors.text },
});
