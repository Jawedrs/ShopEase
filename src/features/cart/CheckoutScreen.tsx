import { useStripe } from '@stripe/stripe-react-native';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { errorMessage } from '../../api/baseApi';
import type { RootScreenProps } from '../../navigation/types';
import { Button } from '../../ui/Button';
import { formatPrice } from '../../ui/format';
import { TextField } from '../../ui/TextField';
import { colors } from '../../ui/theme';
import { useCreatePaymentIntentMutation, usePlaceOrderMutation } from '../orders/ordersApi';
import { cartTotal, useGetCartQuery } from './cartApi';

/**
 * Checkout flow:
 * 1. Ask the server for a PaymentIntent (the server prices the cart, not the app).
 * 2. Show Stripe's PaymentSheet. In test mode (no Stripe keys) this step is skipped.
 * 3. Tell the server to place the order; it checks the payment really succeeded.
 */
export function CheckoutScreen({ navigation }: RootScreenProps<'Checkout'>) {
  const { data: lines = [] } = useGetCartQuery();
  const [address, setAddress] = useState('');
  const [busy, setBusy] = useState(false);
  const { initPaymentSheet, presentPaymentSheet } = useStripe();
  const [createIntent] = useCreatePaymentIntentMutation();
  const [placeOrder] = usePlaceOrderMutation();

  const pay = async () => {
    if (address.trim().length < 10) {
      Alert.alert('Address needed', 'Enter your full delivery address.');
      return;
    }
    setBusy(true);
    try {
      const intent = await createIntent().unwrap();

      if (!intent.testMode) {
        const init = await initPaymentSheet({
          merchantDisplayName: 'ShopEase',
          paymentIntentClientSecret: intent.clientSecret,
        });
        if (init.error) throw new Error(init.error.message);
        const result = await presentPaymentSheet();
        if (result.error) {
          if (result.error.code !== 'Canceled') Alert.alert('Payment failed', result.error.message);
          return;
        }
      }

      const order = await placeOrder({ address: address.trim(), paymentIntentId: intent.id }).unwrap();
      navigation.replace('OrderDetail', { id: order.id, justPlaced: true });
    } catch (e) {
      Alert.alert('Checkout failed', e instanceof Error ? e.message : errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.screen} contentContainerStyle={{ padding: 16, gap: 16 }}>
        <TextField
          label="Delivery address"
          value={address}
          onChangeText={setAddress}
          placeholder="House no, street, city, PIN code"
          multiline
          style={{ minHeight: 90, textAlignVertical: 'top', paddingTop: 12 }}
        />
        <View style={styles.card}>
          <Text style={styles.heading}>Order summary</Text>
          {lines.map((l) => (
            <View key={l.productId} style={styles.row}>
              <Text style={styles.item} numberOfLines={1}>
                {l.quantity} × {l.product.title}
              </Text>
              <Text style={styles.item}>{formatPrice(l.product.price * l.quantity)}</Text>
            </View>
          ))}
          <View style={[styles.row, styles.totalRow]}>
            <Text style={styles.total}>Total</Text>
            <Text style={styles.total}>{formatPrice(cartTotal(lines))}</Text>
          </View>
        </View>
        <Button title={`Pay ${formatPrice(cartTotal(lines))}`} onPress={pay} loading={busy} disabled={!lines.length} />
        <Text style={styles.note}>Stripe test card: 4242 4242 4242 4242, any future date, any CVC.</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  card: { backgroundColor: colors.card, borderRadius: 14, padding: 16, gap: 8 },
  heading: { fontSize: 16, fontWeight: '600', color: colors.text, marginBottom: 4 },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  item: { fontSize: 14, color: colors.text, flexShrink: 1 },
  totalRow: { borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 8, marginTop: 4 },
  total: { fontSize: 16, fontWeight: '700', color: colors.text },
  note: { fontSize: 12, color: colors.muted, textAlign: 'center' },
});
