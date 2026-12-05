// First-run intro (the app's version of the web welcome + tour), hosted by Litro.
// v2: an orange top with a white curve where the mascot pops in for each slide; text and steps below.
// Re-open from Help.
import { useEffect, useState } from 'react';
import { Animated, Easing, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../lib/app-context';
import { MASCOT_NAME, MEDIA } from '../lib/media';
import { FONT, useReducedMotion, useTheme } from '../lib/theme';
import { Mascot, MediaVideo } from './media';
import { Btn, Txt } from './ui';

const SLIDES = [
  { mascot: 'wave', title: 'Alamin ang gastos bago bumiyahe.', text: 'See what your trip will cost, from this week\'s official DOE pump prices for your city.' },
  { mascot: 'thinking', title: 'Plan a trip in 3 steps', text: '1. Where you\'re starting\n2. Where you\'re going\n3. Your vehicle, then tap Calculate.\n\nPassengers, tolls and your plate number are optional.' },
  { mascot: 'happy', title: 'Prices and next week', text: 'Check prices by city and brand back to 2017, and see if a rollback or hike is coming next Tuesday.' },
  { mascot: 'idle', title: 'Cheapest station nearby', text: 'Compare stations by what you really pay: the fill-up plus the fuel to get there. Then open Waze, Google Maps or Apple Maps.' },
  { mascot: 'celebrate', video: true, title: `Just ask ${MASCOT_NAME}`, text: `Tap ${MASCOT_NAME} in the corner and ask in English or Taglish, like "Magkano from Cubao to Tagaytay by Click?" Every screen also has a ? button.` },
];

export default function Onboarding() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const reduce = useReducedMotion();
  const { finishOnboarding } = useApp();
  const [i, setI] = useState(0);
  const [fade] = useState(() => new Animated.Value(1));
  const s = SLIDES[i];
  const last = i === SLIDES.length - 1;
  const hasVideo = s.video && MEDIA.onboardingVideo?.source;
  // Text rises in for each slide (opacity + translate only).
  useEffect(() => {
    if (reduce) { fade.setValue(1); return; }
    fade.setValue(0);
    Animated.timing(fade, { toValue: 1, duration: 320, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [i, reduce, fade]);
  return (
    <View accessibilityViewIsModal style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: t.bg }}>
      {/* Orange top with the white curve, like the splash and the web hero */}
      <View style={{ backgroundColor: '#FF681F', paddingTop: insets.top + 8, height: '46%', overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}>
        <View style={{ position: 'absolute', top: insets.top + 4, right: 16 }}>
          <Pressable accessibilityRole="button" onPress={finishOnboarding} hitSlop={10} style={{ minHeight: 44, minWidth: 44, alignItems: 'flex-end', justifyContent: 'center' }}>
            <Text style={{ fontFamily: FONT.bodySemi, fontSize: 15, color: '#111111' }}>Skip</Text>
          </Pressable>
        </View>
        <View style={{ position: 'absolute', width: 260, height: 260, borderRadius: 999, borderWidth: 2, borderColor: 'rgba(255,255,255,0.5)', top: -60, right: -80 }} />
        {hasVideo ? <View style={{ height: '84%', aspectRatio: 390 / 844, marginTop: 12 }}><MediaVideo slot="onboardingVideo" style={{ width: '100%', height: '100%', borderRadius: 18 }} /></View>
          : <Mascot key={i} state={s.mascot} size={200} motion="pop" />}
        <View style={{ position: 'absolute', left: -40, right: -40, bottom: -150, height: 210, borderRadius: 999, backgroundColor: t.bg }} />
      </View>
      <Animated.View style={{ flex: 1, paddingHorizontal: 24, paddingTop: 8, gap: 12, opacity: fade, transform: reduce ? [] : [{ translateY: fade.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }] }}>
        <Txt variant="h1" accessibilityRole="header" style={{ fontFamily: FONT.displayBlack, fontSize: 30, lineHeight: 34 }}>{s.title}</Txt>
        <Txt tone="muted" style={{ fontSize: 16, lineHeight: 24 }}>{s.text}</Txt>
      </Animated.View>
      <View style={{ paddingHorizontal: 24, paddingBottom: insets.bottom + 16, gap: 14 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 6 }} accessibilityElementsHidden>
          {SLIDES.map((_, k) => <View key={k} style={{ width: k === i ? 24 : 8, height: 8, borderRadius: 99, backgroundColor: k === i ? t.brand : t.surface2 }} />)}
        </View>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          {i > 0 ? <Btn title="Back" onPress={() => setI(i - 1)} style={{ flex: 1 }} block /> : null}
          <Btn title={last ? 'Get started' : 'Next'} variant="primary" onPress={() => (last ? finishOnboarding() : setI(i + 1))} style={{ flex: 2 }} block />
        </View>
        <Text style={{ textAlign: 'center', color: t.faint, fontSize: 12.5, fontFamily: FONT.body }}>Step {i + 1} of {SLIDES.length}</Text>
      </View>
    </View>
  );
}
