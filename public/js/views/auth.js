// Sign in (#/signin) and sign up (#/signup): full pages using the same /auth/login and /auth/register calls.
// ?next=<route> brings the visitor back to where they were (e.g. "Save trip" on the planner).
import { api, h, icon, state } from '../lib.js';
import { hasMedia, mascot, mediaImg, mediaReady } from '../media.js';
import { onSignedIn } from '../app.js';

// Only benefits that exist (README: My Garage, price alerts, saved trips).
const BENEFITS = [
  ['car', 'My Garage', 'Your vehicles with your own km/L, tank size and plate digit, ready in the planner.'],
  ['bell', 'Price alerts', 'A notification when DOE prices cross the limit you set.'],
  ['save', 'Saved trips', 'Keep the trips you take often and reprice them with this week\'s prices.'],
];

/** Only same-app routes are allowed as ?next= targets. */
function safeNext(next) {
  const n = String(next || '').replace(/^#?\/?/, '');
  return /^[a-z]+(\?[^<>"]*)?$/i.test(n) &&!/^sign(in|up)/.test(n) ? `#/${n}` : '#/plan';
}

/** Turn an API failure into a message that says what happened and what to do, without blaming anyone. */
function friendly(err, mode) {
  if (!navigator.onLine) return 'You\'re offline. Connect to the internet, then try again.';
  if (err.status === 401) return 'That email and password don\'t match an account. Check them and try again, or create an account.';
  if (err.status === 409) return 'There\'s already an account with this email. Sign in instead.';
  if (err.status === 429) return 'Too many tries in a short time. Wait a few minutes, then try again.';
  if (err.status === 400) return err.message;
  return `${mode === 'register' ? 'Creating your account' : 'Signing in'} didn't work this time (${err.message}). Try again in a moment.`;
}

export async function render(root, params, { route } = {}) {
  const mode = route === 'signup' ? 'register' : 'login';
  const next = safeNext(params.next);
  if (state.user) { location.hash = next; return; }
  await mediaReady;

  const otherHref = `#/${mode === 'register' ? 'signin' : 'signup'}${params.next ? `?next=${encodeURIComponent(params.next)}` : ''}`;
  const field = (id, label, input, hint) => {
    const err = h('p', { class: 'field-error hidden', id: `${id}-err` });
    input.id = id;
    input.setAttribute('aria-describedby', `${id}-err`);
    return { el: h('div', { class: 'field' }, h('label', { for: id }, label), input, hint ? h('p', { class: 'faint', style: { fontSize: 'var(--fs-xs)', margin: '6px 0 0' } }, hint) : null, err), err, input };
  };
  const name = field('au-name', 'Your name', h('input', { type: 'text', autocomplete: 'name', required: true, maxlength: '120' }));
  const email = field('au-email', 'Email', h('input', { type: 'email', autocomplete: 'email', inputmode: 'email', required: true, autocapitalize: 'off', spellcheck: 'false' }));
  const passIn = h('input', { type: 'password', autocomplete: mode === 'register' ? 'new-password' : 'current-password', required: true, minlength: mode === 'register' ? '8' : undefined });
  const toggle = h('button', { class: 'pw-toggle', type: 'button', 'aria-label': 'Show password', 'aria-pressed': 'false' }, icon('eye'));
  toggle.addEventListener('click', () => {
    const show = passIn.type === 'password';
    passIn.type = show ? 'text' : 'password';
    toggle.setAttribute('aria-pressed', String(show));
    toggle.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
    toggle.replaceChildren(icon(show ? 'eyeoff' : 'eye'));
  });
  const pass = field('au-pass', 'Password', passIn, mode === 'register' ? 'At least 8 characters.' : null);
  const pwWrap = h('div', { class: 'pw-wrap' });
  passIn.replaceWith(pwWrap);
  pwWrap.append(passIn, toggle);

  const rules = [
    [name, () => (mode === 'register' && !name.input.value.trim() ? 'Enter your name.' : '')],
    [email, () => (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.input.value.trim()) ? 'Enter an email like you@example.com.' : '')],
    [pass, () => (!passIn.value ? 'Enter your password.' : mode === 'register' && passIn.value.length < 8 ? 'Use at least 8 characters.' : '')],
  ];
  // Validate on blur first; once a field has shown an error, re-check it as the visitor types.
  const check = ([f, rule]) => { const msg = rule(); f.err.textContent = msg; f.err.classList.toggle('hidden', !msg); f.input.setAttribute('aria-invalid', String(!!msg)); return !msg; };
  for (const r of rules) {
    r[0].input.addEventListener('blur', () => { if (r[0].input.value) check(r); });
    r[0].input.addEventListener('input', () => { if (r[0].input.getAttribute('aria-invalid') === 'true') check(r); });
  }

  const apiErr = h('div', { class: 'alert danger api-err hidden', role: 'alert' });
  const submit = h('button', { class: 'btn primary big', type: 'submit' }, mode === 'register' ? 'Create account' : 'Sign in');
  const form = h('form', { novalidate: true },
    mode === 'register' ? name.el : null, email.el, pass.el, apiErr, submit);
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    apiErr.classList.add('hidden');
    const active = mode === 'register' ? rules : rules.slice(1);
    const ok = active.map(check).every(Boolean);
    if (!ok) { active.find(([f]) => f.input.getAttribute('aria-invalid') === 'true')?.[0].input.focus(); return; }
    submit.classList.add('loading'); submit.disabled = true; submit.setAttribute('aria-busy', 'true');
    try {
      const user = await api(mode === 'register' ? '/auth/register' : '/auth/login', { method: 'POST', body: { name: name.input.value.trim(), email: email.input.value.trim(), password: passIn.value } });
      onSignedIn(user);
      location.hash = next;
    } catch (err) {
      apiErr.replaceChildren(icon('alert'), h('div', null, friendly(err, mode), err.status === 409 ? [' ', h('a', { href: otherHref }, 'Go to sign in')] : null));
      apiErr.classList.remove('hidden');
      submit.classList.remove('loading'); submit.disabled = false; submit.removeAttribute('aria-busy');
    }
  });

  // The orange panel: Litro greets you (or your own panel image, if you add authPanelImage), then the real benefits.
  const greet = hasMedia('authPanelImage')
    ? mediaImg('authPanelImage', { className: 'art', lazy: false })
    : h('div', { class: 'greet' }, mascot(mode === 'register' ? 'happy' : 'wave', { size: 150, className: 'wave-rock pop-in' }),
      h('p', { class: 'bubble' }, mode === 'register' ? 'Hi! I keep your vehicles, trips and alerts ready for next time.' : 'Welcome back! Your garage is right where you left it.'));
  root.append(h('div', { class: 'auth' },
    h('aside', { class: 'auth-side' },
      h('div', { class: 'ring', 'aria-hidden': 'true' }),
      h('h2', null, mode === 'register' ? 'Your trips, vehicles and alerts in one place.' : 'Welcome back.'),
      greet,
      h('ul', null, BENEFITS.map(([ico, t, d]) => h('li', null, h('span', { class: 'bi' }, icon(ico)), h('div', null, h('b', null, t), d))))),
    h('div', { class: 'auth-main' },
      h('div', { class: 'auth-card' },
        h('h1', null, mode === 'register' ? 'Create account' : 'Sign in'),
        h('p', { class: 'lead' }, mode === 'register' ? 'Free. Only your name, email and a password.' : 'Use the email and password you signed up with.'),
        form,
        h('p', { class: 'switch' }, mode === 'register' ? 'Have an account? ' : 'New to TipidLitro? ', h('a', { href: otherHref }, mode === 'register' ? 'Sign in' : 'Create an account')),
        mode === 'register' ? h('p', { class: 'note' }, 'The first account becomes the admin.') : null,
        h('p', { class: 'note' }, h('a', { href: next }, 'Continue without an account'))))));
  (mode === 'register' ? name.input : email.input).focus({ preventScroll: true });
}
