# Déploiement Vue et PHP par FTP

## Première installation

1. Dans le dossier du code : `npm ci`, puis `npm run build`.
2. Transférer **tout le contenu de dist/** dans le dossier web.
3. Vérifier que PHP peut écrire dans `api/storage/`.
4. Ouvrir `adresse-du-site/forge/`.

Aucun compte MJ et aucun mot de passe ne sont nécessaires. PHP 8.1 minimum est requis pour les JSON ; Node.js 22.18 minimum est utilisé uniquement pour compiler le site. Aucun PDF ni base SQL à transférer.

## Les adresses

- `forge/` : liste des objets créés ; `forge/creer/` : formulaire de création. Transférer aussi ce sous-dossier.
- `shop-edit/` : nom → choix des objets → publication.
- `shop/#code-unique` : consultation d’une boutique et liste d’achat PNG.
- `catalogue/`, `fiches/`, `panier/` : autres écrans de l’atelier.

Les routes fonctionnent aussi dans un sous-dossier, par exemple `mon-site.fr/atelier/shop/#boutique-…`. Transférer les dossiers de routes et assets/ : ils permettent l’ouverture et le rafraîchissement directs des pages.

## Mettre à jour sans perdre les créations

1. Télécharger une sauvegarde de `api/storage/` et de l’éventuel `api/config.local.php`.
2. Préparer la nouvelle version avec `npm ci`, `npm test` puis `npm run build`.
3. Transférer les nouveaux fichiers et dossiers de dist/.
4. Ne pas supprimer ni remplacer les JSON du stockage serveur par des fichiers vides.
5. Recharger avec Ctrl+F5.

La configuration locale est facultative et sert seulement au chemin de stockage. Un ancien admin_password_hash est ignoré ; ne pas créer un nouveau mot de passe.

## Si une sauvegarde échoue

Vérifier que `api/storage/` existe, que PHP en est propriétaire ou dispose des droits d’écriture, et que les fichiers JSON/verrou sont modifiables. Des permissions 775 pour le dossier et 664 pour les fichiers peuvent convenir selon l’hébergement.

Le message affiché distingue un problème de dossier, de verrou et d’écriture JSON. Les fiches gardent aussi une copie locale ; le bouton « Envoyer mes fiches locales » est dans Mes fiches.

## Aperçu sur l’ordinateur

Lancer `npm start`, puis ouvrir http://127.0.0.1:4318/forge/. Une application Vue avec ces routes doit être servie par HTTP : ne pas ouvrir directement un fichier HTML.

Le joueur compose sa liste personnelle, ajuste les quantités et génère un PNG avec les visuels, statistiques, prix et total. La liste n’est pas soumise au MJ.
