# L’Atelier Fabula

Forge d’équipements, catalogue illustré et boutiques de jeu pour Fabula Ultima. Interface en français, inspirée du livre. Les objets créés et les boutiques sont enregistrés dans des fichiers JSON sur le serveur PHP.

## Installer une première fois

Il faut **Node.js 22 ou plus récent** sur votre ordinateur pour préparer les fichiers, et **PHP 8.1 ou plus récent** sur l’hébergement. Aucune base SQL ni dépendance npm n’est nécessaire pour utiliser le site.

Depuis ce dossier :

```powershell
php tools/create-admin.php
npm run build
```

La première commande vous fait choisir le mot de passe MJ et crée `api/config.local.php`. La seconde prépare **`dist/`**, le dossier à transférer par FTP.

1. Transférez **le contenu de `dist/`** dans le dossier web de votre choix.
2. Vérifiez que `api/config.local.php` a bien été transféré.
3. Le dossier `api/storage/` doit être accessible en écriture à PHP. Votre hébergeur peut vous indiquer les permissions nécessaires.
4. Ouvrez l’adresse du site, cliquez sur **Connexion MJ** et utilisez votre mot de passe.
5. Créez une fiche : le message « Fiche enregistrée dans le JSON du serveur » confirme la sauvegarde.

Les PDF originaux ne sont pas nécessaires sur l’hébergement. Le site fonctionne à la racine d’un domaine ou dans un sous-dossier. Utilisez l’adresse HTTPS de votre hébergement pour l’utilisation normale.

Pour un essai sur votre ordinateur : `npm start`, puis `http://127.0.0.1:4318`. La commande utilise PHP. Définissez `FABULA_PHP` si `php` n’est pas dans votre PATH. Ouvrir directement `dist/index.html` permet seulement un aperçu avec copies locales, sans publication serveur.

## Mettre à jour facilement par FTP

1. **Sauvegardez sur votre ordinateur** le dossier serveur `api/storage/` et le fichier `api/config.local.php`.
2. Modifiez le code, ou récupérez la nouvelle version avec `git pull` si un dépôt distant a été configuré.
3. Lancez `npm test`, puis `npm run build`.
4. Transférez les nouveaux fichiers de `dist/` par FTP : `index.html`, `api/index.php`, `assets/` et `data/`.
5. **Conservez sur le serveur `api/storage/` et `api/config.local.php`** : ne les supprimez pas et ne les remplacez pas par un dossier vide.
6. Rechargez la page avec Ctrl+F5, puis vérifiez une fiche et une boutique.

Vous n’avez pas à réexporter les créations à chaque mise à jour. Elles restent dans le JSON du serveur. Le build normal utilise le catalogue JSON déjà présent dans le dépôt et ne relit pas les PDF.

Pour revenir en arrière : remettez les anciens fichiers du site et conservez les JSON actuels. Si vous devez restaurer les données, arrêtez les modifications puis remettez votre sauvegarde de `api/storage/`.

## Créer une boutique

1. **Nom** : ouvrez l’onglet « Créer une boutique », donnez un nom, puis cliquez sur Suivant.
2. **Choix des objets** : ouvrez l’accordéon « Filtre » pour rechercher par nom, type ou source, puis cliquez sur les équipements dans la même présentation que le catalogue. Ils s’ajoutent dans la colonne de droite, où le bouton × permet de les retirer. Un second clic sur un objet dans le catalogue le retire également. Vos créations sauvegardées sont disponibles aussi.
3. **Publier** : cliquez sur Publier. Le serveur enregistre la sélection et renvoie un identifiant unique.

Le lien ressemble à `https://votre-site.fr/atelier/#boutique=boutique-…`. Copiez-le aux joueurs. Il ouvre uniquement cette boutique. Modifier puis republier la même boutique conserve son lien. Une nouvelle boutique obtient un autre identifiant. Le lien est public : il ne constitue pas un compte joueur ni une permission d’administration.

## Liste d’achat du joueur

Le joueur ajoute les objets à sa liste, ajuste les quantités et peut indiquer son personnage. Le bouton **« Générer l’image de ma liste »** prépare un PNG au format des fiches du livre : visuel, nom et quantité, prix de la ligne, statistiques, effets, prix unitaire et total général.

La liste reste dans le navigateur du joueur et n’est pas envoyée au MJ ni enregistrée sur le serveur. Il n’y a pas de validation d’achat, de réservation de stock ni de débit de fiche de personnage. Le joueur télécharge simplement son image.

## Où sont les sauvegardes ?

| Fichier serveur | Contenu |
| --- | --- |
| `api/storage/creations.json` | Objets créés avec la forge |
| `api/storage/boutiques.json` | Nom, sélection et publication des boutiques |
| `api/storage/*.backup.json` | Copie précédente avant une écriture |

Ces fichiers apparaissent après les premières sauvegardes. Ils sont écrits sous verrou pour éviter que deux enregistrements se remplacent. Avec Apache, `.htaccess` bloque leur téléchargement direct ; les lectures utiles passent par l’API. Sur un autre serveur, bloquez également l’accès HTTP à `api/storage/` ou choisissez un `storage_dir` hors du dossier public dans `api/config.local.php`.

Le navigateur garde une copie locale des fiches. Le bouton « Envoyer mes fiches locales » permet de transférer vos anciennes fiches vers le serveur après connexion MJ. Une erreur de sauvegarde serveur est affichée et ne doit pas être confondue avec un enregistrement réussi.

## Développer et vérifier

```powershell
npm run build
npm test
npm run test:browser
```

Les tests navigateur demandent Playwright et Chrome, et les tests serveur demandent PHP. Ils utilisent un dossier temporaire et un mot de passe de test, sans toucher à vos JSON réels. `PLAYWRIGHT_MODULE` permet de préciser le chemin d’une installation Playwright existante. Voir [docs/DEVELOPPEMENT.md](docs/DEVELOPPEMENT.md).

Le code est suivi par un **dépôt Git local** dans ce dossier. Aucun dépôt distant n’est configuré automatiquement.

```powershell
git status
git add .
git commit -m "Description de la modification"
```

`api/config.local.php`, les sauvegardes serveur, les données personnelles locales, `dist/` et les fichiers générés ne sont pas versionnés.

## Documentation du code

- [Architecture et points de modification](docs/DEVELOPPEMENT.md)
- [API et formats JSON](docs/API.md)
- [Installation FTP](FTP.md)

Les règles de base, les options des Atlas et les améliorations maison sont distinguées dans les fiches. La présence d’un objet dans le catalogue n’active pas automatiquement une option de campagne.
