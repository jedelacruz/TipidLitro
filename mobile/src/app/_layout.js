// Root layout: app state, theme, status bar, sign-in sheet, toasts and the first-run intro.
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { useEffect } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import Onboarding from '../components/Onboarding';
import { AuthSheet } from '../components/shared';
import { ToastHost } from '../components/ui';
import { AppProvider, useApp } from '../lib/app-context';
import { FONT, LIGHT, ThemeContext } from '../lib/theme';

// Same fonts as the website (scripts/build-fonts.py adds the ₱ sign). Each weight is its own family.
const FONT_FILES = {
  [FONT.body]: require('../../assets/fonts/OnestTL-Regular.ttf'),
  [FONT.bodySemi]: require('../../assets/fonts/OnestTL-SemiBold.ttf'),
  [FONT.displaySemi]: require('../../assets/fonts/GabaritoTL-SemiBold.ttf'),
  [FONT.display]: require('../../assets/fonts/GabaritoTL-Bold.ttf'),
  [FONT.mono]: require('../../assets/fonts/MartianMonoTL-Regular.ttf'),
  [FONT.monoSemi]: require('../../assets/fonts/MartianMonoTL-SemiBold.ttf'),
};

function Shell() {
  const { theme, ready, onboarded } = useApp();
  const [fontsLoaded, fontError] = useFonts(FONT_FILES);
  useEffect(() => { SystemUI.setBackgroundColorAsync(theme.bg).catch(() => {}); }, [theme]);
  // Wait for the fonts too (if they fail to load, carry on with the system font rather than hang).
  if (!ready || (!fontsLoaded && !fontError)) {
    return (
      <View style={{ flex: 1, backgroundColor: LIGHT.brand, alignItems: 'center', justifyContent: 'center', gap: 14 }}>
        <Text style={{ color: LIGHT.brandInk, fontSize: 30, fontWeight: '800' }}>Tipid<Text style={{ color: '#FFF6EC' }}>Litro</Text></Text>
        <ActivityIndicator color={LIGHT.brandInk} />
      </View>
    );
  }
  return (
    <ThemeContext.Provider value={theme}>
      <StatusBar style={theme.dark ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: theme.bg } }} />
      <AuthSheet />
      <ToastHost />
      {!onboarded ? <Onboarding /> : null}
    </ThemeContext.Provider>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <AppProvider>
          <Shell />
        </AppProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
