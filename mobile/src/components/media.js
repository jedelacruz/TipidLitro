// Illustrations, vehicle icons, mascot and photo/video slots (mirrors the web's lib.js + media.js).
import { useVideoPlayer, VideoView } from 'expo-video';
import { useEffect, useMemo, useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { ILLUSTRATIONS, PLACEHOLDERS, VEHICLES } from '../lib/illustrations';
import { MASCOT, MEDIA } from '../lib/media';
import { RADII, useReducedMotion, useTheme } from '../lib/theme';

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

/** The mascot in a given state: your PNG from lib/media.js, or the labeled placeholder. */
export function Mascot({ state = 'idle', size = 48, style }) {
  const src = MASCOT[state];
  if (src) return <Image source={src} style={[{ width: size, height: size }, style]} resizeMode="contain" accessibilityIgnoresInvertColors />;
  return (
    <View style={[{ width: size, height: size }, style]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <SvgXml xml={PLACEHOLDERS[`mascot-${state}`] || PLACEHOLDERS['mascot-idle']} width={size} height={size} />
    </View>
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
      {!failed ? <VideoView player={player} style={StyleSheet.absoluteFill} nativeControls={!m.decorative} contentFit="cover" onFirstFrameRender={() => setFirstFrame(true)} accessibilityLabel={m.alt || undefined} /> : null}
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
