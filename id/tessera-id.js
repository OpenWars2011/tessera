/* Tessera ID – ein Konto für alle Tessera-Apps auf openwars2011.github.io.
   Einbinden:  <script src="/tessera/id/config.js"></script>
               <script src="/tessera/id/tessera-id.js" defer></script>
   Der Knopf erscheint in einem Element mit dem Attribut data-tessera-id,
   sonst schwebend oben rechts. Alle Apps unter derselben Adresse teilen
   sich die Anmeldung (gleicher Speicher-Schlüssel "tessera.auth").
   API: TesseraID.ready, .user(), .onChange(fn), .open(mode), .signOut(), .client() */
(function () {
'use strict';
const CFG = window.TESSERA_ID || {};
const ON = !!(CFG.url && CFG.anonKey);
const LIB = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js';
const KONTO = '/tessera/konto.html';
let sb = null, user = null;
const fns = new Set();

const loadLib = () => window.supabase ? Promise.resolve() : new Promise((ok, no) => {
  const s = document.createElement('script'); s.src = LIB; s.onload = ok;
  s.onerror = () => no(new Error('Die Anmeldung konnte nicht geladen werden.')); document.head.appendChild(s);
});
async function client() {
  if (!ON) throw new Error('Die Tessera ID ist noch nicht eingerichtet.');
  if (sb) return sb;
  await loadLib();
  sb = window.supabase.createClient(CFG.url, CFG.anonKey, { auth: { flowType: 'pkce', persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storageKey: 'tessera.auth' } });
  return sb;
}
const name = u => (u && ((u.user_metadata && u.user_metadata.name) || (u.email || '').split('@')[0])) || '';
const set = u => { user = u || null; fns.forEach(f => { try { f(user); } catch (e) { console.warn(e); } }); draw(); };

let recovery = false;
const ready = (async () => {
  if (!ON) return null;
  try {
    const c = await client();
    c.auth.onAuthStateChange((ev, s) => { if (ev === 'PASSWORD_RECOVERY') recovery = true; set(s && s.user); });
    const { data } = await c.auth.getSession();
    if (/[?&]code=/.test(location.search)) history.replaceState(null, '', location.pathname + location.hash);
    set(data.session && data.session.user);
    if (recovery) open('newpw');
    return user;
  } catch (e) { console.warn(e); return null; }
})();

/* ---------- Oberfläche im Shadow DOM, damit keine App-Styles stören ---------- */
const CSS = `
:host{all:initial;font:15px/1.45 "Instrument Sans",system-ui,-apple-system,"Segoe UI",sans-serif;color-scheme:light}
*{box-sizing:border-box}
.pill{display:inline-flex;align-items:center;gap:8px;min-height:40px;padding:0 14px 0 6px;border-radius:20px;border:1px solid rgba(0,0,0,.14);background:#fff;color:#111;font-weight:600;font-size:14px;font-family:inherit;cursor:pointer;box-shadow:0 1px 3px rgba(0,0,0,.08)}
.pill:hover{border-color:#111}
.pill:focus-visible,button:focus-visible,input:focus-visible,a:focus-visible{outline:3px solid #ff4a1c;outline-offset:2px}
.mark{width:28px;height:28px;display:grid;grid-template-columns:1fr 1fr;gap:2px;padding:4px;border-radius:50%;background:#111}
.mark i{border-radius:2px;background:#ff4a1c}.mark i:nth-child(2){background:#3b3fd8}.mark i:nth-child(3){background:#0f8a6c}.mark i:nth-child(4){background:transparent;outline:1px dashed #777;outline-offset:-1px}
.av{width:28px;height:28px;border-radius:50%;background:#ff4a1c;color:#fff;display:grid;place-items:center;font-weight:700}
.float{position:fixed;top:12px;right:12px;z-index:2147483000}
.menu{position:absolute;right:0;top:calc(100% + 6px);min-width:230px;background:#fff;color:#111;border:1px solid #ddd;border-radius:10px;padding:8px;box-shadow:0 10px 30px rgba(0,0,0,.16);display:grid;gap:2px}
.menu[hidden]{display:none}
.menu .who{padding:6px 10px 8px;border-bottom:1px solid #eee;margin-bottom:4px}
.menu .who b{display:block}.menu .who span{color:#666;font-size:13px;overflow-wrap:anywhere}
.menu a,.menu button{display:block;text-align:left;padding:9px 10px;border-radius:6px;background:none;border:0;color:#111;font-family:inherit;font-size:15px;text-decoration:none;cursor:pointer}
.menu a:hover,.menu button:hover{background:#f2efec}
.wrap{position:relative;display:inline-block}
.veil{position:fixed;inset:0;z-index:2147483001;background:rgba(17,13,11,.55);display:grid;place-items:center;padding:16px;overflow:auto}
.card{width:min(420px,100%);background:#fff;color:#111;border-radius:14px;padding:24px;box-shadow:0 20px 60px rgba(0,0,0,.35);display:grid;gap:12px}
.head{display:flex;align-items:center;gap:12px}.head .mark{width:40px;height:40px;padding:6px;gap:3px}
h2{margin:0;font:800 28px/1.05 "Sofia Sans Condensed","Arial Narrow",sans-serif}
p{margin:0}.sub{color:#555;font-size:14px}
.seg{display:grid;grid-template-columns:1fr 1fr;background:#f2efec;border-radius:10px;padding:4px;gap:4px}
.seg button{min-height:40px;border:0;border-radius:7px;background:none;font-weight:600;font-size:15px;font-family:inherit;color:#111;cursor:pointer}
.seg button.on{background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.12)}
label{display:grid;gap:4px;font-weight:600;font-size:14px}
label[hidden],.seg[hidden],.lnk[hidden],p[hidden]{display:none}
input{font-size:16px;font-family:inherit;min-height:44px;padding:0 12px;border:1px solid #ccc;border-radius:8px;background:#fff;color:#111;width:100%}
.go{min-height:46px;border:0;border-radius:8px;background:#ff4a1c;color:#fff;font-weight:700;font-size:16px;font-family:inherit;cursor:pointer}
.go:disabled{opacity:.6}
.lnk{background:none;border:0;color:#555;text-decoration:underline;font-size:14px;font-family:inherit;cursor:pointer;justify-self:start;padding:4px 0}
.bad{color:#b3240f}.ok{color:#0f6b4f}
.x{position:absolute;top:10px;right:10px}
.cardwrap{position:relative;width:min(420px,100%)}
`;
const host = document.createElement('div');
host.className = 'tessera-id';
const root = host.attachShadow({ mode: 'open' });
root.innerHTML = `<style>${CSS}</style><div class="wrap" id="w"></div>`;
const W = root.getElementById('w');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const MARK = '<span class="mark" aria-hidden="true"><i></i><i></i><i></i><i></i></span>';

function mount() {
  if (!ON) return;   // Nicht eingerichtet: keinen Knopf zeigen, die Seite läuft wie bisher
  document.addEventListener('click', () => { const m = root.getElementById('mn'), b = root.getElementById('me'); if (m && !m.hidden) { m.hidden = true; b.setAttribute('aria-expanded', 'false'); } });
  const slot = document.querySelector('[data-tessera-id]');
  if (slot) slot.appendChild(host); else { W.classList.add('float'); document.body.appendChild(host); }
  draw();
}
function draw() {
  if (!user) {
    W.innerHTML = `<button class="pill" type="button" id="in">${MARK}Mit Tessera ID anmelden</button>`;
    root.getElementById('in').onclick = () => open('login');
    return;
  }
  const n = name(user);
  W.innerHTML = `<button class="pill" type="button" id="me" aria-haspopup="true" aria-expanded="false"><span class="av" aria-hidden="true">${esc(n.slice(0, 1).toUpperCase())}</span>${esc(n)}</button>
  <div class="menu" id="mn" hidden><div class="who"><b>${esc(n)}</b><span>${esc(user.email || '')}</span></div>
  <a href="${KONTO}">Mein Tessera-Konto</a><a href="/tessera/apps.html">Alle Tessera-Apps</a><button type="button" id="out">Abmelden</button></div>`;
  const b = root.getElementById('me'), m = root.getElementById('mn');
  b.onclick = e => { e.stopPropagation(); m.hidden = !m.hidden; b.setAttribute('aria-expanded', !m.hidden); };
  root.getElementById('out').onclick = signOut;
}

function open(mode) {
  const v = document.createElement('div'); v.className = 'veil';
  v.innerHTML = `<div class="cardwrap"><form class="card" novalidate role="dialog" aria-modal="true" aria-labelledby="t">
   <div class="head">${MARK}<div><h2 id="t"></h2><p class="sub">Ein Konto für Aktienkompass, WerkSuite, Zugzwang und alle anderen Tessera-Apps.</p></div></div>
   ${ON ? `<div class="seg" id="seg"><button type="button" data-m="login">Anmelden</button><button type="button" data-m="signup">Registrieren</button></div>
   <label id="rn">Name<input id="nm" autocomplete="nickname" maxlength="40" placeholder="So sehen dich andere"></label>
   <label id="rm">E-Mail-Adresse<input id="ml" type="email" autocomplete="email" inputmode="email" placeholder="name@beispiel.ch"></label>
   <label id="rp">Passwort<input id="pw" type="password" minlength="8" placeholder="mindestens 8 Zeichen"></label>
   <p class="bad" id="er" role="alert" hidden></p><p class="ok" id="okm" role="status" hidden></p>
   <button class="go" id="go" type="submit"></button>
   <button class="lnk" type="button" id="fg">Passwort vergessen?</button>`
   : `<p>Die Tessera ID ist noch nicht eingerichtet. Sobald sie läuft, meldest du dich hier mit einem Konto für alle Apps an.</p>`}
  </form><button class="lnk x" type="button" id="cl">Schliessen</button></div>`;
  root.appendChild(v);
  const $ = id => v.querySelector('#' + id);
  const close = () => v.remove();
  $('cl').onclick = close;
  v.addEventListener('mousedown', e => { if (e.target === v) close(); });
  v.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  if (!ON) { $('t').textContent = 'Tessera ID'; $('cl').focus(); return; }
  const say = (el, t) => { $('er').hidden = $('okm').hidden = true; if (t) { el.hidden = false; el.textContent = t; } };
  const T = { login: ['Anmelden', 'Anmelden'], signup: ['Tessera ID erstellen', 'Konto erstellen'], reset: ['Passwort zurücksetzen', 'Link senden'], newpw: ['Neues Passwort', 'Passwort speichern'] };
  const setMode = m => {
    mode = m;
    v.querySelectorAll('[data-m]').forEach(b => b.classList.toggle('on', b.dataset.m === m));
    $('seg').hidden = m === 'reset' || m === 'newpw';
    $('t').textContent = T[m][0]; $('go').textContent = T[m][1];
    $('rn').hidden = m !== 'signup'; $('rm').hidden = m === 'newpw'; $('rp').hidden = m === 'reset'; $('fg').hidden = m !== 'login';
    $('pw').autocomplete = m === 'login' ? 'current-password' : 'new-password';
    say();
  };
  v.querySelectorAll('[data-m]').forEach(b => b.onclick = () => setMode(b.dataset.m));
  $('fg').onclick = () => setMode('reset');
  v.querySelector('form').onsubmit = async e => {
    e.preventDefault();
    const ml = $('ml').value.trim(), pw = $('pw').value, nm = $('nm').value.trim(), go = $('go');
    if (mode !== 'newpw' && !/^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(ml)) return say($('er'), 'Bitte gib eine gültige E-Mail-Adresse ein.');
    if (mode !== 'reset' && pw.length < 8) return say($('er'), 'Das Passwort braucht mindestens 8 Zeichen.');
    if (mode === 'signup' && !nm) return say($('er'), 'Bitte gib einen Namen ein.');
    go.disabled = true;
    try {
      const c = await client(), back = location.origin + location.pathname;
      if (mode === 'signup') {
        const { data, error } = await c.auth.signUp({ email: ml, password: pw, options: { emailRedirectTo: back, data: { name: nm } } });
        if (error) throw error;
        if (data.session) return close();
        say($('okm'), `Fast geschafft: Wir haben eine Bestätigungsmail an ${ml} geschickt. Klicke auf den Link darin, dann bist du angemeldet. Schau auch im Spam-Ordner nach.`);
      } else if (mode === 'reset') {
        const { error } = await c.auth.resetPasswordForEmail(ml, { redirectTo: location.origin + KONTO });
        if (error) throw error;
        say($('okm'), 'Wenn es zu dieser Adresse eine Tessera ID gibt, kommt gleich eine E-Mail mit einem Link.');
      } else if (mode === 'newpw') {
        const { error } = await c.auth.updateUser({ password: pw }); if (error) throw error;
        recovery = false; close();
      } else {
        const { error } = await c.auth.signInWithPassword({ email: ml, password: pw });
        if (error) throw error;
        close();
      }
    } catch (ex) {
      const m = String(ex.message || ex);
      say($('er'), /invalid login/i.test(m) ? 'E-Mail oder Passwort stimmt nicht.' : /not confirmed/i.test(m) ? 'Bitte bestätige zuerst deine E-Mail über den Link in der Bestätigungsmail.' : /already registered/i.test(m) ? 'Zu dieser E-Mail gibt es schon eine Tessera ID. Melde dich an.' : /rate limit/i.test(m) ? 'Zu viele Versuche. Bitte warte ein paar Minuten.' : 'Das hat nicht geklappt: ' + m);
    } finally { go.disabled = false; }
  };
  setMode(mode || 'login');
  setTimeout(() => (mode === 'newpw' ? $('pw') : $('ml')).focus(), 30);
}

async function signOut() { if (!ON) return; const c = await client(); await c.auth.signOut(); set(null); }

window.TesseraID = {
  enabled: ON, ready, client, open, signOut,
  user: () => user, name: () => name(user),
  onChange(fn) { fns.add(fn); return () => fns.delete(fn); }
};
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
