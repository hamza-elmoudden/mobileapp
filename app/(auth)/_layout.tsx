import { Stack } from 'expo-router';
import { colors } from '@/constants/theme';
import { useAuthStore } from '@/stores/authStore';

export default function AuthLayout() {
  const authed = useAuthStore((s) => !!s.accessToken && !!s.user);
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
      <Stack.Protected guard={!authed}>
        <Stack.Screen name="login" />
        <Stack.Screen name="register" />
      </Stack.Protected>
      <Stack.Protected guard={authed}>
        <Stack.Screen name="onboarding" />
      </Stack.Protected>
    </Stack>
  );
}
