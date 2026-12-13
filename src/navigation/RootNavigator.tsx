import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useEffect } from 'react';
import { useAppSelector } from '../app/hooks';
import { useSavePushTokenMutation } from '../features/auth/authApi';
import { LoginScreen } from '../features/auth/LoginScreen';
import { RegisterScreen } from '../features/auth/RegisterScreen';
import { cartCount, useGetCartQuery } from '../features/cart/cartApi';
import { CartScreen } from '../features/cart/CartScreen';
import { CheckoutScreen } from '../features/cart/CheckoutScreen';
import { OrderDetailScreen } from '../features/orders/OrderDetailScreen';
import { OrdersScreen } from '../features/orders/OrdersScreen';
import { ProductDetailScreen } from '../features/products/ProductDetailScreen';
import { ProductListScreen } from '../features/products/ProductListScreen';
import { ProfileScreen } from '../features/profile/ProfileScreen';
import { WishlistScreen } from '../features/wishlist/WishlistScreen';
import { registerForPushNotifications } from '../services/notifications';
import { colors } from '../ui/theme';
import type { RootStackParamList, TabParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

const icons: Record<keyof TabParamList, keyof typeof Ionicons.glyphMap> = {
  Shop: 'storefront-outline',
  Wishlist: 'heart-outline',
  Cart: 'cart-outline',
  Orders: 'receipt-outline',
  Profile: 'person-outline',
};

function Tabs() {
  // Subscribing here keeps the cart cached for the whole session and drives the badge.
  const { data: cart } = useGetCartQuery();
  const count = cartCount(cart);
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarActiveTintColor: colors.primary,
        tabBarIcon: ({ color, size }) => <Ionicons name={icons[route.name]} size={size} color={color} />,
      })}
    >
      <Tab.Screen name="Shop" component={ProductListScreen} options={{ title: 'ShopEase' }} />
      <Tab.Screen name="Wishlist" component={WishlistScreen} />
      <Tab.Screen name="Cart" component={CartScreen} options={{ tabBarBadge: count || undefined }} />
      <Tab.Screen name="Orders" component={OrdersScreen} options={{ title: 'My orders' }} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

/** Signed out: auth screens only. Signed in: tabs plus detail screens pushed on top. */
export function RootNavigator() {
  const token = useAppSelector((s) => s.auth.token);
  const [savePushToken] = useSavePushTokenMutation();

  useEffect(() => {
    if (!token) return;
    registerForPushNotifications().then((pushToken) => {
      if (pushToken) savePushToken(pushToken);
    });
  }, [token, savePushToken]);

  return (
    <Stack.Navigator screenOptions={{ headerTintColor: colors.primary, headerBackButtonDisplayMode: 'minimal' }}>
      {token ? (
        <>
          <Stack.Screen name="Tabs" component={Tabs} options={{ headerShown: false }} />
          <Stack.Screen
            name="ProductDetail"
            component={ProductDetailScreen}
            options={({ route }) => ({ title: route.params.title ?? '' })}
          />
          <Stack.Screen name="Checkout" component={CheckoutScreen} />
          <Stack.Screen name="OrderDetail" component={OrderDetailScreen} options={{ title: 'Order details' }} />
        </>
      ) : (
        <>
          <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
          <Stack.Screen name="Register" component={RegisterScreen} options={{ title: 'Create account' }} />
        </>
      )}
    </Stack.Navigator>
  );
}
