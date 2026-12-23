/* Investoren-Kontaktformular: schickt die Anfrage über FormSubmit an die Adresse in ir-config.js. */
(() => {
  const form = document.getElementById('irform');
  if (!form) return;
  const msg = document.getElementById('irmsg'), btn = document.getElementById('irsend');
  const to = ((window.TESSERA_IR || {}).email || '').trim();
  const show = (t, cls) => { msg.textContent = t; msg.className = 'msg ' + (cls || ''); };
  if (!to) {
    btn.disabled = true;
    show('Das Formular wird gerade eingerichtet. Bis dahin erreichst du uns über GitHub.');
    return;
  }
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(form));
    if (d._honey) return;                               // Spam-Falle
    if (!d.name.trim() || !d.nachricht.trim()) return show('Bitte Name und Nachricht ausfüllen.', 'err');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) return show('Bitte eine gültige E-Mail-Adresse eingeben.', 'err');
    if (!form.ok.checked) return show('Bitte das Einverständnis ankreuzen.', 'err');
    btn.disabled = true; show('Wird gesendet …');
    try {
      const r = await fetch('https://formsubmit.co/ajax/' + encodeURIComponent(to), {
        method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ _subject: 'Tessera Investoren: ' + d.thema, _template: 'table', _captcha: 'false', _replyto: d.email,
          Name: d.name, 'E-Mail': d.email, Firma: d.firma || '–', 'Ich bin': d.art, Thema: d.thema, Nachricht: d.nachricht })
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || String(j.success) === 'false') throw new Error(j.message || 'Fehler');
      form.reset(); show('Danke! Deine Nachricht ist angekommen. Wir melden uns persönlich.', 'ok');
    } catch (err) {
      show('Senden hat nicht geklappt. Bitte später noch einmal versuchen.', 'err');
    } finally { btn.disabled = false; }
  });
})();
