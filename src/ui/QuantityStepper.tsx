import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from './theme';

interface Props {
  value: number;
  min?: number;
  max: number;
  onChange: (value: number) => void;
}

export function QuantityStepper({ value, min = 0, max, onChange }: Props) {
  return (
    <View style={styles.row}>
      <Pressable
        accessibilityLabel="Decrease"
        style={styles.btn}
        disabled={value <= min}
        onPress={() => onChange(value - 1)}
      >
        <Text style={[styles.sign, value <= min && styles.dim]}>−</Text>
      </Pressable>
      <Text style={styles.value}>{value}</Text>
      <Pressable
        accessibilityLabel="Increase"
        style={styles.btn}
        disabled={value >= max}
        onPress={() => onChange(value + 1)}
      >
        <Text style={[styles.sign, value >= max && styles.dim]}>+</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: colors.border, borderRadius: 10 },
  btn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  sign: { fontSize: 20, color: colors.primary, fontWeight: '600' },
  dim: { color: colors.border },
  value: { minWidth: 28, textAlign: 'center', fontSize: 16, fontWeight: '600', color: colors.text },
});
