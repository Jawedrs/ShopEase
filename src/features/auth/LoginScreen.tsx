import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useAppDispatch } from '../../app/hooks';
import { errorMessage } from '../../api/baseApi';
import type { RootScreenProps } from '../../navigation/types';
import { Button } from '../../ui/Button';
import { TextField } from '../../ui/TextField';
import { colors } from '../../ui/theme';
import { useLoginMutation } from './authApi';
import { signedIn } from './authSlice';

export function LoginScreen({ navigation }: RootScreenProps<'Login'>) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [login, { isLoading }] = useLoginMutation();
  const dispatch = useAppDispatch();

  const submit = async (creds = { email, password }) => {
    try {
      dispatch(signedIn(await login(creds).unwrap()));
    } catch (e) {
      Alert.alert('Sign in failed', errorMessage(e));
    }
  };

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.form}>
        <Text style={styles.logo}>ShopEase</Text>
        <Text style={styles.subtitle}>Sign in to continue shopping</Text>
        <TextField
          label="Email"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          autoComplete="email"
        />
        <TextField
          label="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoComplete="password"
        />
        <Button title="Sign in" onPress={() => submit()} loading={isLoading} />
        <Button
          title="Use demo account"
          variant="outline"
          onPress={() => submit({ email: 'demo@shopease.dev', password: 'demo123' })}
        />
        <Pressable onPress={() => navigation.navigate('Register')}>
          <Text style={styles.link}>New here? Create an account</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background, justifyContent: 'center' },
  form: { padding: 24, gap: 14 },
  logo: { fontSize: 34, fontWeight: '800', color: colors.primary, textAlign: 'center' },
  subtitle: { fontSize: 15, color: colors.muted, textAlign: 'center', marginBottom: 12 },
  link: { color: colors.primary, textAlign: 'center', fontWeight: '600', marginTop: 8 },
});
