#!/usr/bin/env node
// Writes TipidLitro's original SVG art: page illustrations, vehicle icons, and the labeled
// placeholders for photos, videos and the mascot. Run `node scripts/make-art.mjs`, then
// `npm run tokens` (which copies the SVGs into the mobile app).
//
// Illustration style (v2): rounded shapes, orange / white / neutral fills, a 2px near-black line,
// one soft shade, an oval ground shadow. Moving parts carry class names (wheel(s), road-dashes,
// fuel-level, drop, price-tag, sparkle) that public/css/app.css animates. Colors are CSS variables with fallbacks so the same
// file restyles itself in dark mode when inlined (see .i-* classes).
// You can replace any file by hand; this script only overwrites files it lists.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const ILL = join(ROOT, 'public/illustrations');
const VEH = join(ILL, 'vehicles');
const PH = join(ROOT, 'public/media/placeholders');
for (const d of [ILL, VEH, PH, join(ROOT, 'public/media/photos'), join(ROOT, 'public/media/videos'), join(ROOT, 'public/media/mascot')]) mkdirSync(d, { recursive: true });

const STYLE = '<style>.i-l{stroke:var(--ill-line,#15161A);stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.i-o{fill:var(--ill-fill,#F25C0A)}.i-p{fill:var(--ill-soft,#FF9A5C)}.i-c{fill:var(--ill-cream,#FFFFFF)}.i-s{fill:var(--ill-shade,#C5C9D1)}.i-g{fill:var(--ill-ground,#D7DAE0)}.i-w{fill:var(--ill-line,#15161A)}.i-n{fill:none}.i-d{stroke-dasharray:1 8}</style>';
const svg = (title, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 180" role="img" aria-label="${title}">${STYLE}${body}</svg>\n`;
const ground = (cx = 120, rx = 92) => `<ellipse class="i-g" cx="${cx}" cy="164" rx="${rx}" ry="8" opacity=".7"/>`;
const pin = (x, y, s = 1, fill = 'i-o') => `<g transform="translate(${x} ${y}) scale(${s})"><path class="${fill} i-l" d="M0 0c-9-11-15-17-15-26a15 15 0 0 1 30 0c0 9-6 15-15 26z"/><circle class="i-c i-l" cx="0" cy="-26" r="5.5"/></g>`;
const sparkle = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path class="i-n i-l sparkle" d="M0-7v14M-7 0h14"/></g>`;
const coin = (x, y, r = 9) => `<circle class="i-o i-l" cx="${x}" cy="${y}" r="${r}"/><path class="i-n i-l" d="M${x - 3} ${y - 4}h4a2.5 2.5 0 0 1 0 5h-4v-9M${x - 5} ${y - 2}h9M${x - 5} ${y}h9" stroke-width="2"/>`;
const moto = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="wheels"><circle class="i-c i-l" cx="-14" cy="0" r="7"/><circle class="i-c i-l" cx="16" cy="0" r="7"/></g><path class="i-o i-l" d="M-20-6c2-8 9-11 17-11h6l5 11h6l-3-17h-6"/><path class="i-n i-l" d="M16 0 10-23h-6"/><path class="i-p i-l" d="M-16-18h11"/></g>`;

const ART = {
  'planner-hero': svg('A road from pin A to pin B past a kilometer post',
    `${ground()}<circle class="i-p" cx="188" cy="40" r="22"/><path class="i-p i-l" d="M16 150c20-26 40-36 66-36 24 0 36 16 58 16s40-22 74-22v42H16z"/>`
    + `<path class="i-c i-l" d="M44 162c24-34 62-32 90-54 24-19 32-40 58-52l14 7c-24 12-31 32-55 52-32 26-64 22-84 47z"/><path class="i-n i-l i-d" d="M60 160c24-28 58-28 82-47 22-18 30-37 54-49"/>`
    + `<g><rect class="i-c i-l" x="150" y="112" width="16" height="30" rx="5"/><path class="i-o i-l" d="M150 122v-5a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v5z"/><path class="i-n i-l" d="M155 131h6"/></g>`
    + `${moto(112, 116, 0.8)}${pin(62, 132, 1)}${pin(196, 60, 0.8, 'i-c')}${sparkle(34, 44)}`),
  'empty-trips': svg('A folded map with a dashed route',
    `${ground()}<path class="i-c i-l" d="M48 52l48-14 48 14 48-14v96l-48 14-48-14-48 14z"/><path class="i-p i-l" d="M96 38v96l48 14V52z"/><path class="i-s" d="M146 54l44-13v92l-44 13z" opacity=".35"/>`
    + `<path class="i-n i-l i-d" d="M66 118c14-20 28-8 40-26s30-14 40-30 26-6 30-14" stroke-width="3"/>${pin(176, 58, 0.75)}<circle class="i-o i-l" cx="66" cy="118" r="5"/>`),
  'empty-garage': svg('An empty parking slot with a key tag',
    `${ground()}<path class="i-p i-l" d="M44 150h152"/><path class="i-n i-l" d="M60 150V96M180 150V96" stroke-dasharray="6 8"/><rect class="i-c i-l" x="98" y="30" width="44" height="44" rx="12"/><path class="i-o i-l" d="M112 62V42h10a7 7 0 0 1 0 14h-10"/>`
    + `<path class="i-n i-l" d="M120 74v18"/><g transform="rotate(-12 150 122)"><rect class="i-o i-l" x="128" y="108" width="40" height="26" rx="8"/><circle class="i-c i-l" cx="138" cy="121" r="4"/><path class="i-n i-l" d="M148 121h12"/></g><path class="i-n i-l" d="M110 122c-6 0-10-4-10-10" />${sparkle(206, 56, 0.9)}`),
  'empty-alerts': svg('A bell with a price tag',
    `${ground()}<path class="i-c i-l" d="M84 124c6-8 8-18 8-34a28 28 0 0 1 56 0c0 16 2 26 8 34z"/><path class="i-s" d="M134 66c10 6 14 14 14 24 0 16 2 26 8 34h-14c-4-10-6-20-6-34 0-10-1-17-2-24z" opacity=".5"/><path class="i-n i-l" d="M84 124c6-8 8-18 8-34a28 28 0 0 1 56 0c0 16 2 26 8 34z"/><path class="i-o i-l" d="M76 124h88a6 6 0 0 1 0 12H76a6 6 0 0 1 0-12z"/><path class="i-c i-l" d="M110 136a10 10 0 0 0 20 0"/><circle class="i-o i-l" cx="120" cy="56" r="5"/>`
    + `<g transform="rotate(18 182 70)"><path class="i-p i-l" d="M166 54h26l10 16-10 16h-26z"/><circle class="i-c i-l" cx="190" cy="70" r="3.5"/><path class="i-n i-l" d="M172 64h10M172 76h8"/></g>${sparkle(56, 66)}`),
  'empty-stations': svg('A map pin and a magnifier over a blank map',
    `${ground()}<rect class="i-c i-l" x="40" y="40" width="160" height="104" rx="18"/><path class="i-n i-l" d="M40 96c34-6 54 18 82 8s46-30 78-20" stroke-dasharray="1 8"/><path class="i-p" d="M52 128c16-14 32-14 46-6s26 6 34-4l0 18H52z" opacity=".9"/>`
    + `${pin(96, 96, 0.85)}<circle class="i-c i-l" cx="156" cy="84" r="22"/><circle class="i-p" cx="156" cy="84" r="14"/><path class="i-n i-l" d="M172 100l18 18" stroke-width="7"/><path class="i-o i-l" d="M172 100l18 18" stroke-width="2.5"/>`),
  'empty-news': svg('A folded newspaper with up and down arrows',
    `${ground()}<path class="i-c i-l" d="M52 44h112v96a10 10 0 0 1-10 10H62a10 10 0 0 1-10-10z"/><path class="i-p i-l" d="M164 70h20v70a10 10 0 0 1-20 0z"/><rect class="i-p i-l" x="66" y="58" width="44" height="34" rx="6"/>`
    + `<path class="i-n i-l" d="M122 60h28M122 72h28M122 84h20M66 106h84M66 118h84M66 130h60"/><path class="i-o i-l" d="M80 84l8-14 8 14z"/><path class="i-w" d="M96 74l-4 7"/><path class="i-c i-l" d="M90 76l8 0" opacity="0"/>`),
  'empty-prices': svg('A fuel nozzle and an hourglass',
    `${ground()}<path class="i-o i-l" d="M58 74h48a10 10 0 0 1 10 10v22a10 10 0 0 1-10 10H82l-10 22H54l8-24a10 10 0 0 1-4-8V84a10 10 0 0 1 0-10z"/><path class="i-c i-l" d="M116 86h24l10 8h6"/><path class="i-n i-l" d="M82 116l-6 12"/><path class="i-p i-l" d="M156 92c10 0 14 8 14 14" />`
    + `<path class="i-o" d="M168 112c0 6-4 10-8 10s-8-4-8-10 8-14 8-14 8 8 8 14z" opacity=".9"/><g transform="translate(178 40)"><path class="i-c i-l" d="M-14 0h28M-14 52h28M-10 0c0 16 20 20 20 26s-20 10-20 26M10 0c0 16-20 20-20 26s20 10 20 26"/><path class="i-p" d="M-6 44c4-6 8-6 12 0l2 6H-8z"/></g>`),
  'error': svg('A detour sign and a traffic cone',
    `${ground()}<path class="i-n i-l" d="M86 64v92"/><path class="i-o i-l" d="M48 40h64l14 16-14 16H48z"/><path class="i-n i-l" d="M62 64l14-16M62 48l14 0 0 14" stroke="#FFF6EC"/><path class="i-c i-l" d="M140 150l18-74h16l18 74z"/><path class="i-o" d="M150 112h34l4 16h-42z"/><path class="i-n i-l" d="M150 112h34l4 16h-42z"/><path class="i-p i-l" d="M128 150h76a4 4 0 0 1 0 8h-76a4 4 0 0 1 0-8z"/>${sparkle(206, 56, 0.9)}`),
  'offline': svg('A fuel pump with its cord unplugged',
    `${ground()}<rect class="i-c i-l" x="58" y="38" width="66" height="114" rx="14"/><rect class="i-p i-l" x="70" y="52" width="42" height="30" rx="7"/><path class="i-o" d="M58 120h66v18a14 14 0 0 1-14 14H72a14 14 0 0 1-14-14z"/><path class="i-n i-l" d="M58 120h66"/><rect class="i-n i-l" x="58" y="38" width="66" height="114" rx="14"/>`
    + `<path class="i-n i-l" d="M124 70h12a8 8 0 0 1 8 8v32c0 10 12 10 12 0V96"/><path class="i-o i-l" d="M150 96h12v-14h-12z"/><path class="i-n i-l" d="M176 112l12 12M188 112l-12 12" stroke-width="3"/><path class="i-n i-l" d="M168 84h8M168 92h8"/>`),
  'locked': svg('A padlock',
    `${ground()}<path class="i-n i-l" d="M96 80V62a24 24 0 0 1 48 0v18" stroke-width="7"/><path class="i-n i-l" d="M96 80V62a24 24 0 0 1 48 0v18" stroke="var(--ill-cream,#FFF6EC)" stroke-width="3"/><rect class="i-o i-l" x="80" y="78" width="80" height="64" rx="16"/><circle class="i-c i-l" cx="120" cy="104" r="7"/><path class="i-n i-l" d="M120 111v12" stroke="#FFF6EC" stroke-width="4"/>${sparkle(178, 52)}`),
  'tour-where': svg('Two map pins joined by a dashed route',
    `${ground()}<path class="i-p" d="M30 140c40-50 90-10 120-50s50-30 60-40v94H30z" opacity=".7"/><path class="i-n i-l i-d route-dash" d="M70 120c20-40 60-10 80-40s34-20 30-36" stroke-width="3"/>${pin(70, 128, 1)}${pin(182, 62, 0.85, 'i-c')}${sparkle(200, 120, 0.8)}`),
  'tour-vehicle': svg('A motorcycle and a car side by side',
    `${ground()}${moto(70, 142, 1.25)}<g transform="translate(118 96)"><path class="i-o i-l" d="M0 46V30a6 6 0 0 1 6-6l12-2 12-14h34l16 14 10 2a6 6 0 0 1 6 6v16z"/><path class="i-c i-l" d="M32 22l8-10h20l12 10z"/><g class="wheels"><circle class="i-c i-l" cx="26" cy="46" r="10"/><path class="i-n i-l" d="M26 40v12"/><circle class="i-c i-l" cx="78" cy="46" r="10"/><path class="i-n i-l" d="M78 40v12"/></g></g>`),
  'tour-result': svg('A receipt with a peso total',
    `${ground()}<path class="i-c i-l" d="M76 30h88v118l-11-7-11 7-11-7-11 7-11-7-11 7-11-7-11 7z"/><path class="i-n i-l" d="M90 50h44M90 62h60M90 74h36"/><rect class="i-p i-l" x="88" y="92" width="64" height="30" rx="8"/><path class="i-o i-l" d="M104 114V100h7a4.5 4.5 0 0 1 0 9h-7M100 103h16M100 106h16" stroke-width="2"/><path class="i-n i-l" d="M124 107h20" stroke-width="4"/>${sparkle(184, 48)}${sparkle(56, 100, 0.8)}`),
  'tour-more': svg('A panel of switches and sliders',
    `${ground()}<rect class="i-c i-l" x="56" y="34" width="128" height="116" rx="18"/><rect class="i-o i-l" x="74" y="52" width="40" height="22" rx="11"/><circle class="i-c i-l" cx="103" cy="63" r="7"/><rect class="i-p i-l" x="74" y="86" width="40" height="22" rx="11"/><circle class="i-c i-l" cx="85" cy="97" r="7"/>`
    + `<path class="i-n i-l" d="M128 63h38M128 97h38M74 128h92"/><circle class="i-o i-l" cx="134" cy="128" r="7"/>`),
  'watch-hike': svg('A price tag rising with an up arrow',
    `${ground()}<path class="i-n i-l" d="M60 140c26-6 44-22 58-42s34-38 62-48" stroke-dasharray="1 8"/><g class="price-tag"><g transform="rotate(-14 120 92)"><path class="i-o i-l" d="M84 68h52l20 24-20 24H84a10 10 0 0 1-10-10V78a10 10 0 0 1 10-10z"/><circle class="i-c i-l" cx="136" cy="92" r="5"/><path class="i-n i-l" d="M90 84h26M90 100h18"/></g></g>`
    + `<path class="i-o i-l" d="M172 66l16-28 16 28z"/><path class="i-n i-l" d="M188 66v22" stroke-width="5"/><path class="i-o" d="M186 66h4v22h-4z"/>${sparkle(52, 56)}`),
  'watch-rollback': svg('A price tag falling with a down arrow and coins',
    `${ground()}<path class="i-n i-l" d="M56 48c28 6 46 22 60 42s34 36 64 44" stroke-dasharray="1 8"/><g class="price-tag"><g transform="rotate(12 118 84)"><path class="i-c i-l" d="M80 62h52l20 24-20 24H80a10 10 0 0 1-10-10V72a10 10 0 0 1 10-10z"/><circle class="i-o i-l" cx="132" cy="86" r="5"/><path class="i-n i-l" d="M86 78h26M86 94h18"/></g></g>`
    + `<path class="i-w i-l" d="M176 48l14 26 14-26z"/>${coin(170, 146)}${coin(192, 142, 8)}${coin(181, 128, 8)}`),
  'help': svg('A signpost with a question mark',
    `${ground()}<path class="i-n i-l" d="M120 48v108" stroke-width="5"/><path class="i-c" d="M118 48h4v108h-4z"/><path class="i-o i-l" d="M70 50h80l14 14-14 14H70z"/><path class="i-p i-l" d="M170 88H92l-14 14 14 14h78z"/>`
    + `<path class="i-n i-l" d="M100 58a7 7 0 1 1 9 7c-2 1-2 2-2 4M107 74v.5" stroke="#FFF6EC" stroke-width="3"/><path class="i-n i-l" d="M104 102h50"/>${sparkle(46, 120)}${sparkle(196, 52, 0.8)}`),
};
// the "news" drawing above draws two arrows; replace its stray helper strokes with a clean down arrow
ART['empty-news'] = ART['empty-news'].replace('<path class="i-w" d="M96 74l-4 7"/><path class="i-c i-l" d="M90 76l8 0" opacity="0"/>', '<path class="i-c i-l" d="M96 70l8 14 8-14z" transform="translate(0 2)"/>');

// ---------------------------------------------------------------- v2 additions (landing, auth, 404, promo, splash)
const svgW = (title, w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${title}">${STYLE}${body}</svg>\n`;
const wheel = (x, y, r) => `<g class="wheel"><circle class="i-c i-l" cx="${x}" cy="${y}" r="${r}"/><circle class="i-w" cx="${x}" cy="${y}" r="${r * 0.28}"/><path class="i-n i-l" d="M${x} ${y - r * 0.72}v${r * 1.44}M${x - r * 0.72} ${y}h${r * 1.44}"/></g>`;
const dashes = (y, from = -40, to = 520) => { let d = ''; for (let x = from; x < to; x += 40) d += `<rect class="i-c" x="${x}" y="${y}" width="22" height="5" rx="2.5"/>`; return `<g class="road-dashes">${d}</g>`; };
// Landing hero: a jeepney, a scooter and a car driving right, toward a fuel pump, on a deep-teal road (like the logo's).
// Wheels sit on the road (bottom at y≈252). Parts that move: .wheel (spin), .road-dashes (slide), .fuel-level, .drop, .sparkle.
const scooter = (x, y) => `<g transform="translate(${x} ${y})">`
  + `<path class="i-o i-l" d="M58 14h-6l-8 30"/>`
  + `<path class="i-o i-l" d="M4 46c0-14 10-22 24-22h22c6 0 9 5 7 11l-3 11z"/>`
  + `<path class="i-w" d="M18 18h30a5 5 0 0 1 0 10H18a5 5 0 0 1 0-10z"/>`
  + `<path class="i-c i-l" d="M30 46h34l-2 8H32z"/>`
  + `<path class="i-o i-l" d="M62 54l10-34h10l-6 34z"/>`
  + `<path class="i-n i-l" d="M80 20l8 34"/><path class="i-n i-l" d="M74 8h16"/><path class="i-n i-l" d="M84 8l-4 12"/>`
  + `<circle class="i-p i-l" cx="86" cy="24" r="4"/>`
  + `<path class="i-n i-l" d="M2 42a16 16 0 0 1 30 0"/><path class="i-n i-l" d="M74 44a16 16 0 0 1 28 4"/>`
  + `${wheel(17, 56, 13)}${wheel(89, 56, 13)}</g>`;
const sedan = (x, y) => `<g transform="translate(${x} ${y})"><path class="i-c i-l" d="M0 52V38a6 6 0 0 1 6-6l16-3 16-17h40l20 17 12 3a6 6 0 0 1 6 6v14z"/>`
  + `<path class="i-p i-l" d="M42 28l9-11h24l14 11z"/><path class="i-n i-l" d="M64 17v11"/><path class="i-w" d="M108 38h8v6h-8z"/><circle class="i-p i-l" cx="113" cy="41" r="0.5"/>`
  + `${wheel(28, 54, 14)}${wheel(92, 54, 14)}</g>`;
const jeepney = (x, y) => `<g transform="translate(${x} ${y})"><path class="i-o i-l" d="M4 92V30h132l12 18h22l12 16v28z"/><path class="i-c i-l" d="M-6 20h152a6 6 0 0 1 0 12H-6a6 6 0 0 1 0-12z"/>`
  + `<path class="i-c i-l" d="M16 40h22v22H16zM46 40h22v22H46zM76 40h22v22H76zM106 40h22v22h-22z"/><path class="i-p i-l" d="M4 70h178v8H4z"/><path class="i-c i-l" d="M150 52h16l8 12h-24z"/>`
  + `${wheel(44, 94, 18)}${wheel(154, 94, 18)}</g>`;
ART['landing-hero'] = svgW('A jeepney, a scooter and a car on the road to a fuel pump', 540, 300,
  `<circle class="i-p" cx="440" cy="58" r="40" opacity=".55"/>${sparkle(52, 50)}${sparkle(300, 34, 0.8)}${sparkle(380, 128, 0.7)}`
  + `<rect class="i-g" x="0" y="238" width="540" height="62"/>${dashes(266, -40, 580)}`
  + `<g transform="translate(458 112)"><rect class="i-c i-l" x="0" y="0" width="58" height="126" rx="12"/><rect class="i-p i-l" x="10" y="14" width="38" height="30" rx="6"/>`
  + `<rect class="i-o fuel-level" x="13" y="17" width="32" height="24" rx="4"/><rect class="i-o i-l" x="0" y="88" width="58" height="38"/><path class="i-n i-l" d="M0 88h58"/><path class="i-n i-l" d="M18 60h22M18 70h22"/>`
  + `<path class="i-n i-l" d="M58 34h8a6 6 0 0 1 6 6v40c0 8-10 8-10 0V64"/><path class="i-w" d="M57 56h10v10H57z"/><path class="i-o i-l drop" d="M29 -22c-6 8-10 12-10 17a10 10 0 0 0 20 0c0-5-4-9-10-17z"/></g>`
  + jeepney(8, 140) + scooter(214, 182) + sedan(334, 184));
ART['not-found'] = svg('A road that ends at a question-mark sign',
  `${ground()}<path class="i-c i-l" d="M24 160l60-60h40l-30 60z"/><path class="i-n i-l i-d" d="M62 156l40-44" stroke-width="3"/><path class="i-n i-l" d="M120 104l8-8M132 112l10-6M126 122l12 0"/>`
  + `<path class="i-n i-l" d="M176 62v96" stroke-width="5"/><rect class="i-o i-l" x="146" y="30" width="60" height="44" rx="10"/><path class="i-n i-l" d="M168 44a8 8 0 1 1 10 8c-2 1-2 2-2 5M176 64v.5" stroke-width="3.5"/>${sparkle(214, 108)}`);
ART['promo-adjust'] = svg('A weekly price board with a price tag and an arrow',
  `<rect class="i-c i-l" x="36" y="28" width="124" height="112" rx="16"/><path class="i-n i-l" d="M56 54h70M56 72h84M56 90h56"/><rect class="i-p i-l" x="56" y="104" width="62" height="20" rx="6"/>`
  + `<g class="price-tag"><path class="i-o i-l" d="M150 92h40l16 18-16 18h-40a8 8 0 0 1-8-8v-20a8 8 0 0 1 8-8z"/><circle class="i-c i-l" cx="190" cy="110" r="4"/></g>${sparkle(206, 50)}${sparkle(24, 150, 0.8)}`);
ART['splash-mark'] = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 140" role="img" aria-label="TipidLitro">'
  + '<defs><clipPath id="dropClip"><path d="M60 6C60 6 14 58 14 89a46 46 0 0 0 92 0C106 58 60 6 60 6z"/></clipPath></defs>'
  + '<path d="M60 6C60 6 14 58 14 89a46 46 0 0 0 92 0C106 58 60 6 60 6z" fill="#FFFFFF"/>'
  + '<g clip-path="url(#dropClip)"><rect class="fuel-level" x="0" y="70" width="120" height="70" fill="#111111"/></g>'
  + '<path d="M60 6C60 6 14 58 14 89a46 46 0 0 0 92 0C106 58 60 6 60 6z" fill="none" stroke="#111111" stroke-width="4" stroke-linejoin="round"/>'
  + '<path d="M50 118V76h14a12 12 0 0 1 0 24H50M42 84h34M42 92h34" fill="none" stroke="#F25C0A" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>\n';

// Class rules (.i-l) win over presentation attributes, so per-shape stroke overrides become inline styles.
const inlineStrokes = (s) => s.replace(/<(path|circle|rect|ellipse)([^>]*?)\/>/g, (m, tag, attrs) => {
  const st = [];
  attrs = attrs.replace(/\s(stroke-width|stroke)="([^"]+)"/g, (_, k, v) => { st.push(`${k}:${v}`); return ''; });
  return st.length ? `<${tag}${attrs} style="${st.join(';')}"/>` : m;
});
for (const [name, s] of Object.entries(ART)) writeFileSync(join(ILL, `${name}.svg`), inlineStrokes(s));

// ---------------------------------------------------------------- vehicle icons (line, currentColor)
const vsvg = (title, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="${title}">${body}</svg>\n`;
const wheels = (a, b, y = 23, r = 4.5) => `<circle cx="${a}" cy="${y}" r="${r}"/><circle cx="${b}" cy="${y}" r="${r}"/>`;
const sill = (a, b, end = 45) => `<path d="M3 23h${a - 3 - 5}M${a + 5} 23h${b - a - 10}M${b + 5} 23h${end - b - 5}"/>`;
const bolt = (x, y) => `<path d="M${x + 2} ${y}l-3 4h4l-3 4"/>`;
const VEHICLES = {
  scooter: vsvg('Scooter', `${wheels(11, 37, 24, 5)}<path d="M6 20c1-5 5-7 11-7h4l3 7h8"/><path d="M37 24 32 8h-5"/><path d="M10 12h8"/>`),
  motorbike: vsvg('Motorcycle', `${wheels(10, 38, 23, 6)}<path d="M10 23l7-9h11l5 9"/><path d="M14 12h9"/><path d="M38 23 33 9h-4"/><path d="M22 14l3 9h8"/>`),
  escooter: vsvg('Electric scooter', `${wheels(11, 37, 24, 5)}<path d="M6 20c1-5 5-7 11-7h4l3 7h8"/><path d="M37 24 32 8h-5"/>${bolt(12, 3)}`),
  tricycle: vsvg('Tricycle', `${wheels(9, 39, 25, 4.5)}<path d="M4 25V10a3 3 0 0 1 3-3h14v18"/><path d="M4 16h17"/><path d="M21 22h8l5-9h3"/><path d="M39 25 35 12"/>`),
  etrike: vsvg('E-trike', `${wheels(9, 39, 25, 4.5)}<path d="M4 25V10a3 3 0 0 1 3-3h24l6 8v7"/><path d="M4 16h33"/><path d="M14 25h20"/>${bolt(22, 9)}`),
  hatchback: vsvg('Hatchback', `<path d="M4 23v-6l6-8h16l10 7 5 1a3 3 0 0 1 3 3v3"/>${sill(14, 35, 44)}${wheels(14, 35)}<path d="M18 9v7"/>`),
  sedan: vsvg('Car', `<path d="M3 23v-4a3 3 0 0 1 3-3l7-1 6-6h11l7 6 6 1a3 3 0 0 1 3 3v4"/>${sill(14, 35)}${wheels(14, 35)}<path d="M19 9v6"/>`),
  evcar: vsvg('Electric car', `<path d="M3 23v-4a3 3 0 0 1 3-3l7-1 6-6h11l7 6 6 1a3 3 0 0 1 3 3v4"/>${sill(14, 35)}${wheels(14, 35)}${bolt(23, 10)}`),
  suv: vsvg('SUV', `<path d="M3 23v-9l4-6h26l8 7h2a2 2 0 0 1 2 2v6"/>${sill(14, 35)}${wheels(14, 35)}<path d="M20 8v7M3 15h38"/>`),
  evsuv: vsvg('Electric SUV', `<path d="M3 23v-9l4-6h26l8 7h2a2 2 0 0 1 2 2v6"/>${sill(14, 35)}${wheels(14, 35)}<path d="M3 15h38"/>${bolt(19, 3)}`),
  mpv: vsvg('MPV', `<path d="M3 23V12l6-5h22l9 7h3a2 2 0 0 1 2 2v7"/>${sill(13, 35)}${wheels(13, 35)}<path d="M3 14h37M17 7v7M28 7v7"/>`),
  pickup: vsvg('Pickup', `<path d="M3 23v-7h20V9h10l7 7h3a2 2 0 0 1 2 2v5"/>${sill(13, 35)}${wheels(13, 35)}<path d="M23 16h17"/>`),
  van: vsvg('Van', `<path d="M3 23V9a2 2 0 0 1 2-2h26l10 9h2a2 2 0 0 1 2 2v5"/>${sill(12, 36)}${wheels(12, 36)}<path d="M3 15h38M14 7v8M25 7v8"/>`),
  truck: vsvg('Light truck', `<path d="M3 22V6h24v16"/><path d="M27 11h9l6 6v5"/><path d="M3 22h4M17 22h14M41 22h3"/>${wheels(12, 36, 23)}`),
  jeepney: vsvg('Jeepney', `<path d="M3 22V9h28l3 4h7l3 4v5"/><path d="M1 7h33"/><path d="M9 9v6M15 9v6M21 9v6M27 9v6M3 15h28"/><path d="M3 22h5M18 22h14M42 22h2"/>${wheels(13, 37, 23)}`),
  ejeepney: vsvg('E-jeepney', `<path d="M3 22V9h28l3 4h7l3 4v5"/><path d="M1 7h33"/><path d="M3 15h28M11 9v6M19 9v6"/><path d="M3 22h5M18 22h14M42 22h2"/>${wheels(13, 37, 23)}${bolt(24, 9)}`),
  custom: vsvg('Custom vehicle', `<path d="M8 25a16 16 0 1 1 32 0"/><path d="M24 25l7-8"/><circle cx="24" cy="25" r="2"/><path d="M12 25h2M34 25h2M24 11v2M15 15l1.5 1.5M33 15l-1.5 1.5"/>`),
};
for (const [name, s] of Object.entries(VEHICLES)) writeFileSync(join(VEH, `${name}.svg`), s);

// ---------------------------------------------------------------- placeholders
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
function placeholder({ label, size, ratio, w, h, glyph }) {
  const cx = w / 2; const cy = h / 2;
  const fs = Math.max(14, Math.min(w, h * 2) / 22);
  const g = glyph === 'play'
    ? `<circle cx="${cx}" cy="${cy - fs * 1.4}" r="${fs * 1.5}" fill="#F25C0A"/><path d="M${cx - fs * 0.45} ${cy - fs * 2.15}l${fs * 1.25} ${fs * 0.75}-${fs * 1.25} ${fs * 0.75}z" fill="#111111"/>`
    : `<g transform="translate(${cx} ${cy - fs * 1.4}) scale(${fs / 14})" fill="none" stroke="#B23F00" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M-16 -9h7l3-5h12l3 5h7a3 3 0 0 1 3 3v16a3 3 0 0 1-3 3h-32a3 3 0 0 1-3-3v-16a3 3 0 0 1 3-3z" fill="#FFFFFF"/><circle r="6.5" cy="1"/></g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="Placeholder: ${esc(label)}">`
    + '<style>.bg{fill:#E2E4E9}.fr{fill:none;stroke:#9AA0AA;stroke-width:2;stroke-dasharray:8 8}.t{fill:#2A2C32;font-family:"Segoe UI",Roboto,Helvetica,Arial,sans-serif;font-weight:700;letter-spacing:.06em}.s{fill:#4F535B;font-family:"Segoe UI",Roboto,Helvetica,Arial,sans-serif}</style>'
    + `<rect class="bg" width="${w}" height="${h}"/><rect class="fr" x="${fs * 0.7}" y="${fs * 0.7}" width="${w - fs * 1.4}" height="${h - fs * 1.4}" rx="${fs}"/>${g}`
    + `<text class="t" x="${cx}" y="${cy + fs * 1.1}" text-anchor="middle" font-size="${fs}">${esc(label)} — ${size}</text>`
    + `<text class="s" x="${cx}" y="${cy + fs * 2.4}" text-anchor="middle" font-size="${fs * 0.72}">${ratio} · replace: see docs/MEDIA.md</text></svg>\n`;
}
const SLOTS = {
  heroPhoto: ['HERO PHOTO', '1600×900', '16:9', 1600, 900, 'photo'],
  heroVideo: ['HERO VIDEO', '1280×720', '16:9', 1280, 720, 'play'],
  onboardingVideo: ['ONBOARDING VIDEO', '1920×1080', '16:9', 1600, 900, 'play'],
  onboardingPoster: ['ONBOARDING POSTER', '1920×1080', '16:9', 1600, 900, 'photo'],
  aboutTeamPhoto: ['TEAM PHOTO', '1500×1000', '3:2', 1500, 1000, 'photo'],
  pricesBanner: ['PRICES BANNER', '1600×400', '4:1', 1600, 400, 'photo'],
  stationsBanner: ['STATIONS BANNER', '1600×400', '4:1', 1600, 400, 'photo'],
  garageBanner: ['GARAGE BANNER', '1600×400', '4:1', 1600, 400, 'photo'],
  newsFallbackImage: ['NEWS IMAGE', '800×450', '16:9', 800, 450, 'photo'],
  landingHeroPhoto: ['LANDING HERO PHOTO', '1600×1000', '16:10', 1600, 1000, 'photo'],
  landingPhoneScreen1: ['PHONE SCREEN 1', '1080×2280', '9:19', 540, 1140, 'photo'],
  landingPhoneScreen2: ['PHONE SCREEN 2', '1080×2280', '9:19', 540, 1140, 'photo'],
  landingPhoneScreen3: ['PHONE SCREEN 3', '1080×2280', '9:19', 540, 1140, 'photo'],
  landingVideo: ['LANDING VIDEO', '1920×1080', '16:9', 1600, 900, 'play'],
  landingVideoPoster: ['LANDING VIDEO POSTER', '1920×1080', '16:9', 1600, 900, 'photo'],
  featurePlanner: ['FEATURE: TRIP PLANNER', '1200×750', '16:10', 1200, 750, 'photo'],
  featurePrices: ['FEATURE: FUEL PRICES', '1200×750', '16:10', 1200, 750, 'photo'],
  featureWatch: ['FEATURE: PRICE WATCH', '1200×750', '16:10', 1200, 750, 'photo'],
  featureStations: ['FEATURE: STATIONS', '1200×750', '16:10', 1200, 750, 'photo'],
  featureGarage: ['FEATURE: GARAGE', '1200×750', '16:10', 1200, 750, 'photo'],
  featureChat: ['FEATURE: ASK LITRO', '1200×750', '16:10', 1200, 750, 'photo'],
  ogImage: ['OG IMAGE', '1200×630', '1.91:1', 1200, 630, 'photo'],
  authPanelImage: ['AUTH PANEL IMAGE', '960×1200', '4:5', 960, 1200, 'photo'],
};
for (const [slot, [label, size, ratio, w, h, glyph]] of Object.entries(SLOTS)) writeFileSync(join(PH, `${slot}.svg`), placeholder({ label, size, ratio, w, h, glyph }));

// Mascot placeholders: a plain droplet silhouette in a dashed frame. Not a character design.
for (const state of ['idle', 'happy', 'thinking', 'worried', 'celebrate', 'wave']) {
  writeFileSync(join(PH, `mascot-${state}.svg`), '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" role="img" aria-label="Mascot placeholder: ' + state + '">'
    + '<style>.f{fill:#FFFFFF}.e{fill:none;stroke:#B23F00;stroke-width:3;stroke-dasharray:7 7}.b{fill:#F25C0A}.t{fill:#15161A;font-family:"Segoe UI",Roboto,Helvetica,Arial,sans-serif;font-weight:700;letter-spacing:.04em}</style>'
    + '<rect class="f" x="4" y="4" width="192" height="192" rx="48"/><rect class="e" x="4" y="4" width="192" height="192" rx="48"/>'
    + '<path class="b" d="M100 30c-22 30-40 50-40 74a40 40 0 0 0 80 0c0-24-18-44-40-74z" opacity=".9"/>'
    + `<text class="t" x="100" y="166" text-anchor="middle" font-size="19">MASCOT</text><text class="t" x="100" y="186" text-anchor="middle" font-size="15">${state}</text></svg>\n`);
}
console.log(`wrote ${Object.keys(ART).length} illustrations, ${Object.keys(VEHICLES).length} vehicle icons, ${Object.keys(SLOTS).length + 6} placeholders`);
