/* Tessera – Menü-Knopf fürs Handy: blendet die Hauptnavigation auf schmalen Bildschirmen ein und aus. */
(() => {
  const nav = document.querySelector('header nav.main');
  if (!nav) return;
  nav.id = nav.id || 'hauptnav';
  const css = document.createElement('style');
  css.textContent = `
    .menubtn { display: none; font: inherit; font-size: 15px; font-weight: 600; color: var(--ink); background: transparent;
      border: 1.5px solid var(--line); border-radius: 99px; padding: 7px 14px; cursor: pointer; align-items: center; gap: 8px; }
    .menubtn i { display: block; width: 16px; height: 2px; background: currentColor; border-radius: 2px; box-shadow: 0 -5px 0 currentColor, 0 5px 0 currentColor; }
    .menubtn[aria-expanded="true"] i { box-shadow: none; transform: rotate(45deg); }
    .menubtn[aria-expanded="true"] i::after { content: ""; display: block; width: 16px; height: 2px; background: currentColor; transform: rotate(-90deg); }
    @media (max-width: 860px) {
      .menubtn { display: inline-flex; }
      header nav.main { display: none; order: 9; flex-basis: 100%; flex-direction: column; gap: 0; padding-top: 8px; }
      header nav.main.open { display: flex; }
      header nav.main a { padding: 12px 2px; border-bottom: 1px solid var(--line); font-size: 17px; }
      header nav.main a[aria-current="page"] { border-bottom-color: var(--line); font-weight: 600; }
    }`;
  document.head.appendChild(css);
  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'menubtn';
  btn.setAttribute('aria-controls', nav.id); btn.setAttribute('aria-expanded', 'false');
  btn.innerHTML = '<i aria-hidden="true"></i>Menü';
  nav.before(btn);
  btn.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    btn.setAttribute('aria-expanded', String(open));
  });
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) { nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); } });
})();
