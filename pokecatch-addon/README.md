# PokeCatch Guide — add-on Safari

![Aperçu sur iPhone](docs/iphone-boss.png)

Un bouton 📘 flotte au-dessus de PokeCatch Online. Il ouvre un panneau qui contient les données du guide communautaire (version de jeu 0.6.21), en français ou en anglais :

| Onglet | Contenu |
|---|---|
| ⭐ Favoris | Les boss, raids, ligues, chapitres, Pokémon et équipes épinglés avec ☆ |
| 🐉 Boss | Les 67 boss légendaires, en Normal et Élite I à V. Pour chaque niveau, le guide indique l'équipe qui gagne le plus, la moins chère à au moins 80 % et à au moins 50 % de victoires, la meilleure sans Méga ou sans légendaire, et le coût minimal. Chaque équipe a son build par membre et un bouton « Copier ». |
| 🏆 Ligues | Les 6 ligues régionales, de l'Élite I à l'Élite V |
| 💎 Méga-raids | Les 8 méga-raids légendaires du mardi et les 10 méga-raids de chapitre |
| 💠 Gemmes | La tier list collaborative des gemmes (gemmes-pokecatch-tierlist) : pour chaque rareté (Légendaire, Méga, Rare, Peu commune, Commune) et chaque contenu (Boss, Souterrain, Tour), le Pokémon classé S, A, B et C pour chacune des 18 gemmes de type. Touchez un Pokémon pour ouvrir sa fiche ; cherchez un type (« feu ») pour aller à sa ligne. |
| 🗺️ Progression | Pour chacun des 102 chapitres et chaque configuration (starter, fossile, mode facile ou complet) : les 3 meilleures équipes, avec leurs niveaux et comment obtenir chaque Pokémon |
| 🏅 Rang 5 | Les Pokémon qui gagnent le plus à passer rang 5, d'après notre propre simulation (formules du jeu, niveau 100, rang 5, goût conseillé, en duel contre les 76 boss, les 6 zones du Souterrain et des adversaires de Tour). Vue « Conseillés » : le cœur de l'équipe (ni légendaire ni Méga), une Méga (on monte la forme de base) et un légendaire, avec les gemmes à réunir. Autres vues triables par priorité, score global, Boss, Souterrain ou Tour. Les règles utiles (coût, limites d'équipe en Élite, fusion, chromatiques) sont dans « Règles à connaître ». |
| 📖 Pokédex | La fiche du Pokémon choisi dans la recherche : types, stats, lieux de capture, évolutions (cliquables), meilleures attaques, goût conseillé, rareté de gemme et rangs dans la tier list des gemmes, place dans le classement rang 5 (et score de sa Méga), faiblesses |
| 📅 Aujourd'hui | L'Arbre à Miel du jour et des 3 jours suivants, le type du Safari des Amis, les raids chromatiques |

### Recherche, favoris, faiblesses

- **Une seule barre de recherche** en haut du panneau : boss, méga-raids, ligues (région ou nom d'un membre), chapitres (numéro, nom, champion) et Pokémon (nom ou numéro). Un toucher sur un résultat ouvre la bonne page.
- **Favoris :** l'étoile ☆ épingle un boss, un raid, une ligue, un chapitre, un Pokémon ou une équipe précise. Tout se retrouve dans l'onglet ⭐ Favoris ; « Ouvrir » sur une équipe ramène au boss et au niveau d'Élite d'où elle vient.
- **Faiblesses et résistances** (×4, ×2, ×½, ×¼, ×0) sur chaque boss, méga-raid et fiche Pokédex, avec les meilleurs types pour attaquer et les types qui résistent à ses attaques. Table des types standard de la 6e génération (avec Fée) : la table du jeu lui-même n'est pas dans les données du guide.

### Affichage sur iPhone

Dans les réglages ⚙️ : **demi-écran** (par défaut sur téléphone), **plein écran** ou **fenêtre**, et la **taille du texte** (85 % à 150 %). Le panneau se ferme avec ✕ ou en faisant glisser sa barre du haut vers le bas.

### Détection automatique du boss

Toutes les 2 secondes, l'add-on lit le texte affiché par le jeu. S'il voit « Zone légendaire » ou « Raid » à côté du nom d'un boss ou d'un méga-raid, le bouton prend l'image de ce boss, et ouvrir le panneau affiche directement ses équipes. Si le panneau est déjà ouvert, un bandeau « 📍 En jeu » propose d'y aller. La détection se désactive dans les réglages ⚙️.

Elle repose sur le texte de l'écran : si le jeu dessine ce texte dans une image (canvas) ou change ses libellés, elle ne voit rien.

Tout est en français : noms officiels des Pokémon, attaques, objets, lieux et régions (données PokeAPI), noms français des champions et dresseurs, et les textes du guide (où trouver chaque Pokémon, conditions d'évolution, obtention des légendaires, zones et pierres des méga-raids, équipes de progression). Environ 2 700 textes sont traduits à la construction des données par `build/fr.mjs`. Le bouton FR/EN repasse tout en anglais. Le panneau mémorise vos derniers choix. Le bouton 📘 se déplace en le faisant glisser, le bouton ⇆ change le panneau de côté, et FR/EN change la langue.

## Installation

### iPhone / iPad (le plus simple)

1. Installez l'app gratuite **Userscripts** depuis l'App Store.
2. Allez dans **Réglages → (Apps →) Safari → Extensions → Userscripts**, activez l'extension, puis autorisez-la sur **pokecatch-online.app** (ou « Tous les sites web » : le script ne se charge de toute façon que sur le jeu).
3. Ouvrez l'app Userscripts et choisissez un dossier pour vos scripts, par exemple dans « Sur mon iPhone ».
4. Copiez le fichier `dist/pokecatch-guide.user.js` dans ce dossier avec l'app **Fichiers**.
5. Ouvrez **https://pokecatch-online.app** dans Safari. La première fois, un onglet ⏳ apparaît le temps de télécharger les données du guide (environ 1 Mo compressé, une seule fois). Si Safari demande d'autoriser Userscripts sur **raw.githubusercontent.com**, acceptez : c'est là que sont publiées les données. Ensuite, l'onglet 📘 apparaît sur le bord droit de l'écran. Faites-le glisser vers le haut ou le bas pour le placer où il ne gêne pas.

### Mac

- **Option simple :** même principe avec l'app **Userscripts** du Mac App Store. Ajoutez `dist/pokecatch-guide.user.js` dans son dossier de scripts.
- **Option extension native** (nécessite Xcode) :
  ```bash
  xcrun safari-web-extension-converter safari-extension/ --app-name "PokeCatch Guide" --macos-only
  ```
  Ouvrez le projet créé dans Xcode et lancez-le (⌘R). Dans Safari, activez ensuite **Réglages → Avancés → Afficher les fonctionnalités pour les développeurs**, puis cochez **Autoriser les extensions non signées** (onglet **Développeur** des réglages de Safari, ou menu **Développement** selon la version). Activez enfin « PokeCatch Guide » dans **Réglages → Extensions**.

Le même script fonctionne aussi avec Tampermonkey ou Violentmonkey dans Chrome et Firefox.

## Sur quelles pages il s'active

Uniquement sur **pokecatch-online.app** (et ses sous-domaines) : le script n'est chargé sur aucun autre site. Si le jeu change d'adresse, modifiez les lignes `@match` dans `build/build.mjs`, puis relancez `node build/build.mjs`.

## Mises à jour automatiques

Vous n'avez rien à réinstaller quand le guide change :

1. **Chaque jour**, le workflow GitHub `.github/workflows/pokecatch-guide-update.yml` récupère le guide communautaire (`eeeeeeeedison/pokecatch-online-guide`). Il récupère aussi la tier list des gemmes (copie dans `gemmes-tierlist/`, gardée telle quelle si le site ne répond pas) et les données du jeu de `nukoahgnay/pokecatch-sim` (licence MIT, copie dans `autres-guides/brut/`) qui servent au classement rang 5 (`build/rank5.mjs`), régénère les copies Markdown et les fichiers de `dist/` (`data.json`, `sprite-sheet.json`, `version.json`), puis les publie dans ce dépôt s'ils ont changé. Il tourne à 2 h 23 et 14 h 23 UTC, peu après la publication des raids du jour, et peut aussi se lancer à la main (onglet **Actions → Mise à jour du guide PokeCatch → Run workflow**).
2. **L'add-on** garde les données sur l'appareil (IndexedDB, à part des sauvegardes du jeu). Toutes les 3 h, il lit `version.json` sur GitHub et ne télécharge que ce qui a changé. Le changement s'applique tout de suite, sans recharger le jeu.
3. **Les raids chromatiques du jour** sont lus directement dans le guide. Tant que ceux du jour ne sont pas publiés, l'add-on réessaie toutes les 30 min.
4. Sans réseau, l'add-on continue avec les données en mémoire. **⚙️ Réglages → Données du guide** montre la version, la date des données, la dernière vérification, et un bouton « Vérifier maintenant ».

Les GitHub Actions planifiées ne tournent que sur la branche par défaut du dépôt (`main`) : le workflow démarre seul une fois ce dossier fusionné dans `main`. L'add-on lit `main` et la branche de travail, et garde la version la plus récente des deux.

Le script lui-même (l'interface) se met à jour par l'en-tête `@updateURL` quand le gestionnaire de scripts le permet. Sinon, recopiez `dist/pokecatch-guide.user.js`.

Pour tout reconstruire à la main :

```bash
git clone --depth 1 https://github.com/eeeeeeeedison/pokecatch-online-guide.git /tmp/guide
SRC=/tmp/guide node pokecatch-addon/build/update.mjs
```

Le calendrier de l'Arbre à Miel est calculé jusqu'à fin 2030, et la rotation du Safari des Amis est sans limite.

## Fichiers

- `src/addon.js` : interface (JavaScript pur, Shadow DOM pour ne pas toucher au style du jeu)
- `build/update.mjs` : mise à jour complète depuis le guide (lancée chaque jour par le workflow)
- `build/build-data.mjs` : sélection et compactage des données du guide → `dist/data.json`
- `build/fr.mjs` : traduction française des textes du guide (lieux, personnages, conditions…)
- `build/sprites.py` : regroupe les 906 sprites du guide en une seule image
- `build/build.mjs` : script utilisateur, extension, `dist/sprite-sheet.json` et `dist/version.json`
- `build/fr/` : noms français des Pokémon, types, attaques, objets, lieux et régions (CSV PokeAPI)
- `dist/pokecatch-guide.user.js` : le script à installer (64 Ko : les données se téléchargent à part)
- `dist/data.json`, `dist/sprite-sheet.json`, `dist/version.json` : ce que l'add-on télécharge
- `safari-extension/` : source de l'extension Safari Web Extension (manifest v3)

L'add-on se contente d'afficher des informations : il ne lit pas votre partie et n'automatise aucune action dans le jeu.
