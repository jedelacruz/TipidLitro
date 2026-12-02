// Bottom tabs: the same five main sections as the web app's mobile navigation.
// Soft UI tab bar: a raised bar; the active tab is an inset pill with an orange icon and label.
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Tabs } from 'expo-router/js-tabs';
import { Pressable, Text, View } from 'react-native';
import { FONT, useTheme } from '../../lib/theme';

const ICONS = { index: 'map-marker-path', prices: 'gas-station', watch: 'chart-line', stations: 'map-marker-outline', more: 'view-grid-outline' };

function SoftTabBar({ state, descriptors, navigation, insets }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', gap: 4, paddingHorizontal: 8, paddingTop: 6, paddingBottom: Math.max(6, insets.bottom), backgroundColor: t.bg, borderTopWidth: 1, borderColor: t.hairline, boxShadow: t.dark ? '0 -6px 18px rgba(0,0,0,0.35)' : '0 -6px 18px rgba(80,50,25,0.10)' }}>
      {state.routes.map((route, i) => {
        const { options } = descriptors[route.key];
        const focused = state.index === i;
        const label = options.title ?? route.name;
        const color = focused ? t.brandStrong : t.muted;
        const onPress = () => {
          const e = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!focused && !e.defaultPrevented) navigation.navigate(route.name, route.params);
        };
        return (
          <Pressable key={route.key} onPress={onPress} onLongPress={() => navigation.emit({ type: 'tabLongPress', target: route.key })}
            accessibilityRole="tab" accessibilityState={{ selected: focused }} accessibilityLabel={label}
            style={{ flex: 1, minHeight: 52, alignItems: 'center', justifyContent: 'center', gap: 2, borderRadius: 16, backgroundColor: focused ? t.well : 'transparent', boxShadow: focused ? t.insetSm : undefined }}>
            <MaterialCommunityIcons name={ICONS[route.name] || 'circle-outline'} size={23} color={color} />
            <Text style={{ fontSize: 12, fontFamily: FONT.bodySemi, color }} numberOfLines={1}>{label}</Text>
          </Pressable>
        );
      })}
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
