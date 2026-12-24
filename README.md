# Affichage Obligatoire Express

Affiches obligatoires de l'employeur (1 à 49 salariés), remplies avec ses informations et prêtes à imprimer : affiches A4, panneau A3, version e-mail, registre de suivi. 29 € en une fois, 12 mois de modifications. Tout se calcule dans le navigateur ; aucune donnée n'est envoyée.

## Lancer en local
`python3 -m http.server 8000` à la racine, puis http://localhost:8000/. Le HTML est généré et versionné : après une modification dans `tools/pages/` ou `tools/coquille.mjs`, lancer `node tools/build.mjs`.

## Où se trouve quoi
- `config.js` : marque, prix, éditeur, ouverture du paiement. `functions/_lib/offres.js` porte les mêmes offres côté serveur.
- `assets/regles.js` : moteur de règles (quoi afficher, où, texte, lien, amende). C'est le premier fichier à mettre à jour quand le droit change.
- `assets/lois.js` : textes de loi reproduits. `assets/conventions.js`, `assets/annuaire.js` : instantanés publics du 24/12/2026.
- `assets/affiches.js` (dessin), `assets/fiches.js` (une fonction par affiche), `assets/documents.js` (les quatre fichiers), `assets/glyphes.js` (tracés des titres), `assets/tabac.js` (modèle officiel, à ne pas retoucher).
- `assets/creer.js` : questionnaire et livraison. `assets/outils.js` : outils gratuits et exemple. `assets/accueil.js`, `assets/site.js`, `assets/site.css`.
- `python3 tools/images.py` : régénère les vignettes des affiches et `og.png` après un changement de dessin.
- `kit/` : moteur commun, ne pas modifier.

## Ouvrir le site
1. Remplir `editeur` (et l'hébergeur si le site change de maison) dans `config.js`.
2. Dans Cloudflare Pages, ajouter le secret `STRIPE_SECRET_KEY`.
3. `node tools/lancer.mjs https://domaine.fr` : retire les noindex, écrit robots.txt et sitemap.xml, active le paiement.
4. Faire un achat réel, télécharger les quatre fichiers, se rembourser.

## Mise à jour du droit (une fois par trimestre)
Relire la fiche F23106 de service-public, l'article 222-33 du code pénal, les articles 225-1 à 225-4, l'arrêté tabac du 21 juillet 2025, et l'état de la loi sur la transparence des salaires. Changer ensuite les dates « 24 décembre 2026 » dans `tools/`, `assets/regles.js` et `assets/documents.js`.
