/* Comportements communs : hauteur d'en-tête, accordéons, séquence d'accueil, profil partagé entre les pages. */
(function () {
  'use strict';
  const K = window.K, { $, $$, h } = K;
  /* profil léger (métier, effectif) transmis de l'accueil et des outils vers le questionnaire */
  const S = window.SITE = { profil: () => K.ls.get('aoe:profil') || {}, garde: p => K.ls.set('aoe:profil', Object.assign(S.profil(), p)) };
  S.pin = '<svg class="pin" viewBox="0 0 26 26" aria-hidden="true"><use href="#punaise"/></svg>';
  /* état de chargement puis de réussite sur un bouton */
  S.occupe = async (b, f) => { if (b.classList.contains('charge')) return; b.classList.add('charge'); b.setAttribute('aria-busy', 'true'); await new Promise(r => setTimeout(r, 60)); try { const r = await f(); b.classList.remove('charge'); if (r !== false) { b.classList.add('fait'); setTimeout(() => b.classList.remove('fait'), 2200); } return r; } finally { b.classList.remove('charge'); b.removeAttribute('aria-busy'); } };
  const pret = () => {
    const t = $('.tete'), f = () => t && document.documentElement.style.setProperty('--haut', Math.max(0, t.getBoundingClientRect().bottom) + 'px'); f(); addEventListener('resize', f); $('[data-menu]') && $('[data-menu]').addEventListener('click', f);
    $$('details.q').forEach(d => d.addEventListener('toggle', () => { const r = d.lastElementChild; if (d.open && !K.calm) r.animate([{ clipPath: 'inset(0 0 100% 0)', transform: 'translateY(-10px)' }, { clipPath: 'inset(0 0 0 0)', transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' }); }));
    $$('[data-imprime]').forEach(b => b.addEventListener('click', () => print()));
  };
  document.readyState === 'loading' ? addEventListener('DOMContentLoaded', pret) : pret(); void h;
})();
