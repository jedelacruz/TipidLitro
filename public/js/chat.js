// Floating chat assistant ("Ask Litro"). The mascot name comes from media.js (MASCOT_NAME).
import { api, clear, h, icon, renderMarkdown, state, store } from './lib.js';
import { MASCOT_NAME, mascot } from './media.js';

const SUGGESTIONS = [
  'Magkano from Cubao to Tagaytay by Vios?',
  '₱300 budget sa Click 125, gaano kalayo?',
  'Diesel price in Quezon City?',
  'Will gas go up next week?',
  'Bakit tumataas ang presyo ng diesel?',
  'Vios vs Click vs jeepney for 40 km',
  'Worth it ba 3 km away for ₱2 cheaper per liter, 30 liters?',
];

// Same limit as the server (POST /api/chat). Longer messages are not cut: the user is told and keeps the text.
const MAX_CHARS = 800;

export function initChat(root) {
  let open = false; let busy = false;
  const history = store.get('chat', []).slice(-20);
  const log = h('div', { class: 'chat-log', 'aria-live': 'polite' });
  const input = h('input', { type: 'text', placeholder: 'Ask about a trip, budget or prices…', 'aria-label': 'Message', 'aria-describedby': 'chat-limit' });
  const limitNote = h('p', { id: 'chat-limit', class: 'faint hidden', role: 'status', style: { fontSize: 'var(--fs-xs)', margin: '0 12px 4px', textAlign: 'right' } });
  const drawLimit = () => {
    const n = input.value.length;
    limitNote.classList.toggle('hidden', n < MAX_CHARS - 100);
    limitNote.style.color = n > MAX_CHARS ? 'var(--red, #c62828)' : '';
    limitNote.textContent = n > MAX_CHARS ? `Too long: ${n.toLocaleString()} of ${MAX_CHARS} characters. Shorten your message to send it.` : `${n} / ${MAX_CHARS} characters`;
  };
  input.addEventListener('input', drawLimit);
  const provider = h('small', { class: 'muted' }, 'Answers from TipidLitro data');
  const fab = h('button', { class: 'chat-fab', type: 'button', 'aria-label': `Ask ${MASCOT_NAME}, the TipidLitro assistant`, onClick: () => toggle(true) }, mascot('idle', { size: 40 }), h('span', { class: 'lbl' }, `Ask ${MASCOT_NAME}`));
  const panel = h('section', { class: 'chat-panel hidden', role: 'dialog', 'aria-label': `${MASCOT_NAME}, the TipidLitro assistant` },
    h('div', { class: 'chat-head' }, mascot('idle', { size: 52 }), h('div', { class: 't' }, h('b', null, MASCOT_NAME), provider),
      h('button', { class: 'icon-btn', type: 'button', title: 'Clear conversation', 'aria-label': 'Clear conversation', onClick: () => { history.length = 0; store.set('chat', []); drawAll(); } }, icon('trash')),
      h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Close', onClick: () => toggle(false) }, icon('x'))),
    log,
    h('div', { class: 'chat-suggest' }, SUGGESTIONS.map((s) => h('button', { class: 'chip', type: 'button', onClick: () => send(s) }, s))),
    limitNote,
    h('form', { class: 'chat-form', onSubmit: (e) => { e.preventDefault(); send(input.value); } }, input, h('button', { class: 'btn primary', type: 'submit', 'aria-label': 'Send' }, icon('send'))));
  root.append(fab, panel);

  function toggle(v) {
    open = v;
    panel.classList.toggle('hidden', !open); fab.classList.toggle('hidden', open);
    if (open) { drawAll(); setTimeout(() => input.focus(), 30); }
  }

  function bubble(m) {
    if (m.role === 'user') return h('div', { class: 'msg user' }, m.text);
    const el = h('div', { class: 'msg bot' }, renderMarkdown(m.text));
    const row = h('div', { class: 'msg-row' }, mascot('happy', { size: 34 }), el);
    if (m.action?.type === 'open_trip') {
      const p = m.action.params;
      const enc = (x) => `${x[0]},${x[1]},${x[2] || ''}`;
      const qs = new URLSearchParams({ o: enc(p.o), d: enc(p.d), ...(p.v ? { v: p.v } : {}), ...(p.k ? { k: p.k } : {}), ...(p.rt ? { rt: '1' } : {}) });
      el.append(h('div', { class: 'act' }, h('button', { class: 'btn small', type: 'button', onClick: () => { window.tlNavigate(`#/plan?${qs}`); if (innerWidth < 900) toggle(false); } }, icon('route'), 'Open in Trip Planner')));
    }
    return row;
  }

  function drawAll() {
    clear(log);
    if (!history.length) {
      log.append(h('div', { class: 'msg-row' }, mascot('wave', { size: 34, className: 'pop-in' }), h('div', { class: 'msg bot' }, renderMarkdown(`Hi, I'm ${MASCOT_NAME}! Ask me in English or Taglish:\n• trip fuel cost ("Magkano from Cubao to Tagaytay?")\n• how far a budget goes\n• DOE pump prices and next week\'s rollback/hike\n• why prices are moving`))));
    }
    history.forEach((m) => log.append(bubble(m)));
    log.scrollTop = log.scrollHeight;
  }

  function plannerVehicle() {
    const key = store.get('vehicleKey', null);
    if (!key) return undefined;
    const [kind, id] = key.split(':');
    if (kind === 'preset') return { presetSlug: id };
    if (kind === 'uv') return { userVehicleId: Number(id) };
    return undefined;
  }

  async function send(text) {
    const msg = String(text || '').trim();
    if (!msg || busy) return;
    if (msg.length > MAX_CHARS) { drawLimit(); input.focus(); return; }
    busy = true; input.value = ''; drawLimit();
    history.push({ role: 'user', text: msg });
    drawAll();
    const typing = h('div', { class: 'msg-row', role: 'status', 'aria-label': `${MASCOT_NAME} is typing` }, mascot('thinking', { size: 34, className: 'float' }), h('div', { class: 'msg bot' }, h('span', { class: 'typing' }, h('i'), h('i'), h('i'))));
    log.append(typing); log.scrollTop = log.scrollHeight;
    try {
      const res = await api('/chat', { method: 'POST', body: { message: msg, history: history.slice(-7, -1), context: { location: state.location || undefined, vehicle: plannerVehicle(), region: state.user?.homeRegion || undefined } } });
      history.push({ role: 'assistant', text: res.reply, action: res.action });
      provider.textContent = res.provider.startsWith('gemini') ? 'Gemini · answers from TipidLitro data' : 'Offline mode (no Gemini key) · TipidLitro data';
    } catch (e) {
      history.push({ role: 'assistant', text: `I couldn't answer that just now: ${e.message} Try again in a moment.` });
    } finally {
      busy = false;
      store.set('chat', history.slice(-20));
      drawAll();
    }
  }
}
