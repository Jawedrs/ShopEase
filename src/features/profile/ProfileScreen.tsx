import { StyleSheet, Text, View } from 'react-native';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { Button } from '../../ui/Button';
import { colors } from '../../ui/theme';
import { signedOut } from '../auth/authSlice';

export function ProfileScreen() {
  const user = useAppSelector((s) => s.auth.user);
  const dispatch = useAppDispatch();
  return (
    <View style={styles.screen}>
      <View style={styles.avatar}>
        <Text style={styles.initial}>{user?.name.charAt(0).toUpperCase()}</Text>
      </View>
      <Text style={styles.name}>{user?.name}</Text>
      <Text style={styles.email}>{user?.email}</Text>
      <Button
        title="Sign out"
        variant="outline"
        onPress={() => dispatch(signedOut())}
        style={{ marginTop: 24, alignSelf: 'stretch' }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center', padding: 24, paddingTop: 48, backgroundColor: colors.background },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initial: { fontSize: 36, fontWeight: '700', color: colors.primary },
  name: { fontSize: 20, fontWeight: '700', color: colors.text, marginTop: 12 },
  email: { fontSize: 15, color: colors.muted },
});
