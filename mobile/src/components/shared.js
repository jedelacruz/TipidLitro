// Feature components used on several screens: place picker, price strip + "new from DOE"
// banner, sign-in sheet, "Open in…" navigation sheet, departure time picker.
import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { api, prefs } from '../lib/api';
import { useApp } from '../lib/app-context';
import { fmt } from '../lib/format';
import { coordinatesText, copyText, navApps, openUrl, shareGpx } from '../lib/nav';
import { FONT, useTheme } from '../lib/theme';
import { Mascot } from './media';
import { AlertBox, Btn, Chip, Icon, Input, Row, SectionTitle, Sheet, Txt } from './ui';

/** Search a place (Photon via the server), use GPS, or pick a saved place. onPick({ lat, lng, label }) */
export function PlacePicker({ visible, onClose, onPick, title = 'Choose a place', bias }) {
  const t = useTheme();
  const { locate } = useApp();
  const [q, setQ] = useState('');
  const [items, setItems] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [places, setPlaces] = useState([]);
  const timer = useRef(null);
  useEffect(() => { if (visible) { setQ(''); setItems([]); setError(null); prefs.get('places', []).then(setPlaces); } }, [visible]);
  const search = (text) => {
    setQ(text);
    clearTimeout(timer.current);
    if (text.trim().length < 2) { setItems([]); return; }
    timer.current = setTimeout(async () => {
      setBusy(true); setError(null);
      try { setItems(await api(`/geocode/search?q=${encodeURIComponent(text.trim())}${bias ? `&lat=${bias.lat}&lng=${bias.lng}` : ''}`)); } catch (e) { setError(e.message); }
      setBusy(false);
    }, 300);
  };
  const pick = (p) => { onPick(p); onClose(); };
  return (
    <Sheet visible={visible} onClose={onClose} title={title}>
      <Input autoFocus value={q} onChangeText={search} placeholder="Search a place, e.g. SM North EDSA" returnKeyType="search" />
      <Pressable onPress={async () => { try { const loc = await locate(); const r = await api(`/geocode/reverse?lat=${loc.lat}&lng=${loc.lng}`).catch(() => null); pick({ ...loc, label: r?.label || 'My location' }); } catch (e) { setError(e.message); } }}
        style={{ flexDirection: 'row', gap: 10, alignItems: 'center', paddingVertical: 10 }}>
        <Icon name="locate" color={t.brandStrong} /><Txt bold tone="brand">Use my current location</Txt>
      </Pressable>
      {error ? <AlertBox level="danger" text={error} /> : null}
      {busy ? <ActivityIndicator color={t.brand} /> : null}
      {items.map((p, i) => (
        <Pressable key={i} onPress={() => pick({ lat: p.lat, lng: p.lng, label: p.label })} style={{ paddingVertical: 10, borderBottomWidth: 1, borderColor: t.hairline }}>
          <Txt bold>{p.name || p.label}</Txt><Txt variant="small" tone="muted">{p.label}</Txt>
        </Pressable>
      ))}
      {!q && places.length ? <><SectionTitle>Saved places</SectionTitle><Row wrap gap={6}>{places.map((pl) => <Chip key={pl.name} label={pl.name} onPress={() => pick({ lat: pl.lat, lng: pl.lng, label: pl.label })} />)}</Row></> : null}
    </Sheet>
  );
}

/** Compact ticker with this week's NCR prices and the latest adjustment (the web's price bar). */
export function PriceStrip() {
  const t = useTheme();
  const { status } = useApp();
  const [sum, setSum] = useState(null);
  useEffect(() => { api('/prices/summary').then(setSum).catch(() => {}); }, [status?.doe?.latestNcrWeek]);
  const ncr = sum?.regions?.find((r) => r.region === 'NCR');
  if (!ncr?.weekStart) return null;
  const adj = sum.latestAdjustment;
  const pick = (k) => ncr.products.find((p) => p.product === k);
  return (
    <Pressable onPress={() => router.navigate('/prices')} style={{ backgroundColor: t.surface2, borderRadius: 12, borderWidth: 1, borderColor: t.hairline, padding: 10, gap: 4 }}>
      <Row between><Row gap={6}><Icon name="fuel" size={15} color={t.brandStrong} /><Txt variant="small" bold>NCR · week of {fmt.week(ncr.weekStart, ncr.weekEnd)}</Txt></Row>{sum._offline ? <Txt variant="tiny" tone="amber" bold>OFFLINE</Txt> : <Icon name="right" size={16} color={t.faint} />}</Row>
      <Row wrap gap={12}>
        {['RON91', 'RON95', 'DIESEL'].map((k) => pick(k) ? <Txt key={k} variant="small" tone="muted">{k === 'DIESEL' ? 'Diesel' : k} <Txt variant="small" bold>{fmt.peso(pick(k).common)}</Txt></Txt> : null)}
        {adj ? <Txt variant="small" tone="muted">Adj {fmt.date(adj.weekStart, { year: false })}: <Txt variant="small" bold tone={adj.GASOLINE > 0 ? 'up' : 'down'}>Gas {fmt.signedPeso(adj.GASOLINE)}</Txt> · <Txt variant="small" bold tone={adj.DIESEL > 0 ? 'up' : 'down'}>Diesel {fmt.signedPeso(adj.DIESEL)}</Txt></Txt> : null}
      </Row>
    </Pressable>
  );
}

/** "New from DOE" banner for returning users (same rule as the web). */
export function UpdateBanner() {
  const { status } = useApp();
  const [show, setShow] = useState(null);
  useEffect(() => {
    if (!status?.doe) return;
    const key = `${status.doe.latestNcrWeek || ''}|${status.doe.latestAdjustment || ''}`;
    prefs.get('seenData', null).then((seen) => {
      if (seen === null) { prefs.set('seenData', key); return; }
      if (seen !== key) setShow(key);
    });
  }, [status]);
  if (!show) return null;
  const dismiss = () => { prefs.set('seenData', show); setShow(null); };
  return (
    <AlertBox level="ok" text={`New from DOE: prices for the week of ${fmt.date(status.doe.latestNcrWeek)}${status.doe.latestAdjustment ? ` and the ${fmt.date(status.doe.latestAdjustment, { year: false })} adjustment` : ''}.`}>
      <Row gap={6}><Btn small variant="primary" title="See prices" onPress={() => { dismiss(); router.navigate('/prices'); }} /><Btn small variant="ghost" title="Dismiss" onPress={dismiss} /></Row>
    </AlertBox>
  );
}

/**
 * Sign in / create account: a full screen (same layout as the website's #/signin and #/signup), opened by
 * requireAuth() from anywhere. Orange header where Litro greets you, then the form with visible labels,
 * a show/hide password toggle, checks when you leave a field, and API errors explained inline.
 */
const BENEFITS = [['car', 'My Garage', 'Your vehicles with your own km/L and tank size.'], ['bell', 'Price alerts', 'A notification when DOE prices cross your limit.'], ['save', 'Saved trips', 'Reprice your usual trips with this week\'s prices.']];
function friendlyAuthError(e, mode) {
  if (e.offline) return e.message;
  if (e.status === 401) return 'That email and password don\'t match an account. Check them and try again, or create an account.';
  if (e.status === 409) return 'There\'s already an account with this email. Sign in instead.';
  if (e.status === 429) return 'Too many tries in a short time. Wait a few minutes, then try again.';
  if (e.status === 400) return e.message;
  return `${mode === 'register' ? 'Creating your account' : 'Signing in'} didn't work this time (${e.message}). Try again in a moment.`;
}
export function AuthSheet() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { authOpen, closeAuth, signIn } = useApp();
  const [mode, setMode] = useState('login');
  const [name, setName] = useState(''); const [email, setEmail] = useState(''); const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false); const [error, setError] = useState(null);
  const [errs, setErrs] = useState({});
  useEffect(() => { if (authOpen) { setError(null); setPassword(''); setErrs({}); } }, [authOpen]);
  const register = mode === 'register';
  const rules = {
    name: () => (register && !name.trim() ? 'Enter your name.' : ''),
    email: () => (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ? 'Enter an email like you@example.com.' : ''),
    password: () => (!password ? 'Enter your password.' : register && password.length < 8 ? 'Use at least 8 characters.' : ''),
  };
  const check = (k) => { const m = rules[k](); setErrs((cur) => ({ ...cur, [k]: m })); return !m; };
  const submit = async () => {
    const ok = ['name', 'email', 'password'].map(check).every(Boolean);
    if (!ok) return;
    setBusy(true); setError(null);
    try { await signIn({ mode, name: name.trim(), email: email.trim(), password }); } catch (e) { setError(friendlyAuthError(e, mode)); }
    setBusy(false);
  };
  const field = (k, label, input, hint) => (
    <View style={{ gap: 6 }}>
      <Txt variant="small" bold>{label}</Txt>
      {input}
      {errs[k] ? <Txt variant="small" tone="red">{errs[k]}</Txt> : hint ? <Txt variant="tiny" tone="faint">{hint}</Txt> : null}
    </View>
  );
  return (
    <Modal visible={authOpen} animationType="slide" onRequestClose={closeAuth}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: t.bg }}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1, paddingBottom: insets.bottom + 24 }}>
          <View style={{ backgroundColor: '#FF681F', paddingTop: insets.top + 6, paddingHorizontal: 20, paddingBottom: 46, overflow: 'hidden' }}>
            <Row between>
              <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={closeAuth} hitSlop={10} style={{ width: 44, height: 44, borderRadius: 99, backgroundColor: 'rgba(255,255,255,0.9)', alignItems: 'center', justifyContent: 'center' }}><Icon name="x" color="#111111" /></Pressable>
            </Row>
            <Row gap={8} align="flex-end" style={{ marginTop: 4 }}>
              <Text style={{ flex: 1, fontFamily: FONT.displayBlack, fontSize: 28, lineHeight: 31, color: '#004B4B', letterSpacing: -0.6 }}>{register ? 'Your trips, vehicles and alerts in one place.' : 'Welcome back.'}</Text>
              <Mascot state={register ? 'happy' : 'wave'} size={112} motion="rock" />
            </Row>
            <View style={{ position: 'absolute', left: -40, right: -40, bottom: -170, height: 210, borderRadius: 999, backgroundColor: t.bg }} />
          </View>
          <View style={{ paddingHorizontal: 20, gap: 14 }}>
            <Txt variant="h1" style={{ fontFamily: FONT.displayBlack, fontSize: 32, lineHeight: 36 }} accessibilityRole="header">{register ? 'Create account' : 'Sign in'}</Txt>
            <Txt tone="muted">{register ? 'Free. Only your name, email and a password. The same account works on the website.' : 'Use the email and password you signed up with (website or app).'}</Txt>
            {register ? field('name', 'Your name', <Input value={name} onChangeText={(v) => { setName(v); if (errs.name) check('name'); }} onBlur={() => name && check('name')} autoComplete="name" textContentType="name" />) : null}
            {field('email', 'Email', <Input value={email} onChangeText={(v) => { setEmail(v); if (errs.email) check('email'); }} onBlur={() => email && check('email')} autoCapitalize="none" keyboardType="email-address" autoComplete="email" textContentType="emailAddress" />)}
            {field('password', 'Password', (
              <View>
                <Input value={password} onChangeText={(v) => { setPassword(v); if (errs.password) check('password'); }} onBlur={() => password && check('password')} secureTextEntry={!show}
                  autoComplete={register ? 'new-password' : 'password'} textContentType={register ? 'newPassword' : 'password'} style={{ paddingRight: 56 }} />
                <Pressable accessibilityRole="button" accessibilityLabel={show ? 'Hide password' : 'Show password'} onPress={() => setShow(!show)} hitSlop={8} style={{ position: 'absolute', right: 6, top: 2, width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
                  <Icon name={show ? 'eyeoff' : 'eye'} color={t.muted} />
                </Pressable>
              </View>
            ), register ? 'At least 8 characters.' : null)}
            {error ? <AlertBox level="danger" text={error} /> : null}
            <Btn title={register ? 'Create account' : 'Sign in'} variant="primary" block loading={busy} onPress={submit} />
            <Pressable accessibilityRole="button" onPress={() => { setMode(register ? 'login' : 'register'); setErrs({}); setError(null); }} style={{ minHeight: 44, alignItems: 'center', justifyContent: 'center' }}>
              <Txt variant="small" tone="muted">{register ? 'Have an account? ' : 'New to TipidLitro? '}<Txt variant="small" tone="brand" bold>{register ? 'Sign in' : 'Create an account'}</Txt></Txt>
            </Pressable>
            {register ? <Txt variant="tiny" tone="faint" style={{ textAlign: 'center' }}>The first account becomes the admin.</Txt> : null}
            <View style={{ gap: 10, marginTop: 6 }}>
              {BENEFITS.map(([ic, title, text]) => (
                <Row key={title} gap={12} align="flex-start">
                  <View style={{ width: 34, height: 34, borderRadius: 10, backgroundColor: t.teal, alignItems: 'center', justifyContent: 'center' }}><Icon name={ic} size={18} color={t.onTeal} /></View>
                  <View style={{ flex: 1 }}><Txt bold>{title}</Txt><Txt variant="small" tone="muted">{text}</Txt></View>
                </Row>
              ))}
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

/** Navigation apps + copy coordinates + GPX. */
export function OpenInSheet({ visible, onClose, points, twoWheeler, gpx }) {
  const t = useTheme();
  if (!points?.length) return null;
  const apps = navApps(points, { twoWheeler });
  return (
    <Sheet visible={visible} onClose={onClose} title="Open in…">
      {apps.map((a) => (
        <Pressable key={a.key} onPress={() => { onClose(); prefs.set('navApp', a.key); openUrl(a.url); }} style={{ flexDirection: 'row', gap: 12, alignItems: 'center', paddingVertical: 10 }}>
          <View style={{ width: 34, height: 34, borderRadius: 8, backgroundColor: a.color, alignItems: 'center', justifyContent: 'center' }}><Txt bold style={{ color: '#fff' }}>{a.short || ''}</Txt></View>
          <View style={{ flex: 1 }}><Txt bold>{a.name}</Txt><Txt variant="small" tone="muted">{a.note}</Txt></View>
          <Icon name="external" color={t.faint} />
        </Pressable>
      ))}
      <Pressable onPress={async () => { await copyText(coordinatesText(points)); onClose(); }} style={{ flexDirection: 'row', gap: 12, alignItems: 'center', paddingVertical: 10 }}>
        <View style={{ width: 34, height: 34, borderRadius: 8, backgroundColor: t.muted, alignItems: 'center', justifyContent: 'center' }}><Icon name="copy" color="#fff" /></View>
        <View style={{ flex: 1 }}><Txt bold>Copy coordinates</Txt><Txt variant="small" tone="muted">Paste into any app or chat</Txt></View>
      </Pressable>
      {gpx ? (
        <Pressable onPress={async () => { onClose(); await shareGpx(gpx.name, points, gpx.geometry); }} style={{ flexDirection: 'row', gap: 12, alignItems: 'center', paddingVertical: 10 }}>
          <View style={{ width: 34, height: 34, borderRadius: 8, backgroundColor: t.brandStrong, alignItems: 'center', justifyContent: 'center' }}><Txt variant="tiny" bold style={{ color: '#fff' }}>GPX</Txt></View>
          <View style={{ flex: 1 }}><Txt bold>Share GPX file</Txt><Txt variant="small" tone="muted">OsmAnd, Organic Maps, Garmin…</Txt></View>
        </Pressable>
      ) : null}
    </Sheet>
  );
}

/** Departure time: "Now" or a picked date/time. value: Date | null */
export function DepartureField({ value, onChange }) {
  const [iosOpen, setIosOpen] = useState(false);
  const [draft, setDraft] = useState(new Date());
  const open = () => {
    const start = value || new Date();
    if (Platform.OS === 'android') {
      // Android has separate date and time dialogs.
      DateTimePickerAndroid.open({
        value: start, mode: 'date',
        onValueChange: (_e, d) => {
          DateTimePickerAndroid.open({ value: d, mode: 'time', is24Hour: false, onValueChange: (_e2, d2) => onChange(d2) });
        },
      });
    } else { setDraft(start); setIosOpen(true); }
  };
  const label = value ? `${fmt.date(new Date(value.getTime() + 8 * 3600e3).toISOString(), { weekday: 'short', year: false })}, ${value.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}` : 'Now';
  return (
    <>
      <Row gap={6}>
        <Chip label="Now" on={!value} onPress={() => onChange(null)} />
        <Chip label={value ? label : 'Pick a time'} on={Boolean(value)} onPress={open} />
      </Row>
      {Platform.OS === 'ios' ? (
        <Sheet visible={iosOpen} onClose={() => setIosOpen(false)} title="Leaving at" scroll={false}>
          <DateTimePicker value={draft} mode="datetime" display="spinner" onValueChange={(_e, d) => setDraft(d)} />
          <Btn title="Use this time" variant="primary" block onPress={() => { onChange(draft); setIosOpen(false); }} />
        </Sheet>
      ) : null}
    </>
  );
}

/** A calendar date as 'YYYY-MM-DD' (fuel log). */
export function DateField({ value, onChange }) {
  const t = useTheme();
  const [iosOpen, setIosOpen] = useState(false);
  const [draft, setDraft] = useState(new Date());
  const asDate = () => (value ? new Date(`${value}T12:00:00`) : new Date());
  const toIso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const open = () => {
    if (Platform.OS === 'android') DateTimePickerAndroid.open({ value: asDate(), mode: 'date', maximumDate: new Date(), onValueChange: (_e, d) => onChange(toIso(d)) });
    else { setDraft(asDate()); setIosOpen(true); }
  };
  return (
    <>
      <Pressable onPress={open} style={{ borderWidth: 1, borderColor: t.hairline, borderRadius: 9, paddingHorizontal: 12, minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: t.surface }}>
        <Txt>{value ? fmt.date(value) : 'Today'}</Txt><Icon name="calendar" color={t.faint} />
      </Pressable>
      {Platform.OS === 'ios' ? (
        <Sheet visible={iosOpen} onClose={() => setIosOpen(false)} title="Date" scroll={false}>
          <DateTimePicker value={draft} mode="date" display="inline" maximumDate={new Date()} onValueChange={(_e, d) => setDraft(d)} />
          <Btn title="Use this date" variant="primary" block onPress={() => { onChange(toIso(draft)); setIosOpen(false); }} />
        </Sheet>
      ) : null}
    </>
  );
}
