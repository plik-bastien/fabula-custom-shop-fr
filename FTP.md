# Mise en ligne et mises à jour FTP

## Première installation

1. Dans le dossier du code, lancez `php tools/create-admin.php` et choisissez votre mot de passe MJ.
2. Lancez `npm run build`.
3. Transférez le contenu de `dist/` par FTP dans votre dossier web.
4. Vérifiez la présence de `api/config.local.php` et que PHP peut écrire dans `api/storage/`.
5. Ouvrez le site et cliquez sur Connexion MJ.

Hébergement requis : PHP 8.1 ou plus récent, sessions PHP actives. Aucun SQL requis. Les PDF ne sont pas à transférer. Ouvrir le fichier HTML directement sur l’ordinateur donne un aperçu local sans sauvegarde serveur.

## Mettre à jour sans perdre les créations

1. Téléchargez une sauvegarde de `api/storage/` et de `api/config.local.php`.
2. Préparez la version avec `npm test` puis `npm run build`.
3. Transférez les nouveaux `index.html`, `api/index.php`, `assets/` et `data/`.
4. Gardez le dossier serveur `api/storage/` et sa configuration : ne les supprimez pas et ne les remplacez pas par des fichiers vides.
5. Rechargez avec Ctrl+F5.

Les créations sont dans `api/storage/creations.json`, les boutiques dans `boutiques.json`. Ils sont créés par PHP après les premiers enregistrements. Le site affiche explicitement les erreurs d’écriture.

## Boutique en trois étapes

1. Donner un nom.
2. Cliquer sur les objets pour les ajouter dans la colonne de sélection à droite. Ouvrir l’accordéon « Filtre » pour rechercher et filtrer.
3. Publier, puis copier le lien `adresse-du-site/#boutique=code-unique`.

Le code est créé et enregistré par le serveur. Modifier la boutique conserve son lien. Le joueur compose sa liste personnelle avec les quantités et génère un PNG formaté, avec les prix et le total. La liste reste locale : aucun envoi au MJ ni écriture de panier sur le serveur.

## Anciennes créations locales

Après connexion MJ, utilisez « Envoyer mes fiches locales » pour transférer les fiches de ce navigateur vers le serveur. L’ancien fichier `data/objets-crees.json` reste un format de compatibilité ; les nouvelles sauvegardes passent par PHP.

Pour Apache, garder `api/storage/.htaccess`. Sur un hébergement différent, bloquer l’accès HTTP au stockage ou configurer un dossier hors de l’espace public. Les exports et sauvegardes se font en conservant les JSON originaux ; le build ne les reconstruit pas.

Documentation complète : README.md et docs/ dans le dossier du code.
