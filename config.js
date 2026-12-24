/* Réglages du site. Remplir editeur avant l'ouverture, puis : node tools/lancer.mjs https://domaine.fr */
window.CONFIG = {
  id: 'affichage-obligatoire-express', marque: 'Affichage Obligatoire Express', url: '',
  lancement: false,
  editeur: { nom: '', statut: '', siret: '', adresse: '', email: '', telephone: '', directeur: '' },
  hebergeur: { nom: 'GitHub, Inc.', adresse: '88 Colin P Kelly Jr St, San Francisco, CA 94107, États-Unis' },
  offres: [{ id: 'complet', nom: 'Pack affichage complet', prix: 29, description: 'Affiches A4, panneau A3, version à envoyer par e-mail et registre de suivi. Modifiable et réimprimable pendant 12 mois.' }]
};
