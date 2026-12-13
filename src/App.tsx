import { NavigationContainer } from '@react-navigation/native';
import { StripeProvider } from '@stripe/stripe-react-native';
import { StatusBar } from 'expo-status-bar';
import type { ReactElement } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import { useAppSelector } from './app/hooks';
import { store } from './app/store';
import { STRIPE_PUBLISHABLE_KEY } from './config';
import { persistCart } from './features/cart/cartPersistence';
import { RootNavigator } from './navigation/RootNavigator';
import { persistSession, restoreSession } from './services/session';
import { colors } from './ui/theme';

// Start saving to AsyncStorage, then load whatever was saved last time.
persistSession(store);
persistCart(store);
restoreSession(store);

/** Stripe is only initialised when a publishable key is configured; otherwise checkout runs in test mode. */
function PaymentsProvider({ children }: { children: ReactElement }) {
  if (!STRIPE_PUBLISHABLE_KEY) return children;
  return (
    <StripeProvider publishableKey={STRIPE_PUBLISHABLE_KEY} merchantIdentifier="merchant.dev.jawedrs.shopease">
      {children}
    </StripeProvider>
  );
}

function Gate() {
  const restored = useAppSelector((s) => s.auth.restored);
  if (!restored) {
    return (
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }
  return (
    <NavigationContainer>
      <RootNavigator />
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <PaymentsProvider>
        <SafeAreaProvider>
          <StatusBar style="dark" />
          <Gate />
        </SafeAreaProvider>
      </PaymentsProvider>
    </Provider>
  );
}
