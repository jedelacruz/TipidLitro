// First-run intro (the app's version of the web welcome card + tour), hosted by the mascot.
// Re-open from Help.
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../lib/app-context';
import { MASCOT_NAME } from '../lib/media';
import { FONT, useTheme } from '../lib/theme';
import { Illustration, Mascot, MediaVideo } from './media';
import { Btn, Row, Txt } from './ui';

const SLIDES = [
  { art: 'planner-hero', mascot: 'wave', title: 'Welcome to TipidLitro', text: 'See how much fuel your trip will cost, based on this week\'s official DOE pump prices for your city.' },
  { art: 'tour-where', mascot: 'idle', title: 'Plan a trip in 3 steps', text: '1. Where you\'re starting\n2. Where you\'re going\n3. Your vehicle, then tap Calculate.\n\nExtras like passengers, tolls and your plate number are optional.' },
  { art: 'tour-result', mascot: 'idle', title: 'Prices and next week', text: 'Check prices by city and brand back to 2017, and see if a rollback or hike is coming next Tuesday.' },
  { art: 'empty-stations', mascot: 'happy', title: 'Cheapest station nearby', text: 'Compare stations by what you really pay: the fill-up plus the fuel to get there. Then open Waze, Google Maps or Apple Maps.' },
  { art: null, video: true, mascot: 'celebrate', title: `Just ask ${MASCOT_NAME}`, text: `Tap ${MASCOT_NAME} in the corner and ask in English or Taglish, like "Magkano from Cubao to Tagaytay by Click?" Every screen also has a ? button that explains it.` },
];

export default function Onboarding() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { finishOnboarding } = useApp();
  const [i, setI] = useState(0);
  const s = SLIDES[i];
  const last = i === SLIDES.length - 1;
  return (
    <View accessibilityViewIsModal style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: t.bg, paddingTop: insets.top + 12, paddingBottom: insets.bottom + 16, paddingHorizontal: 24 }}>
      <View style={{ alignItems: 'flex-end' }}>
        <Pressable accessibilityRole="button" onPress={finishOnboarding} hitSlop={10} style={{ minHeight: 44, minWidth: 44, alignItems: 'flex-end', justifyContent: 'center' }}><Txt tone="muted" bold>Skip</Txt></Pressable>
      </View>
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', gap: 16 }}>
        {s.video ? <View style={{ width: '100%' }}><MediaVideo slot="onboardingVideo" /></View> : <Illustration name={s.art} width={240} />}
        <Row gap={12} style={{ alignSelf: 'stretch', justifyContent: 'center' }}>
          <Mascot state={s.mascot} size={56} />
          <Txt variant="h1" style={{ flexShrink: 1 }} accessibilityRole="header">{s.title}</Txt>
        </Row>
        <Txt tone="muted" style={{ textAlign: 'center', fontSize: 16, lineHeight: 24 }}>{s.text}</Txt>
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 6, marginBottom: 18 }} accessibilityElementsHidden>
        {SLIDES.map((_, k) => <View key={k} style={{ width: k === i ? 22 : 8, height: 8, borderRadius: 99, backgroundColor: k === i ? t.brand : t.well, boxShadow: k === i ? undefined : t.insetSm }} />)}
      </View>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        {i > 0 ? <Btn title="Back" onPress={() => setI(i - 1)} style={{ flex: 1 }} block /> : null}
        <Btn title={last ? 'Get started' : 'Next'} variant="primary" onPress={() => (last ? finishOnboarding() : setI(i + 1))} style={{ flex: 2 }} block />
      </View>
      <Text style={{ textAlign: 'center', color: t.faint, marginTop: 10, fontSize: 12.5, fontFamily: FONT.body }}>Step {i + 1} of {SLIDES.length}</Text>
    </View>
  );
}
