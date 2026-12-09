// Nearby stations (port of public/js/views/stations.js): OpenStreetMap stations with DOE brand price
// ranges, community reports, and the real cost of driving to each one (fill-up + detour fuel).
import { BrandBadge } from '../../components/media';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Circle, Marker, MapView } from '../../components/map';
import { OpenInSheet, PlacePicker } from '../../components/shared';
import {
  AlertBox, Badge, Btn, Card, Chip, Empty, Field, Icon, Input, Loading, PageHeader, Row, Screen, Seg, Select, Sheet, Term, Txt, toast,
} from '../../components/ui';
import { api, prefs } from '../../lib/api';
import { useApp } from '../../lib/app-context';
import { fmt, FUEL_PRODUCTS, PRODUCT_LABELS } from '../../lib/format';
import { FONT, useTheme } from '../../lib/theme';

const CUBAO = { lat: 14.6199, lng: 121.0509, label: 'Cubao, Quezon City' };
const RADII = [[1000, '1 km'], [3000, '3 km'], [5000, '5 km'], [10000, '10 km'], [15000, '15 km']];
// Pin colors by place in the price range in view: green cheapest third, yellow middle, red priciest.
const BANDS = { low: ['#1C7430', '#FFFFFF'], mid: ['#FFC857', '#111111'], high: ['#C0281C', '#FFFFFF'] };
const deltaFor = (radius) => (radius / 1000 / 111) * 2.8;

export default function Stations() {
  const t = useTheme();
  const { presets, location, locate, requireAuth } = useApp();
  const mapRef = useRef(null);
  const [center, setCenter] = useState(location || CUBAO);
  const [product, setProduct] = useState('RON91');
  const [radius, setRadius] = useState(3000);
  const [liters, setLiters] = useState('30');
  const [kmpl, setKmpl] = useState('12');
  const [twoWheel, setTwoWheel] = useState(false);
  const [sort, setSort] = useState('distance'); // nearest first by default
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState(false);
  const [fillOpen, setFillOpen] = useState(false);
  const [openIn, setOpenIn] = useState(null);
  const [report, setReport] = useState(null);
  const [tracks, setTracks] = useState(true);
  const [view, setView] = useState('list'); // list | map (saved per device)
  const [mapStyle, setMapStyle] = useState('street'); // street (default) | satellite
  useEffect(() => { prefs.get('stationsView', 'list').then(setView).catch(() => {}); }, []);

  // Defaults follow the vehicle chosen in the planner.
  useEffect(() => {
    (async () => {
      const key = await prefs.get('vehicleKey', 'preset:honda-click-125');
      const p = presets.find((x) => `preset:${x.slug}` === key);
      const two = p ? ['motorcycle', 'tricycle'].includes(p.category) : true;
      setTwoWheel(two);
      setLiters(two ? '4' : '30');
      if (p) { setKmpl(String(Math.round(((p.kmpl_city + p.kmpl_highway) / 2) * 10) / 10)); if (p.product !== 'ELECTRICITY') setProduct(p.product); } else setKmpl('45');
    })();
  }, [presets]);

  const load = useCallback(async () => {
    setBusy(true); setError(null);
    try {
      const d = await api(`/stations?lat=${center.lat}&lng=${center.lng}&radius=${radius}&product=${product}`);
      setData(d); setTracks(true); setTimeout(() => setTracks(false), 800);
    } catch (e) { setError(e.message); }
    setBusy(false);
  }, [center, radius, product]);
  useEffect(() => { load(); }, [load]);
  useEffect(() => { mapRef.current?.animateToRegion({ latitude: center.lat, longitude: center.lng, latitudeDelta: deltaFor(radius), longitudeDelta: deltaFor(radius) }); }, [center, radius]);

  const rows = useMemo(() => {
    if (!data) return [];
    const fallback = data.areaPrice?.price ?? null;
    const L = Number(liters) || 0; const k = Number(kmpl) || 1;
    return data.stations.map((s) => {
      const price = s.bestPrice ?? fallback;
      const detourKm = s.distanceKm * 2 * 1.3;
      const detourCost = price != null ? (detourKm / k) * price : null;
      return { ...s, price, basis: s.community ? 'community' : s.doeMid != null ? 'doe' : 'area', detourKm, detourCost, total: price != null ? L * price + detourCost : null };
    });
  }, [data, liters, kmpl]);
  const sorted = useMemo(() => [...rows].sort((a, b) => (sort === 'distance' ? a.distanceKm - b.distanceKm : (a.total ?? 1e9) - (b.total ?? 1e9))), [rows, sort]);
  // Nearest and best value do not depend on how the list is sorted.
  const nearest = rows.reduce((a, r) => (!a || r.distanceKm < a.distanceKm ? r : a), null);
  const best = rows.reduce((a, r) => (r.total != null && (!a || r.total < a.total) ? r : a), null);
  const sel = rows.find((r) => r.osmId === selected);
  // Price bands for pins and the "cheapest third" green price on cards.
  const priced = rows.map((r) => r.price).filter((x) => x != null).sort((x, y) => x - y);
  const lo = priced[0]; const hi = priced[priced.length - 1];
  const band = (price) => { if (price == null || !(hi - lo >= 0.01)) return 'low'; const f = (price - lo) / (hi - lo); return f < 0.34 ? 'low' : f < 0.67 ? 'mid' : 'high'; };
  const cheapCut = priced.length > 2 ? priced[Math.floor((priced.length - 1) / 3)] : null;
  const cheap = (price) => cheapCut != null && price != null && price <= cheapCut;

  const useMine = async () => { try { const loc = await locate(); setCenter({ ...loc, label: 'Your location' }); } catch (e) { toast(e.message, 'error'); } };
  const focus = (s) => { setSelected(s.osmId); mapRef.current?.animateToRegion({ latitude: s.lat, longitude: s.lng, latitudeDelta: 0.012, longitudeDelta: 0.012 }); };
  const startReport = async (s) => { if (!(await requireAuth())) return; setReport({ station: s, product, price: '', note: '' }); };
  const submitReport = async () => {
    try {
      await api(`/stations/${report.station.osmId}/report`, { method: 'POST', body: { product: report.product, price: Number(report.price), note: report.note } });
      setReport(null); toast('Thanks! Price reported.'); load();
    } catch (e) { toast(e.message, 'error'); }
  };

  const a = data?.areaPrice;
  return (
    <Screen onRefresh={load} refreshing={false}>
      <PageHeader title="Nearby stations" help="stations" subtitle="The station that is really cheapest: the fill-up plus the fuel to get there and back." />
      <Seg block value={view} onChange={(v) => { setView(v); prefs.set('stationsView', v); }} items={[['list', 'List', 'list'], ['map', 'Map', 'map']]} />
      <Row gap={8}>
        <Btn variant="primary" icon="locate" title="Nearest" onPress={useMine} style={{ flex: 1 }} block />
        <Btn icon="search" title="Search" onPress={() => setSearch(true)} style={{ flex: 1 }} block />
      </Row>
      <Row gap={6}>
        <Icon name="shield" size={14} color={t.brandStrong} /><Txt variant="tiny" tone="brand" bold numberOfLines={1} style={{ flex: 1 }}>DOE official data · {center.label || 'Cubao, Quezon City'}</Txt>
      </Row>

      {view === 'map' ? <View style={{ height: 520, borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: t.hairline }}>
        <MapView ref={mapRef} style={{ flex: 1 }} mapType={mapStyle === 'satellite' ? 'hybrid' : 'standard'} userInterfaceStyle={t.dark ? 'dark' : 'light'} showsUserLocation={Boolean(location)} userLocation={location}
          initialRegion={{ latitude: center.lat, longitude: center.lng, latitudeDelta: deltaFor(radius), longitudeDelta: deltaFor(radius) }}
          onLongPress={(e) => { const c = e.nativeEvent.coordinate; setCenter({ lat: c.latitude, lng: c.longitude, label: 'Pinned spot' }); }}>
          <Circle center={{ latitude: center.lat, longitude: center.lng }} radius={radius} strokeColor={t.brand} fillColor={`${t.brand}14`} strokeWidth={1.5} />
          <Marker coordinate={{ latitude: center.lat, longitude: center.lng }} title="Search center" pinColor={t.text} />
          {rows.map((s) => {
            const [bg, fg] = BANDS[band(s.price)];
            return (
              <Marker key={s.osmId} coordinate={{ latitude: s.lat, longitude: s.lng }} onPress={() => setSelected(s.osmId)} tracksViewChanges={tracks || s.osmId === selected} title={s.name} description={`${s.brand} · ${fmt.num(s.distanceKm, 2)} km`}
                pin={{ text: `${s === best ? '★ ' : ''}${s.price != null ? s.price.toFixed(2) : s.brand.slice(0, 8)}`, bg, fg, selected: s.osmId === selected, ring: t.text }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: bg, borderRadius: 8, paddingLeft: 3, paddingRight: 7, paddingVertical: 3, borderWidth: s.osmId === selected ? 3 : 1.5, borderColor: s.osmId === selected ? t.text : '#FFFFFF' }}>
                  <BrandBadge brand={s.brand} size={18} />
                  <Text style={{ color: fg, fontSize: 12, fontFamily: FONT.display }}>{s === best ? '★ ' : ''}{s.price != null ? s.price.toFixed(2) : s.brand.slice(0, 8)}</Text>
                </View>
              </Marker>
            );
          })}
        </MapView>
        <View pointerEvents="none" style={{ position: 'absolute', left: 10, top: 10, backgroundColor: '#004B4B', borderRadius: 99, paddingHorizontal: 12, paddingVertical: 6, flexDirection: 'row', gap: 6, alignItems: 'center' }}>
          <Icon name="pin" size={14} color="#FFFFFF" /><Text style={{ color: '#FFFFFF', fontFamily: FONT.bodySemi, fontSize: 13 }}>{rows.length} stations</Text>
        </View>
        <View style={{ position: 'absolute', right: 10, top: 10 }}>
          <Seg value={mapStyle} onChange={setMapStyle} items={[['street', 'Street'], ['satellite', 'Satellite']]} />
        </View>
        <View pointerEvents="none" style={{ position: 'absolute', left: 10, bottom: 10, backgroundColor: t.card, borderRadius: 99, paddingHorizontal: 12, paddingVertical: 5, borderWidth: 1, borderColor: t.hairline }}>
          <Txt variant="tiny" tone="muted">Long-press the map to search there</Txt>
        </View>
      </View> : null}

      <Card tone="flat" style={{ gap: 12 }}>
        <Field label="Fuel"><Select value={product} onChange={setProduct} title="Fuel" options={FUEL_PRODUCTS.map((p) => ({ value: p, label: PRODUCT_LABELS[p] }))} /></Field>
        <Row gap={8} wrap>{RADII.map(([value, label]) => <Chip key={value} label={label} on={radius === value} onPress={() => setRadius(value)} />)}</Row>
        <Pressable onPress={() => setFillOpen(!fillOpen)} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Icon name={fillOpen ? 'up' : 'down'} color={t.muted} /><Txt bold tone="muted">My fill-up:</Txt><Txt tone="faint">{liters} L · {kmpl} km/L</Txt>
        </Pressable>
        {fillOpen ? (
          <Row gap={10}>
            <Field label="Liters to buy"><Input value={liters} onChangeText={setLiters} keyboardType="decimal-pad" /></Field>
            <Field label="Your km/L"><Input value={kmpl} onChangeText={setKmpl} keyboardType="decimal-pad" /></Field>
          </Row>
        ) : null}
        <Row between>
          <Seg value={sort} onChange={setSort} items={[['distance', 'Nearest'], ['value', 'Best value']]} />
          <Btn small icon="refresh" title="Refresh" onPress={load} loading={busy} />
        </Row>
      </Card>

      {error ? <AlertBox level="danger" text={error} action={<Btn small title="Retry" onPress={load} />} /> : null}
      {busy && !data ? <Card><Loading text="Finding stations (OpenStreetMap) and DOE brand prices…" /></Card> : null}
      {data ? (
        <Card tone="flat" style={{ padding: 12, gap: 4 }}>
          <Txt variant="small" bold>{data.place?.label || 'Selected area'}</Txt>
          <Txt variant="small" tone="muted">{data.stations.length} stations · {data.region}{a ? ` · ${PRODUCT_LABELS[data.product]} ${fmt.peso(a.price)} (${a.basis})` : ''}</Txt>
          <Txt variant="tiny" tone="faint">{data.brandBasis ? `Station prices use ${data.brandBasis}.` : 'DOE publishes brand-level ranges for NCR cities only; elsewhere the area price is shown.'}</Txt>
          {data.stationSource === 'stored' ? <Txt variant="tiny" tone="faint">Live OpenStreetMap data is slow right now, so these are stations saved earlier.</Txt> : null}
          <Row wrap gap={10}><Term k="trueCost" /><Term k="brandRange" /><Term k="community" /></Row>
        </Card>
      ) : null}

      {data && !rows.length ? <Card><Empty art="empty-stations" mascot="idle" title="No stations found here" text="No fuel stations are mapped within this radius. Try a bigger radius or another area." /></Card> : null}
      {sel ? <Txt variant="tiny" tone="faint">Selected on the map: {sel.name}</Txt> : null}
      {view === 'map' && sel ? <Card><Txt bold>{sel.name}</Txt><Txt variant="small" tone="muted">{sel.brand} · {fmt.num(sel.distanceKm, 2)} km away{sel.price != null ? ` · ${fmt.peso(sel.price)}` : ''}</Txt></Card> : null}
      {view === 'list' ? sorted.map((s) => {
        const save = nearest?.total != null && s.total != null ? nearest.total - s.total : null;
        const on = s.osmId === selected;
        return (
          <Card key={s.osmId} onPress={() => focus(s)} style={on ? { borderColor: t.brand, borderWidth: 2 } : null}>
            <Row gap={12} align="flex-start">
              <BrandBadge brand={s.brand} size={42} />
              <View style={{ flex: 1 }}>
                <Txt variant="h3" numberOfLines={2}>{s.name}</Txt>
                <Txt variant="tiny" tone="muted" bold numberOfLines={1} style={{ letterSpacing: 0.4 }}>{(s.address || s.brand).toUpperCase()}</Txt>
                <Row gap={4}><Icon name="nav" size={13} color={t.brandStrong} /><Txt variant="tiny" tone="brand" bold>{fmt.num(s.distanceKm, 1)} km away</Txt></Row>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Txt mono style={{ fontSize: 26, lineHeight: 28, color: cheap(s.price) ? t.green : t.text }}>{s.price != null ? fmt.num(s.price, 2) : '—'}</Txt>
                <Txt variant="tiny" tone="muted" bold>₱/L</Txt>
              </View>
            </Row>
            <Row wrap gap={6}>
              <Badge tone={s.basis === 'community' ? 'green' : 'gray'} label={s.basis === 'community' ? `Reported ${fmt.ago(s.community.reportedAt)}` : s.basis === 'doe' ? 'DOE brand range' : 'Area price'} />
              {s.openingHours ? <Badge tone="gray" label={s.openingHours} /> : null}
            </Row>
            {s.total != null ? <Txt variant="small" tone="muted">{fmt.peso(Number(liters) * s.price)} fill-up + {fmt.peso(s.detourCost)} detour = <Txt mono variant="small">{fmt.peso(s.total)}</Txt></Txt> : null}
            <Row between>
              <Txt variant="tiny" tone="muted">{liters} L, {fmt.num(s.distanceKm * 2 * 1.3, 1)} km there and back</Txt>
              {s === best ? <Badge tone="green" label="best value" /> : save != null && Math.abs(save) >= 1 && s !== nearest ? <Txt variant="small" bold tone={save > 0 ? 'down' : 'up'}>{save > 0 ? `saves ${fmt.peso(save)}` : `costs ${fmt.peso(-save)} more`}</Txt> : null}
            </Row>
            {s.community?.note ? <Txt variant="tiny" tone="muted">“{s.community.note}”</Txt> : null}
            {s.doeRange && s.basis !== 'doe' ? <Txt variant="tiny" tone="faint">DOE {s.brand} range: {fmt.peso(s.doeRange.min)}–{fmt.peso(s.doeRange.max)}</Txt> : null}
            <Row gap={6}>
              <Btn small icon="map" title="Map" onPress={() => { setView('map'); setSelected(s.osmId); }} style={{ flex: 1 }} block />
              <Btn small icon="nav" title="Go" onPress={() => setOpenIn([{ ...center, label: 'You' }, { lat: s.lat, lng: s.lng, label: s.name }])} style={{ flex: 1 }} block />
              <Btn small icon="plus" title="Report" onPress={() => startReport(s)} style={{ flex: 1 }} block />
            </Row>
          </Card>
        );
      }) : null}

      <PlacePicker visible={search} onClose={() => setSearch(false)} title="Search an area" bias={center} onPick={(p) => setCenter(p)} />
      <OpenInSheet visible={Boolean(openIn)} onClose={() => setOpenIn(null)} points={openIn || []} twoWheeler={twoWheel} />
      <Sheet visible={Boolean(report)} onClose={() => setReport(null)} title={report ? `Report a price at ${report.station.name}` : ''}>
        {report ? (
          <>
            <Row gap={10}>
              <Field label="Fuel"><Select value={report.product} onChange={(v) => setReport({ ...report, product: v })} title="Fuel" options={FUEL_PRODUCTS.map((p) => ({ value: p, label: PRODUCT_LABELS[p] }))} /></Field>
              <Field label="₱ per liter"><Input value={report.price} onChangeText={(v) => setReport({ ...report, price: v })} keyboardType="decimal-pad" placeholder="e.g. 88.90" /></Field>
            </Row>
            <Field label="Note"><Input value={report.note} onChangeText={(v) => setReport({ ...report, note: v })} maxLength={200} placeholder='Optional (e.g. "promo for riders")' /></Field>
            <Txt variant="small" tone="muted">Reports are shown to everyone for 14 days next to the DOE range.</Txt>
            <Btn title="Submit" variant="primary" block onPress={submitReport} />
          </>
        ) : null}
      </Sheet>
    </Screen>
  );
}
