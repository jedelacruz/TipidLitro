// Shared building blocks so every screen looks and behaves the same (mirrors public/js/ui.js):
// page header with help, cards, collapsible sections, tabs, chips, KPI tiles, tips, alerts,
// bottom sheets, select lists and tables. Soft UI: raised surfaces for things you touch, inset wells
// for inputs and selected states, flat data. Tokens come from lib/theme.js (npm run tokens).
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Animated, KeyboardAvoidingView, Modal, Platform, Pressable, RefreshControl, ScrollView, Switch, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../lib/app-context';
import { GLOSSARY, HELP } from '../lib/glossary';
import { MASCOT_NAME } from '../lib/media';
import { FONT, MOTION, RADII, RADIUS, RADIUS_SM, TYPE, useReducedMotion, useTheme } from '../lib/theme';
import { Illustration, Mascot } from './media';

const ICONS = {
  route: 'map-marker-path', fuel: 'gas-station', trend: 'chart-line', pin: 'map-marker-outline', car: 'car-outline', news: 'newspaper-variant-outline',
  chat: 'chat-processing-outline', sun: 'white-balance-sunny', moon: 'weather-night', locate: 'crosshairs-gps', swap: 'swap-vertical', plus: 'plus', x: 'close',
  alert: 'alert-outline', info: 'information-outline', external: 'open-in-new', save: 'content-save-outline', share: 'share-variant-outline', send: 'send',
  leaf: 'leaf', wallet: 'wallet-outline', gear: 'cog-outline', bolt: 'lightning-bolt-outline', trash: 'delete-outline', refresh: 'refresh', user: 'account-outline',
  bell: 'bell-outline', menu: 'menu', download: 'download-outline', calendar: 'calendar-month-outline', star: 'star-outline', copy: 'content-copy',
  help: 'help-circle-outline', back: 'chevron-left', down: 'chevron-down', right: 'chevron-right', up: 'chevron-up', check: 'check', server: 'server-network',
  map: 'map-outline', history: 'history', shield: 'shield-account-outline', grid: 'view-grid-outline', search: 'magnify', drop: 'water-outline', list: 'format-list-bulleted',
};
export function Icon({ name, size = 18, color, style }) {
  const t = useTheme();
  return <MaterialCommunityIcons name={ICONS[name] || name} size={size} color={color || t.text} style={style} />;
}

/** Font family per text role (each weight is its own family, loaded in src/app/_layout.js). */
const family = (variant, bold, mono) => {
  if (mono || variant === 'big') return bold || variant === 'big' ? FONT.monoSemi : FONT.mono;
  if (variant === 'h1' || variant === 'h2' || variant === 'h3') return FONT.display;
  return bold ? FONT.bodySemi : FONT.body;
};
const LINE = { big: 1.1, h1: 1.22, h2: 1.3, h3: 1.35 };

/** Themed text. variant: h1 | h2 | h3 | body | small | tiny | big. tone: muted | faint | brand | up | down | red | green. mono: Martian Mono for numbers. */
export function Txt({ variant = 'body', tone, bold, mono, style, children, ...rest }) {
  const t = useTheme();
  const size = TYPE[variant] || TYPE.body;
  const color = tone ? ({ muted: t.muted, faint: t.faint, brand: t.brandStrong, up: t.up, down: t.down, red: t.red, green: t.green, amber: t.amber, ink: t.brandInk }[tone] || t.text) : t.text;
  return <Text style={[{ fontSize: size, color, fontFamily: family(variant, bold, mono), lineHeight: Math.round(size * (LINE[variant] || 1.45)), letterSpacing: mono || variant === 'big' ? -0.4 : 0 }, style]} {...rest}>{children}</Text>;
}

export const Row = ({ children, gap = 8, wrap, between, align = 'center', style }) => (
  <View style={[{ flexDirection: 'row', alignItems: align, gap, flexWrap: wrap ? 'wrap' : 'nowrap', justifyContent: between ? 'space-between' : 'flex-start' }, style]}>{children}</View>
);

/**
 * Pressable that presses in (scale 0.97, 140 ms ease-out) on the native thread.
 * With Reduce motion on, it only dims slightly.
 */
export function PressScale({ children, style, onPress, disabled, scaleTo = 0.97, ...rest }) {
  const reduce = useReducedMotion();
  const [v] = useState(() => new Animated.Value(1));
  const to = (n) => Animated.timing(v, { toValue: n, duration: MOTION.duration.press, useNativeDriver: true }).start();
  return (
    <Pressable disabled={disabled} onPress={onPress} onPressIn={() => to(reduce ? 0.85 : scaleTo)} onPressOut={() => to(1)} {...rest}>
      {({ pressed }) => (
        <Animated.View style={[style, reduce ? { opacity: v } : { transform: [{ scale: v }] }]}>{typeof children === 'function' ? children({ pressed }) : children}</Animated.View>
      )}
    </Pressable>
  );
}

/** Screen wrapper: safe area, background, scrolling with pull-to-refresh. */
export function Screen({ children, scroll = true, refreshing = false, onRefresh, padded = true, footer, fab = true }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const content = (
    <View style={{ padding: padded ? 16 : 0, paddingTop: padded ? 8 : 0, gap: 16, paddingBottom: 104 }}>{children}</View>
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

export function ChatFab() {
  const t = useTheme();
  return (
    <PressScale accessibilityRole="button" accessibilityLabel={`Ask ${MASCOT_NAME}, the TipidLitro assistant`} onPress={() => router.push('/chat')} scaleTo={0.95}
      style={{ position: 'absolute', right: 16, bottom: 18, backgroundColor: t.brand, borderWidth: 1, borderColor: t.brandEdge, borderRadius: 999, width: 58, height: 58, alignItems: 'center', justifyContent: 'center', boxShadow: t.raise }}>
      <Mascot state="idle" size={44} />
    </PressScale>
  );
}

/** Same header on every screen: back (optional), title + "?" help, subtitle, bell and actions. */
export function PageHeader({ title, subtitle, help, back, actions, bell = true }) {
  const t = useTheme();
  const { user, notifications } = useApp();
  return (
    <View style={{ gap: 4 }}>
      <Row between>
        <Row gap={8} style={{ flex: 1 }}>
          {back ? <Pressable accessibilityRole="button" accessibilityLabel="Back" hitSlop={10} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} style={iconBtn(t)}><Icon name="back" size={24} /></Pressable> : null}
          <Txt variant="h1" numberOfLines={1} style={{ flexShrink: 1 }} accessibilityRole="header">{title}</Txt>
          {help ? <HelpButton helpKey={help} /> : null}
        </Row>
        <Row gap={8}>
          {actions}
          {bell && user ? (
            <Pressable accessibilityRole="button" accessibilityLabel={`Notifications, ${notifications.unread} unread`} onPress={() => router.push('/notifications')} style={iconBtn(t)}>
              <Icon name="bell" />
              {notifications.unread ? <View style={{ position: 'absolute', top: -3, right: -3, backgroundColor: t.red, borderRadius: 99, minWidth: 18, height: 18, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 }}><Text style={{ color: '#fff', fontSize: 11, fontFamily: FONT.bodySemi }}>{notifications.unread}</Text></View> : null}
            </Pressable>
          ) : null}
        </Row>
      </Row>
      {subtitle ? <Txt tone="muted">{subtitle}</Txt> : null}
    </View>
  );
}
export const iconBtn = (t) => ({ width: 44, height: 44, borderRadius: 99, borderWidth: 1, borderColor: t.edge, backgroundColor: t.surface, alignItems: 'center', justifyContent: 'center', boxShadow: t.raiseSm });
export function IconButton({ icon, onPress, label }) {
  const t = useTheme();
  return <PressScale accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={iconBtn(t)} hitSlop={6}><Icon name={icon} /></PressScale>;
}

/** Card. tone: welcome (peach) | flat (data area, no shadow) | well (inset) */
export function Card({ children, style, tone, onPress }) {
  const t = useTheme();
  const look = tone === 'flat'
    ? { backgroundColor: 'transparent', borderWidth: 0, padding: 4 }
    : tone === 'well'
      ? { backgroundColor: t.well, boxShadow: t.inset, borderWidth: 1, borderColor: t.hairline }
      : { backgroundColor: tone === 'welcome' ? t.brandSoft : t.surface, boxShadow: t.raise, borderWidth: 1, borderColor: t.hairline };
  const base = [{ borderRadius: RADII.lg, padding: 16, gap: 10 }, look, style];
  if (onPress) return <PressScale onPress={onPress} accessibilityRole="button" scaleTo={0.985} style={base}>{children}</PressScale>;
  return <View style={base}>{children}</View>;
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
          {collapsible ? <Icon name={open ? 'up' : 'down'} size={18} color={t.faint} /> : null}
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

/** Button: raised with a visible edge; primary is solid orange with dark ink (AA). */
export function Btn({ title, icon, onPress, variant = 'default', small, block, disabled, loading, style }) {
  const t = useTheme();
  const primary = variant === 'primary';
  const ghost = variant === 'ghost';
  const fg = primary ? t.brandInk : variant === 'danger' ? t.red : t.text;
  return (
    <PressScale accessibilityRole="button" accessibilityState={{ disabled: !!(disabled || loading), busy: !!loading }} disabled={disabled || loading} onPress={onPress}
      style={[{
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: small ? 8 : 12, paddingHorizontal: small ? 14 : 18,
        minHeight: 44, borderRadius: small ? 12 : RADII.md, alignSelf: block ? 'stretch' : 'flex-start', opacity: disabled ? 0.5 : 1,
        backgroundColor: primary ? t.brand : ghost ? 'transparent' : t.surface, borderWidth: ghost ? 0 : 1, borderColor: primary ? t.brandEdge : t.edge,
        boxShadow: ghost ? undefined : t.raiseSm,
      }, style]}>
      {loading ? <Mascot state="thinking" size={22} /> : icon ? <Icon name={icon} size={small ? 16 : 18} color={fg} /> : null}
      {title ? <Text style={{ color: fg, fontFamily: primary ? FONT.display : FONT.displaySemi, fontSize: small ? 14 : 15 }}>{title}</Text> : null}
    </PressScale>
  );
}

/** Chip: flat with an edge; selected chips press in with a peach fill. */
export function Chip({ label, on, onPress, onRemove }) {
  const t = useTheme();
  return (
    <PressScale onPress={onPress} accessibilityRole="button" accessibilityState={{ selected: !!on }}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 40, paddingHorizontal: 14, borderRadius: 999, backgroundColor: on ? t.brandSoft : t.surface, borderWidth: 1, borderColor: on ? t.brandEdge : t.hairline, boxShadow: on ? t.insetSm : undefined }}>
      <Text style={{ fontSize: 14, fontFamily: FONT.bodySemi, color: on ? t.brandStrong : t.muted }}>{label}</Text>
      {onRemove ? <Pressable accessibilityLabel={`Remove ${label}`} hitSlop={10} onPress={onRemove}><Icon name="x" size={14} color={t.muted} /></Pressable> : null}
    </PressScale>
  );
}

export function Badge({ label, tone = 'gray' }) {
  const t = useTheme();
  const c = { green: [t.greenSoft, t.green], amber: [t.amberSoft, t.amber], red: [t.redSoft, t.red], blue: [t.well, t.text], brand: [t.brandSoft, t.brandStrong], gray: [t.well, t.muted] }[tone] || [t.well, t.muted];
  return <View style={{ backgroundColor: c[0], borderRadius: 999, paddingHorizontal: 9, paddingVertical: 3, alignSelf: 'flex-start' }}><Text style={{ color: c[1], fontSize: 12.5, fontFamily: FONT.bodySemi }}>{label}</Text></View>;
}

/** ▲ +₱1.20 hike / ▼ −₱0.85 rollback: glyph, number and word (never color alone). */
export function ChangeChip({ value, format = (v) => `${v > 0 ? '+' : v < 0 ? '−' : '±'}₱${Math.abs(v).toFixed(2)}` }) {
  const t = useTheme();
  if (value == null) return null;
  const up = value > 0; const down = value < 0;
  return (
    <View style={{ backgroundColor: up ? t.redSoft : down ? t.greenSoft : t.well, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3, alignSelf: 'flex-start' }}>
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
      <Pressable hitSlop={14} accessibilityRole="button" accessibilityLabel={`What is ${title || 'this'}? ${text}`} onPress={() => setOpen(true)} style={{ width: 20, height: 20, borderRadius: 99, borderWidth: 1, borderColor: t.edge, backgroundColor: t.surface, alignItems: 'center', justifyContent: 'center', marginLeft: 4 }}>
        <Text style={{ fontSize: 11, fontFamily: FONT.display, color: t.muted }}>i</Text>
      </Pressable>
      <Modal transparent visible={open} animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable onPress={() => setOpen(false)} style={{ flex: 1, backgroundColor: t.overlay, justifyContent: 'center', padding: 28 }}>
          <View style={{ backgroundColor: t.bg, borderRadius: RADII.lg, padding: 18, gap: 6, boxShadow: t.raiseLg }}>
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
      <Pressable hitSlop={10} accessibilityRole="button" accessibilityLabel={`Help: ${h.title}`} onPress={() => setOpen(true)} style={{ width: 30, height: 30, borderRadius: 99, borderWidth: 1, borderColor: t.edge, backgroundColor: t.surface, alignItems: 'center', justifyContent: 'center', boxShadow: t.raiseSm }}>
        <Text style={{ color: t.muted, fontFamily: FONT.display, fontSize: 15 }}>?</Text>
      </Pressable>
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

/** Bottom sheet modal. */
export function Sheet({ visible, onClose, title, children, scroll = true }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <Modal transparent visible={visible} animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <Pressable accessibilityLabel="Close" onPress={onClose} style={{ flex: 1, backgroundColor: t.overlay }} />
        <View style={{ backgroundColor: t.bg, borderTopLeftRadius: RADII.lg, borderTopRightRadius: RADII.lg, maxHeight: '88%', paddingBottom: insets.bottom + 12, boxShadow: t.raiseLg }}>
          <View style={{ alignItems: 'center', paddingTop: 8 }}><View style={{ width: 44, height: 5, borderRadius: 99, backgroundColor: t.edge, opacity: 0.7 }} /></View>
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

/** Tabs: a well with a raised thumb on the selected tab (pills wraps less tightly). items: [[key, label]] */
export function Tabs({ items, value, onChange, pills }) {
  const t = useTheme();
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }}
      contentContainerStyle={{ gap: 2, padding: 4, borderRadius: pills ? RADII.md : 999, backgroundColor: t.well, boxShadow: t.insetSm }}>
      {items.map(([k, label]) => {
        const on = k === value;
        return (
          <Pressable key={k} onPress={() => onChange(k)} accessibilityRole="tab" accessibilityState={{ selected: on }}
            style={{ minHeight: 40, justifyContent: 'center', paddingHorizontal: 15, borderRadius: 999, backgroundColor: on ? t.surface : 'transparent', boxShadow: on ? t.raiseSm : undefined }}>
            <Text style={{ fontFamily: FONT.bodySemi, fontSize: 14, color: on ? t.brandStrong : t.muted }}>{label}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

/** Segmented control. items: [[key, label]] */
export function Seg({ items, value, onChange }) {
  const t = useTheme();
  return (
    <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', backgroundColor: t.well, borderWidth: 1, borderColor: t.hairline, borderRadius: 999, padding: 3, alignSelf: 'flex-start', boxShadow: t.insetSm }}>
      {items.map(([k, label]) => (
        <Pressable key={k} onPress={() => onChange(k)} accessibilityRole="radio" accessibilityState={{ checked: k === value }}
          style={{ minHeight: 38, justifyContent: 'center', paddingHorizontal: 14, borderRadius: 999, backgroundColor: k === value ? t.surface : 'transparent', boxShadow: k === value ? t.raiseSm : undefined }}>
          <Text style={{ fontFamily: FONT.bodySemi, fontSize: 14, color: k === value ? t.brandStrong : t.muted }}>{label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

export function Kpi({ label, value, sub, tone, icon, tip }) {
  const t = useTheme();
  const color = { good: t.green, warn: t.amber, bad: t.red }[tone] || t.text;
  return (
    <View style={{ flexGrow: 1, flexBasis: '46%', backgroundColor: t.surface, borderRadius: RADIUS, borderWidth: 1, borderColor: t.hairline, padding: 12, gap: 2, boxShadow: t.raiseSm }}>
      <Row gap={5}>{icon ? <Icon name={icon} size={14} color={t.brandStrong} /> : null}<Txt variant="tiny" tone="muted" bold style={{ flexShrink: 1 }}>{label}</Txt>{tip ? <Tip text={tip} title={label} /> : null}</Row>
      <Text style={{ fontSize: 20, fontFamily: FONT.monoSemi, letterSpacing: -0.5, color }} numberOfLines={1} adjustsFontSizeToFit>{value}</Text>
      {sub ? <Txt variant="tiny" tone="faint">{sub}</Txt> : null}
    </View>
  );
}
export const KpiGrid = ({ children }) => <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>{children}</View>;

/** Soft tile with a label, a Martian Mono value and an optional line under it. */
export function Stat({ k, v, s }) {
  const t = useTheme();
  return (
    <View style={{ flexGrow: 1, flexBasis: '46%', backgroundColor: t.surface, borderRadius: RADIUS, borderWidth: 1, borderColor: t.hairline, padding: 11, boxShadow: t.raiseSm }}>
      <Txt variant="tiny" tone="muted" bold>{k}</Txt>
      <Txt mono bold style={{ fontSize: 16, lineHeight: 22 }}>{v}</Txt>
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
    <View style={{ flexDirection: 'row', gap: 10, backgroundColor: bg, borderRadius: RADII.md, padding: 12, alignItems: 'flex-start' }}>
      <Icon name={level === 'info' || level === 'ok' ? 'info' : 'alert'} size={18} color={ic} />
      <View style={{ flex: 1, gap: 6 }}>{text ? <Txt variant="small">{text}</Txt> : null}{children}</View>
      {action}
    </View>
  );
}

// Older screens passed an emoji; each maps to the matching illustration.
const EMOJI_ART = { '⛽': 'empty-prices', '🗺️': 'empty-trips', '📉': 'empty-prices', '🔒': 'locked', '🚗': 'empty-garage', '🏍️': 'empty-garage', '💬': 'empty-news', '📰': 'empty-news', '🔔': 'empty-alerts', '📍': 'empty-stations' };
/** Empty state: illustration, optional mascot, title, one line of guidance, optional action. */
export function Empty({ art, icon, mascot, title, text, action }) {
  const name = art || EMOJI_ART[icon] || 'empty-prices';
  return (
    <View style={{ alignItems: 'center', padding: 20, gap: 6 }}>
      <Illustration name={name} width={180} />
      {mascot ? <Mascot state={mascot} size={52} /> : null}
      <Txt variant="h3" style={{ textAlign: 'center' }}>{title}</Txt>
      {text ? <Txt tone="muted" variant="small" style={{ textAlign: 'center', maxWidth: 320 }}>{text}</Txt> : null}
      {action}
    </View>
  );
}

/** Loading: the mascot "thinking" next to a short line (no spinner). */
export function Loading({ text = 'Loading…' }) {
  return <Row style={{ padding: 16 }} accessibilityRole="progressbar" accessibilityLabel={text}><Mascot state="thinking" size={44} /><Txt tone="muted" style={{ flex: 1 }}>{text}</Txt></Row>;
}

/** Placeholder block while content loads (a soft well). */
export function Skeleton({ width = '100%', height = 16, style }) {
  const t = useTheme();
  return <View style={[{ width, height, borderRadius: 8, backgroundColor: t.well }, style]} />;
}

export function Field({ label, tip, children, style }) {
  return (
    <View style={[{ gap: 6, flexGrow: 1, flexBasis: 0, minWidth: 100 }, style]}>
      <Row gap={0}><Txt variant="small" tone="muted" bold>{label}</Txt>{tip ? <Tip text={tip} title={label} /> : null}</Row>
      {children}
    </View>
  );
}

/** Text input as an inset well with a visible edge; the edge turns orange on focus. */
export function Input(props) {
  const t = useTheme();
  const [focus, setFocus] = useState(false);
  return (
    <TextInput placeholderTextColor={t.faint} {...props}
      onFocus={(e) => { setFocus(true); props.onFocus?.(e); }} onBlur={(e) => { setFocus(false); props.onBlur?.(e); }}
      style={[{ borderWidth: focus ? 2 : 1, borderColor: focus ? t.focus : t.edge, borderRadius: RADIUS_SM, paddingHorizontal: focus ? 11 : 12, paddingVertical: 10, minHeight: 44, color: t.text, backgroundColor: t.well, fontSize: 16, fontFamily: FONT.body, boxShadow: t.insetSm }, props.multiline ? { minHeight: 110, textAlignVertical: 'top' } : null, props.style]} />
  );
}

/**
 * Picker that opens a sheet. options: [{ value, label, sub? }] or groups: [{ title, options }].
 */
export function Select({ value, options, groups, onChange, placeholder = 'Choose…', title = 'Choose', style, testID }) {
  const t = useTheme();
  const [open, setOpen] = useState(false);
  const all = groups ? groups.flatMap((g) => g.options) : options || [];
  const current = all.find((o) => String(o.value) === String(value));
  const renderOption = (o) => (
    <Pressable key={String(o.value)} accessibilityRole="radio" accessibilityState={{ checked: String(o.value) === String(value) }} onPress={() => { setOpen(false); onChange(o.value); }} style={{ minHeight: 44, paddingVertical: 10, paddingHorizontal: 12, borderRadius: RADIUS_SM, backgroundColor: String(o.value) === String(value) ? t.brandSoft : 'transparent' }}>
      <Row between><Txt style={{ flex: 1 }} bold={String(o.value) === String(value)}>{o.label}</Txt>{String(o.value) === String(value) ? <Icon name="check" color={t.brandStrong} /> : null}</Row>
      {o.sub ? <Txt variant="small" tone="muted">{o.sub}</Txt> : null}
    </Pressable>
  );
  return (
    <>
      <Pressable testID={testID} accessibilityRole="button" accessibilityLabel={`${title}: ${current?.label || placeholder}`} onPress={() => setOpen(true)} style={[{ borderWidth: 1, borderColor: t.edge, borderRadius: RADIUS_SM, paddingHorizontal: 12, minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: t.well, boxShadow: t.insetSm }, style]}>
        <Txt numberOfLines={1} style={{ flex: 1 }} tone={current ? undefined : 'faint'}>{current?.label || placeholder}</Txt>
        <Icon name="down" color={t.muted} />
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
    <Row between style={{ minHeight: 44 }}>
      <View style={{ flex: 1 }}><Txt>{label}</Txt>{sub ? <Txt variant="small" tone="muted">{sub}</Txt> : null}</View>
      <Switch accessibilityLabel={label} value={value} onValueChange={onChange} trackColor={{ true: t.brand, false: t.well }} thumbColor={t.dark ? '#F5EBE1' : '#FFF8F1'} ios_backgroundColor={t.well} />
    </Row>
  );
}

export const Divider = () => { const t = useTheme(); return <View style={{ height: 1, backgroundColor: t.hairline, marginVertical: 2 }} />; };

/** Horizontally scrollable table (flat). columns: [{ key, label, align, width, render? }] */
export function Table({ columns, rows, onRowPress, selectedIndex }) {
  const t = useTheme();
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ borderWidth: 1, borderColor: t.hairline, borderRadius: RADIUS_SM, backgroundColor: t.bg }}>
      <View>
        <View style={{ flexDirection: 'row', borderBottomWidth: 1, borderColor: t.edge }}>
          {columns.map((c) => <Text key={c.key} style={{ width: c.width || 90, padding: 9, fontSize: 12.5, fontFamily: FONT.bodySemi, color: t.muted, textAlign: c.align || 'right' }}>{c.label}</Text>)}
        </View>
        {rows.map((r, i) => (
          <Pressable key={i} onPress={onRowPress ? () => onRowPress(r, i) : undefined} accessibilityRole={onRowPress ? 'button' : undefined} style={{ flexDirection: 'row', minHeight: 40, borderBottomWidth: i === rows.length - 1 ? 0 : 1, borderColor: t.hairline, backgroundColor: i === selectedIndex ? t.brandSoft : 'transparent' }}>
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
    <View style={{ height: 14, borderRadius: 99, overflow: 'hidden', flexDirection: 'row', backgroundColor: t.well, boxShadow: t.insetSm }}>
      <View style={{ width: `${total ? (up / total) * 100 : 50}%`, backgroundColor: t.up }} />
      <View style={{ flex: 1, backgroundColor: t.down }} />
    </View>
  );
}

export function StepLabel({ n, children }) {
  const t = useTheme();
  return (
    <Row gap={10}>
      <View style={{ width: 26, height: 26, borderRadius: 99, backgroundColor: t.well, boxShadow: t.insetSm, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: t.brandStrong, fontFamily: FONT.display, fontSize: 12.5 }}>{n}</Text></View>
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
      Animated.timing(anim, { toValue: 1, duration: MOTION.duration.base, useNativeDriver: true }).start();
      timer = setTimeout(() => Animated.timing(anim, { toValue: 0, duration: MOTION.duration.fast, useNativeDriver: true }).start(() => setMsg(null)), 2800);
    };
    toastListeners.add(fn);
    return () => { toastListeners.delete(fn); clearTimeout(timer); };
  }, [anim]);
  if (!msg) return null;
  const translateY = reduce ? 0 : anim.interpolate({ inputRange: [0, 1], outputRange: [10, 0] });
  return (
    <Animated.View pointerEvents="none" accessibilityLiveRegion="polite" style={{ position: 'absolute', left: 16, right: 16, bottom: insets.bottom + 84, alignItems: 'center', opacity: anim, transform: [{ translateY }] }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: msg.tone === 'error' ? t.red : t.text, borderRadius: 999, paddingVertical: 10, paddingHorizontal: 16, boxShadow: t.float }}>
        {msg.mascot ? <Mascot state={msg.mascot} size={26} /> : null}
        <Text style={{ color: msg.tone === 'error' ? '#fff' : t.bg, fontFamily: FONT.bodySemi, fontSize: 14 }}>{msg.message}</Text>
      </View>
    </Animated.View>
  );
}
