/* Accueil : compte des affiches selon le métier, puis séquence liée au défilement. */
(function () {
  'use strict';
  const K = window.K, R = window.REGLES, S = window.SITE, { $, $$, h } = K;
  const m = $('#metier'), e = $('#effectif'), noms = $('#noms'), out = { mur: $('#n-mur'), moyen: $('#n-moyen'), ailleurs: $('#n-ailleurs') };
  if (m) {
    const p = S.profil(); if (p.metier) m.value = p.metier; if (p.eff && [...e.options].some(o => o.value === p.eff)) e.value = p.eff; let vu = false;
    const calc = () => { const s = R.type(m.value, e.value), l = R.liste(s), c = R.compte(s), v = { mur: c.mur + c.public - l.filter(r => !r.fournir && ['mur', 'public'].includes(r.mode)).length, moyen: c.moyen - l.filter(r => !r.fournir && ['moyen', 'date'].includes(r.mode)).length, ailleurs: c.ailleurs };
      for (const k in out) if (out[k].textContent !== String(v[k])) { out[k].textContent = v[k]; if (vu && !K.calm) { out[k].classList.remove('saute'); void out[k].offsetWidth; out[k].classList.add('saute'); } }
      const o = r => ['mur', 'public'].includes(r.mode) ? 0 : r.mode === 'conseil' ? 2 : 1, L = l.filter(r => r.fournir && !r.dans).sort((a, b) => o(a) - o(b)); noms.replaceChildren(...L.map(r => { const mur = ['mur', 'public'].includes(r.mode); return h('li', { class: mur ? 'plein' : '', style: `--c:var(--${mur ? 'punaise' : r.mode === 'conseil' ? 'gris' : 'encre'})` }, r.nom); }));
      if (vu) S.garde({ metier: m.value, eff: e.value }); };
    calc(); vu = true; m.addEventListener('change', calc); e.addEventListener('change', calc);
  }
  /* séquence : tas > tri > impression > mur. Position de chaque feuille en % de la scène, interpolée au défilement */
  const sc = $('.scene'), sec = $('.suite'); if (!sc) return;
  if (K.calm) { sec.classList.add('immobile'); return; }
  const F = $$('.fiche', sc), et = $$('.etape', sec), n = F.length, mob = () => innerWidth <= 860;
  const pose = () => { const M = mob(), lf = M ? 15 : 17, Q = sc.getBoundingClientRect(), g = $('.machine svg', sc).getBoundingClientRect(), yf = (g.top - Q.top + g.height * .485) / Q.height * 100; sc.style.setProperty('--lf', lf + '%'); return F.map((_, i) => { const mur = i < 5, k = mur ? i : i - 5; return [
    { x: 5 + (i * 37 % 11) * .9, y: 60 + (i * 53 % 13), r: (i * 47 % 30) - 15, s: 1 },
    { x: (mur ? 2 : 54) + (k % 3) * (lf - 2), y: 18 + Math.floor(k / 3) * (M ? 40 : 35), r: (i * 31 % 7) - 3, s: .92 },
    { x: 50 - lf / 2, y: yf + i * .5, r: 0, s: 1 },
    { x: 3 + (i % 5) * (M ? 19.4 : 19.5), y: (M ? 12 : 14) + Math.floor(i / 5) * (M ? 46 : 42), r: (i * 29 % 5) - 2, s: 1.02 }]; }); };
  let P = pose(), tick = 0; const mix = (a, b, t) => a + (b - a) * t, doux = t => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t);
  const draw = () => { tick = 0; const q = sc.getBoundingClientRect(), foc = innerHeight * (mob() ? .78 : .52), c = et.map(x => { const r = x.getBoundingClientRect(); return r.top + r.height * (mob() ? .3 : .5); }); let v = 0; if (foc >= c[3]) v = 3; else for (let i = 0; i < 3; i++) if (foc >= c[i]) v = i + (foc - c[i]) / (c[i + 1] - c[i]); const a = Math.min(3, Math.floor(v)), b = Math.min(3, a + 1), t = doux((v - a - .3) / .5); sc.dataset.e = t > .5 ? b : a;
    F.forEach((f, i) => { const d = doux(Math.max(0, Math.min(1, t * 1.6 - i / n * .6))), A = P[i][a], B = P[i][b]; f.style.transform = `translate3d(${mix(A.x, B.x, d) / 100 * q.width}px,${mix(A.y, B.y, d) / 100 * q.height}px,0) rotate(${mix(A.r, B.r, d)}deg) scale(${mix(A.s, B.s, d)})`; }); };
  addEventListener('scroll', () => { if (!tick) tick = requestAnimationFrame(draw); }, { passive: true }); addEventListener('resize', () => { P = pose(); draw(); }); draw();
})();
