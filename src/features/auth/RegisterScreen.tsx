import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, StyleSheet, View } from 'react-native';
import { useAppDispatch } from '../../app/hooks';
import { errorMessage } from '../../api/baseApi';
import { Button } from '../../ui/Button';
import { TextField } from '../../ui/TextField';
import { colors } from '../../ui/theme';
import { useRegisterMutation } from './authApi';
import { signedIn } from './authSlice';

export function RegisterScreen() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [register, { isLoading }] = useRegisterMutation();
  const dispatch = useAppDispatch();

  const submit = async () => {
    try {
      dispatch(signedIn(await register({ name, email, password }).unwrap()));
    } catch (e) {
      Alert.alert('Sign up failed', errorMessage(e));
    }
  };

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.form}>
        <TextField label="Name" value={name} onChangeText={setName} autoComplete="name" />
        <TextField
          label="Email"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
        />
        <TextField label="Password (6+ characters)" value={password} onChangeText={setPassword} secureTextEntry />
        <Button title="Create account" onPress={submit} loading={isLoading} />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  form: { padding: 24, gap: 14 },
});
