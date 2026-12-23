# PokeCatch Élite – Calculateur d'équipe (Orion et Firefox)

Addon pour **PokeCatch** (pokecatch-online.app). Il :

- **lit toute ta boîte** depuis la sauvegarde du jeu, sans rien copier à la main, y compris les Pokémon en pension et au Souterrain ;
- **calcule les statistiques** de chaque Pokémon telles qu'elles comptent en combat : rang (compté à 1/10 au-dessus du niveau d'Élite), bonus chromatique, goût et niveau ;
- **trouve les 3 équipes avec le meilleur % de victoire** contre le légendaire choisi, en Normal, en Élite I à V ou en Élite ✦ chromatique. Il respecte les règles de l'Élite : 1 légendaire ou fabuleux, 1 Méga, pas deux fois la même espèce ;
- calcule **toutes les Élites d'un coup** : les Élites I à V d'un légendaire, ou la prochaine Élite à battre de **tous tes légendaires**, pour voir où tu as le plus de chances de gagner ;
- te laisse **tester ta propre équipe** (1 000 combats simulés) et te dit si une attaque de statut gêne l'équipe.

Les combats sont simulés par le moteur open source
[pokecatch-sim](https://github.com/nukoahgnay/pokecatch-sim) (licence MIT), qui reproduit au chiffre près le moteur du jeu.
L'interface en français, la lecture automatique de la sauvegarde et l'intégration au navigateur sont propres à cet addon.

Il existe en trois versions, qui calculent la même chose :

| Fichier | Pour | Où s'ouvre le calculateur |
|---|---|---|
| [`pokecatch-elite-orion.zip`](dist/pokecatch-elite-orion.zip) | **Orion** sur iPhone, iPad ou Mac | dans un panneau par-dessus le jeu |
| [`pokecatch-elite.user.js`](dist/pokecatch-elite.user.js) | un gestionnaire de scripts (Violentmonkey, Tampermonkey, l'app Userscripts…) | dans un panneau par-dessus le jeu |
| [`pokecatch-elite-firefox.xpi`](dist/pokecatch-elite-firefox.xpi) | Firefox sur ordinateur | dans un onglet à part |

Pour télécharger un fichier depuis GitHub : clique dessus, puis sur le bouton de téléchargement (« Download raw file »).

## Installer dans Orion

1. **Télécharge** [`dist/pokecatch-elite-orion.zip`](dist/pokecatch-elite-orion.zip) dans Orion.
   Sur iPhone, le fichier arrive dans l'app Fichiers. Garde-le **sur l'iPhone** (dossier « Sur mon iPhone », par exemple Téléchargements),
   pas dans iCloud Drive : Orion a parfois du mal à installer un fichier qui est dans iCloud.
   Ne décompresse pas le fichier.
2. **Installe-le** : dans Orion, ouvre la gestion des extensions (menu d'Orion, puis **Extensions**), touche **+**,
   puis **Installer depuis un fichier**, et choisis `pokecatch-elite-orion.zip`.
   Les noms des menus peuvent changer un peu d'une version d'Orion à l'autre.
3. **Ouvre le jeu** dans Orion. Si Orion demande d'autoriser l'extension sur pokecatch-online.app, accepte.
   Un bouton **🧮** apparaît sur le bord droit du jeu, à mi-hauteur. Fais-le glisser avec le doigt pour le mettre où il te gêne le moins ;
   tu peux aussi le placer à gauche, à droite ou le remettre à sa place depuis le bas du calculateur.

Si l'installation depuis un fichier ne marche pas, utilise le script : installe d'abord un gestionnaire de scripts dans Orion
(par exemple Violentmonkey ou Tampermonkey, depuis le site des modules Firefox ou le Chrome Web Store), puis ouvre le lien du fichier
[`dist/pokecatch-elite.user.js`](dist/pokecatch-elite.user.js) et accepte l'installation.

Dans Orion, tout se passe sur la page du jeu, pour ne dépendre que des fonctions d'extension les mieux gérées par Orion.
Les combats sont simulés en arrière-plan quand le navigateur le permet, sinon sur la page avec de courtes pauses :
dans ce cas, le jeu peut ralentir pendant un calcul. Le bas du calculateur indique la méthode utilisée.

## Installer dans Firefox

Télécharge [`dist/pokecatch-elite-firefox.xpi`](dist/pokecatch-elite-firefox.xpi).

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

Firefox pour iOS n'accepte pas les addons. Sur iPhone, utilise la version Orion.

## Utiliser

1. Ouvre le jeu et lance ta partie.
2. Touche le bouton **🧮** sur la page du jeu.
   Dans Orion, le calculateur s'ouvre par-dessus le jeu. Ferme-le avec **✕** ; le bouton **🔄** relit ta boîte si tu as joué entre-temps.
   Dans Firefox, il s'ouvre dans un onglet, et ta boîte s'y met à jour toute seule pendant que tu joues.
3. Choisis le légendaire, puis la difficulté (Élite I à V).
4. Touche **⚡ Calculer les meilleures équipes**. Le calcul prend en général 10 à 60 secondes, un peu plus sur téléphone.

Pour tout calculer d'un coup :

- **📊 Toutes les Élites de ce légendaire** : calcule les Élites I à V (et l'Élite ✦ chromatique) du légendaire choisi,
  avec les 3 meilleures équipes de chacune. Un tableau montre le % de victoire de chaque Élite, la prochaine Élite à battre
  et la plus haute Élite où tu gagnes au moins une fois sur deux. Compte environ 1 minute sur ordinateur.
- **🌍 Tous mes légendaires d'un coup** : pour chaque légendaire débloqué en Élite, calcule la prochaine Élite à battre et
  les classe du plus facile au plus difficile. C'est un calcul rapide (une équipe, vérifiée sur 200 combats) : environ 3 minutes
  pour 70 légendaires sur ordinateur, plusieurs minutes de plus sur téléphone. Garde l'écran allumé pendant le calcul.
  Le temps restant s'affiche pendant le calcul, et **Arrêter** garde ce qui est déjà calculé.

Touche une ligne du tableau (ou **Voir**) pour afficher ses équipes en détail.

Ce que tu peux faire ensuite :

- **Réglages** : par défaut, les niveaux sont ceux de ta boîte. « Tous niveau 100 » sert à savoir quels Pokémon valent la peine d'être montés.
  Les Pokémon en pension ou au Souterrain sont marqués 🏠 ou ⛏️ : il faudra les reprendre avant le combat.
- **« Revérifier sur 3 000 combats »** donne un % plus précis. Les 3 équipes sont déjà vérifiées sur 600 combats (± 4 points environ).
- **« Tester ta propre équipe »** : ajoute des Pokémon avec le bouton ＋ du tableau « Ma boîte », ou charge l'équipe de ta sauvegarde.
- **« Ma boîte »** : touche un titre de colonne pour trier. « Contre ce boss » note chaque Pokémon seul contre le boss (100 = le meilleur de ta boîte).
  Sur téléphone, fais glisser le tableau sur le côté pour voir toutes les stats : le nom du Pokémon reste affiché.

## Vie privée

La sauvegarde est lue dans la page du jeu et reste dans ton navigateur. Elle n'est jamais envoyée sur Internet.
La seule connexion de l'addon télécharge la dernière version des données du jeu publiée par pokecatch-sim sur GitHub
(`raw.githubusercontent.com`). Si elle échoue, l'addon utilise les données qu'il contient.

## Pour les développeurs

```
src/shared/               calculateur (calc-core.js), simulation des combats (calc-handler.js), styles (calc.css)
src/firefox/              version Firefox : onglet du calculateur, Worker, script de la page du jeu, manifest
src/orion/                version Orion et script : panneau sur la page du jeu (overlay.js), manifest
icons/                    icônes
vendor/pokecatch-sim/     moteur de combat (MIT), copié sans modification : voir SOURCE.md
build/build.mjs           assemble dist/extension/, dist/orion/ et les fichiers à installer
```

`node build/build.mjs` reconstruit les trois versions. Il prend :
- les données du jeu dans `../autres-guides/brut/pokecatch-sim_game-data.json`, mises à jour chaque jour par le workflow du dépôt ;
- les noms français et les images des Pokémon dans `../pokecatch-addon/`.

Vérification : `npx web-ext lint -s dist/extension` et `npx web-ext lint -s dist/orion` (0 erreur ; les avertissements `innerHTML`
portent sur du texte échappé).

Addon non officiel, sans lien avec les auteurs de PokeCatch, Nintendo, Creatures, GAME FREAK ou The Pokémon Company.
