# Gestion des tickets (Power Apps)

`GestionTickets.msapp` : application canevas responsive (PC et mobile), 3 écrans, contrôles modernes Fluent.
La liste utilise la Galerie standard : c'est le seul contrôle classique.

## Ouvrir l'application

1. Sur https://make.powerapps.com, ouvrez **Applications > Importer une application > À partir d'un fichier (.msapp)**
   (ou, dans Studio, **Fichier > Ouvrir > Parcourir**) et choisissez `GestionTickets.msapp`.
2. Si la liste est vide : clic droit sur **App > Exécuter OnStart** pour charger les tickets d'exemple.
3. Enregistrez l'application.

## Colonnes de la liste Microsoft Lists

| Colonne | Type | Choix |
|---|---|---|
| Titre | Une seule ligne de texte (colonne d'origine) | |
| Numero | Une seule ligne de texte | |
| Description | Plusieurs lignes de texte (texte brut) | |
| Categorie | Choix | Matériel, Logiciel, Réseau, Accès et comptes, Autre |
| Priorite | Choix | Basse, Moyenne, Haute, Critique |
| Statut | Choix | Nouveau, En cours, En attente, Résolu, Fermé |
| Demandeur | Une seule ligne de texte | |
| DemandeurEmail | Une seule ligne de texte | |
| DateCreation | Date et heure (heure incluse) | |
| DateSouhaitee | Date et heure (date seule) | |
| Commentaire | Plusieurs lignes de texte (texte brut) | |

Les noms sont sans accent ni espace. Si votre site est en anglais, la colonne `Titre` s'appelle `Title` : renommez-la.

## Relier la liste

1. **App > OnStart** : effacez toute la formule (données d'exemple).
2. **Données > Ajouter des données > SharePoint** : choisissez le site puis la liste.
3. **Rechercher** (menu de gauche) : remplacez `colTickets` par le nom de votre liste dans toute l'application
   (entre apostrophes s'il contient un espace : `'Mes tickets'`).

Les choix affichés sont dans **App > Formulas** (`fxStatuts`, `fxPriorites`, `fxCategories`).

Limite : les compteurs du haut (`CountIf`, `CountRows`) ne sont pas délégués à SharePoint ; au-delà de 500 tickets
(2 000 au maximum dans les paramètres), ils deviennent approximatifs.

## Modifier les sources

`source/` contient l'application déballée. Pour reconstruire le `.msapp` :

```bash
pac canvas pack --sources source --msapp GestionTickets.msapp --layout SourceCode --overwrite
```

`outils/generer_ecrans.py` régénère les trois écrans YAML.
