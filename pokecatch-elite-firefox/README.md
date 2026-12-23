# PokeCatch Élite – Calculateur d'équipe (addon Firefox)

Addon Firefox pour **PokeCatch** (pokecatch-online.app). Il :

- **lit toute ta boîte** depuis la sauvegarde du jeu, sans rien copier à la main, y compris les Pokémon en pension et au Souterrain ;
- **calcule les statistiques** de chaque Pokémon telles qu'elles comptent en combat : rang (compté à 1/10 au-dessus du niveau d'Élite), bonus chromatique, goût et niveau ;
- **trouve les 3 équipes avec le meilleur % de victoire** contre le légendaire choisi, en Normal, en Élite I à V ou en Élite ✦ chromatique. Il respecte les règles de l'Élite : 1 légendaire ou fabuleux, 1 Méga, pas deux fois la même espèce ;
- te laisse **tester ta propre équipe** (1 000 combats simulés) et te dit si une attaque de statut gêne l'équipe.

Les combats sont simulés par le moteur open source
[pokecatch-sim](https://github.com/nukoahgnay/pokecatch-sim) (licence MIT), qui reproduit au chiffre près le moteur du jeu.
L'interface en français, la lecture automatique de la sauvegarde et l'intégration à Firefox sont propres à cet addon.

## Installer

Télécharge [`dist/pokecatch-elite-firefox.xpi`](dist/pokecatch-elite-firefox.xpi) (bouton « Download raw file » sur GitHub).

L'addon n'est pas encore signé par Mozilla. Firefox demande une signature pour garder un addon installé, d'où trois façons de faire :

1. **Pour essayer tout de suite (toutes les versions de Firefox)**
   ouvre `about:debugging#/runtime/this-firefox`, clique sur **Charger un module complémentaire temporaire…** et choisis le fichier `.xpi`.
   L'addon reste installé jusqu'à la fermeture de Firefox. Il faudra refaire ces étapes au prochain démarrage.
2. **Pour le garder, avec Firefox Developer Edition, Nightly ou ESR**
   dans `about:config`, mets `xpinstall.signatures.required` à `false`. Puis dans `about:addons`, clique sur la roue ⚙️,
   **Installer un module depuis un fichier…** et choisis le `.xpi`.
3. **Pour le garder dans Firefox normal**
   fais-le signer gratuitement pour ton usage personnel. Crée un compte sur [addons.mozilla.org](https://addons.mozilla.org/developers/),
   clique sur **Soumettre un nouveau module**, choisis **Sur votre propre site** et envoie le `.xpi`.
   Mozilla le vérifie automatiquement, en général en quelques minutes. Télécharge ensuite le fichier signé et installe-le comme au point 2.

Si le bouton 🧮 n'apparaît pas sur le jeu : dans `about:addons`, ouvre l'addon, onglet **Permissions**,
et autorise l'accès à `pokecatch-online.app`.

L'addon ne marche pas sur iPhone : Firefox pour iOS n'accepte pas les addons. Firefox pour Android les accepte, mais
seulement s'ils sont signés (façon 3).

## Utiliser

1. Ouvre le jeu dans Firefox et lance ta partie.
2. Clique sur le bouton **🧮** en bas à gauche de la page du jeu, ou sur l'icône de l'addon dans la barre d'outils.
   Le calculateur s'ouvre dans un onglet avec ta boîte. Il se met à jour tout seul pendant que tu joues.
3. Choisis le légendaire, puis la difficulté (Élite I à V).
4. Clique sur **⚡ Calculer les meilleures équipes**. Le calcul prend en général 10 à 60 secondes.

Ce que tu peux faire ensuite :

- **Réglages** : par défaut, les niveaux sont ceux de ta boîte. « Tous niveau 100 » sert à savoir quels Pokémon valent la peine d'être montés.
  Les Pokémon en pension ou au Souterrain sont marqués 🏠 ou ⛏️ : il faudra les reprendre avant le combat.
- **« Revérifier sur 3 000 combats »** donne un % plus précis. Les 3 équipes sont déjà vérifiées sur 600 combats (± 4 points environ).
- **« Tester ta propre équipe »** : ajoute des Pokémon avec le bouton ＋ du tableau « Ma boîte », ou charge l'équipe de ta sauvegarde.
- **« Ma boîte »** : clique sur un titre de colonne pour trier. « Contre ce boss » note chaque Pokémon seul contre le boss (100 = le meilleur de ta boîte).

## Vie privée

La sauvegarde est lue dans la page du jeu, puis gardée dans le stockage de l'addon, dans ton navigateur. Elle n'est jamais envoyée sur Internet.
La seule connexion de l'addon télécharge la dernière version des données du jeu publiée par pokecatch-sim sur GitHub
(`raw.githubusercontent.com`). Si elle échoue, l'addon utilise les données qu'il contient.

## Pour les développeurs

```
src/                      pages et scripts de l'addon (manifest, calculateur, script de la page du jeu, worker de calcul)
vendor/pokecatch-sim/     moteur de combat (MIT), copié sans modification : voir SOURCE.md
build/build.mjs           assemble dist/extension/ et dist/pokecatch-elite-firefox.xpi
```

`node build/build.mjs` reconstruit l'addon. Il prend :
- les données du jeu dans `../autres-guides/brut/pokecatch-sim_game-data.json`, mises à jour chaque jour par le workflow du dépôt ;
- les noms français et les images des Pokémon dans `../pokecatch-addon/`.

Vérification Firefox : `npx web-ext lint -s dist/extension` (0 erreur ; les avertissements `innerHTML` portent sur du texte échappé).

Addon non officiel, sans lien avec les auteurs de PokeCatch, Nintendo, Creatures, GAME FREAK ou The Pokémon Company.
