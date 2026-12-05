// Illustrations, vehicle icons, mascot and photo/video slots (mirrors the web's lib.js + media.js).
import { useVideoPlayer, VideoView } from 'expo-video';
import { useEffect, useMemo, useState } from 'react';
import { Animated, Easing, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { ILLUSTRATIONS, PLACEHOLDERS, VEHICLES } from '../lib/illustrations';
import { BRAND_BADGES, MASCOT, MEDIA } from '../lib/media';
import { FONT, RADII, pinColors, useReducedMotion, useTheme } from '../lib/theme';

/** Fill the {{token|#fallback}} color placeholders with the current theme. */
const paint = (xml, t) => xml.replace(/\{\{(\w+)\|(#[0-9a-fA-F]{3,8})\}\}/g, (_, k, fb) => t[k] || fb);

/** One of the shared SVG illustrations (public/illustrations), recolored for the theme. Decorative. */
export function Illustration({ name, width = 200, style }) {
  const t = useTheme();
  const xml = useMemo(() => (ILLUSTRATIONS[name] ? paint(ILLUSTRATIONS[name], t) : null), [name, t]);
  if (!xml) return null;
  return (
    <View style={[{ width, aspectRatio: 4 / 3, alignSelf: 'center' }, style]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <SvgXml xml={xml} width="100%" height="100%" />
    </View>
  );
}

/** Small line icon for a vehicle (uses the given color). */
export function VehicleIcon({ name, color, width = 40 }) {
  const t = useTheme();
  const xml = VEHICLES[name] || VEHICLES.custom;
  return <SvgXml xml={xml} width={width} height={(width * 32) / 48} color={color || t.muted} />;
}
/** Which vehicle icon fits a preset or garage vehicle. */
export function vehicleIconName({ slug = '', category, fuel }) {
  const ev = fuel === 'electric';
  if (category === 'motorcycle') return ev ? 'escooter' : /tmx|raider|barako/.test(slug) ? 'motorbike' : 'scooter';
  if (category === 'tricycle') return ev ? 'etrike' : 'tricycle';
  if (category === 'car') return ev ? 'evcar' : /wigo|mirage|hatch/.test(slug) ? 'hatchback' : 'sedan';
  if (category === 'suv') return ev ? 'evsuv' : 'suv';
  if (category === 'jeepney') return ev ? 'ejeepney' : 'jeepney';
  return ['mpv', 'pickup', 'van', 'truck'].includes(category) ? category : 'custom';
}

/** Gentle mascot motion on the native thread: float (bob), rock (like waving) or pop (springs in once). */
function useMascotMotion(motion) {
  const reduce = useReducedMotion();
  const [v] = useState(() => new Animated.Value(motion === 'pop' ? 0 : 0.5));
  useEffect(() => {
    if (!motion || reduce) { v.setValue(motion === 'pop' ? 1 : 0.5); return undefined; }
    if (motion === 'pop') { Animated.spring(v, { toValue: 1, damping: 9, stiffness: 160, mass: 0.7, useNativeDriver: true }).start(); return undefined; }
    const ms = motion === 'rock' ? 1300 : 2100;
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(v, { toValue: 1, duration: ms, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(v, { toValue: 0, duration: ms, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [motion, reduce, v]);
  if (!motion || reduce) return null;
  if (motion === 'pop') return { opacity: v, transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }] };
  if (motion === 'rock') return { transform: [{ rotate: v.interpolate({ inputRange: [0, 1], outputRange: ['-5deg', '5deg'] }) }] };
  return { transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -6] }) }] };
}

/** The mascot in a given state: your art from lib/media.js, or the labeled placeholder. motion: float | rock | pop. */
export function Mascot({ state = 'idle', size = 48, style, motion }) {
  const src = MASCOT[state];
  const anim = useMascotMotion(motion);
  const body = src
    ? <Image source={src} style={{ width: size, height: size }} resizeMode="contain" accessibilityIgnoresInvertColors />
    : <SvgXml xml={PLACEHOLDERS[`mascot-${state}`] || PLACEHOLDERS['mascot-idle']} width={size} height={size} />;
  return (
    <Animated.View style={[{ width: size, height: size }, style, anim]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {body}
    </Animated.View>
  );
}

function Placeholder({ slot, ratio, style }) {
  return (
    <View style={[{ width: '100%', aspectRatio: ratio, borderRadius: RADII.md, overflow: 'hidden' }, style]} accessibilityLabel={`Placeholder: ${slot}`}>
      <SvgXml xml={PLACEHOLDERS[slot] || ''} width="100%" height="100%" preserveAspectRatio="xMidYMid slice" />
    </View>
  );
}

/** Photo slot with a fixed aspect ratio (no layout jump when you swap in the real photo). */
export function MediaImage({ slot, style }) {
  const m = MEDIA[slot];
  if (!m?.source) return <Placeholder slot={slot} ratio={m?.ratio || 16 / 9} style={style} />;
  return <Image source={m.source} accessibilityLabel={m.alt || undefined} accessible={!!m.alt} style={[{ width: '100%', aspectRatio: m.ratio, borderRadius: RADII.md }, style]} resizeMode="cover" />;
}

function VideoInner({ m, slot, style }) {
  const t = useTheme();
  const reduce = useReducedMotion();
  const [firstFrame, setFirstFrame] = useState(false);
  const [failed, setFailed] = useState(false);
  const [started, setStarted] = useState(!m.decorative ? true : !reduce);
  const player = useVideoPlayer(m.source, (p) => {
    p.loop = !!m.decorative;
    p.muted = !!m.decorative;
  });
  useEffect(() => {
    const sub = player.addListener('statusChange', ({ status, error }) => { if (status === 'error' || error) setFailed(true); });
    return () => sub.remove();
  }, [player]);
  useEffect(() => {
    if (m.decorative && started && !reduce) player.play();
    if (reduce && m.decorative) player.pause();
  }, [player, started, reduce, m.decorative]);
  const poster = m.poster && MEDIA[m.poster]?.source ? <MediaImage slot={m.poster} style={StyleSheet.absoluteFill} /> : <Placeholder slot={m.fallback || slot} ratio={m.ratio} style={StyleSheet.absoluteFill} />;
  return (
    <View style={[{ width: '100%', aspectRatio: m.ratio, borderRadius: RADII.md, overflow: 'hidden', backgroundColor: t.well }, style]}>
      {/* Decorative videos are a silent loop: no controls, and taps pass through (nothing to pause or open). */}
      {!failed ? <View style={StyleSheet.absoluteFill} pointerEvents={m.decorative ? 'none' : 'auto'}><VideoView player={player} style={StyleSheet.absoluteFill} nativeControls={!m.decorative} allowsPictureInPicture={!m.decorative} fullscreenOptions={{ enable: !m.decorative }} contentFit="cover" onFirstFrameRender={() => setFirstFrame(true)} accessibilityLabel={m.alt || undefined} /></View> : null}
      {!firstFrame || failed ? <View style={StyleSheet.absoluteFill} pointerEvents="none">{poster}</View> : null}
      {m.decorative && reduce && !started && !failed ? (
        <Pressable accessibilityRole="button" accessibilityLabel="Play video" onPress={() => { setStarted(true); player.play(); }}
          style={{ position: 'absolute', alignSelf: 'center', top: '38%', width: 56, height: 56, borderRadius: 99, backgroundColor: t.brand, borderWidth: 1, borderColor: t.brandEdge, alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ width: 0, height: 0, borderLeftWidth: 18, borderTopWidth: 11, borderBottomWidth: 11, borderLeftColor: t.brandInk, borderTopColor: 'transparent', borderBottomColor: 'transparent', marginLeft: 4 }} />
        </Pressable>
      ) : null}
    </View>
  );
}

/**
 * Video slot (expo-video). Decorative videos play muted and looped, never automatically when Reduce
 * motion is on. Content videos show native controls. No file yet → the poster placeholder only.
 */
export function MediaVideo({ slot, style }) {
  const m = MEDIA[slot];
  if (!m?.source) {
    const p = m?.poster && MEDIA[m.poster]?.source ? m.poster : null;
    return p ? <MediaImage slot={p} style={style} /> : <Placeholder slot={m?.fallback || slot} ratio={m?.ratio || 16 / 9} style={style} />;
  }
  return <VideoInner m={m} slot={slot} style={style} />;
}

/** Station brand badge: the brand's free logo on a white tile, or colored initials. */
export function BrandBadge({ brand, size = 42 }) {
  const t = useTheme();
  const b = BRAND_BADGES[brand] || BRAND_BADGES.Independent;
  if (b.logo) {
    return (
      <View style={{ width: size, height: size, borderRadius: size * 0.28, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: t.hairline, padding: size * 0.08, alignItems: 'center', justifyContent: 'center' }} accessibilityLabel={brand}>
        <Image source={b.logo} style={{ width: '100%', height: '100%' }} resizeMode="contain" />
      </View>
    );
  }
  const [bg, ink] = pinColors(b.color);
  return (
    <View style={{ width: size, height: size, borderRadius: size * 0.28, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }} accessibilityLabel={brand}>
      <Text style={{ color: ink, fontFamily: FONT.displayBlack, fontSize: size * (b.initials.length > 2 ? 0.28 : 0.34), letterSpacing: -0.3 }}>{b.initials}</Text>
    </View>
  );
}
