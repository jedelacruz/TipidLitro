// Shared building blocks so every screen looks and behaves the same (mirrors public/js/ui.js), v2 "bold soft UI":
// neumorphic controls (pills, chips, segmented tracks, icon buttons, the tab bar) on flat, crisp data cards.
// Selected = solid orange with near-black text; pressed = inset + scale 0.97, spring back; focus = orange ring.
// Tokens come from lib/theme.js (npm run tokens at the repo root).
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, KeyboardAvoidingView, Modal, Platform, Pressable, RefreshControl, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../lib/app-context';
import { GLOSSARY, HELP } from '../lib/glossary';
import { MASCOT_NAME } from '../lib/media';
import { FONT, MOTION, RADII, RADIUS_SM, TYPE, useReducedMotion, useTheme } from '../lib/theme';
import { Mascot } from './media';

const ICONS = {
  route: 'map-marker-path', fuel: 'gas-station', trend: 'chart-line', pin: 'map-marker-outline', car: 'car-outline', news: 'newspaper-variant-outline',
  chat: 'chat-processing-outline', sun: 'white-balance-sunny', moon: 'weather-night', locate: 'crosshairs-gps', swap: 'swap-vertical', plus: 'plus', x: 'close',
  alert: 'alert-outline', info: 'information-outline', external: 'open-in-new', save: 'content-save-outline', share: 'share-variant-outline', send: 'send',
  leaf: 'leaf', wallet: 'wallet-outline', gear: 'cog-outline', bolt: 'lightning-bolt-outline', trash: 'delete-outline', refresh: 'refresh', user: 'account-outline',
  bell: 'bell-outline', menu: 'menu', download: 'download-outline', calendar: 'calendar-month-outline', star: 'star-outline', copy: 'content-copy',
  help: 'help-circle-outline', back: 'chevron-left', down: 'chevron-down', right: 'chevron-right', up: 'chevron-up', check: 'check', server: 'server-network',
  map: 'map-outline', history: 'history', shield: 'shield-check-outline', grid: 'view-grid-outline', search: 'magnify', drop: 'water-outline', list: 'format-list-bulleted',
  eye: 'eye-outline', eyeoff: 'eye-off-outline', globe: 'earth', nav: 'navigation-variant-outline', clock: 'clock-outline',
};
export function Icon({ name, size = 18, color, style }) {
  const t = useTheme();
  return <MaterialCommunityIcons name={ICONS[name] || name} size={size} color={color || t.text} style={style} />;
}

/** Font family per text role (each weight is its own family, loaded in src/app/_layout.js). Numbers use Gabarito with tabular figures. */
const family = (variant, bold, mono) => {
  if (mono || variant === 'big') return FONT.display;
  if (variant === 'h1' || variant === 'h2') return FONT.display;
  if (variant === 'h3') return FONT.displayBold;
  return bold ? FONT.bodySemi : FONT.body;
};
const LINE = { big: 1.05, h1: 1.15, h2: 1.25, h3: 1.3 };

/** Themed text. variant: h1 | h2 | h3 | body | small | tiny | big. tone: muted | faint | brand | up | down | red | green | heading. mono: tabular numbers. */
export function Txt({ variant = 'body', tone, bold, mono, style, children, ...rest }) {
  const t = useTheme();
  const size = TYPE[variant] || TYPE.body;
  const heading = variant === 'h1' || variant === 'h2';
  const color = tone ? ({ muted: t.muted, faint: t.faint, brand: t.brandStrong, up: t.up, down: t.down, red: t.red, green: t.green, amber: t.amber, ink: t.brandInk, heading: t.heading }[tone] || t.text) : heading ? t.heading : t.text;
  const numeric = mono || variant === 'big';
  return <Text style={[{ fontSize: size, color, fontFamily: family(variant, bold, mono), lineHeight: Math.round(size * (LINE[variant] || 1.45)), letterSpacing: heading || numeric ? -0.4 : 0, fontVariant: numeric ? ['tabular-nums'] : undefined }, style]} {...rest}>{children}</Text>;
}

export const Row = ({ children, gap = 8, wrap, between, align = 'center', style }) => (
  <View style={[{ flexDirection: 'row', alignItems: align, gap, flexWrap: wrap ? 'wrap' : 'nowrap', justifyContent: between ? 'space-between' : 'flex-start' }, style]}>{children}</View>
);

/**
 * Pressable that presses in (scale 0.97, fast ease-out) and springs back on release, on the native thread.
 * With Reduce motion on, it only dims slightly.
 */
// Layout props belong on the touchable wrapper (the flex item); looks stay on the animated inner view.
// Without this, width: '31%' or flex: 1 landed on the inner view and tiles/buttons collapsed.
const OUTER_KEYS = ['flex', 'flexGrow', 'flexShrink', 'flexBasis', 'width', 'minWidth', 'maxWidth', 'alignSelf', 'margin', 'marginTop', 'marginBottom', 'marginLeft', 'marginRight', 'marginHorizontal', 'marginVertical', 'position', 'top', 'bottom', 'left', 'right', 'zIndex'];
function splitStyle(style) {
  const flat = StyleSheet.flatten(style) || {};
  const outer = {}; const inner = {};
  for (const [k, v] of Object.entries(flat)) (OUTER_KEYS.includes(k) ? outer : inner)[k] = v;
  if (outer.width != null || outer.flex != null || outer.flexGrow || outer.flexBasis != null || outer.alignSelf === 'stretch') inner.flexGrow = 1;
  return [outer, inner];
}
export function PressScale({ children, style, onPress, disabled, scaleTo = 0.97, ...rest }) {
  const [outerStyle, innerStyle] = splitStyle(style);
  const reduce = useReducedMotion();
  const [v] = useState(() => new Animated.Value(1));
  const pressIn = () => Animated.timing(v, { toValue: reduce ? 0.85 : scaleTo, duration: MOTION.duration.press, easing: Easing.out(Easing.quad), useNativeDriver: true }).start();
  const pressOut = () => (reduce
    ? Animated.timing(v, { toValue: 1, duration: MOTION.duration.fast, useNativeDriver: true }).start()
    : Animated.spring(v, { toValue: 1, ...MOTION.spring.press, useNativeDriver: true }).start());
  return (
    <Pressable disabled={disabled} onPress={onPress} onPressIn={pressIn} onPressOut={pressOut} style={outerStyle} {...rest}>
      {({ pressed }) => (
        <Animated.View style={[innerStyle, reduce ? { opacity: v } : { transform: [{ scale: v }] }]}>{typeof children === 'function' ? children({ pressed }) : children}</Animated.View>
      )}
    </Pressable>
  );
}

/** Rises and fades in once when it mounts (result cards, lists). delay in ms for staggering. */
export function RiseIn({ children, delay = 0, style }) {
  const reduce = useReducedMotion();
  const [v] = useState(() => new Animated.Value(0));
  useEffect(() => { Animated.timing(v, { toValue: 1, duration: reduce ? 1 : MOTION.duration.slow, delay: reduce ? 0 : delay, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start(); }, [v, delay, reduce]);
  return <Animated.View style={[style, { opacity: v, transform: reduce ? [] : [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) }] }]}>{children}</Animated.View>;
}

/** Screen wrapper: safe area, background, scrolling with pull-to-refresh. */
export function Screen({ children, scroll = true, refreshing = false, onRefresh, padded = true, footer, fab = true }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const content = (
    <View style={{ padding: padded ? 16 : 0, paddingTop: padded ? 8 : 0, gap: 16, paddingBottom: 110 }}>{children}</View>
  );
  return (
    <View style={{ flex: 1, backgroundColor: t.bg, paddingTop: insets.top }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {scroll ? (
          <ScrollView keyboardShouldPersistTaps="handled" refreshControl={onRefresh ? <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={t.brand} colors={[t.brand]} /> : undefined}>{content}</ScrollView>
        ) : content}
      </KeyboardAvoidingView>
      {footer}
      {fab ? <ChatFab /> : null}
    </View>
  );
}

/** Floating "Ask Litro" pill: neumorphic, with the mascot sticker. */
export function ChatFab() {
  const t = useTheme();
  return (
    <PressScale accessibilityRole="button" accessibilityLabel={`Ask ${MASCOT_NAME}, the TipidLitro assistant`} onPress={() => router.push('/chat')} scaleTo={0.95}
      style={{ position: 'absolute', right: 16, bottom: 16, backgroundColor: t.bg, borderWidth: 1, borderColor: t.line, borderRadius: 999, height: 56, paddingLeft: 4, paddingRight: 16, flexDirection: 'row', alignItems: 'center', gap: 4, boxShadow: t.neuRaise }}>
      <Mascot state="idle" size={50} />
      <Text style={{ fontFamily: FONT.bodySemi, fontSize: 15, color: t.text }}>Ask {MASCOT_NAME}</Text>
    </PressScale>
  );
}

/** Same header on every screen: back (optional), title + "?" help, subtitle, bell and actions. */
export function PageHeader({ title, subtitle, help, back, actions, bell = true, mascot }) {
  const t = useTheme();
  const { user, notifications } = useApp();
  return (
    <View style={{ gap: 4 }}>
      {mascot ? <Mascot state={mascot} size={84} motion="float" style={{ position: 'absolute', right: -4, top: 30 }} /> : null}
      <Row between>
        <Row gap={8} style={{ flex: 1 }}>
          {back ? <PressScale accessibilityRole="button" accessibilityLabel="Back" hitSlop={10} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} style={iconBtn(t)}><Icon name="back" size={24} /></PressScale> : null}
          <Txt variant="h1" numberOfLines={1} style={{ flexShrink: 1 }} accessibilityRole="header">{title}</Txt>
          {help ? <HelpButton helpKey={help} /> : null}
        </Row>
        <Row gap={8}>
          {actions}
          {bell && user ? (
            <PressScale accessibilityRole="button" accessibilityLabel={`Notifications, ${notifications.unread} unread`} onPress={() => router.push('/notifications')} style={iconBtn(t)}>
              <Icon name="bell" />
              {notifications.unread ? <View style={{ position: 'absolute', top: -3, right: -3, backgroundColor: t.red, borderRadius: 99, minWidth: 18, height: 18, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 }}><Text style={{ color: '#fff', fontSize: 11, fontFamily: FONT.bodySemi }}>{notifications.unread}</Text></View> : null}
            </PressScale>
          ) : null}
        </Row>
      </Row>
      {subtitle ? <Txt tone="muted" style={mascot ? { paddingRight: 84, minHeight: 64 } : null}>{subtitle}</Txt> : null}
    </View>
  );
}
/** Neumorphic round icon button (raised, 1px edge). */
export const iconBtn = (t) => ({ width: 44, height: 44, borderRadius: 99, borderWidth: 1, borderColor: t.line, backgroundColor: t.surface, alignItems: 'center', justifyContent: 'center', boxShadow: t.neuRaiseSm });
export function IconButton({ icon, onPress, label, on }) {
  const t = useTheme();
  return (
    <PressScale accessibilityRole="button" accessibilityLabel={label} accessibilityState={on != null ? { selected: !!on } : undefined} onPress={onPress} hitSlop={6}
      style={[iconBtn(t), on ? { backgroundColor: t.brand, borderColor: t.brandEdge, boxShadow: t.neuInsetBrand } : null]}>
      <Icon name={icon} color={on ? t.brandInk : t.text} />
    </PressScale>
  );
}

/**
 * Card. Default: flat data card (white / lifted dark, hairline, 1px shadow).
 * tone: welcome (card with an orange edge) | flat (no box) | well (inset) | raised (neumorphic, on the base color) | promo (solid orange).
 */
export function Card({ children, style, tone, onPress }) {
  const t = useTheme();
  const look = tone === 'flat'
    ? { backgroundColor: 'transparent', borderWidth: 0, padding: 4 }
    : tone === 'well'
      ? { backgroundColor: t.well, boxShadow: t.neuInset, borderWidth: 1, borderColor: t.line }
      : tone === 'raised'
        ? { backgroundColor: t.bg, boxShadow: t.neuRaiseLg, borderWidth: 1, borderColor: t.line, borderRadius: RADII.lg }
        : tone === 'promo'
          ? { backgroundColor: t.hero, borderWidth: 0 }
          : { backgroundColor: t.card, boxShadow: t.flatCard, borderWidth: tone === 'welcome' ? 1.5 : 1, borderColor: tone === 'welcome' ? t.brand : t.hairline };
  const base = [{ borderRadius: RADII.md, padding: 16, gap: 10 }, look, style];
  if (onPress) return <PressScale onPress={onPress} accessibilityRole="button" scaleTo={0.985} style={base}>{children}</PressScale>;
  return <View style={base}>{children}</View>;
}

/** Orange banner (Fuel Buddy style): headline, one line, one action, a mascot that pops in. */
export function PromoBanner({ title, text, action, mascot = 'happy', kicker }) {
  return (
    <Card tone="promo" style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, overflow: 'hidden' }}>
      <Mascot state={mascot} size={84} motion="pop" />
      <View style={{ flex: 1, gap: 4 }}>
        {kicker ? <Text style={{ fontFamily: FONT.bodySemi, fontSize: 12.5, color: '#111111' }}>{kicker}</Text> : null}
        <Text style={{ fontFamily: FONT.displayBlack, fontSize: 24, lineHeight: 27, color: '#004B4B', letterSpacing: -0.4 }}>{title}</Text>
        {text ? <Text style={{ fontFamily: FONT.body, fontSize: 14, lineHeight: 20, color: '#111111' }}>{text}</Text> : null}
        {action}
      </View>
    </Card>
  );
}

/** Card with a consistent header (title, icon, one-line description). Collapsible if asked. */
export function Section({ title, icon, desc, actions, collapsible, defaultOpen = true, children, style }) {
  const [open, setOpen] = useState(defaultOpen);
  const t = useTheme();
  const head = (
    <Row between align="flex-start">
      <View style={{ flex: 1, gap: 2 }}>
        <Row gap={8}>
          {icon ? <Icon name={icon} size={18} color={t.brandStrong} /> : null}
          <Txt variant="h3" style={{ flexShrink: 1 }}>{title}</Txt>
          {collapsible ? <Icon name={open ? 'up' : 'down'} size={18} color={t.brandStrong} /> : null}
        </Row>
        {desc ? <Txt variant="small" tone="muted">{desc}</Txt> : null}
      </View>
      {actions ? <Row gap={6}>{actions}</Row> : null}
    </Row>
  );
  return (
    <Card style={style}>
      {collapsible ? <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }} onPress={() => setOpen(!open)} style={{ minHeight: 44, justifyContent: 'center' }}>{head}</Pressable> : head}
      {!collapsible || open ? children : null}
    </Card>
  );
}

/**
 * Pill button. primary: solid orange, near-black label (AA), raised. default: 1.5px orange outline.
 * ghost: text only. dark: deep teal. danger: red outline.
 */
export function Btn({ title, icon, onPress, variant = 'default', small, block, disabled, loading, style }) {
  const t = useTheme();
  const primary = variant === 'primary';
  const ghost = variant === 'ghost';
  const dark = variant === 'dark';
  const danger = variant === 'danger';
  const fg = primary ? t.brandInk : dark ? t.onTeal : danger ? t.red : ghost ? t.text : t.brandStrong;
  return (
    <PressScale accessibilityRole="button" accessibilityState={{ disabled: !!(disabled || loading), busy: !!loading }} disabled={disabled || loading} onPress={onPress}
      style={[{
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: small ? 8 : 12, paddingHorizontal: small ? 14 : 20,
        minHeight: small ? 40 : 48, borderRadius: 999, alignSelf: block ? 'stretch' : 'flex-start', opacity: disabled ? 0.5 : 1,
        backgroundColor: primary ? t.brand : dark ? t.teal : 'transparent',
        borderWidth: ghost ? 0 : 1.5, borderColor: primary ? t.brandEdge : dark ? t.teal : danger ? t.red : t.brandStrong,
        boxShadow: primary ? t.neuRaiseSm : undefined,
      }, style]}>
      {loading ? <Mascot state="thinking" size={24} /> : icon ? <Icon name={icon} size={small ? 16 : 18} color={fg} /> : null}
      {title ? <Text style={{ color: fg, fontFamily: primary || dark ? FONT.display : FONT.bodySemi, fontSize: small ? 14 : 15.5 }}>{title}</Text> : null}
    </PressScale>
  );
}

/** Chip: small neumorphic pill; selected = orange fill with near-black text. */
export function Chip({ label, on, onPress, onRemove }) {
  const t = useTheme();
  return (
    <PressScale onPress={onPress} accessibilityRole="button" accessibilityState={{ selected: !!on }} scaleTo={0.95}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 40, paddingHorizontal: 15, borderRadius: 999, backgroundColor: on ? t.brand : t.surface, borderWidth: 1, borderColor: on ? t.brandEdge : t.line, boxShadow: on ? t.neuInsetBrand : t.neuRaiseSm }}>
      <Text style={{ fontSize: 14, fontFamily: FONT.bodySemi, color: on ? t.brandInk : t.text }}>{label}</Text>
      {onRemove ? <Pressable accessibilityLabel={`Remove ${label}`} hitSlop={10} onPress={onRemove}><Icon name="x" size={14} color={on ? t.brandInk : t.muted} /></Pressable> : null}
    </PressScale>
  );
}

export function Badge({ label, tone = 'gray' }) {
  const t = useTheme();
  const c = { green: [t.greenSoft, t.green], amber: [t.amberSoft, t.amber], red: [t.redSoft, t.red], blue: [t.tealSoft, t.teal], brand: [t.brand, t.brandInk], gray: [t.surface2, t.muted] }[tone] || [t.surface2, t.muted];
  return <View style={{ backgroundColor: c[0], borderRadius: 999, paddingHorizontal: 9, paddingVertical: 3, alignSelf: 'flex-start' }}><Text style={{ color: c[1], fontSize: 12.5, fontFamily: FONT.bodySemi }}>{label}</Text></View>;
}

/** ▲ ₱1.20 hike / ▼ ₱0.85 rollback: glyph, number and word (never color alone). */
export function ChangeChip({ value, format = (v) => `₱${Math.abs(v).toFixed(2)}` }) {
  const t = useTheme();
  if (value == null) return null;
  const up = value > 0; const down = value < 0;
  return (
    <View style={{ backgroundColor: up ? t.redSoft : down ? t.greenSoft : t.surface2, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3, alignSelf: 'flex-start' }}>
      <Text style={{ color: up ? t.up : down ? t.down : t.muted, fontSize: 13, fontFamily: FONT.bodySemi }}>{`${up ? '▲' : down ? '▼' : '•'} ${format(value)} ${up ? 'hike' : down ? 'rollback' : 'no change'}`}</Text>
    </View>
  );
}

/** Small "i" that explains a word when tapped. */
export function Tip({ text, title }) {
  const t = useTheme();
  const [open, setOpen] = useState(false);
  return (
    <>
      <Pressable hitSlop={14} accessibilityRole="button" accessibilityLabel={`What is ${title || 'this'}? ${text}`} onPress={() => setOpen(true)} style={{ width: 20, height: 20, borderRadius: 99, borderWidth: 1, borderColor: t.edge, alignItems: 'center', justifyContent: 'center', marginLeft: 4 }}>
        <Text style={{ fontSize: 11, fontFamily: FONT.display, color: t.muted }}>i</Text>
      </Pressable>
      <Modal transparent visible={open} animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable onPress={() => setOpen(false)} style={{ flex: 1, backgroundColor: t.overlay, justifyContent: 'center', padding: 28 }}>
          <View style={{ backgroundColor: t.card, borderRadius: RADII.lg, padding: 18, gap: 6, boxShadow: t.float, borderWidth: 1, borderColor: t.hairline }}>
            {title ? <Txt variant="h3">{title}</Txt> : null}
            <Txt>{text}</Txt>
            <Txt variant="small" tone="faint">Tap anywhere to close</Txt>
          </View>
        </Pressable>
      </Modal>
    </>
  );
}
/** A glossary word with its tip. */
export function Term({ k, label, variant = 'small', tone = 'muted' }) {
  return <Row gap={0}><Txt variant={variant} tone={tone}>{label ?? GLOSSARY[k][0]}</Txt><Tip title={GLOSSARY[k][0]} text={GLOSSARY[k][1]} /></Row>;
}

export function HelpButton({ helpKey }) {
  const t = useTheme();
  const [open, setOpen] = useState(false);
  const h = HELP[helpKey];
  return (
    <>
      <PressScale hitSlop={10} accessibilityRole="button" accessibilityLabel={`Help: ${h.title}`} onPress={() => setOpen(true)} scaleTo={0.92}
        style={{ width: 32, height: 32, borderRadius: 99, borderWidth: 1, borderColor: t.line, backgroundColor: t.surface, alignItems: 'center', justifyContent: 'center', boxShadow: t.neuRaiseSm }}>
        <Text style={{ color: t.text, fontFamily: FONT.display, fontSize: 15 }}>?</Text>
      </PressScale>
      <Sheet visible={open} onClose={() => setOpen(false)} title={h.title}>
        <Txt>{h.intro}</Txt>
        {h.steps?.length ? <><SectionTitle>How to use it</SectionTitle>{h.steps.map((s, i) => <Row key={i} align="flex-start" gap={8}><Txt tone="brand" bold>{i + 1}.</Txt><Txt style={{ flex: 1 }}>{s}</Txt></Row>)}</> : null}
        {h.terms?.length ? <><SectionTitle>Words to know</SectionTitle>{h.terms.map((k) => <View key={k}><Txt bold>{GLOSSARY[k][0]}</Txt><Txt tone="muted" variant="small">{GLOSSARY[k][1]}</Txt></View>)}</> : null}
        <Btn title="Got it" variant="primary" block onPress={() => setOpen(false)} style={{ marginTop: 8 }} />
      </Sheet>
    </>
  );
}

/** Small sentence-case label above a group (no all-caps). */
export const SectionTitle = ({ children, style }) => <Txt variant="small" tone="muted" bold style={[{ marginTop: 6 }, style]}>{children}</Txt>;

/** Bottom sheet modal (flat card surface, grab handle). */
export function Sheet({ visible, onClose, title, children, scroll = true }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <Modal transparent visible={visible} animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <Pressable accessibilityLabel="Close" onPress={onClose} style={{ flex: 1, backgroundColor: t.overlay }} />
        <View style={{ backgroundColor: t.bg, borderTopLeftRadius: RADII.lg, borderTopRightRadius: RADII.lg, maxHeight: '88%', paddingBottom: insets.bottom + 12, boxShadow: t.float, borderTopWidth: 1, borderColor: t.line }}>
          <View style={{ alignItems: 'center', paddingTop: 8 }}><View style={{ width: 44, height: 5, borderRadius: 99, backgroundColor: t.edge }} /></View>
          <Row between style={{ padding: 16, paddingBottom: 8 }}>
            <Txt variant="h2" style={{ flex: 1 }}>{title}</Txt>
            <IconButton icon="x" label="Close" onPress={onClose} />
          </Row>
          {scroll ? <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 16, paddingTop: 4, gap: 10 }}>{children}</ScrollView> : <View style={{ padding: 16, paddingTop: 4, gap: 10, flexShrink: 1 }}>{children}</View>}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

/** Tabs: an inset track; the selected tab is solid orange. items: [[key, label]] */
export function Tabs({ items, value, onChange, pills }) {
  const t = useTheme();
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }}
      contentContainerStyle={{ gap: 2, padding: 4, borderRadius: pills ? RADII.md : 999, backgroundColor: t.bg, borderWidth: 1, borderColor: t.line, boxShadow: t.neuInsetSm }}>
      {items.map(([k, label]) => {
        const on = k === value;
        return (
          <PressScale key={k} onPress={() => onChange(k)} accessibilityRole="tab" accessibilityState={{ selected: on }}
            style={{ minHeight: 40, justifyContent: 'center', paddingHorizontal: 16, borderRadius: 999, backgroundColor: on ? t.brand : 'transparent', boxShadow: on ? t.neuInsetBrand : undefined }}>
            <Text style={{ fontFamily: FONT.bodySemi, fontSize: 14, color: on ? t.brandInk : t.muted }}>{label}</Text>
          </PressScale>
        );
      })}
    </ScrollView>
  );
}

/**
 * Segmented control: inset track, an orange indicator slides (spring, transform only) to the selected item.
 * items: [[key, label, icon?]]. block: stretch to full width with equal segments.
 */
export function Seg({ items, value, onChange, block }) {
  const t = useTheme();
  const reduce = useReducedMotion();
  const [layouts, setLayouts] = useState({});
  const [x] = useState(() => new Animated.Value(0));
  const first = useRef(true);
  const cur = layouts[value];
  useEffect(() => {
    if (!cur) return;
    if (first.current || reduce) { x.setValue(cur.x); first.current = false; return; }
    Animated.spring(x, { toValue: cur.x, ...MOTION.spring.sheet, useNativeDriver: true }).start();
  }, [cur, x, reduce]);
  return (
    <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', backgroundColor: t.bg, borderWidth: 1, borderColor: t.line, borderRadius: 999, padding: 4, alignSelf: block ? 'stretch' : 'flex-start', boxShadow: t.neuInsetSm }}>
      {cur ? <Animated.View pointerEvents="none" style={{ position: 'absolute', top: 4, bottom: 4, left: 0, width: cur.width, borderRadius: 999, backgroundColor: t.brand, boxShadow: t.neuInsetBrand, transform: [{ translateX: x }] }} /> : null}
      {items.map(([k, label, icon]) => {
        const on = k === value;
        return (
          <Pressable key={k} onPress={() => onChange(k)} accessibilityRole="radio" accessibilityState={{ checked: on }}
            onLayout={(e) => { const { x: lx, width } = e.nativeEvent.layout; setLayouts((L) => (L[k]?.x === lx && L[k]?.width === width ? L : { ...L, [k]: { x: lx, width } })); }}
            style={{ flex: block ? 1 : undefined, flexDirection: 'row', gap: 6, minHeight: 40, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16, borderRadius: 999, backgroundColor: !cur && on ? t.brand : 'transparent' }}>
            {icon ? <Icon name={icon} size={16} color={on ? t.brandInk : t.muted} /> : null}
            <Text style={{ fontFamily: FONT.bodySemi, fontSize: 14, color: on ? t.brandInk : t.muted }}>{label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Kpi({ label, value, sub, tone, icon, tip }) {
  const t = useTheme();
  const color = { good: t.green, warn: t.amber, bad: t.red }[tone] || t.text;
  return (
    <View style={{ flexGrow: 1, flexBasis: '46%', backgroundColor: t.card, borderRadius: RADII.md, borderWidth: 1, borderColor: t.hairline, padding: 12, gap: 2 }}>
      <Row gap={5}>{icon ? <Icon name={icon} size={14} color={t.brandStrong} /> : null}<Txt variant="tiny" tone="muted" bold style={{ flexShrink: 1 }}>{label}</Txt>{tip ? <Tip text={tip} title={label} /> : null}</Row>
      <Text style={{ fontSize: 22, fontFamily: FONT.display, letterSpacing: -0.5, color, fontVariant: ['tabular-nums'] }} numberOfLines={1} adjustsFontSizeToFit>{value}</Text>
      {sub ? <Txt variant="tiny" tone="faint">{sub}</Txt> : null}
    </View>
  );
}
export const KpiGrid = ({ children }) => <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>{children}</View>;

/** Stat well: label, a bold tabular value and an optional line under it (inset, for the result dial). */
export function Stat({ k, v, s }) {
  const t = useTheme();
  return (
    <View style={{ flexGrow: 1, flexBasis: '46%', backgroundColor: t.bg, borderRadius: 14, borderWidth: 1, borderColor: t.line, padding: 11, boxShadow: t.neuInsetSm }}>
      <Txt variant="tiny" tone="muted" bold>{k}</Txt>
      <Txt mono style={{ fontSize: 17, lineHeight: 22 }}>{v}</Txt>
      {s ? <Txt variant="tiny" tone="faint">{s}</Txt> : null}
    </View>
  );
}
export const StatGrid = ({ children }) => <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>{children}</View>;

export function AlertBox({ level = 'info', text, children, action }) {
  const t = useTheme();
  const bg = { info: t.brandSoft, warn: t.amberSoft, danger: t.redSoft, ok: t.greenSoft }[level] || t.brandSoft;
  const ic = { info: t.brandStrong, warn: t.amber, danger: t.red, ok: t.green }[level] || t.text;
  return (
    <View style={{ flexDirection: 'row', gap: 10, backgroundColor: bg, borderRadius: 12, padding: 12, alignItems: 'flex-start' }}>
      <Icon name={level === 'info' || level === 'ok' ? 'info' : 'alert'} size={18} color={ic} />
      <View style={{ flex: 1, gap: 6 }}>{text ? <Txt variant="small">{text}</Txt> : null}{children}</View>
      {action}
    </View>
  );
}

// Which mascot fits each empty / error state (older screens passed an illustration name or an emoji).
const MOOD = {
  error: 'worried', offline: 'worried', 'not-found': 'worried', locked: 'thinking', 'empty-trips': 'idle', 'empty-garage': 'idle', 'empty-alerts': 'idle',
  'empty-stations': 'thinking', 'empty-news': 'idle', 'empty-prices': 'thinking', 'planner-hero': 'wave',
  '⛽': 'thinking', '🗺️': 'idle', '📉': 'thinking', '🔒': 'thinking', '🚗': 'idle', '🏍️': 'idle', '💬': 'idle', '📰': 'idle', '🔔': 'idle', '📍': 'thinking',
};
/** Empty state: the mascot (floating gently), title, one line of guidance, optional action. */
export function Empty({ art, icon, mascot, title, text, action }) {
  const mood = mascot || MOOD[art] || MOOD[icon] || 'idle';
  return (
    <View style={{ alignItems: 'center', padding: 20, gap: 6 }}>
      <Mascot state={mood} size={120} motion="float" />
      <Txt variant="h3" style={{ textAlign: 'center' }}>{title}</Txt>
      {text ? <Txt tone="muted" variant="small" style={{ textAlign: 'center', maxWidth: 320 }}>{text}</Txt> : null}
      {action}
    </View>
  );
}

/** Loading: the mascot "thinking" (floating) next to a short line. */
export function Loading({ text = 'Loading…' }) {
  return <Row style={{ padding: 16 }} accessibilityRole="progressbar" accessibilityLabel={text}><Mascot state="thinking" size={56} motion="float" /><Txt tone="muted" style={{ flex: 1 }}>{text}</Txt></Row>;
}

/** Placeholder block while content loads: a soft block that pulses (opacity only). */
export function Skeleton({ width = '100%', height = 16, style }) {
  const t = useTheme();
  const reduce = useReducedMotion();
  const [v] = useState(() => new Animated.Value(1));
  useEffect(() => {
    if (reduce) return undefined;
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(v, { toValue: 0.5, duration: 650, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      Animated.timing(v, { toValue: 1, duration: 650, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [v, reduce]);
  return <Animated.View style={[{ width, height, borderRadius: 8, backgroundColor: t.surface2, opacity: v }, style]} />;
}

export function Field({ label, tip, children, style }) {
  return (
    <View style={[{ gap: 6, flexGrow: 1, flexBasis: 0, minWidth: 100 }, style]}>
      <Row gap={0}><Txt variant="small" bold>{label}</Txt>{tip ? <Tip text={tip} title={label} /> : null}</Row>
      {children}
    </View>
  );
}

/** Text input: inset well with a visible edge; an orange ring on focus. */
export function Input(props) {
  const t = useTheme();
  const [focus, setFocus] = useState(false);
  return (
    <TextInput placeholderTextColor={t.faint} {...props}
      onFocus={(e) => { setFocus(true); props.onFocus?.(e); }} onBlur={(e) => { setFocus(false); props.onBlur?.(e); }}
      style={[{ borderWidth: focus ? 2 : 1, borderColor: focus ? t.focus : t.edge, borderRadius: props.multiline ? 14 : 999, paddingHorizontal: focus ? 17 : 18, paddingVertical: 11, minHeight: 48, color: t.text, backgroundColor: t.well, fontSize: 16, fontFamily: FONT.body, boxShadow: t.neuInsetSm }, props.multiline ? { minHeight: 110, textAlignVertical: 'top' } : null, props.style]} />
  );
}

/** Picker that opens a sheet (a pill with an orange chevron). options: [{ value, label, sub? }] or groups: [{ title, options }]. */
export function Select({ value, options, groups, onChange, placeholder = 'Choose…', title = 'Choose', style, testID }) {
  const t = useTheme();
  const [open, setOpen] = useState(false);
  const all = groups ? groups.flatMap((g) => g.options) : options || [];
  const current = all.find((o) => String(o.value) === String(value));
  const renderOption = (o) => {
    const on = String(o.value) === String(value);
    return (
      <Pressable key={String(o.value)} accessibilityRole="radio" accessibilityState={{ checked: on }} onPress={() => { setOpen(false); onChange(o.value); }} style={{ minHeight: 44, paddingVertical: 10, paddingHorizontal: 12, borderRadius: RADIUS_SM, backgroundColor: on ? t.brandSoft : 'transparent' }}>
        <Row between><Txt style={{ flex: 1 }} bold={on}>{o.label}</Txt>{on ? <Icon name="check" color={t.brandStrong} /> : null}</Row>
        {o.sub ? <Txt variant="small" tone="muted">{o.sub}</Txt> : null}
      </Pressable>
    );
  };
  return (
    <>
      <Pressable testID={testID} accessibilityRole="button" accessibilityLabel={`${title}: ${current?.label || placeholder}`} onPress={() => setOpen(true)} style={[{ borderWidth: 1, borderColor: t.edge, borderRadius: 999, paddingHorizontal: 18, minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: t.well, boxShadow: t.neuInsetSm }, style]}>
        <Txt numberOfLines={1} style={{ flex: 1 }} tone={current ? undefined : 'faint'}>{current?.label || placeholder}</Txt>
        <Icon name="down" color={t.brandStrong} />
      </Pressable>
      <Sheet visible={open} onClose={() => setOpen(false)} title={title}>
        {groups ? groups.filter((g) => g.options.length).map((g) => <View key={g.title}><SectionTitle style={{ marginBottom: 4 }}>{g.title}</SectionTitle>{g.options.map(renderOption)}</View>) : all.map(renderOption)}
      </Sheet>
    </>
  );
}

export function Toggle({ label, value, onChange, sub }) {
  const t = useTheme();
  return (
    <Row between style={{ minHeight: 48 }}>
      <View style={{ flex: 1 }}><Txt>{label}</Txt>{sub ? <Txt variant="small" tone="muted">{sub}</Txt> : null}</View>
      <Switch accessibilityLabel={label} value={value} onValueChange={onChange} trackColor={{ true: t.brand, false: t.well }} thumbColor="#FFFFFF" ios_backgroundColor={t.well} />
    </Row>
  );
}

export const Divider = () => { const t = useTheme(); return <View style={{ height: 1, backgroundColor: t.hairline, marginVertical: 2 }} />; };

/** Horizontally scrollable table (flat). columns: [{ key, label, align, width, render? }] */
export function Table({ columns, rows, onRowPress, selectedIndex }) {
  const t = useTheme();
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ borderWidth: 1, borderColor: t.hairline, borderRadius: 12, backgroundColor: t.card }}>
      <View>
        <View style={{ flexDirection: 'row', borderBottomWidth: 1, borderColor: t.edge }}>
          {columns.map((c) => <Text key={c.key} style={{ width: c.width || 90, padding: 9, fontSize: 12.5, fontFamily: FONT.bodySemi, color: t.muted, textAlign: c.align || 'right' }}>{c.label}</Text>)}
        </View>
        {rows.map((r, i) => (
          <Pressable key={i} onPress={onRowPress ? () => onRowPress(r, i) : undefined} accessibilityRole={onRowPress ? 'button' : undefined} style={{ flexDirection: 'row', minHeight: 40, borderBottomWidth: i === rows.length - 1 ? 0 : 1, borderColor: t.hairline, backgroundColor: i === selectedIndex ? t.hover : 'transparent' }}>
            {columns.map((c) => (
              <View key={c.key} style={{ width: c.width || 90, padding: 9, justifyContent: 'center', alignItems: c.align === 'left' ? 'flex-start' : 'flex-end' }}>
                {c.render ? c.render(r) : <Text style={{ color: t.text, fontSize: 13.5, fontFamily: FONT.body, fontVariant: ['tabular-nums'] }}>{r[c.key] ?? '—'}</Text>}
              </View>
            ))}
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}

/** Two-color gauge (e.g. news pressure up vs down), in an inset well. */
export function Gauge({ up, down }) {
  const t = useTheme();
  const total = up + down;
  return (
    <View style={{ height: 14, borderRadius: 99, overflow: 'hidden', flexDirection: 'row', backgroundColor: t.well, boxShadow: t.neuInsetSm }}>
      <View style={{ width: `${total ? (up / total) * 100 : 50}%`, backgroundColor: t.up }} />
      <View style={{ flex: 1, backgroundColor: t.down }} />
    </View>
  );
}

/** Numbered step label (deep-teal square, like the web). */
export function StepLabel({ n, children }) {
  const t = useTheme();
  return (
    <Row gap={10}>
      <View style={{ width: 26, height: 26, borderRadius: 8, backgroundColor: t.teal, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: t.onTeal, fontFamily: FONT.displayBlack, fontSize: 13 }}>{n}</Text></View>
      <Txt variant="h3">{children}</Txt>
    </Row>
  );
}

// ---------------------------------------------------------------- toast
const toastListeners = new Set();
/** Short confirmation message at the bottom of the screen. opts.mascot shows a mascot state. */
export function toast(message, tone = 'info', opts = {}) { toastListeners.forEach((fn) => fn({ message, tone, mascot: opts.mascot, id: Date.now() })); }
export function ToastHost() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const reduce = useReducedMotion();
  const [msg, setMsg] = useState(null);
  const [anim] = useState(() => new Animated.Value(0));
  useEffect(() => {
    let timer;
    const fn = (m) => {
      setMsg(m); clearTimeout(timer);
      anim.setValue(0);
      Animated.spring(anim, { toValue: 1, ...MOTION.spring.sheet, useNativeDriver: true }).start();
      timer = setTimeout(() => Animated.timing(anim, { toValue: 0, duration: MOTION.duration.base, useNativeDriver: true }).start(() => setMsg(null)), 2800);
    };
    toastListeners.add(fn);
    return () => { toastListeners.delete(fn); clearTimeout(timer); };
  }, [anim]);
  if (!msg) return null;
  const translateY = reduce ? 0 : anim.interpolate({ inputRange: [0, 1], outputRange: [18, 0] });
  return (
    <Animated.View pointerEvents="none" accessibilityLiveRegion="polite" style={{ position: 'absolute', left: 16, right: 16, bottom: insets.bottom + 96, alignItems: 'center', opacity: anim, transform: [{ translateY }] }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: msg.tone === 'error' ? t.red : t.text, borderRadius: 999, paddingVertical: 10, paddingHorizontal: 16, boxShadow: t.float }}>
        {msg.mascot ? <Mascot state={msg.mascot} size={30} motion="pop" /> : null}
        <Text style={{ color: msg.tone === 'error' ? '#fff' : t.bg, fontFamily: FONT.bodySemi, fontSize: 14 }}>{msg.message}</Text>
      </View>
    </Animated.View>
  );
}
