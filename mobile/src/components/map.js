// Map for the Plan and Stations screens.
// iOS: react-native-maps (Apple Maps, free, no key).
// Android: react-native-maps needs a Google Maps key (and a Google billing account), and a build without
// one closes on launch. So Android draws the map with Leaflet in a WebView instead: OpenStreetMap streets
// and Esri satellite imagery, the same free, keyless tiles as the web app.
// Screens use one API either way: <MapView> with <Marker>, <Polyline> and <Circle> children, and a ref
// with fitToCoordinates() and animateToRegion().
import { Children, forwardRef, isValidElement, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { Platform, View } from 'react-native';
import * as Native from 'react-native-maps';
import { WebView } from 'react-native-webview';
import { getServer } from '../lib/api';

const ANDROID = Platform.OS === 'android';

// Children of the Leaflet map are descriptions only; the map reads their props.
function LMarker() { return null; }
function LPolyline() { return null; }
function LCircle() { return null; }

const zoomFor = (delta) => Math.max(3, Math.min(18, Math.round(Math.log2(360 / Math.max(delta || 0.3, 0.0005)))));

// Flatten children (arrays, fragments, nulls) into plain shapes plus their callbacks.
function readChildren(children) {
  const shapes = { markers: [], lines: [], circles: [] };
  const handlers = {};
  let n = 0;
  const walk = (kids) => Children.forEach(kids, (el) => {
    if (!isValidElement(el)) return;
    if (el.type === LMarker) {
      const p = el.props; const id = `m${n++}`;
      handlers[id] = { onPress: p.onPress, onDragEnd: p.onDragEnd };
      shapes.markers.push({
        id, lat: p.coordinate.latitude, lng: p.coordinate.longitude, color: p.pinColor || '#FF681F',
        title: p.title || '', description: p.description || '', draggable: Boolean(p.draggable),
        pin: p.pin || null, press: Boolean(p.onPress), z: p.pin?.selected ? 1000 : 0,
      });
    } else if (el.type === LPolyline) {
      const p = el.props; const id = `l${n++}`;
      handlers[id] = { onPress: p.onPress };
      shapes.lines.push({
        id, coords: p.coordinates.map((c) => [c.latitude, c.longitude]), color: p.strokeColor || '#FF681F',
        width: p.strokeWidth || 4, dash: p.lineDashPattern ? p.lineDashPattern.join(' ') : null, z: p.zIndex || 0, press: Boolean(p.onPress),
      });
    } else if (el.type === LCircle) {
      const p = el.props;
      shapes.circles.push({ lat: p.center.latitude, lng: p.center.longitude, radius: p.radius, stroke: p.strokeColor || '#FF681F', fill: p.fillColor || 'transparent', width: p.strokeWidth || 2 });
    } else if (el.props?.children) walk(el.props.children);
  });
  walk(children);
  return { shapes, handlers };
}

// The page inside the WebView. Leaflet comes from unpkg (pinned version); the app is online anyway.
const HTML = `<!doctype html><html><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css">
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<style>
html,body,#map{margin:0;height:100%;background:#dfe5e5}
body.dark #map{background:#0b1515}
body.dark .street{filter:invert(1) hue-rotate(180deg) brightness(.95) contrast(.9)}
.pin{width:18px;height:18px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);border:2px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.4)}
.tag{display:inline-block;white-space:nowrap;font:700 12px/1 system-ui,sans-serif;padding:4px 7px;border-radius:8px;box-shadow:0 1px 3px rgba(0,0,0,.35);transform:translate(-50%,-50%)}
.me{width:14px;height:14px;border-radius:50%;background:#1a73e8;border:3px solid #fff;box-shadow:0 0 0 1px rgba(0,0,0,.2)}
.leaflet-control-attribution{font-size:9px}
</style></head><body><div id="map"></div><script>
var send=function(m){window.ReactNativeWebView.postMessage(JSON.stringify(m))};
var map=L.map('map',{zoomControl:false,attributionControl:true}).setView([14.5995,120.9842],11);
var street=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,className:'street',attribution:'&copy; OpenStreetMap contributors'});
var sat=L.layerGroup([
 L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{maxZoom:19,maxNativeZoom:18,attribution:'Imagery &copy; Esri, Maxar, Earthstar Geographics'}),
 L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',{maxZoom:19,maxNativeZoom:18})]);
street.addTo(map);
var shapes=L.layerGroup().addTo(map), me=null, base='standard';
map.on('click',function(e){send({type:'press',lat:e.latlng.lat,lng:e.latlng.lng})});
map.on('contextmenu',function(e){send({type:'longpress',lat:e.latlng.lat,lng:e.latlng.lng})});
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
window.tl={
 setBase:function(t,dark){document.body.classList.toggle('dark',!!dark);if(t===base)return;base=t;if(t==='hybrid'){map.removeLayer(street);sat.addTo(map)}else{map.removeLayer(sat);street.addTo(map)}},
 draw:function(s){shapes.clearLayers();
  s.circles.forEach(function(c){L.circle([c.lat,c.lng],{radius:c.radius,color:c.stroke,fillColor:c.fill,fillOpacity:1,weight:c.width,interactive:false}).addTo(shapes)});
  s.lines.slice().sort(function(a,b){return a.z-b.z}).forEach(function(l){var pl=L.polyline(l.coords,{color:l.color,weight:l.width,dashArray:l.dash,bubblingMouseEvents:false}).addTo(shapes);if(l.press)pl.on('click',function(){send({type:'tap',id:l.id})})});
  s.markers.forEach(function(m){
   var icon=m.pin?L.divIcon({className:'',iconSize:null,html:'<span class="tag" style="background:'+m.pin.bg+';color:'+m.pin.fg+';border:'+(m.pin.selected?'3px solid '+m.pin.ring:'1.5px solid #fff')+'">'+esc(m.pin.text)+'</span>'})
    :L.divIcon({className:'',iconSize:[22,22],iconAnchor:[11,22],html:'<div class="pin" style="background:'+m.color+'"></div>'});
   var mk=L.marker([m.lat,m.lng],{icon:icon,draggable:m.draggable,zIndexOffset:m.z,bubblingMouseEvents:false}).addTo(shapes);
   if(m.title)mk.bindPopup('<b>'+esc(m.title)+'</b>'+(m.description?'<br>'+esc(m.description):''),{closeButton:false,offset:[0,m.pin?-8:-18]});
   mk.on('click',function(){if(m.title)mk.openPopup();if(m.press)send({type:'tap',id:m.id})});
   if(m.draggable)mk.on('dragend',function(){var p=mk.getLatLng();send({type:'drag',id:m.id,lat:p.lat,lng:p.lng})});
  })},
 me:function(p){if(me){map.removeLayer(me);me=null}if(p)me=L.marker([p.lat,p.lng],{icon:L.divIcon({className:'',iconSize:[20,20],html:'<div class="me"></div>'}),interactive:false}).addTo(map)},
 fit:function(pts,pad,anim){if(!pts.length)return;map.fitBounds(L.latLngBounds(pts),{paddingTopLeft:[pad.left,pad.top],paddingBottomRight:[pad.right,pad.bottom],animate:anim})},
 view:function(lat,lng,z,anim){map.setView([lat,lng],z,{animate:anim})}
};
send({type:'ready'});
</script></body></html>`;

const LeafletMap = forwardRef(function LeafletMap({ style, initialRegion, mapType = 'standard', userInterfaceStyle, onPress, onLongPress, userLocation, children }, ref) {
  const web = useRef(null);
  const [ready, setReady] = useState(false);
  const queue = useRef([]);
  const { shapes, handlers } = readChildren(children);
  // Callbacks change every render; keep the latest for messages from the map.
  const handlersRef = useRef(handlers);
  useEffect(() => { handlersRef.current = handlers; });
  const shapesJson = JSON.stringify(shapes);

  const run = useCallback((js) => {
    if (ready) web.current?.injectJavaScript(`${js};true;`);
    else queue.current.push(js);
  }, [ready]);

  useImperativeHandle(ref, () => ({
    fitToCoordinates(coords, { edgePadding = {}, animated = true } = {}) {
      const pad = { top: 40, right: 40, bottom: 40, left: 40, ...edgePadding };
      run(`tl.fit(${JSON.stringify(coords.map((c) => [c.latitude, c.longitude]))},${JSON.stringify(pad)},${animated})`);
    },
    animateToRegion(r) { run(`tl.view(${r.latitude},${r.longitude},${zoomFor(r.latitudeDelta)},true)`); },
  }), [run]);

  useEffect(() => {
    if (!ready) return;
    const start = initialRegion ? `tl.view(${initialRegion.latitude},${initialRegion.longitude},${zoomFor(initialRegion.latitudeDelta)},false)` : '';
    web.current?.injectJavaScript(`${start};${queue.current.join(';')};true;`);
    queue.current = [];
  }, [ready]); // eslint-disable-line react-hooks/exhaustive-deps -- only the first view comes from initialRegion
  useEffect(() => { run(`tl.draw(${shapesJson})`); }, [shapesJson, run]);
  useEffect(() => { run(`tl.setBase(${JSON.stringify(mapType)},${userInterfaceStyle === 'dark'})`); }, [mapType, userInterfaceStyle, run]);
  useEffect(() => { run(`tl.me(${userLocation ? JSON.stringify({ lat: userLocation.lat, lng: userLocation.lng }) : 'null'})`); }, [userLocation?.lat, userLocation?.lng, run]); // eslint-disable-line react-hooks/exhaustive-deps

  const coordinate = (m) => ({ latitude: m.lat, longitude: m.lng });
  const onMessage = (e) => {
    let m; try { m = JSON.parse(e.nativeEvent.data); } catch { return; }
    if (m.type === 'ready') setReady(true);
    else if (m.type === 'press') onPress?.({ nativeEvent: { coordinate: coordinate(m) } });
    else if (m.type === 'longpress') onLongPress?.({ nativeEvent: { coordinate: coordinate(m) } });
    else if (m.type === 'tap') handlersRef.current[m.id]?.onPress?.();
    else if (m.type === 'drag') handlersRef.current[m.id]?.onDragEnd?.({ nativeEvent: { coordinate: coordinate(m) } });
  };
  // A real https base URL, so tile servers see a normal web page (OpenStreetMap asks for a Referer).
  const source = useMemo(() => ({ html: HTML, baseUrl: `${getServer()}/` }), []);
  return (
    <View style={[{ overflow: 'hidden' }, style]}>
      <WebView ref={web} source={source} originWhitelist={['*']} onMessage={onMessage} javaScriptEnabled domStorageEnabled
        style={{ flex: 1, backgroundColor: 'transparent' }} setSupportMultipleWindows={false} overScrollMode="never"
        onContentProcessDidTerminate={() => web.current?.reload()} />
    </View>
  );
});

// Native maps ignore the Leaflet-only props (pin, userLocation).
const NativeMap = forwardRef(function NativeMap({ userLocation, ...props }, ref) {
  return <Native.default ref={ref} {...props} />;
});

export const MapView = ANDROID ? LeafletMap : NativeMap;
export const Marker = ANDROID ? LMarker : Native.Marker;
export const Polyline = ANDROID ? LPolyline : Native.Polyline;
export const Circle = ANDROID ? LCircle : Native.Circle;
