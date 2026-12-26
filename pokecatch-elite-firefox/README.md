# PokeCatch Élite – Calculateur d'équipe (Orion et Firefox)

Addon pour **PokeCatch** (pokecatch-online.app). Il :

- **lit toute ta boîte** depuis la sauvegarde du jeu, sans rien copier à la main, y compris les Pokémon en pension et au Souterrain ;
- **calcule les statistiques** de chaque Pokémon telles qu'elles comptent en combat : rang (compté à 1/10 au-dessus du niveau d'Élite), bonus chromatique, goût et niveau ;
- **trouve les 3 équipes avec le meilleur % de victoire** contre le légendaire choisi, en Normal, en Élite I à V ou en Élite ✦ chromatique. Il respecte les règles de l'Élite : 1 légendaire ou fabuleux, 1 Méga, pas deux fois la même espèce ;
- calcule **toutes les Élites d'un coup** : les Élites I à V d'un légendaire, ou la prochaine Élite à battre de **tous tes légendaires**, pour voir où tu as le plus de chances de gagner ;
- peut **emprunter un Pokémon prêté par tes amis** dans chaque équipe (un seul, comme dans le jeu) ;
- te laisse **tester ta propre équipe** (1 000 combats simulés) et te dit si une attaque de statut gêne l'équipe.
- **met l'équipe choisie dans le jeu** : un bouton ouvre « Composer l'équipe » du légendaire et y place les 6 Pokémon pour toi.
- cherche **l'équipe idéale parmi tous les Pokémon du jeu** (sans regarder ta boîte), et te dit lesquels tu as déjà ;
- te dit **quels Pokémon aller chercher** : ceux qui te manquent et qui feraient le plus monter ton %, avec où les trouver ;
- suit ton **Pokédex chromatique** région par région : le bonus de stats qu'il te donne et combien il en manque pour le suivant ;
- calcule à part la meilleure équipe pour la **Fabrique de bonbons** (type du jour) et pour le **boss des Pokéblocs** (boss et goût du jour) ;
- prépare **Arceus, le world boss** : tes 3 attaques du bouclier avec leurs dégâts, qui monter pour taper plus fort, et la meilleure équipe pour le combat de capture ;
- te dit **quel Pokémon monter en priorité** (niveau ou rang) pour gagner le plus de % de victoire contre le légendaire choisi.
- détaille un Pokémon **rang par rang** (R1 → R5, et ses niveaux) : stats, meilleure équipe et % de victoire à chaque étape.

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

Ces deux calculs font 2 ou 3 légendaires (ou Élites) **en même temps** quand l'appareil a plusieurs cœurs : « Toutes les Élites »
passe d'environ 40 à 17 secondes sur un ordinateur à 4 cœurs.

**Pendant un calcul, tu peux fermer le panneau et continuer à jouer** : le bouton 🧮 affiche l'avancement (« 37% »), puis ✓ et
« Calcul terminé » ; touche-le pour voir le résultat. Sur iPhone, le calcul se met en pause si tu passes à une autre app,
et reprend quand tu reviens sur le jeu. Dans Firefox, le titre de l'onglet montre l'avancement.

**Les résultats sont gardés** quand tu fermes le panneau, recharges le jeu ou le rouvres plus tard (dans le stockage
du navigateur pour cette page, à part de la sauvegarde du jeu). Si tes Pokémon ont changé depuis, l'addon l'indique
(« calculé avec ta boîte d'avant ») : relance le calcul pour le mettre à jour.

Touche une ligne du tableau (ou **Voir**) pour afficher ses équipes en détail.

### L'équipe idéale (tous les Pokémon du jeu)

La section **4. L'équipe idéale** cherche la meilleure équipe possible contre le légendaire et l'Élite choisis parmi
**les 909 Pokémon du jeu** (Méga compris), sans regarder ta boîte. Touche **🌟 Trouver l'équipe idéale** :

- chaque Pokémon est au **niveau 100**, au **rang choisi** (R5 par défaut) et **chromatique** si tu le veux
  (+20 % de stats quand le Pokédex chromatique de sa région est complet, +10 %, ou pas chromatique) ;
- chacun reçoit **le meilleur goût pour ce boss**, en respectant la règle du jeu : −20 % sur une stat, et +20 % en tout
  sur une ou deux autres (+20 % sur une, ou +10 % sur deux). Les goûts de l'équipe idéale sont ensuite réglés en combat ;
- **1 légendaire et 1 Méga au plus**, même en mode Normal ;
- l'équipe idéale et 2 autres très bonnes équipes sont vérifiées sur 1 000 combats. À égalité de victoires, la meilleure est
  celle qui garde le plus de Pokémon debout, puis qui gagne le plus vite.

Pour chaque Pokémon : son goût (nom et effet), son attaque principale, sa part des dégâts, et s'il est **dans ta boîte**
(avec son rang et son niveau). Compte 5 à 20 secondes sur ordinateur, davantage sur téléphone.

### Les Pokémon à aller chercher

Dans la section 4, **🎯 Quels Pokémon aller chercher** cherche, parmi les Pokémon qui **ne sont pas dans ta boîte**, ceux qui
feraient le plus monter ton % contre le légendaire et l'Élite choisis :

- chaque Pokémon est essayé dans ta meilleure équipe, à la place qui lui va le mieux (un légendaire ou un Méga seulement à la
  place de celui de l'équipe), comme s'il venait d'être attrapé puis monté au niveau max : rang choisi (R0 par défaut),
  sans goût, pas chromatique ;
- les meilleurs sont rejoués sur 1 000 combats avec les mêmes tirages que ton équipe : le gain et sa marge d'erreur (« ± ») ;
- **le meilleur duo** : les 2 Pokémon qui, ensemble, font le plus monter ton % ;
- pour chacun, **où le trouver** (chapitre et lieu, comment rencontrer un légendaire, de quoi il évolue), d'après les données du guide.

Compte 10 à 20 secondes sur ordinateur.

### Fabrique de bonbons et boss des Pokéblocs

La section **6** calcule ces deux modes séparément, avec toute ta boîte et leurs propres règles d'équipe : pas de limite de
légendaires, 1 Méga au plus, et le même Pokémon deux fois seulement si l'un est chromatique et pas l'autre.

- **🍬 Fabrique de bonbons** : choisis le **type du jour** (l'addon propose celui de ta dernière course). Le calculateur simule des
  courses entières, étage par étage, avec les règles du jeu : 6 dresseurs du type du jour par étage, niveau 80 au 1er étage puis
  100 dès l'étage 56, rang 1 à 5 de l'étage 60 à 80, puis +4 % de stats à chaque étage ; tous les 5 étages, les bonbons et un soin
  de toute l'équipe ; entre deux, les PV restent d'un combat à l'autre. Il donne les 6 Pokémon qui montent le plus haut,
  l'étage atteint en moyenne, tes chances de passer chaque étage et les bonbons gagnés par course, et compare avec ton
  équipe actuelle de la Fabrique. Compte 5 à 10 secondes sur ordinateur.
- **🧁 Boss des Pokéblocs** : choisis le **boss et le goût du jour** (le week-end : tous les goûts). Le calcul reprend celui du jeu :
  150 secondes, chaque Pokémon frappe environ toutes les 1,1 s avec son attaque la plus forte contre le boss, plus une
  attaque spéciale (×3) toutes les 12 s, et le boss frappe toutes les 5 s. Il donne les 10 Pokémon qui amènent le boss le plus
  loin, le palier atteint, les Pokéblocs gagnés et la part des dégâts de chacun, et compare avec ton équipe actuelle.
  Compte 5 secondes sur ordinateur.

Limites : les dresseurs du jour de la Fabrique sont les mêmes pour tous les joueurs, mais l'addon ne peut pas les connaître :
il les tire au hasard parmi les Pokémon possibles du type. Dans le jeu, environ 3 combats sur 10 de la Fabrique se jouent à
2 contre 2 ; ils sont simulés en 1 contre 1.

**🎮 Mettre cette équipe dans le jeu** (sous chaque équipe conseillée, séparément pour chaque mode) : le panneau se ferme et l'addon
fait comme toi : il ouvre l'onglet **Raids**, puis la carte de la Fabrique de Bonbons ou du boss des Pokéblocs, ouvre la fenêtre
de l'équipe du mode, retire les anciens Pokémon et touche les nouveaux dans l'ordre. Seule l'équipe de ce mode change. Le jeu ne
laisse pas changer l'équipe pendant une course de la Fabrique, ni celle du boss une fois qu'il a été affronté dans la journée :
un bandeau le dit, et rien n'est placé. Un Pokémon en pension ou au Souterrain ne peut pas être placé : reprends-le d'abord.

### Arceus (world boss)

Section 7 du calculateur. Arceus a deux temps :

- **🛡️ L'attaque du bouclier** (3 jours, tous les joueurs ensemble) : chaque jour, 3 attaques de 6 Pokémon du PC, et un Pokémon
  n'attaque qu'une fois par jour. Il n'y a **pas de combat** : d'après le code du jeu, chaque Pokémon fait sa puissance × la
  durée de l'attaque. Sa puissance est la plus haute de son Attaque et de son Attaque Spé., avec son niveau, son rang
  (× 1,15 par rang) et + 10 % s'il est chromatique ; les types, les attaques, les goûts et le Pokédex chromatique ne comptent
  pas. La durée va de 20 à 80 s et grandit avec la puissance de toute l'équipe (80 s dès 2 311 de puissance), puis ± 10 % de
  hasard et le bonus du jour. Le calculateur montre tes 3 attaques du jour (les 6 plus puissants, puis les 6 suivants…,
  ce que le jeu choisit déjà tout seul), les dégâts de chacune, du jour et des 3 jours, et **« Pour taper plus fort »** :
  les rangs ou niveaux qui ajoutent le plus de dégâts par jour. Choisis le bonus du jour (× 1,5 ou × 2) s'il y en a un.
  Seuls les Pokémon du PC attaquent : il te prévient si un Pokémon en pension ou au Souterrain y aurait sa place.
- **🎯 La capture** (24 h après la chute du bouclier) : un vrai combat contre Arceus, en mode normal, niveau 100, sans
  Pokémon prêté. Chaque victoire lance une Ball à 1 % : il faut en moyenne 100 victoires (69 pour une chance sur deux,
  230 pour 9 sur 10). Le bouton **🎯 Meilleure équipe pour capturer Arceus** choisit Arceus en haut et lance le calcul :
  l'équipe qui gagne à coup sûr, puis le plus vite (plus de Balls par heure). En mode normal, l'aura d'Arceus grandit
  avec le niveau et le rang de ton équipe : la meilleure équipe n'est pas toujours celle des plus hauts rangs.
  Le combat continue hors du jeu, jusqu'à 8 h. Pendant les 24 h de capture, **🎮 Mettre dans le jeu** ouvre l'onglet
  Raids, puis le world boss, et y place l'équipe de capture (avant la chute du bouclier, le jeu ne montre pas cette
  équipe : le bandeau le dit).

### Pokédex chromatique

La section **7. Pokédex chromatique** montre, pour chaque région : combien de chromatiques différents tu as attrapés,
le **bonus de stats** que ça donne à tous tes Pokémon chromatiques de cette région (+2 % par tranche de 10 % du Pokédex,
jusqu'à +20 %), **combien il en manque pour le palier suivant**, et combien de tes chromatiques en profitent (dont ceux de ta
meilleure équipe). Un conseil indique la région la plus rentable. **Voir les … qui manquent** liste les espèces à attraper en
chromatique, les plus faciles d'abord, avec où les trouver.

### Qui monter en priorité

La section **5. Qui monter en priorité** répond à « quel Pokémon améliorer d'abord pour gagner plus souvent contre ce légendaire ? ».
Touche **🚀 Trouver qui monter en priorité** après avoir choisi le légendaire et l'Élite. Le calcul :

- part de ta meilleure équipe (celle affichée en 3, ou il la cherche d'abord) ;
- essaie pour chaque membre de l'équipe : **monter au niveau max** (avec des bonbons) et **monter d'un rang** ;
- essaie aussi les Pokémon de ta boîte qui pourraient entrer dans l'équipe une fois améliorés, à chaque place de l'équipe ;
- rejoue 1 000 combats avec les mêmes tirages qu'avant l'amélioration, combat par combat : l'écart vient de l'amélioration,
  pas de la chance, et « ± » donne sa marge d'erreur. Seuls les gains nets sont listés, du plus grand au plus petit.

Quand tu ne gagnes pas encore (Élite trop dure), le classement se fait sur les PV que garde le boss : c'est ce qui te rapproche
de la victoire. Compte 10 à 30 secondes sur ordinateur, davantage sur téléphone ; **Arrêter** coupe le calcul.

À savoir : en Élite N, un rang au-dessus de N ne compte que pour 1/10. En Élite I, monter un Pokémon déjà R1 rapporte donc peu,
alors qu'un R0 qui passe R1 gagne beaucoup. Après chaque amélioration, refais le calcul : l'ordre peut changer.

#### Rang par rang

Le bouton **📈 Rang par rang** (sur chaque ligne de la liste, ou en choisissant n'importe quel Pokémon dans la liste
« Ou un Pokémon précis ») détaille un Pokémon étape par étape, par exemple Méga-Tyranocif R1 :

- **Aujourd'hui**, puis **Rang 2, 3, 4, 5** (au niveau actuel), puis les **niveaux** jusqu'au max s'il n'y est pas,
  puis **niveau max et rang 5** ensemble ;
- pour chaque étape : ses stats (PV, Atq, Déf, Atq Spé, Déf Spé, Vit), ce qu'elles gagnent (avec la règle du 1/10 en Élite),
  **la meilleure équipe** avec lui à ce rang (il est entouré en jaune ; s'il n'y entre pas, son résultat quand on le force
  dans l'équipe), le % de victoire (ou les PV du boss si tu ne gagnes pas encore) et le gain par rapport à l'étape d'avant
  et depuis aujourd'hui, avec sa marge d'erreur ;
- un conseil : l'étape qui rapporte le plus, le gain total jusqu'au rang 5 ou au niveau max.

À chaque étape, la meilleure équipe est **recherchée à nouveau** avec le Pokémon amélioré (pas un simple échange de place),
puis toutes les étapes choisissent parmi les mêmes équipes, rejouées sur les mêmes 1 000 combats : un gain vient de
l'amélioration, pas d'une équipe trouvée par chance. Toutes les équipes respectent **1 légendaire et 1 Méga au plus**,
même en mode Normal. Compte 20 à 50 secondes sur ordinateur, davantage sur téléphone.

### Pokémon prêtés par tes amis

Dans le jeu, tes amis peuvent te prêter leurs Pokémon, et une équipe de légendaire peut en prendre **un seul**.
Le calculateur en tient compte : dans « 2. Difficulté et options », la case **🤝 Emprunter un Pokémon prêté par mes amis**
(cochée par défaut) ajoute les Pokémon prêtés à ta boîte pour le calcul, avec au plus un emprunt par équipe.

- **Comment l'addon les connaît** : la liste des prêts ne fait pas partie de ta sauvegarde (le jeu la reçoit de son serveur).
  Dans le jeu, ouvre l'équipe d'un légendaire, puis l'onglet **« Prêtés par tes amis »** : l'addon lit ce qui s'affiche
  (espèce, niveau, rang, chromatique, nom de l'ami) et le garde. Refais-le quand un ami change ses prêts.
  Il ne touche à rien dans le jeu et ne contacte aucun serveur.
- **Les règles du jeu sont respectées** : jamais de légendaire ; il faut avoir gagné la Ligue de la région du légendaire
  et celle de la région du Pokémon emprunté ; un Pokémon déjà emprunté aujourd'hui ne revient que le lendemain. Ceux qui
  ne peuvent pas servir sont grisés, avec la raison.
- **Comment il cherche** : d'abord les meilleures équipes avec ta boîte seule, puis chaque Pokémon prêté (le plus fort
  de chaque espèce, les 8 meilleurs contre ce boss) est essayé à chaque place de tes 2 meilleures équipes, sur les mêmes
  combats ; ceux qui font mieux sont vérifiés sur 600 combats. L'emprunt ne peut donc que faire monter le %, et le
  calculateur affiche aussi le % sans emprunt. Si aucun ne fait mieux, il le dit. Ça prend un peu plus de temps.
- Les résultats montrent l'emprunté avec l'étiquette **🤝 prêté par …**. Dans le jeu, il est pris jusqu'au lendemain dès
  qu'il te fait gagner : garde-le pour le combat le plus dur de ta journée.
- **🎮 Mettre cette équipe dans le jeu** va le chercher dans l'onglet « Prêtés par tes amis ». S'il a déjà été emprunté ou
  n'est plus prêté, les autres sont placés et un bandeau te le dit.
- Le goût d'un Pokémon prêté ne s'affiche pas dans le jeu : il est compté sans bonus de goût (le % réel peut être un peu meilleur).
- Tu peux aussi **ajouter un Pokémon prêté à la main** (espèce, niveau, rang, chromatique), et retirer de la liste ceux
  que tu ne veux pas utiliser (✕). Décoche la case pour calculer avec ta boîte seule.
- Ils ne servent qu'aux légendaires et aux Élites : pas à la Fabrique de bonbons, au boss des Pokéblocs, ni à
  « Qui monter en priorité ».

### Mettre une équipe dans le jeu

Sous chaque équipe proposée (et dans « Tester ta propre équipe »), le bouton **🎮 Mettre cette équipe dans le jeu**
la place dans l'équipe du légendaire, dans le jeu, à ta place :

1. Le calculateur se ferme et l'addon ouvre tout seul la carte du jeu, la région puis la zone du légendaire
   (il ouvre seulement des pages : il ne lance rien). Un message en haut de l'écran dit ce qu'il fait ; **Annuler** arrête tout.
   S'il n'y arrive pas (zone pas encore débloquée, raid Méga, autre écran ouvert), le message te demande d'ouvrir la zone
   toi-même : l'équipe se place dès qu'elle apparaît (tu as 5 minutes). Le message laisse passer tes touches vers le jeu.
2. L'addon ouvre « Composer l'équipe », retire l'ancienne équipe et touche les 6 Pokémon dans l'ordre proposé
   (le premier part en premier), exactement comme tu le ferais à la main. Ça prend quelques secondes.
3. Un message dit combien de Pokémon sont placés. Vérifie l'équipe, ferme la fenêtre et lance le combat.

Ce qu'il faut savoir :

- Le jeu garde **une seule équipe par légendaire**, pour toutes les difficultés : la nouvelle équipe remplace celle qui y était.
- Le jeu ne prend que les Pokémon du PC. Ceux en pension ou au Souterrain ne sont pas placés : le calculateur le signale
  sous l'équipe, et le message de fin dit lesquels ajouter à la main. Pour ne chercher que dans le PC, décoche
  « Inclure les Pokémon en pension et au Souterrain ».
- L'addon ne touche jamais à ta sauvegarde : c'est le jeu qui enregistre chaque changement, comme quand tu joues.
- Dans Firefox, le calculateur est dans un autre onglet : il envoie l'équipe à l'onglet du jeu et le met devant.
  Si le jeu n'est pas ouvert (ou a été ouvert avant d'installer l'addon), recharge l'onglet du jeu.
- Si le jeu change sa fenêtre « Composer l'équipe » dans une mise à jour, le placement peut ne plus marcher : le message
  le dira, et tu pourras toujours placer l'équipe à la main.

Ce que tu peux faire ensuite :

- **Réglages** : par défaut, les niveaux sont ceux de ta boîte. « Tous niveau 100 » sert à savoir quels Pokémon valent la peine d'être montés.
  Les Pokémon en pension ou au Souterrain sont marqués 🏠 ou ⛏️ : il faudra les reprendre avant le combat.
- **« Revérifier sur 3 000 combats »** donne un % plus précis. Les 3 équipes sont déjà vérifiées sur 600 combats (± 4 points environ).
- **« Tester ta propre équipe »** : ajoute des Pokémon avec le bouton ＋ du tableau « Ma boîte », ou charge l'équipe de ta sauvegarde.
- **« Ma boîte »** : touche un titre de colonne pour trier. « Contre ce boss » note chaque Pokémon seul contre le boss (100 = le meilleur de ta boîte).
  Sur téléphone, fais glisser le tableau sur le côté pour voir toutes les stats : le nom du Pokémon reste affiché.

## Vie privée

La sauvegarde est lue dans la page du jeu et reste dans ton navigateur. Elle n'est jamais envoyée sur Internet.
La liste des Pokémon prêtés par tes amis, lue dans l'onglet « Prêtés par tes amis », reste elle aussi dans ton navigateur.
L'addon se connecte seulement à GitHub (`raw.githubusercontent.com`), pour deux fichiers publics : la dernière version
des données du jeu publiée par pokecatch-sim (s'il échoue, l'addon utilise les données qu'il contient), et
`dist/version.json` de ce dépôt (au plus deux fois par jour), pour savoir si une nouvelle version de l'addon existe.

## Mises à jour

- **Script (Violentmonkey, Tampermonkey…)** : le script contient son adresse de mise à jour (`@updateURL`) ; ton
  gestionnaire de scripts installe les nouvelles versions tout seul.
- **Orion et Firefox** : un navigateur n'installe pas tout seul une extension installée depuis un fichier. Le calculateur
  t'affiche donc **« 🆕 Nouvelle version disponible »**, avec les nouveautés et le bouton pour télécharger le fichier ; il ne
  reste qu'à le réinstaller. « Plus tard » masque l'annonce jusqu'à la version suivante.

## Pour les développeurs

```
src/shared/               calculateur (calc-core.js), simulation des combats (calc-handler.js), styles (calc.css),
                          placement d'une équipe dans le jeu (game-team.js)
src/firefox/              version Firefox : onglet du calculateur, Worker, script de la page du jeu, manifest
src/orion/                version Orion et script : panneau sur la page du jeu (overlay.js), manifest
icons/                    icônes
vendor/pokecatch-sim/     moteur de combat (MIT), copié tel quel (petits ajouts à la construction) : voir SOURCE.md
src/changes.json          nouveautés de chaque version (dist/version.json, lu par l'annonce de mise à jour)
build/build.mjs           assemble dist/extension/, dist/orion/, les fichiers à installer et dist/version.json
```

Nombre de calculs en même temps : 3 si l'appareil annonce au moins 6 cœurs, sinon 2. Pour le forcer (1 à 4), mets
`pce-par` dans le stockage local de la page du jeu (par exemple `localStorage.setItem('pce-par', '1')` dans la console).

`node build/build.mjs` reconstruit les trois versions. Il prend :
- les données du jeu dans `../autres-guides/brut/pokecatch-sim_game-data.json`, mises à jour chaque jour par le workflow du dépôt ;
- les noms français et les images des Pokémon dans `../pokecatch-addon/`.

Vérification : `npx web-ext lint -s dist/extension` et `npx web-ext lint -s dist/orion` (0 erreur ; les avertissements `innerHTML`
portent sur du texte échappé).

Addon non officiel, sans lien avec les auteurs de PokeCatch, Nintendo, Creatures, GAME FREAK ou The Pokémon Company.
