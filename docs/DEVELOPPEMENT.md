# Architecture et maintenance

## Organisation

Le site utilise des scripts JavaScript classiques, chargés dans un ordre explicite par `build.cjs`. Il n’y a pas de framework, de transpilation ni de base SQL. Le build regroupe les scripts, styles et visuels dans `dist/index.html`, puis copie l’API PHP et les données publiques.

| Fichier | Responsabilité |
| --- | --- |
| `index.html` | Structure des onglets et formulaires |
| `merchant-ui.html`, `server-ui.html` | Fragments intégrés au build : assistant boutique et connexion MJ |
| `style.css`, `book-style.css` | Mise en page générale et style inspiré du livre |
| `engine.js` | Bases, qualités, prix et calcul d’une création via `Fabula.equipment(config)` |
| `bonus-complete.js` | 40 qualités du bonus Noël |
| `app.js` | État de la forge, navigation, fiches, validation des champs et colonnes par type |
| `basket.js` | Panier d’images de l’atelier ; distinct du panier d’achat joueur |
| `item-image.js` | Génération PNG et choix d’un visuel |
| `icon-effects.js` | Résolution des icônes et effets de couleur |
| `build-icons.cjs` | Bibliothèque de visuels intégrée, issue des PNG et du manifeste |
| `shop.js` | Catalogue, recherche, filtres, conversion d’une référence en fiche exportable |
| `server.js` | Client API, connexion MJ et synchronisation des créations |
| `merchant-model.js` | Validation des données de boutique, panier, quantités et récapitulatif |
| `merchants.js` | Assistant Nom → Objets → Publication ; vitrine et liste d’achat locale exportable en PNG |
| `api/index.php` | Sessions, accès MJ, JSON sur disque, publication des boutiques |
| `build.cjs`, `serve.cjs` | Préparation de `dist/` et aperçu local PHP |

Ordre important : moteur → application → visuels/panier → client serveur → catalogue → modèle boutique → interface boutique. `FabulaServer.ready` et `FabulaShop.ready` évitent de lire les données avant leur chargement.

## Modifier un comportement

- Prix ou calcul d’une amélioration : `engine.js` ; ajouter un contrôle dans `checks.cjs` ou un fichier de test ciblé.
- Colonnes armes/armures/accessoires : fonction `equipmentColumns` dans `app.js`. Les listes de fiches, catalogue et boutiques la partagent.
- Présentation : `book-style.css`. Tester le format ordinateur et mobile, notamment les cinq colonnes des protections.
- Catalogue d’un objet existant : `data/equipements.json`, puis `npm run build`.
- Nouvelle image de catalogue : PNG dans `assets/catalogue-icons/` et correspondance dans `manifest.json`, puis `build-icons.cjs`.
- Étapes de la boutique : `merchant-ui.html` et `merchants.js` ; conserver la génération des identifiants côté PHP.
- Nouveau champ persistant : validation dans le client ET `api/index.php`, puis documentation de son format.

Une création reste une configuration recalculée par le moteur. Un objet du livre ajouté au panier d’images garde un instantané de ses statistiques pour ne pas modifier les effets publiés dans le livre.

## Construire sans les PDF

Le dépôt contient les JSON, les PNG extraits et leur manifeste. `npm run build` n’exige pas le dossier documentaire externe. Les fichiers `book-icon-data.js` et `shop-data.js` sont générés et ignorés par Git.

`npm run catalogue:refresh` est une opération distincte, réservée à l’actualisation depuis le corpus documentaire local. Elle exige le dossier `../../base-connaissances/`. Les scripts Python d’extraction exigent pypdf/Pillow et les PDF locaux. Ils ne modifient jamais les PDF.

Dans le dossier de travail d’origine, le build maintient aussi les anciens chemins `../../output/atelier-fabula*.html` et `../../output/atelier-fabula-ftp/` pour les raccourcis existants. Un checkout autonome construit dans son propre `dist/`.

## Persistance

Le serveur est la référence pour les créations synchronisées et les boutiques. Les fiches locales non synchronisées sont conservées et peuvent être envoyées au serveur. Les réussites et erreurs sont affichées séparément.

PHP sérialise chaque mutation JSON avec un fichier `.lock`, écrit un fichier temporaire, garde la version précédente, puis remplace le JSON. Ne pas modifier les JSON par FTP pendant que des utilisateurs enregistrent : faire une sauvegarde et effectuer la maintenance au calme.

Le code public est un identifiant aléatoire produit par `random_bytes`, enregistré dans le JSON et placé dans `#boutique=…`. Il ne contient pas la sélection encodée et ne donne aucun droit MJ. Une modification du contenu conserve l’identifiant.

Le panier joueur est une liste locale. `shoppingList()` prépare des instantanés dont le nom contient la quantité et le prix correspond au sous-total ; les notes de la dernière ligne contiennent le total général, le nom de la boutique et, facultativement, le personnage. `FabulaCard.openItems` reçoit un titre d’aperçu et un nom de PNG. Aucun appel d’écriture serveur n’est effectué depuis cette liste.

## Tests

`npm test` : moteur, bonus et modèle des boutiques. `npm run test:browser` : contrôles ciblés des menus, créations PV/PM, catalogue, visuels, puis parcours serveur complet.

`server-checks.cjs` lance un vrai serveur PHP sur un port local libre, utilise un répertoire temporaire, ouvre des contextes MJ/joueur séparés et vérifie les fichiers JSON, le code public, les quantités et le PNG de la liste sans envoi au serveur. Il n’emploie pas la configuration privée de production.

Les anciens scripts relatifs aux monstres et au loot sont conservés comme historique de travail mais ne sont pas chargés par le site ni inclus dans les tests de référence.
