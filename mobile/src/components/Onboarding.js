// First-run intro (the app's version of the web welcome + tour), hosted by Litro.
// v2: swipe between steps (or use Next / Back). Each page has an orange top with a white curve where the
// mascot pops in, and the text below. Re-open from Help. The walkthrough video lives in Help.
import { useRef, useState } from 'react';
import { Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../lib/app-context';
import { MASCOT_NAME } from '../lib/media';
import { FONT, useReducedMotion, useTheme } from '../lib/theme';
import { Mascot } from './media';
import { Btn, Txt } from './ui';

const SLIDES = [
  { mascot: 'wave', title: 'Alamin ang gastos bago bumiyahe.', text: 'See what your trip will cost, from this week\'s official DOE pump prices for your city.' },
  { mascot: 'thinking', title: 'Plan a trip in 3 steps', text: '1. Where you\'re starting\n2. Where you\'re going\n3. Your vehicle, then tap Calculate.\n\nPassengers, tolls and your plate number are optional.' },
  { mascot: 'happy', title: 'Prices and next week', text: 'Check prices by city and brand back to 2017, and see if a rollback or hike is coming next Tuesday.' },
  { mascot: 'idle', title: 'Cheapest station nearby', text: 'Compare stations by what you really pay: the fill-up plus the fuel to get there. Then open Waze, Google Maps or Apple Maps.' },
  { mascot: 'celebrate', title: `Just ask ${MASCOT_NAME}`, text: `Tap ${MASCOT_NAME} in the corner and ask in English or Taglish, like "Magkano from Cubao to Tagaytay by Click?" Every screen also has a ? button. There's a short walkthrough video in Help.` },
];

export default function Onboarding() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const reduce = useReducedMotion();
  const { width } = useWindowDimensions();
  const { finishOnboarding } = useApp();
  const [i, setI] = useState(0);
  const pager = useRef(null);
  const last = i === SLIDES.length - 1;
  const go = (n) => {
    const k = Math.max(0, Math.min(SLIDES.length - 1, n));
    setI(k);
    pager.current?.scrollTo({ x: k * width, animated: !reduce });
  };
  // Swiping settles on a page: keep the dots, buttons and mascot in step with it.
  const onSettle = (e) => {
    const k = Math.round(e.nativeEvent.contentOffset.x / width);
    if (k !== i) setI(k);
  };
  return (
    <View accessibilityViewIsModal style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: t.bg }}>
      <ScrollView ref={pager} horizontal pagingEnabled showsHorizontalScrollIndicator={false} onMomentumScrollEnd={onSettle} onScrollEndDrag={onSettle}
        scrollEventThrottle={16} style={{ flex: 1 }} accessibilityHint="Swipe left or right to change step">
        {SLIDES.map((s, k) => (
          <View key={k} style={{ width }} accessibilityElementsHidden={k !== i} importantForAccessibility={k === i ? 'auto' : 'no-hide-descendants'}>
            {/* Orange top with the white curve, like the splash and the web hero */}
            <View style={{ backgroundColor: '#FF681F', paddingTop: insets.top + 8, height: '52%', overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}>
              <View style={{ position: 'absolute', width: 260, height: 260, borderRadius: 999, borderWidth: 2, borderColor: 'rgba(255,255,255,0.5)', top: -60, right: -80 }} />
              {/* Remount when the page becomes active, so the mascot pops in each time */}
              <Mascot key={k === i ? `on-${i}` : `off-${k}`} state={s.mascot} size={210} motion={k === i ? 'pop' : undefined} />
              <View style={{ position: 'absolute', left: -40, right: -40, bottom: -150, height: 210, borderRadius: 999, backgroundColor: t.bg }} />
            </View>
            <View style={{ flex: 1, paddingHorizontal: 24, paddingTop: 8, gap: 12 }}>
              <Txt variant="h1" accessibilityRole="header" style={{ fontFamily: FONT.displayBlack, fontSize: 30, lineHeight: 34 }}>{s.title}</Txt>
              <Txt tone="muted" style={{ fontSize: 16, lineHeight: 24 }}>{s.text}</Txt>
            </View>
          </View>
        ))}
      </ScrollView>
      <View style={{ position: 'absolute', top: insets.top + 4, right: 16 }}>
        <Pressable accessibilityRole="button" onPress={finishOnboarding} hitSlop={10} style={{ minHeight: 44, minWidth: 44, alignItems: 'flex-end', justifyContent: 'center' }}>
          <Text style={{ fontFamily: FONT.bodySemi, fontSize: 15, color: '#111111' }}>Skip</Text>
        </Pressable>
      </View>
      <View style={{ paddingHorizontal: 24, paddingBottom: insets.bottom + 16, gap: 14 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 6 }} accessibilityElementsHidden>
          {SLIDES.map((_, k) => (
            <Pressable key={k} onPress={() => go(k)} hitSlop={8}>
              <View style={{ width: k === i ? 24 : 8, height: 8, borderRadius: 99, backgroundColor: k === i ? t.brand : t.surface2 }} />
            </Pressable>
          ))}
        </View>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          {i > 0 ? <Btn title="Back" onPress={() => go(i - 1)} style={{ flex: 1 }} block /> : null}
          <Btn title={last ? 'Get started' : 'Next'} variant="primary" onPress={() => (last ? finishOnboarding() : go(i + 1))} style={{ flex: 2 }} block />
        </View>
        <Text style={{ textAlign: 'center', color: t.faint, fontSize: 12.5, fontFamily: FONT.body }}>Step {i + 1} of {SLIDES.length} · swipe to move</Text>
      </View>
    </View>
  );
}
