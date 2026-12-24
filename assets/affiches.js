/* Dessin des affiches et des quatre documents. Même tracé à l'écran et dans le PDF (kit/pdf.js).
   Les grands titres sont dessinés en tracés (assets/glyphes.js) ; le texte courant est en Helvetica. */
(function () {
  'use strict';
  const G = window.GLYPHES, LO = window.LOIS || {}, R = window.REGLES;
  const C = { sapin: '#0B5D3B', rouge: '#D61F17', encre: '#1D2F8F', noir: '#14181A', gris: '#57625D', filet: '#B9C4BE', pale: '#E9F1EC' };
  const M = 30, W = 535.28, AH = 841.89, FOOT = 40;
  const D = (a, b) => (a && String(a).trim()) || b || '';

  /* ---------- titres en tracés ---------- */
  const cache = {};
  const gl = ch => { if (cache[ch]) return cache[ch]; let e = G.g[ch]; if (!e) { const b = ch.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); e = G.g[b] || (b.length > 1 ? null : null); } if (!e) return cache[ch] = { a: 0, c: [] };
    const c = []; for (const m of e[1].matchAll(/([MLCZ])([^MLCZ]*)/g)) c.push([m[1], ...(m[2].trim() ? m[2].trim().split(/\s+/).map(Number) : [])]); return cache[ch] = { a: e[0], c }; };
  const net = t => String(t == null ? '' : t).replace(/\s+/g, ' ').replace(/'/g, '’').trim();
  const joint = (l, sep = ', ') => l.map(net).filter(Boolean).join(sep); // assemble les morceaux remplis
  const coupe = (t, n) => t.length > n ? t.slice(0, n - 1).trimEnd() + '…' : t;
  const larg = (t, z, ls = 0) => [...t].reduce((a, ch) => a + gl(ch).a * z / 1000 + ls, 0) - ls;
  function tit(d, t, x, y, z, o = {}) { t = String(t); const ls = o.ls || 0; if (o.align === 'right') x -= larg(t, z, ls); if (o.align === 'center') x -= larg(t, z, ls) / 2; const cmds = [];
    for (const ch of t) { const g = gl(ch), k = z / 1000; for (const c of g.c) { const v = [c[0]]; for (let i = 1; i < c.length; i += 2) v.push(x + c[i] * k, y - c[i + 1] * k); cmds.push(v); } x += g.a * k + ls; }
    if (cmds.length) d.path(cmds, { fill: o.color || C.noir }); return x; }
  /* plus grande taille où toutes les lignes tiennent en largeur */
  const taille = (lignes, w, max) => Math.min(max, ...lignes.map(l => w / (larg(l, 1000) / 1000 || 1)));
  /* coupe un texte libre en lignes puis choisit la plus grande taille qui tient dans w x h */
  function enligne(t, z, w) { const out = []; let l = ''; for (const m of net(t).split(' ')) { const e = l ? l + ' ' + m : m; if (larg(e, z) > w && l) { out.push(l); l = m; } else l = e; } if (l) out.push(l); return out; }
  function titBloc(d, t, x, y, w, h, max, o = {}) { let z = max, L; const lh = o.lh || .86; for (; z > 9; z -= 1) { L = enligne(t, z, w); if (L.length * z * lh <= h && L.every(l => larg(l, z) <= w + .5)) break; } L.forEach((l, i) => tit(d, l, o.align === 'right' ? x + w : x, y + z * .72 + i * z * lh, z, o)); return L.length * z * lh; }
  /* texte courant : taille ajustée pour tenir dans la hauteur donnée */
  function auto(d, t, x, y, w, h, o = {}) { let z = o.max || 14; const min = o.min || 6.5; while (z > min && d.measure(t, w, { size: z, bold: o.bold, lh: o.lh }) > h) z -= .25; return d.block(t, x, y, w, Object.assign({}, o, { size: z })); }

  /* ---------- charpente ---------- */
  const eco = s => (s.style || {}).mode === 'encre';
  function fond(d, s, x, y, w, h, c) { if (eco(s)) { d.rect(x + 1.5, y + 1.5, w - 3, h - 3, { stroke: c, lw: 3, fill: '#ffffff' }); return { c, on: c, off: '#ffffff', doux: C.gris }; } d.rect(x, y, w, h, { fill: c }); return { c, on: '#ffffff', off: c, doux: '#ffffff' }; }
  const raison = s => D((s.ent || {}).nom, 'Nom de votre entreprise');
  const adr = s => { const e = s.ent || {}; return joint([e.adresse, joint([e.cp, e.ville], ' ')]); };
  const jour = v => (window.K ? K.date(v) : String(v || '')).replace(/^1 /, '1er ');
  const refBase = b => /^[LRD]\. \d/.test(b) && !/code/.test(b) ? 'Code du travail, ' + b : b;
  /* espaces insécables : montants, numéros, ponctuation double */
  const insec = t => String(t).replace(/(\d) (\d{3})(?!\d)/g, '$1\u00a0$2').replace(/ ([;:!?»€%])/g, '\u00a0$1').replace(/([LRD]\.|n°|°|«|er|articles?) (?=[\dA-ZÀ-Ýa-z])/g, (m, a) => a === 'er' ? m : a + '\u00a0').replace(/(\d) (h|min|ans|jours|mois|euros)\b/g, '$1\u00a0$2').replace(/(\d\u00a0h) (\d\d)\b/g, '$1\u00a0$2').replace(/ (I{1,3}|IV)\b/g, '\u00a0$1');
  const court = v => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(v || ''); return m ? `${m[3]}/${m[2]}/${m[1]}` : ''; };
  function pied(d, s, base) { const y = AH - M - 22; d.line(M, y, M + W, y, { color: C.noir, lw: 1.2 }); const n = raison(s); d.str(n.length > 58 ? n.slice(0, 57) + '…' : n, M, y + 13, { size: 8.5, bold: true, color: C.noir }); const a = 'Affiché le ' + (court(s.date) || '....../....../......'); d.str(a, M, y + 23.5, { size: 7.5, color: C.gris }); d.str(refBase(base), M + W, y + 13, { size: 7.5, align: 'right', color: C.gris }); if ((s.ent || {}).exemple) d.str('Exemple fictif', M + W, y + 23.5, { size: 7.5, bold: true, align: 'right', color: C.rouge }); }
  function page(d, r, s, o = {}) { d.addPage(Object.assign({ bare: true }, o)); d.mark(r.nom, 1); if (!o.landscape) pied(d, s, r.base); return d; }
  /* grand bloc de titre : titre calé en bas à gauche, dessin en haut à droite. dessin = [fonction(d,x,y,r,f), largeur, hauteur] ;
     la taille du titre s'ajuste pour ne jamais toucher le dessin */
  const desc = l => /[gjpqyç,]/.test(l);
  function bloc(d, s, lignes, h, c, dessin, o = {}) { const f = fond(d, s, M, M, W, h, c), [fn, dw, dh] = dessin || [null, 0, 0], n = lignes.length, lk = o.lh || .84; let z = Math.min(o.max || 170, taille(lignes, W - 44, 200)); const base = (z, i) => M + h - 22 - (desc(lignes[n - 1]) ? z * .16 : 0) - (n - 1 - i) * z * lk; const heurte = z => lignes.some((l, i) => { const haut = base(z, i) - z * (/[ÀÂÉÈÊÎÔÛÇ]/.test(l) ? .86 : .74); return haut < M + 40 || (fn && haut < M + 22 + dh + 6 && larg(l, z) > W - 44 - dw - 14); }); while (z > 20 && heurte(z)) z -= 1;
    d.str(coupe(raison(s), 60), M + 22, M + 27, { size: 10, bold: true, color: f.on }); if (fn) fn(d, M + W - 22 - dw / 2, M + 22 + dh / 2, f); lignes.forEach((l, i) => tit(d, l, M + 20, base(z, i), z, { color: f.on })); return M + h; }
  /* rubrique : petit intitulé, valeur ou ligne à remplir à la main */
  function rub(d, lab, v, x, y, w, o = {}) { d.str(lab, x, y + 9, { size: o.lab || 9.5, color: C.gris }); if (!D(v)) { for (let i = 0; i < (o.lignes || 1); i++) d.line(x, y + 32 + i * 22, x + w, y + 32 + i * 22, { color: C.noir, lw: .8, dash: 2 }); return 14 + (o.lignes || 1) * 22; } return 14 + auto(d, insec(net(v)), x, y + 13, w, o.h || 60, { max: o.max || 14, min: 7, bold: o.bold !== false, lh: 1.25, color: o.color || C.noir }); }
  const arc = (cx, cy, r, a0, a1) => { const n = Math.max(1, Math.ceil(Math.abs(a1 - a0) / (Math.PI / 4))), st = (a1 - a0) / n, k = 4 / 3 * Math.tan(st / 4), out = [['M', cx + r * Math.cos(a0), cy + r * Math.sin(a0)]]; for (let i = 0; i < n; i++) { const a = a0 + i * st, b = a + st; out.push(['C', cx + r * (Math.cos(a) - k * Math.sin(a)), cy + r * (Math.sin(a) + k * Math.cos(a)), cx + r * (Math.cos(b) + k * Math.sin(b)), cy + r * (Math.sin(b) - k * Math.cos(b)), cx + r * Math.cos(b), cy + r * Math.sin(b)]); } return out; };
  const cote = (cmds) => cmds.map((c, i) => i ? c : ['L', c[1], c[2]]);
  const secteur = (cx, cy, r0, r1, a0, a1) => [...arc(cx, cy, r1, a0, a1), ...cote(arc(cx, cy, r0, a1, a0)), ['Z']];

  /* ---------- pictogrammes : géométrie simple, tracée sur la grille ---------- */
  const P = {
    loupe: (d, x, y, r, f) => { d.circle(x, y, r, { stroke: f.on, lw: r * .3 }); d.path([['M', x - r * .82, y + r * .82], ['L', x - r * 1.55, y + r * 1.55]], { stroke: f.on, lw: r * .36 }); d.circle(x, y, r * .36, { fill: f.on }); },
    croix: (d, x, y, r, f) => { d.rect(x - r * .34, y - r, r * .68, r * 2, { fill: f.on }); d.rect(x - r, y - r * .34, r * 2, r * .68, { fill: f.on }); d.path([['M', x - r * .62, y], ['L', x - r * .28, y], ['L', x - r * .1, y - r * .42], ['L', x + r * .14, y + r * .4], ['L', x + r * .3, y], ['L', x + r * .62, y]], { stroke: f.off, lw: r * .1 }); },
    flamme: (d, x, y, r, f) => { d.path([['M', x + r * .08, y - r * 1.15], ['C', x + r * .2, y - r * .45, x + r * .95, y - r * .3, x + r * .82, y + r * .42], ['C', x + r * .72, y + r * 1.02, x + r * .3, y + r * 1.12, x, y + r * 1.12], ['C', x - r * .5, y + r * 1.12, x - r * .86, y + r * .82, x - r * .84, y + r * .3], ['C', x - r * .82, y - r * .08, x - r * .56, y - r * .28, x - r * .44, y - r * .55], ['C', x - r * .3, y - r * .3, x - r * .26, y - r * .2, x - r * .14, y - r * .1], ['C', x + r * .06, y - r * .4, x + r * .1, y - r * .8, x + r * .08, y - r * 1.15], ['Z']], { fill: f.on }); d.path([['M', x + r * .04, y + r * .2], ['C', x + r * .4, y + r * .5, x + r * .4, y + r * .92, x, y + r * .94], ['C', x - r * .38, y + r * .92, x - r * .34, y + r * .5, x + r * .04, y + r * .2], ['Z']], { fill: f.off }); },
    /* cadran de 24 heures : un arc par équipe */
    cadran: (d, x, y, r, f, eq) => { d.circle(x, y, r, { stroke: f.on, lw: 2.2 }); for (let i = 0; i < 24; i++) { const a = i / 24 * 2 * Math.PI - Math.PI / 2, g = i % 6 === 0; d.line(x + Math.cos(a) * r, y + Math.sin(a) * r, x + Math.cos(a) * (r - (g ? 11 : 5.5)), y + Math.sin(a) * (r - (g ? 11 : 5.5)), { color: f.on, lw: g ? 2.6 : 1.2 }); } [['0 h', 0, -8], ['6 h', 1, 0], ['12 h', 0, 1], ['18 h', -1, 0]].forEach(([t, a, b], i) => d.str(t, x + a * (r + 13), y + (i === 0 ? -r - 5 : i === 2 ? r + 12 : 3), { size: 8.5, bold: true, align: 'center', color: f.on })); const l = eq.slice(0, 5), ep = Math.min(17, (r * .68) / Math.max(1, l.length)); l.forEach((e, i) => { const r1 = r - 17 - i * ep; e.forEach(([a, b]) => { if (a == null || b == null || a === b) return; if (b < a) b += 24; d.path(secteur(x, y, r1 - ep + 3, r1, a / 24 * 2 * Math.PI - Math.PI / 2, b / 24 * 2 * Math.PI - Math.PI / 2), { fill: f.on }); }); }); },
    livre: (d, x, y, r, f) => { for (let i = 0; i < 6; i++) { const h = r * (1.2 + (i * 37 % 5) * .17), w = r * .3; d.rect(x - r + i * r * .36, y + r - h, w, h, { fill: i === 2 ? undefined : f.on, stroke: i === 2 ? f.on : undefined, lw: 3 }); } d.rect(x - r * 1.1, y + r + 5, r * 2.3, 5, { fill: f.on }); },
    matrice: (d, x, y, r, f, sobre) => { const c = ['#0B5D3B', '#5F9E3E', '#E9B824', '#E4761F', '#D61F17']; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const v = Math.min(4, Math.round((i + (3 - j)) * 4 / 6)), k = r / 2; d.rect(x - r + i * k, y - r + j * k, k - 4, k - 4, sobre ? { stroke: f.on, lw: 1 + v * .9 } : { fill: v === 0 ? '#ffffff' : c[v] }); } },
    groupe: (d, x, y, r, f) => { [[-1.05, .28, .62], [1.05, .28, .62], [0, 0, .82]].forEach(([a, b, k], i) => { const X = x + a * r * .8, Y = y + b * r; if (i === 2) d.path([...arc(X, Y + r * 1.02, r * k * .98, Math.PI, 2 * Math.PI), ['Z']], { fill: f.off, stroke: f.off, lw: 10 }); d.path([...arc(X, Y + r * 1.02, r * k * .9, Math.PI, 2 * Math.PI), ['Z']], { fill: f.on }); d.circle(X, Y - r * .3 + (i < 2 ? r * .1 : 0), r * k * .52, { fill: f.on, stroke: i === 2 ? f.off : undefined, lw: 5 }); }); },
    soleil: (d, x, y, r, f) => { d.path([...arc(x, y, r, Math.PI, 2 * Math.PI), ['Z']], { fill: f.on }); for (let i = 0; i <= 8; i++) { const a = Math.PI + i * Math.PI / 8; d.path([['M', x + Math.cos(a) * r * 1.18, y + Math.sin(a) * r * 1.18], ['L', x + Math.cos(a) * r * 1.5, y + Math.sin(a) * r * 1.5]], { stroke: f.on, lw: r * .1 }); } },
    egal: (d, x, y, r, f) => { d.rect(x - r, y - r * .62, r * 2, r * .46, { fill: f.on }); d.rect(x - r, y + r * .16, r * 2, r * .46, { fill: f.on }); },
    formes: (d, x, y, r, f) => { const k = r * .62; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const X = x - r + i * k + k / 2, Y = y - r + j * k + k / 2, q = k * .36, t = (i * 2 + j * 5) % 5; if (t === 0) d.circle(X, Y, q, { fill: f.on }); else if (t === 1) d.rect(X - q, Y - q, q * 2, q * 2, { fill: f.on }); else if (t === 2) d.path([['M', X, Y - q], ['L', X + q, Y + q], ['L', X - q, Y + q], ['Z']], { fill: f.on }); else if (t === 3) d.circle(X, Y, q * .82, { stroke: f.on, lw: q * .36 }); else d.path([['M', X, Y - q * 1.15], ['L', X + q * 1.15, Y], ['L', X, Y + q * 1.15], ['L', X - q * 1.15, Y], ['Z']], { fill: f.on }); } },
    bulle: (d, x, y, r, f) => { d.path([['M', x - r, y - r * .8], ['L', x + r, y - r * .8], ['L', x + r, y + r * .45], ['L', x - r * .1, y + r * .45], ['L', x - r * .55, y + r], ['L', x - r * .55, y + r * .45], ['L', x - r, y + r * .45], ['Z']], { fill: f.on }); d.path([['M', x - r * .42, y - r * .55], ['L', x + r * .42, y + r * .2]], { stroke: f.off, lw: r * .17 }); d.path([['M', x + r * .42, y - r * .55], ['L', x - r * .42, y + r * .2]], { stroke: f.off, lw: r * .17 }); },
    urne: (d, x, y, r, f) => { d.rect(x - r, y - r * .1, r * 2, r * 1.1, { fill: f.on }); d.rect(x - r * .5, y + r * .06, r, r * .12, { fill: f.off }); d.path([['M', x - r * .36, y - r * .1], ['L', x - r * .22, y - r * 1.05], ['L', x + r * .5, y - r * .94], ['L', x + r * .38, y - r * .1], ['Z']], { fill: f.on, stroke: f.off, lw: 3 }); },
    camera: (d, x, y, r, f) => { d.path([['M', x - r, y - r * .5], ['L', x + r * .7, y - r * .78], ['L', x + r * .84, y + r * .02], ['L', x - r * .86, y + r * .3], ['Z']], { fill: f.on }); d.circle(x + r * .78, y - r * .38, r * .3, { fill: f.on, stroke: f.off, lw: 4 }); d.path([['M', x - r * .3, y + r * .24], ['L', x - r * .3, y + r * .8], ['L', x - r, y + r * .8]], { stroke: f.on, lw: r * .16 }); },
    goutte: (d, x, y, r, f) => { d.path([['M', x, y - r * 1.2], ['C', x + r * .3, y - r * .6, x + r * .8, y - r * .1, x + r * .8, y + r * .35], ['C', x + r * .8, y + r * .85, x + r * .4, y + r * 1.15, x, y + r * 1.15], ['C', x - r * .4, y + r * 1.15, x - r * .8, y + r * .85, x - r * .8, y + r * .35], ['C', x - r * .8, y - r * .1, x - r * .3, y - r * .6, x, y - r * 1.2], ['Z']], { fill: f.on }); d.path(arc(x, y + r * .35, r * .46, Math.PI * .55, Math.PI), { stroke: f.off, lw: r * .13 }); },
    lune: (d, x, y, r, f) => { d.circle(x, y, r, { fill: f.on }); d.circle(x + r * .42, y - r * .24, r * .84, { fill: f.off }); [[.62, -.5, .1], [.86, .06, .07], [.4, .1, .055]].forEach(([a, b, k]) => d.circle(x + a * r, y + b * r, k * r, { fill: f.on })); },
    verre: (d, x, y, r, f) => { d.path([['M', x - r * .72, y - r], ['L', x + r * .72, y - r], ['C', x + r * .72, y - r * .1, x + r * .42, y + r * .14, x, y + r * .14], ['C', x - r * .42, y + r * .14, x - r * .72, y - r * .1, x - r * .72, y - r], ['Z']], { fill: f.on }); d.path([['M', x - r * .5, y - r * .52], ['L', x + r * .5, y - r * .52]], { stroke: f.off, lw: r * .09 }); d.rect(x - r * .07, y + r * .1, r * .14, r * .8, { fill: f.on }); d.rect(x - r * .5, y + r * .86, r, r * .14, { fill: f.on }); },
    vape: (d, x, y, r, f) => { d.circle(x, y, r, { stroke: C.rouge, lw: r * .17, fill: '#ffffff' }); d.rect(x - r * .52, y + r * .06, r * .84, r * .22, { fill: C.noir, radius: r * .04 }); d.rect(x + r * .34, y + r * .1, r * .2, r * .14, { fill: C.noir }); d.circle(x - r * .4, y + r * .17, r * .045, { fill: '#ffffff' }); [[.46, -.12, .1], [.3, -.3, .14], [.02, -.42, .19], [.42, -.46, .08]].forEach(([a, b, k]) => d.circle(x + a * r, y + b * r, k * r, { stroke: C.noir, lw: r * .05 })); const a = Math.PI / 4; d.path([['M', x - Math.cos(a) * r * .93, y - Math.sin(a) * r * .93], ['L', x + Math.cos(a) * r * .93, y + Math.sin(a) * r * .93]], { stroke: C.rouge, lw: r * .17 }); }
  };

  /* ---------- données mises en forme ---------- */
  const hh = v => { const m = /^(\d\d):(\d\d)$/.exec(v || ''); return m ? +m[1] + +m[2] / 60 : null; };
  const heure = v => { const m = /^(\d\d):(\d\d)$/.exec(v || ''); return m ? `${+m[1]} h${m[2] === '00' ? '' : ' ' + m[2]}` : ''; };
  const plage = (a, b) => heure(a) && heure(b) ? `${heure(a)} à ${heure(b)}` : heure(a) || heure(b) || '';
  const equipes = s => ((s.hor || {}).eq || []).filter(e => e && Object.values(e).some(v => D(v)));
  const membres = s => ((s.cse || {}).membres || []).filter(e => e && D(e.nom));
  const conv = s => { const c = s.conv || {}, k = (window.CONVENTIONS || {})[String(c.idcc || '').replace(/^0+/, '')]; return D(c.titre) || (k ? k[1] : ''); };
  const DDD = 'Défenseur des droits : 09 69 39 00 00. Plateforme anti-discriminations : 39 28. Courrier gratuit : Défenseur des droits, Libre réponse 71120, 75342 Paris cedex 07.';
  const CRIT = { famille: 'la situation de famille : congés du conjoint ou du partenaire de Pacs, enfant ou adulte handicapé, personne âgée en perte d’autonomie au foyer', anciennete: 'l’ancienneté dans l’entreprise', autre: 'l’activité chez un autre employeur' };
  const nomArt = k => k[0] === 'P' ? 'Article ' + k.slice(1) + ' du code pénal' : 'Article ' + k[0] + '. ' + k.slice(1) + ' du code du travail';
  const contacts = s => { const i = s.insp || {}, m = s.med || {}, c = s.cse || {}; const o = [['Médecin du travail', joint([m.nom, m.service, m.adresse]), m.tel], ['Inspection du travail', joint([i.nom, i.service, i.adresse]), i.tel], ['Défenseur des droits', 'Libre réponse 71120, 75342 Paris cedex 07', '09 69 39 00 00']]; if (R.cseSeuil(s) && c.etat === 'elu') o.push(['Référent harcèlement du CSE', c.ref, c.reftel]); if (D(c.ref2)) o.push(['Référent de l’entreprise', c.ref2, c.ref2tel]); return o; };

  /* articles de loi en colonnes ; renvoie la clé et la ligne où reprendre si ça ne tient pas */
  const memo = {}; // taille trouvée une fois pour toutes : l'aperçu se redessine à chaque frappe
  function colonnes(d, cles, x, y, w, h, n, max, min, o = {}) {
    const g = 18, cw = (w - g * (n - 1)) / n; let z = max, items;
    const pose = (z, dry) => { let c = 0, yy = y; const lh = z * 1.36; for (const k of cles) { const T = nomArt(k); if (yy + lh * 3.2 > y + h) { c++; yy = y; } if (c >= n) return false; if (!dry) { d.str(T, x + c * (cw + g), yy + z * .9, { size: z, bold: true, color: o.color || C.encre }); } yy += lh * 1.12;
      for (const p of LO[k]) { const ls = d.wrapLines(insec(p), z, cw); for (const l of ls) { if (yy + lh > y + h + .5) { c++; yy = y; if (c >= n) return false; } if (!dry) d.str(l, x + c * (cw + g), yy + z * .9, { size: z, color: C.noir }); yy += lh; } yy += z * .22; } yy += z * .75; } return true; };
    const cle = [cles.join(), w, h, n, max, min].join('|'); if (memo[cle]) z = memo[cle]; else { while (z > min && !pose(z, true)) z -= .1; memo[cle] = z; } const ok = pose(z, true); pose(z, false); return ok;
  }
  /* même découpe que kit/pdf.js */
  Doc.prototype.wrapLines = function (t, size, w) { const out = []; for (const para of Doc.clean(t).split('\n')) { let line = ''; for (const word of para.split(' ')) { const e = line ? line + ' ' + word : word; if (this.textWidth(e, size) > w && line) { out.push(line); line = word; } else line = e; } out.push(line); } return out; };

  window.AFF = { coupe, joint, insec, refBase, C, M, W, AH, G, D, P, net, larg, tit, taille, titBloc, enligne, auto, eco, fond, raison, adr, jour, court, pied, page, bloc, rub, arc, secteur, hh, heure, plage, equipes, membres, conv, DDD, CRIT, nomArt, contacts, colonnes };
})();
