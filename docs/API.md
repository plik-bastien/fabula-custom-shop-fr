# API PHP et formats JSON

Les routes sont relatives au dossier d’installation : `api/index.php?action=...`. Il n’y a plus de connexion, de mot de passe, de jeton CSRF ni de session PHP. Les interfaces Vue accèdent directement à l’API du même site.

## Routes

| Action | Méthode | Données |
| --- | --- | --- |
| `health` | GET | `{ "ok": true, "storageWritable": true }` |
| `creations` | GET | Liste des configurations de forge |
| `creation` | POST | `{ "id": "...", "config": { ... } }` ; ajoute ou remplace l’identifiant |
| `creation&id=...` | DELETE | Supprime cette création |
| `shops` | GET | Liste des boutiques du serveur |
| `shop&id=...` | GET | Une boutique publiée |
| `shop` | POST | `{ "shop": { ... }, "published": true }` |
| `shop&id=...` | DELETE | Supprime une boutique ; son lien devient indisponible |

Les écritures utilisent `Content-Type: application/json`. Les erreurs renvoient `{ "error": "message" }` avec un statut HTTP non réussi : 400 données invalides, 404 référence absente, 413 requête trop grande, 415 contenu non JSON, 500 écriture impossible, 503 dossier/verrou indisponible.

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

Les autres champs reconnus couvrent les attributs, prise en main, élément, variante, notes et choix du visuel. Le moteur JavaScript calcule la fiche ; le fichier conserve la configuration. Les anciennes configurations restent compatibles.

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

Un brouillon Vue porte un identifiant `draft-...`. À sa première publication, PHP crée un identifiant `boutique-` suivi de 24 caractères hexadécimaux, vérifie son unicité et l’enregistre. Les publications suivantes gardent le même identifiant.

Le client ouvre **`/shop/#boutique-…`** et récupère la boutique depuis l’API. Le fragment ne contient pas la sélection encodée. L’ancien lien `/#boutique=…` reste compatible via Vue Router.

Les références de catalogue sont reliées au JSON public `data/equipements.json`. Les créations embarquent leur configuration dans la boutique ; elles ne dépendent pas du carnet local du joueur.

## Liste d’achat locale

La liste du joueur n’utilise aucune route d’écriture. Elle est conservée dans son navigateur, calculée depuis les prix reçus et exportée en PNG. Seules les créations et boutiques sont persistées sur le serveur.

## Configuration et stockage

`config.local.php` est facultatif. Seul `storage_dir` est utilisé. Les anciens champs de mot de passe sont ignorés. `FABULA_STORAGE_DIR` fournit également un chemin si la configuration locale ne le définit pas.

Les fichiers `creations.json` et `boutiques.json` restent au même format. Chaque mutation utilise un verrou, un fichier temporaire et une sauvegarde `*.backup.json`, puis remplace le JSON. Les noms de fichiers sont fixés par le code ; un identifiant ne devient pas un chemin disque.

Le dossier doit être inscriptible par PHP. L’API distingue le défaut d’écriture du dossier, l’impossibilité de créer un verrou et le verrouillage non supporté. Conserver la protection HTTP de `storage/`, ou utiliser un chemin hors du dossier web.
