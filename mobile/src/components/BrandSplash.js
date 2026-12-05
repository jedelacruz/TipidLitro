// Animated splash that takes over from the native one (same cream background and logo, see app.json):
// the logo springs in, the wordmark rises, a fuel gauge fills. It stays at least 1 s (so it never flashes)
// and leaves as soon as the app is ready, or after 4 s no matter what. Reduce motion: static, quick fade.
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, Text, View } from 'react-native';
import { MASCOT } from '../lib/media';
import { FONT, useReducedMotion } from '../lib/theme';

const CREAM = '#FFF9ED';
/** Set to true to have Litro wave on the splash (the "wave" mascot state). Off by default. */
export const SPLASH_MASCOT = false;

export default function BrandSplash({ ready, onDone }) {
  const reduce = useReducedMotion();
  const [logo] = useState(() => new Animated.Value(0));
  const [word] = useState(() => new Animated.Value(0));
  const [gauge] = useState(() => new Animated.Value(0));
  const [out] = useState(() => new Animated.Value(1));
  const t0 = useRef(Date.now());
  const leaving = useRef(false);

  // Hand off from the native splash once this view has drawn (same background and logo, so no jump).
  const onLayout = () => { try { SplashScreen.hide(); } catch { /* already hidden */ } };

  useEffect(() => {
    if (reduce) { logo.setValue(1); word.setValue(1); gauge.setValue(0.92); return; }
    Animated.parallel([
      Animated.spring(logo, { toValue: 1, damping: 11, stiffness: 150, mass: 0.8, useNativeDriver: true }),
      Animated.timing(word, { toValue: 1, duration: 380, delay: 220, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.timing(gauge, { toValue: 0.92, duration: 900, delay: 420, easing: Easing.inOut(Easing.cubic), useNativeDriver: true }),
    ]).start();
  }, [reduce, logo, word, gauge]);

  useEffect(() => {
    const leave = () => {
      if (leaving.current) return;
      leaving.current = true;
      Animated.timing(out, { toValue: 0, duration: reduce ? 150 : 320, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start(() => onDone());
    };
    const failsafe = setTimeout(leave, 4000);
    let minTimer;
    if (ready) minTimer = setTimeout(leave, Math.max(0, 1000 - (Date.now() - t0.current)));
    return () => { clearTimeout(failsafe); clearTimeout(minTimer); };
  }, [ready, out, onDone, reduce]);

  return (
    <Animated.View onLayout={onLayout} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
      style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: CREAM, alignItems: 'center', justifyContent: 'center', opacity: out }}>
      <View style={{ alignItems: 'center', gap: 18, marginTop: -30 }}>
        <Animated.View style={{ opacity: logo, transform: [{ scale: logo.interpolate({ inputRange: [0, 1], outputRange: [0.82, 1] }) }] }}>
          <Image source={require('../../assets/splash-icon.png')} style={{ width: 140, height: 149 }} resizeMode="contain" />
        </Animated.View>
        <Animated.View style={{ opacity: word, transform: [{ translateY: word.interpolate({ inputRange: [0, 1], outputRange: [8, 0] }) }] }}>
          <Image source={require('../../assets/brand-wordmark.png')} style={{ width: 230, height: 57 }} resizeMode="contain" />
        </Animated.View>
        <View style={{ width: 160, height: 8, borderRadius: 99, backgroundColor: '#F3E6D2', overflow: 'hidden' }}>
          <Animated.View style={{ width: 160, height: 8, borderRadius: 99, backgroundColor: '#FF681F', transform: [{ translateX: gauge.interpolate({ inputRange: [0, 1], outputRange: [-160, 0] }) }] }} />
        </View>
        <Animated.View style={{ opacity: word }}><Text style={{ fontFamily: FONT.body, fontSize: 15, color: '#004B4B' }}>Loading today’s DOE prices…</Text></Animated.View>
        {SPLASH_MASCOT && MASCOT.wave ? <Image source={MASCOT.wave} style={{ width: 90, height: 90 }} resizeMode="contain" /> : null}
      </View>
    </Animated.View>
  );
}
