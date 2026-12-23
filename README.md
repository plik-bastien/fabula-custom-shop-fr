# L’Atelier Fabula · Vue 3

Forge, catalogue illustré, fiches, panier d’images et boutiques partagées. Toutes les interfaces actives sont des composants Vue 3. Vue Router gère la navigation et le style du livre est conservé.

## Routes

| Adresse | Utilisation |
| --- | --- |
| `/` | Accueil illustré sans menu, avec accès Forge, Catalogue et Boutiques |
| `/forge/` | Mes objets créés, avec bandeau « Créer un objet » |
| `/forge/creer/` | Formulaire de création des armes, armures, boucliers et accessoires |
| `/shop/#boutique-…` | Afficher une boutique et préparer sa liste d’achat PNG |
| `/shop-edit/` | Créer ou modifier une boutique en trois étapes |
| `/boutiques/` | Retrouver, ouvrir et modifier les boutiques créées |
| `/catalogue/` | Catalogue complet et filtres |
| `/fiches/` | Ancienne adresse, conservée pour la liste des objets créés |
| `/panier/` | Assembler plusieurs fiches dans une image |

Le site fonctionne à la racine d’un domaine ou dans un sous-dossier : par exemple `/atelier/forge/`. Les liens de boutique pointent automatiquement vers `/atelier/shop/#code`. Les anciens liens `/#boutique=code` continuent d’ouvrir la boutique.

## Navigation

L’accueil donne accès à trois espaces distincts : Forge, Catalogue et Boutiques, tous dans le même onglet. L’en-tête avec le menu et le raccourci « Pour imprimer » est retiré. Un fil d’Ariane commun indique « Accueil › section › page courante » ; les étapes précédentes sont cliquables et la page courante est signalée. Les rayons et l’impression des boutiques publiques reprennent la même présentation pour leur navigation locale.

La forge démarre par les objets créés et le bouton « Créer un objet ». La création et la gestion des boutiques sont dans Boutiques. Les boutiques publiques conservent leur présentation indépendante.

## Installer une première fois

Il faut **Node.js 22.18 ou plus récent** pour préparer les fichiers, et **PHP 8.1 ou plus récent** sur l’hébergement. Aucune base SQL. Aucune connexion MJ et aucun mot de passe à configurer.

Dans le dossier du code :

```powershell
npm ci
npm run build
```

Transférez **le contenu de `dist/`** par FTP dans votre dossier web, puis ouvrez `adresse-du-site/forge/`.

Le dossier **`api/storage/` doit être accessible en écriture à PHP**. Les JSON sont créés automatiquement au premier enregistrement. Si nécessaire, utilisez les permissions adaptées à votre hébergement (souvent 775 pour le dossier et 664 pour les fichiers), avec le bon propriétaire.

`api/config.local.php` est facultatif. Il ne sert plus qu’à choisir un autre dossier de stockage :

```php
<?php
return ['storage_dir' => __DIR__ . '/storage'];
```

Un ancien `admin_password_hash` peut rester dans ce fichier : il est ignoré. Les écritures sont disponibles depuis les interfaces sans compte.

## Tester sur son ordinateur

```powershell
npm run build
npm start
```

Ouvrir **http://127.0.0.1:4318/forge/**. PHP est nécessaire pour les sauvegardes. Si `php` n’est pas dans votre PATH, renseignez `FABULA_PHP` avec son chemin.

L’application Vue doit être ouverte par HTTP, pas en ouvrant directement un fichier HTML avec `file://`.

Pour développer avec rechargement automatique : garder le serveur PHP lancé, puis `npm run dev` dans un second terminal. Vite utilise le serveur PHP local pour `/api/`.

## Mettre à jour facilement par FTP

1. Sauvegarder sur l’ordinateur le dossier serveur **`api/storage/`** et votre éventuel **`api/config.local.php`**.
2. Récupérer/modifier le code. Lancer `npm ci` si les dépendances ont changé.
3. Lancer `npm test`, puis `npm run build`.
4. Transférer les fichiers de `dist/`, notamment `index.html`, les dossiers de routes (`forge/`, `shop/`, `shop-edit/`, etc.), `assets/`, `data/` et `api/index.php`.
5. **Conserver les JSON et la configuration du serveur** : ne pas remplacer `api/storage/` par un dossier vide.
6. Recharger avec Ctrl+F5, puis vérifier `/forge/` et un lien de boutique.

Les dossiers de routes contiennent de vrais points d’entrée HTML : recharger directement `/shop-edit/` fonctionne aussi sur les hébergements FTP sans réécriture d’URL. Le build normal utilise les données déjà présentes dans le dépôt et ne relit pas les PDF.

## Créer une boutique

1. **Nom** : donner un nom à la boutique.
2. **Choix des objets** : ouvrir l’accordéon « Filtre » pour rechercher par nom, type ou source. Cliquer sur un équipement l’ajoute dans la colonne de droite ; recliquer le retire. Le bouton × permet aussi de le retirer.
3. **Publier** : PHP enregistre la boutique et crée son code unique. Copier le lien `/shop/#code` aux joueurs.

Modifier et republier une boutique conserve son lien. Une nouvelle boutique obtient un autre code. Les créations de la forge sont proposées dans la sélection.

## Liste d’achat du joueur

Une illustration manga est affichée automatiquement en en-tête de chaque boutique, avec son nom. La boutique commence par les catégories (Armes, Boucliers, Armures, Accessoires). Seules les armes proposent des sous-catégories : Épées, Arcs, Arbalètes, Pistolets, Fusils, etc. Armures, boucliers et accessoires affichent directement leurs objets. Les sous-catégories remplacent la grille des catégories, avec une flèche « Retour » dans la première case. Les fiches s’affichent après ce choix. Le fil de navigation permet de remonter et « Tous les équipements » donne accès au catalogue complet. Ces regroupements servent uniquement à la navigation et ne changent pas les règles.

Sur mobile (850 px et moins), la sélection est accessible par une barre fixe en bas de l’écran, avec le nombre d’objets et le total. Elle ouvre une fenêtre pour voir les fiches, retirer des objets et valider vers la préparation de l’image. Sur grand écran, la sélection reste dans la colonne de droite.

La boutique et la sélection du joueur occupent chacune une moitié de la page : catalogue à gauche, sélection à droite avec une icône de sac en pixels et le total. Les deux colonnes utilisent les mêmes fiches avec visuel, prix, statistiques et effets. Chaque objet ne peut être sélectionné qu’une fois ; aucun champ de quantité. « Valider » ouvre la page de préparation (`/shop/?etape=impression#boutique-…`) : les flèches changent l’ordre et un clic sur un visuel ouvre la galerie. L’aperçu se met à jour automatiquement et « Télécharger l’image à imprimer » produit un PNG au format des fiches, avec les statistiques et les prix des objets. Le total reste affiché dans l’interface et aucun récapitulatif de commande n’est ajouté aux fiches de l’image. L’ordre, les visuels et le nom du personnage sont conservés dans le navigateur pour chaque boutique.

Cette liste reste dans le navigateur : **aucun envoi au MJ ni enregistrement du panier sur le serveur**. Le nom du personnage est facultatif.

## Sauvegardes et Git

- `api/storage/creations.json` : configurations des objets créés.
- `api/storage/boutiques.json` : boutiques, objets sélectionnés et codes publics.
- `*.backup.json` : version précédente avant écriture.
- Le navigateur conserve aussi les fiches non synchronisées et les paniers locaux. Les boutons « Exporter » et « Importer » dans Mes objets créés permettent de transférer les créations via un fichier JSON.

Le dépôt Git local est dans ce dossier. Aucun dépôt distant n’est configuré automatiquement. `dist/`, `node_modules/`, `public/` généré, les JSON serveur et `config.local.php` sont ignorés.

```powershell
git status
git add .
git commit -m "Description de la modification"
```

## Code et vérifications

```powershell
npm test
npm run test:browser
```

Les tests navigateur demandent Playwright et Chrome ; ils utilisent un vrai PHP avec un stockage temporaire. `PLAYWRIGHT_MODULE` permet de préciser le chemin d’une installation Playwright existante.

- [Architecture Vue et maintenance](docs/DEVELOPPEMENT.md)
- [API PHP et formats JSON](docs/API.md)
- [Installation FTP](FTP.md)

Les règles de base, les options des Atlas et les améliorations maison sont distinguées dans les fiches. La présence d’un objet dans le catalogue n’active pas automatiquement une option de campagne.

Dans Mes objets créés, « Modifier à la forge » ouvre la fiche avec son identifiant (`/forge/creer/?id=…`). « Enregistrer les modifications » met à jour la même entrée du JSON serveur, sans créer de doublon. Le bouton « Créer un objet » du bandeau démarre une nouvelle fiche.

Les niveaux ne sont pas affichés sur les fiches ni dans les images. Le filtre de niveau utilise en interne la valeur d’origine de l’objet divisée par 60, arrondie au supérieur ; le prix de vente choisi par une boutique ne change pas ce calcul.

Le filtre « Niveau maximum » conserve les objets dont le niveau minimum est inférieur ou égal au seuil choisi. Un champ vide affiche tous les niveaux. Ce filtre est disponible dans le catalogue, les objets créés, le choix des articles d’une boutique et les rayons de la boutique joueur. Il ne retire pas les objets déjà sélectionnés.

Dans le Catalogue, dès que la sélection pour impression contient un objet, un bouton flottant en bas à droite affiche son nombre d’objets. Il ouvre la liste dans une fenêtre : retrait, ordre des fiches et « Afficher l’image » pour prévisualiser et télécharger le PNG. Cette sélection est conservée dans le navigateur.
