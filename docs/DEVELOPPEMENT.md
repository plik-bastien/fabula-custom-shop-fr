# Architecture Vue et maintenance

## Interface active

L’application est une SPA Vue 3 construite avec Vite. Les versions exactes des dépendances sont verrouillées dans `package-lock.json`. `src/main.js` monte `App.vue`, importe les styles du livre et installe Vue Router.

| Fichier | Responsabilité |
| --- | --- |
| `src/router.js` | Navigation HTML5 : forge, catalogue, fiches, panier, shop et shop-edit |
| `src/views/Forge.vue` | Formulaire réactif, validation, génération aléatoire, aperçu et sauvegarde |
| `src/views/Catalogue.vue` | Catalogue, tri, filtres et pagination |
| `src/views/Collection.vue` | Fiches sauvegardées, import/export et chargement dans la forge |
| `src/views/Basket.vue` | Panier d’images, ordre des équipements et export PNG |
| `src/views/ShopEdit.vue` | Assistant Nom → Sélection → Publication, clic réversible et colonne de droite |
| `src/views/ShopList.vue` | Liste des boutiques, recherche, liens et modification via /shop-edit/?id=… |
| `src/components/Sidebar.vue` | Navigation latérale en trois rubriques dépliables |
| `src/views/Shop.vue` | Chargement par fragment, liste d’achat locale et PNG du joueur |
| `src/components/EquipmentList.vue` | Présentation commune des équipements et colonnes par type |
| `src/components/Filters.vue` | Accordéon Filtre réutilisable |
| `src/components/IconPicker.vue`, `IconImage.vue` | Galerie, miniature réactive et effets de couleur |
| `src/components/ImageDialog.vue` | Aperçu et téléchargement du PNG, changement de visuels |
| `src/state.js` | État partagé réactif, copies locales et synchronisation des créations |
| `src/lib/domain.js` | Adaptation du moteur, instantanés et colonnes |
| `src/lib/image.js` | Rendu Canvas pur des bandeaux, sans manipulation des écrans |
| `src/lib/base.js` | Détection du dossier de déploiement depuis le module d’entrée |
| `src/lib/api.js` | Requêtes JSON vers PHP, sans authentification ni session |
| `engine.js`, `bonus-complete.js` | Moteur existant et qualités Noël, conservés pour ne pas modifier les règles |
| `icon-effects.js` | Palette et effets magiques des visuels |
| `api/index.php` | Lecture et écritures JSON des créations et boutiques |
| `prepare-vue.cjs` | Prépare les images et JSON publics depuis les ressources versionnées |
| `build.cjs`, `package-vue.cjs` | Compilation Vite et paquet PHP/FTP |

Les anciens scripts d’interface à la racine sont conservés comme historique de travail mais ne sont pas chargés par l’application Vue. Les tests de référence de l’interface sont désormais dans `tests/vue-browser-checks.cjs`.

## Mise en page

Les classes des tableaux et du livre sont réutilisées depuis `style.css` et `book-style.css`. `src/vue.css` adapte les composants Vue et `src/sidebar.css` gère le menu latéral, son mode replié et le tiroir mobile. Les protections affichent Défense, Défense magique et Initiative ; leur rendu ne dépend jamais de la simple présence d’un tableau d’attributs.

Les modales sont pilotées par l’état Vue. Le DOM des listes et formulaires est rendu par des templates, sans `innerHTML`. Le Canvas est réservé à la création des images à télécharger.

## Routes et déploiement

Vue Router utilise `createWebHistory`. Le chemin du dossier d’installation est dérivé du module d’entrée : il n’est pas nécessaire de recompiler spécialement pour `/atelier/`.

Le paquet fournit `forge/index.html`, `shop/index.html`, `shop-edit/index.html`, `boutiques/index.html`, `catalogue/index.html`, `fiches/index.html` et `panier/index.html`. Les chemins de leurs ressources sont adaptés. Ces entrées permettent l’ouverture et le rafraîchissement directs des routes sur un hébergement FTP, même sans réécriture Apache.

Le fragment de `/shop/#boutique-…` sert seulement d’identifiant pour PHP. Le contenu n’est pas encodé dans le fragment. L’ancien format `/#boutique=…` reste reconnu. Le nom et le contenu d’une boutique peuvent changer sans changement de code.

## Données et images

Le build prépare `public/data/equipements.json`, `public/data/visuels.json` et les PNG sous `public/assets/icons/`. Ces fichiers générés sont copiés dans `dist/` par Vite. Les visuels sont chargés à la demande au lieu d’intégrer toutes les images en base64 dans le JavaScript.

`data/equipements.json` contient le catalogue de référence. Les scripts d’extraction et `npm run catalogue:refresh` restent des opérations séparées nécessitant le corpus documentaire local ; le build normal n’utilise aucun PDF.

Les créations sont enregistrées comme configurations, recalculées par le moteur. Les éléments du panier d’images sont des instantanés pour préserver les statistiques exactes des objets des livres.

## API sans compte

Aucun mot de passe, jeton CSRF ou cookie de session n’est demandé. Les interfaces accèdent directement à l’API du même site. `config.local.php` est facultatif et sert uniquement à personnaliser `storage_dir`. Les anciens champs d’authentification sont ignorés.

Les fichiers JSON sont toujours protégés par verrou et remplacés après écriture d’un fichier temporaire, avec une sauvegarde précédente. Les noms de fichiers sont fixés par le code ; le code public d’une boutique ne devient jamais un chemin disque. Les erreurs distinguent dossier non inscriptible et verrouillage non supporté.

## Tester

`npm test` vérifie le moteur et le modèle de liste. `npm run test:browser` ouvre la vraie application compilée avec Playwright et un PHP local sur port libre. Les JSON sont isolés dans un dossier temporaire.

Le parcours couvre les entrées directes et un sous-dossier, l’absence de connexion, les créations et leurs visuels, les armures, les listes, le clic réversible, la publication avec code, le PNG joueur sans écriture serveur et plusieurs tailles d’écran.

Pour modifier un écran, éditer son composant dans `src/views/`. Pour modifier un calcul, intervenir dans `engine.js` et compléter les tests du moteur. Pour modifier un format persistant, modifier et documenter aussi sa validation PHP.
