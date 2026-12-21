# API PHP et données JSON

Toutes les routes sont relatives au site : `api/index.php?action=...`. Les réponses sont du JSON UTF-8. Les erreurs utilisent `{ "error": "message" }` et un code HTTP non réussi.

## Routes

| Action | Méthode | Accès | Données |
| --- | --- | --- | --- |
| `health` | GET | Public | Configuration et état de session MJ |
| `login` | POST | Public | `{ "password": "..." }` ; renvoie le jeton CSRF de session |
| `logout` | POST | MJ + CSRF | Ferme la session |
| `creations` | GET | Public | Liste des configurations de forge partagées |
| `creation` | POST | MJ + CSRF | `{ "id": "...", "config": { ... } }` ; ajoute ou remplace cet identifiant |
| `creation&id=...` | DELETE | MJ + CSRF | Supprime cette création |
| `shops` | GET | MJ | Liste des boutiques du serveur |
| `shop&id=...` | GET | Public | Une boutique publiée uniquement |
| `shop` | POST | MJ + CSRF | `{ "shop": { ... }, "published": true }` |
| `shop&id=...` | DELETE | MJ + CSRF | Supprime la boutique ; le lien devient indisponible |

Les écritures utilisent `Content-Type: application/json`. Les écritures MJ ajoutent `X-CSRF-Token` reçu à la connexion, et le cookie de session HTTP-only du même site. Il n’y a pas d’accès CORS interdomaines.

Codes utiles : 400 données invalides, 401 connexion requise, 403 session/CSRF invalide, 404 boutique absente, 413 requête trop grande, 429 rythme excessif, 503 configuration ou stockage indisponible.

## Créations

```json
{
  "version": 1,
  "entries": [
    {
      "id": "creation-exemple",
      "config": {
        "mode": "forge",
        "type": "accessory",
        "base": "accessoire",
        "name": "Anneau de vigueur",
        "quality": "accessory-max-hp",
        "resourceBonus": 7,
        "level": 24
      }
    }
  ]
}
```

Les champs supplémentaires reconnus couvrent les attributs, prise en main, élément, variante, notes et choix de visuel. Le moteur JavaScript calcule la fiche ; le fichier conserve la configuration. Les créations enregistrées ne sont pas effacées par une reconstruction du catalogue.

## Boutiques

```json
{
  "version": 1,
  "entries": [
    {
      "version": 1,
      "id": "boutique-0123456789abcdef01234567",
      "name": "Échoppe du voyageur",
      "description": "",
      "items": [
        { "id": "s15-131-0", "price": 150 },
        {
          "id": "created-creation-exemple",
          "price": 700,
          "config": {
            "mode": "forge",
            "type": "accessory",
            "base": "accessoire",
            "name": "Anneau de vigueur",
            "quality": "accessory-max-hp",
            "resourceBonus": 7,
            "level": 24
          }
        }
      ],
      "published": true,
      "updatedAt": "2026-12-21T12:00:00+00:00"
    }
  ]
}
```

Un brouillon client porte un identifiant `draft-...`. À sa première publication, PHP attribue un code `boutique-` suivi de 24 caractères hexadécimaux, vérifie qu’il n’est pas utilisé et l’enregistre. Les publications suivantes gardent le même code. Le client ouvre `#boutique=ce-code` et récupère la boutique depuis l’API ; ni le nom ni les objets ne sont encodés dans le fragment.

Les références de catalogue sont reliées au JSON public `data/equipements.json`. Les créations embarquent leur configuration dans la boutique : leur apparence et leur effet ne dépendent pas du carnet local d’un joueur.

## Liste d’achat

La liste du joueur n’utilise aucune route d’écriture. Elle est conservée dans son navigateur, calculée depuis les prix de la boutique reçue et exportée en PNG. Seules les créations et boutiques sont persistées par l’API.

## Stockage et configuration

`api/config.local.php` retourne `admin_password_hash` et éventuellement `storage_dir`. Le hash est produit avec `password_hash` et vérifié par `password_verify`. Le fichier local n’est pas versionné. `tools/create-admin.php` ne fonctionne qu’en ligne de commande.

Pour les tests ou un déploiement administré, les variables d’environnement `FABULA_ADMIN_PASSWORD_HASH` et `FABULA_STORAGE_DIR` peuvent fournir ces valeurs lorsque la configuration locale ne les définit pas. Les tests emploient un dossier temporaire et un dossier de sessions PHP accessible en écriture.

Chaque fichier JSON possède son verrou et une sauvegarde précédente. Les noms de fichiers sont fixés par le code ; un identifiant d’objet ne devient jamais un chemin disque. Les écritures remplacent un fichier complet sous verrou. La limite d’une boutique est de 350 références ; les prix sont des entiers de 0 à 1 000 000 z.
