# Site OSE Solutions

Site statique : HTML, CSS et un peu de JavaScript. Pas de WordPress, pas de base de données, aucune dépendance à installer.

## Les dossiers
- `public/` : le site fini. C'est ce dossier qu'on met en ligne.
- `src/pages.mjs` : les textes et la structure de chaque page.
- `src/style.css` : les couleurs, la typographie, la mise en page.
- `src/svg.mjs` : le logo, les illustrations, les icônes.
- `src/mouvement.js` : toutes les animations au défilement.
- `src/app.js` : le menu, les formulaires, la recherche de démonstration.
- `src/mentions.txt` : les mentions légales.

## Modifier le site
1. Changer un fichier dans `src/` (jamais les pages dans `public/`, elles sont régénérées).
2. Lancer `node build.mjs`.
3. Pour voir le résultat : `npx serve public`, puis ouvrir l'adresse affichée.

Les animations se coupent toutes seules chez les visiteurs qui ont demandé moins d'animations dans leur système. Sur Mac : Réglages > Accessibilité > Affichage > Réduire les animations. Le site reste alors complet, en version fixe.

## Mettre en ligne avec Cloudflare Pages
1. Envoyer ce dossier dans un dépôt GitHub.
2. Dans Cloudflare Pages, créer un projet relié à ce dépôt.
3. Commande de build : `node build.mjs`. Dossier de sortie : `public`.
4. Tester sur l'adresse provisoire avant de toucher au nom de domaine.

Les adresses des pages sont les mêmes que sur le site WordPress (`/impression/`, `/contact/`, etc.).

## À faire avant la mise en ligne
- [ ] Relier les formulaires : compléter `ENVOI` en haut de `src/app.js`. Tant que c'est vide, rien n'est envoyé.
- [ ] Remplacer les photos et logos de `public/assets/img/` par les fichiers d'origine (mêmes noms, ou adapter `src/pages.mjs`).
- [ ] Faire valider par OSE : le délai moyen de 3 h 26, l'intervention en 4 h, les « plus de 15 ans », l'offre d'emploi, la liste des partenaires.
- [ ] Mentions légales : mettre à jour l'hébergeur (article 1.3) si on quitte OVH, ajouter le directeur de la publication, relire les articles 9, 11 et 12 sur la publicité.
- [ ] Vérifier où sont hébergés les emails @ose-solutions.fr avant de modifier le domaine ou de résilier l'hébergement.
- [ ] Exporter les messages et candidatures stockés dans WordPress.
