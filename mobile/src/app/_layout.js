// Root layout: app state, theme, status bar, sign-in screen, toasts, the first-run intro and the splash.
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { useCallback, useEffect, useState } from 'react';
import { View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import BrandSplash from '../components/BrandSplash';
import Onboarding from '../components/Onboarding';
import { AuthSheet } from '../components/shared';
import { ToastHost } from '../components/ui';
import { AppProvider, useApp } from '../lib/app-context';
import { FONT, LIGHT, ThemeContext } from '../lib/theme';

// Keep the native splash (cream + logo, app.json) up until the animated one has drawn. Called at module
// top level, as the SDK 58 docs recommend, so it runs before the first render.
SplashScreen.preventAutoHideAsync().catch(() => {});

// Same fonts as the website (scripts/build-fonts.py adds the ₱ sign). Each weight is its own family.
const FONT_FILES = {
  [FONT.body]: require('../../assets/fonts/OnestTL-Regular.ttf'),
  [FONT.bodyMedium]: require('../../assets/fonts/OnestTL-Medium.ttf'),
  [FONT.bodySemi]: require('../../assets/fonts/OnestTL-SemiBold.ttf'),
  [FONT.displaySemi]: require('../../assets/fonts/GabaritoTL-SemiBold.ttf'),
  [FONT.displayBold]: require('../../assets/fonts/GabaritoTL-Bold.ttf'),
  [FONT.display]: require('../../assets/fonts/GabaritoTL-ExtraBold.ttf'),
  [FONT.displayBlack]: require('../../assets/fonts/GabaritoTL-Black.ttf'),
  [FONT.mono]: require('../../assets/fonts/MartianMonoTL-Regular.ttf'),
  [FONT.monoSemi]: require('../../assets/fonts/MartianMonoTL-SemiBold.ttf'),
};

function Shell() {
  const { theme, ready, onboarded } = useApp();
  const [fontsLoaded, fontError] = useFonts(FONT_FILES);
  const [splash, setSplash] = useState(true);
  const appReady = ready && (fontsLoaded || !!fontError);
  const hideSplash = useCallback(() => setSplash(false), []);
  useEffect(() => { SystemUI.setBackgroundColorAsync(theme.bg).catch(() => {}); }, [theme]);
  return (
    <ThemeContext.Provider value={appReady ? theme : LIGHT}>
      <StatusBar style={splash || !theme.dark ? 'dark' : 'light'} />
      {appReady ? (
        <>
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: theme.bg } }} />
          <AuthSheet />
          <ToastHost />
          {!onboarded ? <Onboarding /> : null}
        </>
      ) : <View style={{ flex: 1, backgroundColor: '#FFF9ED' }} />}
      {splash ? <BrandSplash ready={appReady} onDone={hideSplash} /> : null}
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
