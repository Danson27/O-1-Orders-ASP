import { Stack, useRouter, useSegments } from 'expo-router';
import { CartProvider } from '../context/CartContext';
import { useEffect } from 'react';

export default function RootLayout() {
  const segments = useSegments();
  const router = useRouter();

  // Temporary bypass: Always kick the user to the login screen on startup
  useEffect(() => {
    if (segments[0] !== 'login') {
      router.replace('/login');
    }
  }, []);

  return (
    <CartProvider>
      <Stack>
        {/* Hide the top header for both the main tabs and the login screen */}
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="login" options={{ headerShown: false }} />
        <Stack.Screen name="admin" options={{ headerShown: false }} />
      </Stack>
    </CartProvider>
  );
}