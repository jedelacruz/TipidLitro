// Bottom tabs: the same five main sections as the web app's mobile navigation.
// v2: a floating neumorphic bar; an orange indicator slides (spring, transform only) to the active tab.
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Tabs } from 'expo-router/js-tabs';
import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, Text, View } from 'react-native';
import { FONT, MOTION, useReducedMotion, useTheme } from '../../lib/theme';

const ICONS = { index: 'map-marker-path', prices: 'gas-station', watch: 'chart-line', stations: 'map-marker-outline', more: 'view-grid-outline' };

// expo-router 58.0.34+ gives a custom tab bar `emitter` + `navigateToTab(key)`; older releases gave
// `navigation`. Support both so a patch update can't break tab presses again.
function SoftTabBar({ state, descriptors, navigation, emitter, navigateToTab, insets }) {
  const events = emitter || navigation;
  const goTo = (route) => (navigateToTab ? navigateToTab(route.key) : navigation.navigate(route.name, route.params));
  const t = useTheme();
  const reduce = useReducedMotion();
  const [w, setW] = useState(0);
  const [x] = useState(() => new Animated.Value(0));
  const placed = useRef(false);
  const n = state.routes.length;
  const tabW = w ? (w - 10) / n : 0;
  useEffect(() => {
    if (!tabW) return;
    const to = state.index * tabW;
    if (!placed.current || reduce) { x.setValue(to); placed.current = true; return; }
    Animated.spring(x, { toValue: to, ...MOTION.spring.sheet, useNativeDriver: true }).start();
  }, [state.index, tabW, x, reduce]);
  return (
    <View style={{ backgroundColor: t.bg, paddingHorizontal: 12, paddingTop: 6, paddingBottom: Math.max(8, insets.bottom) }}>
      <View onLayout={(e) => setW(e.nativeEvent.layout.width)}
        style={{ flexDirection: 'row', padding: 5, borderRadius: 26, backgroundColor: t.bg, borderWidth: 1, borderColor: t.line, boxShadow: t.neuRaise }}>
        {tabW ? <Animated.View pointerEvents="none" style={{ position: 'absolute', top: 5, bottom: 5, left: 5, width: tabW, borderRadius: 21, backgroundColor: t.brand, boxShadow: t.neuInsetBrand, transform: [{ translateX: x }] }} /> : null}
        {state.routes.map((route, i) => {
          const { options } = descriptors[route.key];
          const focused = state.index === i;
          const label = options.title ?? route.name;
          const color = focused ? t.brandInk : t.muted;
          const onPress = () => {
            const e = events?.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            if (!focused && !e?.defaultPrevented) goTo(route);
          };
          return (
            <Pressable key={route.key} onPress={onPress} onLongPress={() => events?.emit({ type: 'tabLongPress', target: route.key })}
              accessibilityRole="tab" accessibilityState={{ selected: focused }} accessibilityLabel={label}
              style={{ flex: 1, minHeight: 54, alignItems: 'center', justifyContent: 'center', gap: 2, borderRadius: 21, backgroundColor: !tabW && focused ? t.brand : 'transparent' }}>
              <MaterialCommunityIcons name={ICONS[route.name] || 'circle-outline'} size={23} color={color} />
              <Text style={{ fontSize: 12, fontFamily: FONT.bodySemi, color }} numberOfLines={1}>{label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export default function TabLayout() {
  const t = useTheme();
  return (
    <Tabs tabBar={(props) => <SoftTabBar {...props} />} screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: t.bg } }}>
      <Tabs.Screen name="index" options={{ title: 'Plan' }} />
      <Tabs.Screen name="prices" options={{ title: 'Prices' }} />
      <Tabs.Screen name="watch" options={{ title: 'Watch' }} />
      <Tabs.Screen name="stations" options={{ title: 'Stations' }} />
      <Tabs.Screen name="more" options={{ title: 'More' }} />
    </Tabs>
  );
}
