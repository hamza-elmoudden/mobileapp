import '../global.css';
import { QueryClientProvider } from '@tanstack/react-query';
import { reloadAppAsync } from 'expo';
import { DarkTheme, Stack, ThemeProvider } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { I18nManager, Platform } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import Toast, { BaseToast, type ToastConfigParams } from 'react-native-toast-message';
import { OfflineBanner } from '@/components/ui/OfflineBanner';
import { colors } from '@/constants/theme';
import { useAuthStore } from '@/stores/authStore';
import { useUiStore } from '@/stores/uiStore';
import { useI18n } from '@/utils/i18n';
import { queryClient } from '@/utils/query';

void SplashScreen.preventAutoHideAsync();

const theme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: colors.primary,
    background: colors.background,
    card: colors.surface,
    border: colors.border,
    text: colors.text,
  },
};

const toast = (accent: string) =>
  function AppToast(props: ToastConfigParams<unknown>) {
    return (
      <BaseToast
        {...props}
        style={{ borderLeftColor: accent, backgroundColor: colors.surface2, height: undefined, paddingVertical: 12 }}
        text1Style={{ color: colors.text, fontSize: 14, textAlign: 'center' }}
        text2Style={{ color: colors.textSecondary, fontSize: 12, textAlign: 'center' }}
        text1NumberOfLines={2}
        text2NumberOfLines={3}
      />
    );
  };
const toastConfig = { success: toast(colors.success), error: toast(colors.danger), info: toast(colors.primary) };

const RTL_KEY = 'stylist.rtlReload';

/** React Native applies a new layout direction only after a reload; try that once per change. */
async function applyDirection(rtl: boolean) {
  if (Platform.OS === 'web') return;
  I18nManager.allowRTL(rtl);
  I18nManager.forceRTL(rtl);
  if (I18nManager.isRTL === rtl) return SecureStore.deleteItemAsync(RTL_KEY);
  if ((await SecureStore.getItemAsync(RTL_KEY)) === String(rtl)) return; // already tried: no loop
  await SecureStore.setItemAsync(RTL_KEY, String(rtl));
  await reloadAppAsync();
}

// Server text (outfit explanations, tips) is cached in the language it was requested in.
useUiStore.subscribe((state, previous) => {
  if (state.lang !== previous.lang) void queryClient.invalidateQueries();
});

// Drop one user's cached data as soon as their session ends.
useAuthStore.subscribe((state, previous) => {
  if (previous.user && state.user?.id !== previous.user.id) {
    queryClient.clear();
    useUiStore.getState().reset();
  }
});

export default function RootLayout() {
  const hydrated = useAuthStore((s) => s.hydrated);
  const authed = useAuthStore((s) => !!s.accessToken && !!s.user);
  const needsOnboarding = useAuthStore((s) => s.needsOnboarding);
  const { t } = useI18n();

  useEffect(() => {
    void (async () => {
      await useUiStore.getState().hydrate();
      await applyDirection(useUiStore.getState().lang === 'ar').catch(() => {});
      await useAuthStore.getState().hydrate();
      await SplashScreen.hideAsync();
    })();
  }, []);

  if (!hydrated) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.background }}>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider value={theme}>
          <Stack
            screenOptions={{
              headerBackButtonDisplayMode: 'minimal',
              contentStyle: { backgroundColor: colors.background },
            }}
          >
            <Stack.Protected guard={authed && !needsOnboarding}>
              <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
              <Stack.Screen name="wardrobe/[id]" options={{ title: '' }} />
              <Stack.Screen name="outfit/[id]" options={{ title: t('outfit') }} />
              <Stack.Screen name="outfit/favorites" options={{ title: t('favorites') }} />
            </Stack.Protected>
            <Stack.Protected guard={!authed || needsOnboarding}>
              <Stack.Screen name="(auth)" options={{ headerShown: false }} />
            </Stack.Protected>
            <Stack.Protected guard={authed}>
              <Stack.Screen name="wardrobe/add" options={{ title: t('addItem') }} />
            </Stack.Protected>
          </Stack>
          <OfflineBanner />
          <StatusBar style="light" />
        </ThemeProvider>
      </QueryClientProvider>
      <Toast config={toastConfig} />
    </GestureHandlerRootView>
  );
}
