/* Outils gratuits : test complet, affiche des secours, tabac et vapotage, contrôle des affiches existantes, retrouver un achat. */
(function () {
  'use strict';
  const K = window.K, R = window.REGLES, S = window.SITE, { $, $$, h } = K, svgPin = () => h('span', { html: S.pin }).firstChild;
  const PLI = '<svg class="pli" viewBox="0 0 28 22" aria-hidden="true"><path d="M2 2h24v18H2zM2 3l12 10L26 3" fill="none" stroke="#1d2f8f" stroke-width="3"/></svg>';
  const lire = f => { const o = {}; $$('input,select,textarea', f).forEach(i => { if (!i.name) return; if (i.type === 'radio') { if (i.checked) K.set(o, i.name, i.value === 'oui' ? true : i.value === 'non' ? false : i.value); } else if (i.type === 'checkbox') K.set(o, i.name, i.checked); else K.set(o, i.name, i.value); }); return o; };

  /* ---------- quels affichages chez moi ? ---------- */
  const f1 = $('#test'); if (f1) {
    const res = $('#resultat'), mettre = (n, v) => { const e = f1.elements[n]; if (!e) return; if (e.length && e[0] && e[0].type === 'radio') [...e].forEach(r => { r.checked = r.value === (v === true ? 'oui' : v === false ? 'non' : v); }); else e.value = v; };
    const defauts = () => { const t = R.type(f1.elements.metier.value, f1.elements.eff.value); mettre('loc.public', !!t.loc.public); mettre('loc.inflam', !!t.loc.inflam); mettre('hor.type', t.hor.type); mettre('hor.repos', t.hor.repos); mettre('loc.alcool', t.loc.alcool); mettre('conges.caisse', !!t.conges.caisse); };
    const etat = () => { const o = lire(f1), t = R.type(o.metier, o.eff); return Object.assign(t, o, { loc: Object.assign({}, t.loc, o.loc, { alcool: o.loc.public ? o.loc.alcool : 'non' }), hor: Object.assign({}, t.hor, o.hor), conges: Object.assign({}, t.conges, o.conges), cse: o.cse || {} }); };
    const bloc = (titre, l, o = {}) => l.length ? [h('h2', titre), o.d ? h('p', o.d) : null, h('ul.liste', l.map(r => h('li', o.mail ? h('span', { html: PLI }).firstChild : svgPin(), h('div', h('h3', r.nom), h('p', r.quoi + (r.fournir ? '' : ' ')), h('p.det', r.pq), h('p.det', h('a', { href: r.url, target: '_blank', rel: 'noopener' }, r.base), '. ', r.amende ? r.amende.txt + '.' : 'Pas d’amende propre à cette information.', r.fournir ? '' : ' Non fournie dans le pack.')))))] : [];
    const calc = () => { $$('[data-si]', f1).forEach(e => { const [k, v] = e.dataset.si.split('='), c = lire(f1), x = K.get(c, k); e.hidden = !(v === 'oui' ? x === true : v.split('|').includes(String(x))); });
      const s = etat(), l = R.liste(s), m = x => l.filter(r => x.includes(r.mode)), n = R.compte(s), ec = R.ecartes(s);
      const syn = $('#synthese'); syn.hidden = false; syn.replaceChildren(h('p.duo', { role: 'status' }, h('b', String(n.mur + n.public)), h('span', 'à afficher au mur ou à la vue des clients'), h('i', String(n.moyen)), h('span', 'à communiquer par tout moyen')), h('p', 'D’après vos réponses et les textes en vigueur au 24 décembre 2026.'), h('div.boutons', h('a.k-btn', { href: 'creer.html' }, 'Créer ces affiches'), h('button.k-btn.ghost', { type: 'button', onclick: () => print() }, 'Imprimer cette liste')));
      res.replaceChildren(...[bloc('Au mur', m(['mur'])), bloc('À la vue des clients ou de la rue', m(['public'])), bloc('Par tout moyen', m(['moyen']), { mail: 1, d: 'E-mail, intranet, remise en main propre ou affichage : à vous de choisir, si chaque salarié y a accès.' }), bloc('Avec une date prouvée', m(['date']), { mail: 1, d: 'Un e-mail avec accusé de lecture ou une remise signée.' }), bloc('Conseillé, non imposé', m(['conseil'])), ec.length ? [h('h2', 'Ce qui n’ajoute rien chez vous'), h('ul.liste', ec.map(e => h('li', h('span', { 'aria-hidden': 'true' }), h('div', h('h3', e.t), h('p.det', e.d)))))] : []].flat(3).filter(Boolean));
      const { ent, insp, med, sec, feu, conv, doc, style, date, ...leger } = s; void ent; void insp; void med; void sec; void feu; void doc; void style; void date; S.garde({ metier: s.metier, eff: s.eff, s: Object.assign(leger, { conv: Object.assign({ propose: true }, conv) , _m: s.metier }) }); };
    const p = S.profil(); if (p.metier) f1.elements.metier.value = p.metier; if (p.eff) f1.elements.eff.value = p.eff; defauts(); calc();
    f1.addEventListener('change', e => { if (e.target.name === 'metier') defauts(); calc(); }); f1.addEventListener('submit', e => { e.preventDefault(); res.scrollIntoView({ behavior: K.calm ? 'auto' : 'smooth' }); });
  }

  /* ---------- affiche des secours ---------- */
  const f2 = $('#secours'); if (f2) {
    const st = K.store('aoe:secours', { ent: {}, sec: {} }), P = window.PACK, make = () => P.seule('secours', Object.assign({ date: K.today(), style: { mode: (st.s.style || {}).mode || 'couleur' } }, st.s));
    $$('input,select', f2).forEach(i => { const v = st.get(i.name); if (i.type === 'radio') i.checked = i.value === (v || 'couleur'); else if (v) i.value = v; }); f2.addEventListener('input', e => e.target.name && st.set(e.target.name, e.target.value)); f2.addEventListener('submit', e => e.preventDefault());
    K.preview({ el: $('#vue'), make, store: st }); const b = $('#prendre'); b.addEventListener('click', () => S.occupe(b, async () => { const ok = await K.download(await make().blob(), 'affiche-numeros-urgence.pdf'); if (ok) K.toast('Affiche téléchargée'); return ok; }));
  }

  /* ---------- tabac et vapotage ---------- */
  const f3 = $('#fumer'); if (f3) {
    const st = K.store('aoe:fumer', { ent: {}, loc: { public: false } }), P = window.PACK, base = () => Object.assign({ date: K.today(), style: { mode: 'couleur' }, metier: 'autre', eff: 'x1' }, st.s); let k = 'tabac';
    $$('input', f3).forEach(i => { const v = st.get(i.name); if (i.type === 'checkbox') i.checked = !!v; else if (v) i.value = v; }); f3.addEventListener('input', e => { if (!e.target.name) return; st.set(e.target.name, e.target.type === 'checkbox' ? e.target.checked : e.target.value); if (k !== 'vapoter') montrer('vapoter'); }); f3.addEventListener('submit', e => e.preventDefault());
    const pv = K.preview({ el: $('#vue'), make: () => P.seule(k, base()), store: st }), o = $$('#choix button'), montrer = v => { k = v; o.forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); pv.draw(); }; o.forEach(b => b.addEventListener('click', () => montrer(b.dataset.v)));
    [['#p-tabac', 'tabac', 'affiche-espace-sans-tabac.pdf'], ['#p-vapoter', 'vapoter', 'affiche-interdiction-vapoter.pdf']].forEach(([q, id, nom]) => { const b = $(q); b.addEventListener('click', () => { montrer(id); S.occupe(b, async () => { const ok = await K.download(await P.seule(id, base()).blob(), nom); if (ok) K.toast('Affiche téléchargée'); return ok; }); }); });
  }

  /* ---------- mes affiches sont-elles périmées ? ---------- */
  const f4 = $('#controle'); if (f4) {
    const v = $('#verdict'), calc = () => { const P = $$('.point', f4), rep = P.map(p => ($('input:checked', p) || {}).value), n = rep.filter(Boolean).length, ko = P.filter((p, i) => rep[i] === 'ko'), nsp = P.filter((p, i) => rep[i] === 'nsp'); $('#attente').hidden = n > 0; P.forEach((p, i) => { const z = $('.suite-point', p); z.hidden = !(rep[i] === 'ko' || rep[i] === 'nsp'); });
      if (!n) { v.hidden = true; return; } v.hidden = false; v.className = 'verdict' + (ko.length ? ' non' : ''); const nom = p => p.dataset.nom; v.replaceChildren(h('b', ko.length ? `${ko.length} ${ko.length > 1 ? 'affiches à refaire' : 'affiche à refaire'}` : n < P.length ? 'Rien à refaire pour l’instant' : nsp.length ? 'Rien de sûr à refaire, mais des points à vérifier' : 'Vos affiches sont à jour sur ces neuf points'), h('p', ko.length ? ko.map(nom).join(', ') + '.' : '', nsp.length ? ' À vérifier : ' + nsp.map(nom).join(', ') + '.' : '', n < P.length ? ` Il reste ${P.length - n} ${P.length - n > 1 ? 'points' : 'point'} à regarder.` : '', ko.length ? h('span', ' ', h('a', { href: 'creer.html' }, 'Refaire mes affiches')) : '')); };
    f4.addEventListener('change', calc); f4.addEventListener('submit', e => e.preventDefault()); calc();
  }

  /* ---------- retrouver son pack ---------- */
  const f5 = $('#retrouver'); if (f5) {
    const i = $('#ref'), er = $('#ref-e'), b = $('#ref-b'); f5.addEventListener('submit', e => { e.preventDefault(); const v = i.value.trim(); const dire = m => { er.textContent = m; m ? i.setAttribute('aria-invalid', 'true') : i.removeAttribute('aria-invalid'); if (m) i.focus(); }; if (!/^cs_[A-Za-z0-9_]{10,}$/.test(v)) return dire('La référence commence par « cs_ ». Elle figure sur le reçu envoyé par e-mail.'); dire(''); if (!window.CONFIG.lancement) return dire('Le paiement n’est pas encore ouvert sur ce site : aucune référence ne peut exister.');
      S.occupe(b, async () => { try { await K.verify(v); K.toast('Achat retrouvé'); location.href = 'creer.html'; } catch (x) { dire(x instanceof SyntaxError || x instanceof TypeError ? 'La vérification est indisponible. Réessayez dans quelques minutes.' : x.message); return false; } }); });
    const st = K.store('aoe', R ? R.vide() : {}), g = $('#fichier'), ge = $('#fichier-e'); g.addEventListener('change', async () => { const f = g.files[0]; if (!f) return; try { await st.importFile(f); ge.textContent = ''; K.toast('Sauvegarde ouverte'); setTimeout(() => { location.href = 'creer.html'; }, 700); } catch (x) { ge.textContent = x instanceof SyntaxError ? 'Ce fichier n’est pas une sauvegarde de ce service. Choisissez celui dont le nom commence par « sauvegarde-affichage ».' : x.message; } });
    const a = K.access('complet'), z = $('#etat'); if (a) { z.hidden = false; z.replaceChildren(h('b', 'Votre pack est actif sur cet appareil'), h('p', 'Jusqu’au ' + K.date(new Date(a.expire)) + '. ', h('a', { href: 'creer.html' }, 'Ouvrir mes affiches'))); }
  }

  /* ---------- exemple complet ---------- */
  const ex = $('#exemple'); if (ex) {
    const P = window.PACK, s = R.exemple(), D = { a4: [m => P.affiches(s, m), 'exemple-affiches-a4'], a3: [m => P.panneau(s, m), 'exemple-panneau-a3'], mail: [m => P.courriel(s, m), 'exemple-version-email'], reg: [m => P.registre(s, m), 'exemple-registre'] }; let v = 'a4';
    const pv = K.preview({ el: $('#vue'), make: () => D[v][0](null) }), o = $$('#onglets button'), aller = x => { v = x; o.forEach(b => { b.setAttribute('aria-selected', b.dataset.v === x); b.tabIndex = b.dataset.v === x ? 0 : -1; }); pv.goto(0); pv.draw(); $('#vue').classList.toggle('paysage', x === 'a3' || x === 'reg'); };
    o.forEach((b, i) => { b.addEventListener('click', () => aller(b.dataset.v)); b.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const n = o[(i + d + o.length) % o.length]; n.focus(); aller(n.dataset.v); } }); });
    $$('.galerie button').forEach(b => b.addEventListener('click', () => { const [d, id] = b.dataset.p.split(':'); aller(d); pv.goto(d === 'a4' ? (pv.doc.index[id] || 0) : 0); $('#vue').scrollIntoView({ behavior: K.calm ? 'auto' : 'smooth', block: 'center' }); }));
    const b = $('#specimen'); b.addEventListener('click', () => S.occupe(b, async () => { const ok = await K.download(await D[v][0]('SPÉCIMEN').blob(), 'SPECIMEN-' + D[v][1] + '.pdf'); if (ok) K.toast('Spécimen téléchargé'); return ok; }));
  }
})();
