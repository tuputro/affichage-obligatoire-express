/* En-tête, pied et outils communs à toutes les pages. */
export const MARQUE = 'Affichage Obligatoire Express';
const PIN = '<symbol id="punaise" viewBox="0 0 26 26"><ellipse cx="13" cy="13" rx="11.5" ry="11.5" fill="#a5130d"/><circle cx="12.4" cy="12" r="10.6" fill="#d61f17"/><circle cx="12" cy="11" r="6.4" fill="#ef4a40"/><path d="M8.2 8.6a5 5 0 0 1 4.6-2.4" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity=".85"/></symbol>';
export const pin = '<svg class="pin" viewBox="0 0 26 26" aria-hidden="true"><use href="#punaise"/></svg>';
export const logo = '<svg viewBox="0 0 34 42" aria-hidden="true"><path d="M3 6h28v34H3z" fill="#0b5d3b"/><path d="M8 17h18v4H8zM8 24h18v4H8zM8 31h11v4H8z" fill="#fff"/><circle cx="17" cy="7" r="6" fill="#d61f17"/><circle cx="15.6" cy="5.6" r="1.8" fill="#fff" opacity=".8"/></svg>';
export const feuille = (src, alt, o = {}) => `<figure class="feuille vent${o.c ? ' ' + o.c : ''}"${o.r ? ` style="--r:${o.r}deg"` : ''} data-reveal="${o.rev || 'epingle'}"${o.d ? ` data-delay="${o.d}"` : ''}>${pin}<img src="assets/img/${src}" alt="${alt}" width="${o.w || 595}" height="${o.h || 842}"${o.now ? '' : ' loading="lazy"'} decoding="async"></figure>`;
const NAV = [['exemple.html', 'Exemple'], ['outils.html', 'Outils gratuits'], ['guides.html', 'Guides'], ['index.html#prix', 'Prix'], ['aide.html', 'Aide']];
const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
/* espaces insécables devant la ponctuation double, dans les guillemets et les montants */
const insec = t => t.replace(/>([^<]+)/g, (_, x) => '>' + x.replace(/ ([?!:;»€])/g, '&nbsp;$1').replace(/« /g, '«&nbsp;').replace(/\b([LRD])\. (?=\d)/g, '$1.&nbsp;').replace(/\b(articles?) (?=[LRD]\.|\d)/g, '$1&nbsp;').replace(/(\d) (h|ans|mois|jours|m²)\b/g, '$1&nbsp;$2').replace(/(\d) (\d{3})(?!\d)/g, '$1&nbsp;$2'));
export function page(p) { return insec2(brut(p)); }
const insec2 = s => { const i = s.indexOf('<body'); const j = s.lastIndexOf('</footer>'); return s.slice(0, i) + insec(s.slice(i, j)) + s.slice(j); };
function brut(p) {
  const sc = ['config.js', ...(p.moteur || p.pdf ? ['kit/pdf.js'] : []), 'kit/kit.js', 'assets/site.js', ...(p.moteur ? ['glyphes', 'lois', 'conventions', ...(p.annuaire ? ['annuaire'] : []), ...(p.tabac ? ['tabac'] : []), 'regles', 'affiches', 'fiches', 'documents'].map(x => `assets/${x}.js`) : []), ...(p.js || [])];
  const ld = p.ld ? [].concat(p.ld).map(x => `\n<script type="application/ld+json">${JSON.stringify(x)}</script>`).join('') : '';
  return `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(p.titre)}</title>
<meta name="description" content="${esc(p.desc)}">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#0b5d3b">
<meta property="og:type" content="${p.article ? 'article' : 'website'}">
<meta property="og:locale" content="fr_FR">
<meta property="og:site_name" content="${MARQUE}">
<meta property="og:title" content="${esc(p.titre)}">
<meta property="og:description" content="${esc(p.desc)}">
<meta property="og:image" content="og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="preload" href="assets/fonts/sofia-sans-extra-condensed-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="assets/fonts/fonts.css">
<script src="kit/avant.js"></script><link rel="stylesheet" href="kit/kit.css">
<link rel="stylesheet" href="assets/site.css">${ld}
</head>
<body${p.classe ? ` class="${p.classe}"` : ''}${p.prive ? ' data-prive' : ''}>
<a class="saut" href="#contenu">Aller au contenu</a>
<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>${PIN}</defs></svg>
<header class="tete" data-header><div class="cadre tete-in"><a class="marque" href="index.html">${logo}<span>Affichage Obligatoire<br>Express</span></a>
<button class="burger" type="button" data-menu aria-expanded="false" aria-controls="nav"><i aria-hidden="true"></i>Menu</button>
<nav class="nav" id="nav" data-nav aria-label="Menu principal">${NAV.map(([u, t]) => `<a href="${u}">${t}</a>`).join('')}<a class="k-btn" href="creer.html">Créer mes affiches</a></nav></div></header>
<main id="contenu">
${p.corps}
</main>
<footer class="pied"><div class="cadre"><div class="pied-in"><div><a class="marque" href="index.html">${logo}<span>Affichage Obligatoire<br>Express</span></a><p>Les affiches de l’employeur, remplies avec vos informations, prêtes à imprimer.</p></div>
<div><h2>Le service</h2><ul><li><a href="creer.html">Créer mes affiches</a></li><li><a href="exemple.html">Voir un exemple complet</a></li><li><a href="index.html#prix">Prix</a></li><li><a href="retrouver.html">Retrouver mon pack</a></li><li><a href="aide.html">Aide et questions</a></li></ul></div>
<div><h2>Gratuit</h2><ul><li><a href="quels-affichages.html">Quels affichages chez moi ?</a></li><li><a href="affiches-perimees.html">Mes affiches sont-elles périmées ?</a></li><li><a href="affiche-secours.html">Affiche des numéros d’urgence</a></li><li><a href="affiche-interdiction-fumer.html">Affiche interdiction de fumer</a></li><li><a href="guides.html">Tous les guides</a></li></ul></div>
<div><h2>Informations</h2><ul><li><a href="mentions-legales.html">Mentions légales</a></li><li><a href="cgv.html">Conditions de vente</a></li><li><a href="confidentialite.html">Confidentialité</a></li></ul></div></div>
<small>Service privé d’aide à la rédaction, sans lien avec l’administration. Il ne remplace pas un conseil juridique : l’employeur relit, complète et signe. Règles et textes vérifiés le 24 décembre 2026.</small></div></footer>
${sc.map(s => `<script src="${s}"></script>`).join('\n')}
</body>
</html>
`; }
export const faq = l => `<div class="faq">${l.map(([q, r]) => `<details class="q"><summary>${q}</summary><div>${r}</div></details>`).join('')}</div>`;
const nu = s => s.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
export const ldFaq = l => ({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: l.map(([q, r]) => ({ '@type': 'Question', name: nu(q), acceptedAnswer: { '@type': 'Answer', text: nu(r) } })) });
export const fin = (t, d, img = 'a4-secours.svg', alt = 'Affiche des numéros d’urgence de l’exemple') => `<section class="vert fin"><div class="cadre fin-in"><div><h2 data-split>${t}</h2><p class="chapo">${d}</p><div class="boutons"><a class="k-btn" href="creer.html">Créer mes affiches</a><a class="k-btn ghost" href="exemple.html">Voir l’exemple complet</a></div></div>${feuille(img, alt, { r: 3 })}</div></section>`;

/* références d'articles insécables */
export const nb = s => s.replace(/([LRD]\. [\d-]+|\d+-\d+(?:-\d+)*)/g, '<span class="nb">$1</span>');
