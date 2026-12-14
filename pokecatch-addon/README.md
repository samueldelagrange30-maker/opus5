# PokeCatch Guide — add-on Safari

![Aperçu sur iPhone](docs/iphone-boss.png)

Un bouton 📘 flotte au-dessus de PokeCatch Online. Il ouvre un panneau qui contient les données du guide communautaire (version de jeu 0.6.21), en français ou en anglais :

| Onglet | Contenu |
|---|---|
| ⭐ Favoris | Les boss, raids, ligues, chapitres, Pokémon et équipes épinglés avec ☆ |
| 🐉 Boss | Les 67 boss légendaires, en Normal et Élite I à V. Pour chaque niveau, le guide indique l'équipe qui gagne le plus, la moins chère à au moins 80 % et à au moins 50 % de victoires, la meilleure sans Méga ou sans légendaire, et le coût minimal. Chaque équipe a son build par membre et un bouton « Copier ». |
| 🏆 Ligues | Les 6 ligues régionales, de l'Élite I à l'Élite V |
| 💎 Méga-raids | Les 8 méga-raids légendaires du mardi et les 10 méga-raids de chapitre |
| 🗺️ Progression | Pour chacun des 102 chapitres et chaque configuration (starter, fossile, mode facile ou complet) : les 3 meilleures équipes, avec leurs niveaux et comment obtenir chaque Pokémon |
| 📖 Pokédex | La fiche du Pokémon choisi dans la recherche : types, stats, lieux de capture, évolutions (cliquables), meilleures attaques, goût conseillé, faiblesses |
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

Les noms des Pokémon et des attaques sont les noms français officiels (données PokeAPI). Les lieux et les origines des Pokémon restent en anglais, faute de traduction française dans les données du guide. Le panneau mémorise vos derniers choix. Le bouton 📘 se déplace en le faisant glisser, le bouton ⇆ change le panneau de côté, et FR/EN change la langue.

## Installation

### iPhone / iPad (le plus simple)

1. Installez l'app gratuite **Userscripts** depuis l'App Store.
2. Allez dans **Réglages → (Apps →) Safari → Extensions → Userscripts**, activez l'extension, puis autorisez-la sur **pokecatch-online.app** (ou « Tous les sites web » : le script ne se charge de toute façon que sur le jeu).
3. Ouvrez l'app Userscripts et choisissez un dossier pour vos scripts, par exemple dans « Sur mon iPhone ».
4. Copiez le fichier `dist/pokecatch-guide.user.js` dans ce dossier avec l'app **Fichiers**.
5. Ouvrez **https://pokecatch-online.app** dans Safari : l'onglet 📘 apparaît sur le bord droit de l'écran. Faites-le glisser vers le haut ou le bas pour le placer où il ne gêne pas.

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

## Mettre à jour les données

Quand le guide est mis à jour :

```bash
# 1. régénérer la copie du guide (voir ../pokecatch-online-guide/scripts)
# 2. puis :
node build/build-data.mjs   # données compactes -> dist/data.json
python3 build/sprites.py    # planche de sprites -> dist/sprites.png + sprites.json (Pillow requis)
node build/build.mjs        # -> dist/pokecatch-guide.user.js et safari-extension/
```

Les raids chromatiques du jour viennent d'une archive figée au 14/12/2026. Après cette date, l'onglet affiche le dernier jour connu avec un avertissement, jusqu'à la prochaine mise à jour. Le calendrier de l'Arbre à Miel est calculé jusqu'à fin 2030, et la rotation du Safari des Amis est sans limite.

## Fichiers

- `src/addon.js` : interface (JavaScript pur, Shadow DOM pour ne pas toucher au style du jeu)
- `build/build-data.mjs` : sélection et compactage des données du guide, ajout des noms français
- `build/sprites.py` : regroupe les 906 sprites du guide en une seule image, intégrée au script (fonctionne hors ligne)
- `build/build.mjs` : assemblage du script utilisateur et de l'extension
- `build/fr/` : noms français des Pokémon, types et attaques (CSV PokeAPI)
- `dist/pokecatch-guide.user.js` : le script à installer (2,7 Mo, données et sprites inclus)
- `safari-extension/` : source de l'extension Safari Web Extension (manifest v3)

L'add-on se contente d'afficher des informations : il ne lit pas votre partie et n'automatise aucune action dans le jeu.
