# Autres guides PokeCatch Online : toutes les données récupérées

Récupéré le **2026-12-22**, pour le jeu **v0.6.292** (build 34d9d7d808). Ce dossier complète la copie du guide d’eeeeeeeedison ([../pokecatch-online-guide/](../pokecatch-online-guide/)) et la tier list des gemmes ([../gemmes-tierlist/](../gemmes-tierlist/)).

Les données de jeu sont mises en forme **en français**. Le guide pokecatchonline.com reste en anglais, comme l’original.

## Contenu

### 1. Données complètes du jeu, en français — [donnees-jeu/](donnees-jeu/)

| Page | Contenu |
|---|---|
| [Pokédex Kanto](donnees-jeu/pokedex-kanto.md) · [Johto](donnees-jeu/pokedex-johto.md) · [Hoenn](donnees-jeu/pokedex-hoenn.md) · [Sinnoh](donnees-jeu/pokedex-sinnoh.md) · [Unys](donnees-jeu/pokedex-unova.md) · [Kalos (méga)](donnees-jeu/pokedex-kalos.md) | Les 909 Pokémon et formes : stats, total, rareté de gemme, gemmes d’étoile, œufs, chromatique, évolutions et **toutes les attaques apprises par niveau** |
| [Attaques](donnees-jeu/attaques.md) | Les 685 attaques par type : catégorie, puissance (et puissance réelle dans le jeu), précision, effets de statut, attaques jamais utilisées |
| [Boss légendaires](donnees-jeu/boss-legendaires.md) | Les 76 boss : zone, condition d’accès, météo, jour/nuit/lune, PV ×, puissance, riposte, explosion, valeurs Élite I–V et chromatique |
| [Ligues](donnees-jeu/ligues.md) | Conseil 4 et Maîtres des 6 Ligues : équipes avec niveaux, type, puissance, combats doubles |
| [Chapitres](donnees-jeu/chapitres.md) | Les 102 chapitres : plafond de niveau, routes (combats sauvages, dresseurs, niveaux), cadeaux, arènes et équipes des champions |
| [Méga-gemmes](donnees-jeu/mega-gemmes.md) | Les 42 pierres méga et **où les obtenir** (taux de drop, lieux, conditions) |
| [Étoiles et gemmes](donnees-jeu/etoiles-gemmes.md) | Règles des étoiles (rangs), coût en gemmes, fusion, prix |
| [Casino](donnees-jeu/casino.md) | Machine à sous, gains, bouton mystère, paliers, Pokémon à gagner dans chaque Casino |
| [Types et météo](donnees-jeu/types-meteo.md) | Table des types, effets de chaque météo sur les apparitions et les dégâts |
| [Règles de combat](donnees-jeu/regles-combat.md) | Constantes du moteur, statuts, goûts et natures, Sous-sol, Fabrique de bonbons, Bloc Boss, Tour de Combat |
| [Classements PokeCatch Scorer](donnees-jeu/classements-scorer.md) | Notes de 0 à 200 : top 150 global, top 60 Boss / Sous-sol / Tour / Ligue, meilleures équipes par biome du Sous-sol |

### 2. pokecatchonline.com (guide anglais) — [pokecatchonline/](pokecatchonline/)

Copie hors ligne en Markdown des pages du site <https://pokecatchonline.com/> :

- [accueil et FAQ](pokecatchonline/home.md) ;
- régions, avec l’apparition de chaque Pokémon par route en % matin / jour / nuit, les extras météo et les cadeaux : [Kanto](pokecatchonline/kanto.md), [Johto](pokecatchonline/johto.md), [Hoenn](pokecatchonline/hoenn.md), [Sinnoh](pokecatchonline/sinnoh.md), [Unova](pokecatchonline/unova.md) ;
- [Pokédex](pokecatchonline/pokedex.md) : meilleur lieu de chaque Pokémon et chance de capture ;
- [guide du débutant](pokecatchonline/guide.md) ;
- [champions et Ligues](pokecatchonline/gym-leaders.md), avec les meilleurs contres disponibles à chaque arène ;
- [légendaires](pokecatchonline/legendaries.md) ;
- [météo](pokecatchonline/weather.md) ;
- [chasse aux chromatiques](pokecatchonline/shiny-hunting.md), avec les heures par chromatique dans chaque chapitre.

Les parties qui se calculent en direct sur le site (météo de l’heure, planificateur de chasse) ne peuvent pas être copiées.

### 3. Écrin PokéCatch (site français) — [ecrin/](ecrin/)

| Page | Contenu |
|---|---|
| [Tier list des gemmes](ecrin/tier-list-gemmes.md) | Pour chaque rareté (Commune, Peu commune, Rare, Méga, Légendaire) et chaque contenu (Boss, Souterrain, Tour) : les 4 meilleurs Pokémon de chaque type, de S à C |
| [Scores de tous les Pokémon](ecrin/scores-pokemon.md) | Score Boss, Tour, Souterrain et par zone du Souterrain pour chaque Pokémon |
| [Souterrain](ecrin/souterrain.md) | Les 6 zones, leurs gardiens et les 10 meilleurs candidats par zone |
| [Boss Pokébloc](ecrin/boss-pokebloc.md) | Les 16 boss du mode Pokébloc et leurs attaques |

### 4. Résumés — [resumes/](resumes/)

- [ZGameJP (article chinois)](resumes/zgamejp.md) : résumé en français, parce que l’article est « tous droits réservés ».

### 5. Données brutes — [brut/](brut/)

Fichiers JSON d’origine (licence MIT), pour les outils :

- `pokecatch-sim_game-data.json` : Pokédex, attaques, boss, Ligues, réglages ;
- `pcg-sim_legends.json`, `pcg-sim_league.json`, `pcg-sim_forms.json` : zones légendaires, Ligues avec niveaux, formes ;
- `pokecatch-assistant_DATA.json` : chapitres, habitats, méga-gemmes, casino, rangs.

## Sources et licences

| Source | Ce qui a été pris | Licence |
|---|---|---|
| [nukoahgnay/pokecatch-sim](https://github.com/nukoahgnay/pokecatch-sim) | Données du jeu v0.6.292 (`game-data.json`) | MIT : [licences/LICENSE-pokecatch-sim.txt](licences/LICENSE-pokecatch-sim.txt) |
| [marvery-kj/pcg-sim](https://github.com/marvery-kj/pcg-sim) | Noms français (Pokémon, attaques, zones), conditions des légendaires, niveaux des Ligues, formes | MIT : [licences/LICENSE-pcg-sim.txt](licences/LICENSE-pcg-sim.txt) |
| [yu-echo/pokecatch-assistant](https://github.com/yu-echo/pokecatch-assistant) | Données de jeu de son script (chapitres, méga-gemmes, casino, gemmes d’étoile, météo) | MIT : [licences/LICENSE-pokecatch-assistant.txt](licences/LICENSE-pokecatch-assistant.txt) |
| [wddvictor/pokecatch-scorer](https://github.com/wddvictor/pokecatch-scorer) | Notes 0–200 par mode, recalculées depuis `scores.js` | Pas de licence : seuls les classements sont repris, avec la source citée ; le code n’est pas copié |
| [aottinge/ecrin-pokecatch](https://github.com/aottinge/ecrin-pokecatch) | Tier list, scores, zones du Souterrain, boss Pokébloc (lus dans les tableaux de `index.html`) | Pas de licence : seules les données et les classements sont repris, avec la source ; le code n’est pas copié |
| [pokecatchonline.com](https://pokecatchonline.com/) | 12 pages converties en Markdown | Pas de licence indiquée : copie pour consultation personnelle, avec la source en tête de chaque page |
| [zgamejp.com/games/1318](https://zgamejp.com/games/1318/) | Résumé en français | « Tous droits réservés » : résumé seulement |

## Sources trouvées mais non reprises

- **PokeCatch Helper** (extension Firefox, site pokecatch-helper.pages.dev) : sa licence interdit de copier ou de réutiliser son contenu sans accord écrit des auteurs.
- **SeaL773/pokecatch-tools** (MIT) : ce script lit les données en direct dans le jeu et ne contient pas de tableau de données. De plus, son auteur prévient que les règles du jeu le classent comme triche.
- **hewitt99/pokecatch** : pas de données publiées dans le dépôt (elles sont générées en local) et pas de licence.
- **23Byz/Pokecatch-guide** (outil chinois) : l’accès à ce dépôt a été refusé pendant la session, donc rien n’en a été copié.
- Écrin : les textes explicatifs de l’onglet Méga-Gemmes ne sont pas copiés (pas de licence) ; les sources des 42 méga-gemmes sont déjà dans [donnees-jeu/mega-gemmes.md](donnees-jeu/mega-gemmes.md).

## Mise à jour

Ces fichiers sont une photo du 2026-12-22. Ils ne se mettent pas à jour tout seuls, contrairement au guide d’eeeeeeeedison et aux gemmes. Seule exception : `brut/pokecatch-sim_game-data.json` est remplacé chaque jour par la dernière version (il sert au classement rang 5 de l’addon et au calculateur Élite pour Orion et Firefox).
