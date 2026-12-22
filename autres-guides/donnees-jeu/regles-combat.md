# Règles du moteur de combat et des modes de jeu

_Données extraites du jeu v0.6.292 (build 34d9d7d808, 2026-12-21) via [nukoahgnay/pokecatch-sim](https://github.com/nukoahgnay/pokecatch-sim) (licence MIT). Mise en forme française : 2026-12-22._

Valeurs brutes du jeu. Les attaques spéciales (puissances remplacées, attaques interdites) sont dans `attaques.md`, les zones légendaires et l’Élite dans `boss-legendaires.md`.

## Combat

| Paramètre | Valeur | Signification |
|---|---|---|
| `TEAM_SIZE` | `6` | Taille d’équipe |
| `MAX_LEVEL` | `100` | Niveau maximum |
| `SHINY_STAT_BONUS` | `0.1` | Bonus de stats d’un chromatique |
| `SHINY_DEX` | `{"ON": true, "MAX": 0.2, "STEPS": 10}` | Bonus supplémentaire des chromatiques selon le Pokédex chromatique de la région (jusqu’à +20 % en 10 paliers) |
| `RANK_MAX` | `5` | Étoiles maximum |
| `RANK_STAT` | `1.15` | Multiplicateur de stats par étoile |
| `HP_LEVEL_SCALE` | `1.5` | Échelle de PV selon le niveau |
| `HP_LEVEL_MAX` | `2.5` | Plafond de cette échelle |
| `HP_BOOST` | `1.1` | Bonus de PV global |
| `LEVEL_GAP` | `1.06` | Écart de dégâts par niveau d’écart |
| `CRIT_CHANCE` | `0.041666666666666664` | Chance de coup critique |
| `CRIT_MULT` | `1.5` | Dégâts d’un critique |
| `TYPE_EFF_MAX` | `4` | Efficacité maximale |
| `TYPE_EFF_MIN` | `0` | Efficacité minimale |
| `ACC_CURVE` | `[40, 150, 80]` | Courbe de précision |
| `MULTI_HIT_ODDS` | `[0.35, 0.35, 0.15, 0.15]` | Probabilités 2/3/4/5 coups |
| `DRAIN` | `{}` | Attaques de drain |
| `ENEMY_DAMAGE` | `{"wild": 0.85, "trainer": 0.9, "static": 1}` | Dégâts des adversaires (sauvage / dresseur / fixe) |
| `ENEMY_HP_PER_ALLY` | `0.7` | PV du boss en plus par allié présent |
| `GYM_DAMAGE` | `1.3` | Dégâts des champions d’arène |
| `GYM_HP_MULT` | `1.3` | PV des Pokémon d’arène |
| `GYM_TEAM_EXP` | `0.7` | Expérience gagnée en arène |
| `STALL_ROUNDS` | `8` | Tours sans dégâts avant abandon |
| `MAX_ROUNDS` | `200` | Tours maximum d’un combat |
| `TEAM_APART` | `[[643, [64602]], [644, [64601]]]` | Pokémon qui ne peuvent pas être dans la même équipe |
| `NIGHT_DAMAGE` | `{"ghost": 1.1, "dark": 1.1}` | Dégâts la nuit |

## Statuts

| Paramètre | Valeur | Signification |
|---|---|---|
| `immune` | `{"burn": ["fire"], "poison": ["poison", "steel"], "freeze": ["ice"], "paralysis": [], "sleep": [], "confusion": []}` |  |
| `cap` | `{"status": 75, "damaging": 30, "signature": 75}` |  |
| `signature` | `["spore", "sacred-fire", "nuzzle", "zap-cannon", "inferno", "dynamic-punch"]` |  |
| `fx` | `{"STAT": {"burn": ["atk", 0.75], "poison": ["spa", 0.75], "sleep": ["def", 0.75], "freeze": ["spd", 0.75]}, "DOT_TURNS": 5, "PARA_TURNS": 3}` |  |
| `bossStatus` | `{"HURT": 60, "DOT_TURNS": 4, "LOCK_MAX": 2, "LOCK_CD": 2, "PARA_BLOCK": 0.2, "FADE": {"sleep": [2, 1], "freeze": [2, 1], "paralysis": [3, 2, 1]}}` |  |
| `resist` | `{"STEP": 0.6, "FLOOR": 0.25, "EDGE_LANDS": 6, "ON": ["sleep", "freeze", "paralysis"]}` |  |
| `fullPara` | `0.25` |  |
| `thaw` | `0.2` |  |
| `confSelfHit` | `0.33` |  |
| `moveChance` | `0.3` |  |
| `sure` | `0.15` |  |
| `teamWeights` | `[1, 0.5]` |  |
| `paraCost` | `1` |  |

## Goûts (cubes) et natures

Un goût aimé monte une statistique jusqu’à +2 % ; un goût détesté la baisse jusqu’à −2 %. Saveurs : Attaque = Épicé, Défense = Acide, Atq. Spé. = Sec, Déf. Spé. = Amer, Vitesse = Sucré.

| Stat montée \ baissée | Attaque | Défense | Atq. Spé. | Déf. Spé. | Vitesse |
|---|---|---|---|---|---|
| Attaque | — | Solo | Rigide | Mauvais | Brave |
| Défense | Assuré | — | Malin | Lâche | Relax |
| Atq. Spé. | Modeste | Doux | — | Foufou | Discret |
| Déf. Spé. | Calme | Gentil | Prudent | — | Malpoli |
| Vitesse | Timide | Pressé | Jovial | Naïf | — |

## Sous-sol (Underground)

Expéditions en équipe de 3 sur 1 000 étages.

| Paramètre | Valeur | Signification |
|---|---|---|
| `TEAM` | `3` |  |
| `PER_DAY` | `8` |  |
| `PER_BOUGHT` | `[1, 1, 0]` |  |
| `SLOTS` | `1` |  |
| `LOOT_MULT` | `1.2` |  |
| `FLOORS` | `1000` |  |
| `LV0` | `30` |  |
| `STEP` | `0.7` |  |
| `OVER` | `0.007` |  |
| `DEEP_FROM` | `200` |  |
| `DEEP_OVER` | `0.002` |  |
| `DEEP2_FROM` | `250` |  |
| `DEEP2_OVER` | `0.003` |  |
| `FOE_RANKS` | `{"FROM": 100, "EVERY": 50, "AFTER": 0.01}` |  |
| `EXTRA_FIGHTS` | `{"FROM": 250, "TO": 400, "MAX": 2}` |  |
| `CAMP` | `0.17` |  |
| `GUARD_EVERY` | `10` |  |
| `GUARD_MULT` | `2` |  |
| `WALL_MS` | `45000` |  |
| `WALL_FROM` | `{"25": 40000, "50": 35000, "75": 30000, "100": 25000, "150": 10000}` |  |
| `WALL_SLOW` | `[1.8, 1.8, 1.2, 1]` |  |
| `START_FLOORS` | `[1, 25, 50, 75, 100, 150]` |  |
| `START_BONUS` | `{"50": 1.05, "75": 1.1, "100": 1.15, "150": 1.3}` |  |
| `MEGA_STONES` | `{"KEYS": ["aerodactylite", "steelixite", "sablenite"], "RATE": 0.1, "PITY": {"FROM": 10, "STEP": 0.025}}` |  |
| `THEMES` | `[{"key": "flooded", "name": "水淹", "types": ["water", "grass", "electric"], "wild": [3, 9, 26, 45, 47, 55, 62, 71, 73, 80, 87, 91, 99, 101, 103, 119, 121, 130, 131, 134, 135, 139, 141, 154, 160, 171, 181, 182, 184, 186, 189, 192, 195, 199, 211, 222, 224, 226, 230, 254, 260, 272, 275, 279, 286, 310, 311, 312, 319, 321, 332, 340, 342, 346, 350, 357, 365, 367, 368, 369, 370, 389, 395, 400, 405, 407, 413, 417, 419, 421, 423, 455, 457, 460, 462, 465, 466, 470, 479, 497, 503, 512, 516, 523, 537, 542, 547, 549, 550, 556, 565, 581, 586, 587, 591, 593, 594, 596, 598, 604, 618, 652, 658, 673, 689, 693, 695, 702, 709, 711], "guard": [466, 462, 465, 395, 389, 470, 405, 407, 419, 460]}, {"key": "volcanic", "name": "火山", "types": ["fire", "rock", "ground"], "wild": [6, 28, 31, 34, 38, 51, 59, 76, 78, 105, 136, 139, 141, 142, 157, 185, 195, 208, 213, 219, 222, 229, 232, 248, 257, 260, 306, 323, 324, 330, 337, 338, 340, 344, 346, 348, 369, 389, 392, 409, 411, 423, 445, 450, 464, 467, 472, 473, 476, 500, 514, 526, 530, 537, 553, 555, 558, 565, 567, 609, 618, 623, 631, 637, 655, 660, 663, 668, 689, 697, 699, 703], "guard": [445, 467, 464, 392, 473, 389, 450, 476, 472, 409]}, {"key": "crystal", "name": "水晶", "types": ["ice", "psychic", "steel"], "wild": [65, 80, 87, 91, 97, 103, 121, 122, 124, 131, 178, 196, 199, 201, 202, 203, 205, 208, 212, 225, 227, 282, 303, 306, 308, 326, 337, 338, 344, 358, 362, 365, 376, 395, 411, 437, 448, 460, 461, 462, 471, 473, 475, 476, 478, 518, 528, 530, 561, 576, 579, 584, 589, 598, 601, 606, 614, 615, 625, 632, 655, 678, 681, 687, 699, 707, 713], "guard": [462, 395, 473, 448, 471, 476, 475, 461, 437, 411]}, {"key": "dark", "name": "幽暗", "types": ["ghost", "dark", "poison"], "wild": [3, 15, 24, 31, 34, 45, 49, 71, 73, 89, 94, 110, 168, 169, 197, 211, 229, 248, 262, 269, 275, 292, 302, 317, 319, 332, 336, 342, 354, 359, 407, 426, 429, 430, 435, 442, 452, 454, 461, 477, 478, 479, 510, 545, 553, 560, 563, 569, 571, 591, 593, 609, 623, 625, 630, 635, 658, 675, 681, 687, 691, 709, 711], "guard": [477, 407, 461, 430, 452, 426, 429, 454, 442, 478]}, {"key": "ancient", "name": "远古", "types": ["dragon", "fighting", "fairy"], "wild": [36, 40, 57, 62, 68, 106, 107, 122, 149, 184, 210, 214, 230, 237, 257, 282, 286, 297, 303, 308, 330, 334, 373, 392, 445, 448, 454, 468, 475, 500, 534, 538, 539, 547, 560, 612, 620, 621, 635, 652, 671, 675, 683, 685, 691, 697, 700, 701, 702, 703, 706, 707, 715], "guard": [445, 468, 392, 448, 475, 454]}, {"key": "galleries", "name": "坑道", "types": ["normal", "bug", "flying"], "wild": [6, 12, 15, 18, 20, 22, 40, 47, 49, 53, 83, 85, 115, 127, 128, 130, 132, 137, 142, 143, 149, 162, 164, 166, 168, 169, 178, 189, 203, 205, 206, 212, 213, 214, 217, 225, 226, 227, 233, 234, 235, 241, 242, 264, 267, 269, 277, 279, 284, 289, 291, 292, 295, 301, 313, 314, 327, 334, 335, 348, 351, 352, 357, 373, 398, 400, 402, 413, 414, 416, 424, 426, 428, 430, 432, 441, 463, 468, 469, 472, 474, 505, 508, 521, 528, 531, 542, 545, 558, 561, 567, 573, 581, 586, 587, 589, 596, 617, 626, 628, 630, 632, 637, 660, 663, 666, 668, 676, 695, 701, 715], "guard": [468, 474, 463, 469, 472, 430, 426, 398, 424, 428]}]` |  |
| `LOOT` | `{"BANDS": [1, 25, 50, 75, 100, 150, 200], "MONEY": [150, 300, 450, 600, 800, 1000, 1000], "FIGHT": [100, 150, 200, 250, 300, 350, 350], "SHARDS": [1, 1, 1, 1, 2, 2, 2], "GUARD_SHARDS": [1, 1, 1, 1, 2, 3, 3], "GUARD_MULT": 3, "WALL_ROLLS": 2, "GUARD_ROLLS": 2}` |  |
| `bandEv` | `[{"minFloor": 1, "g0": 0.021058693139911412, "g1": 0.003948504963733389, "g2": 0, "g3": 0, "g4": 0, "shards": 0.14614674665436087, "money": 376.8804799261652, "starf": 0, "plate": 0, "geoVal": 0.028955703067378193}, {"minFloor": 25, "g0": 0.01680042973635567, "g1": 0.012000306954539765, "g2": 0, "g3": 0, "g4": 0, "shards": 0.14760487950014878, "money": 696.2659922642072, "starf": 0, "plate": 0.0009000230215904823, "geoVal": 0.0408010436454352}, {"minFloor": 50, "g0": 0.01100687761498572, "g1": 0.015409628660980005, "g2": 0.00550343880749286, "g3": 0, "g4": 0, "shards": 0.14904665563116914, "money": 1005.5913187419534, "starf": 0, "plate": 0.0033020632844957157, "geoVal": 0.06383989016691717}, {"minFloor": 75, "g0": 0.011505308418071037, "g1": 0.01840849346891366, "g2": 0.00920424673445683, "g3": 0, "g4": 0, "shards": 0.1505369551484523, "money": 1325.6790903348071, "starf": 0.004314490656776638, "plate": 0.0034515925254213105, "geoVal": 0.08513928229372567}, {"minFloor": 100, "g0": 0.004963682040254636, "g1": 0.01389830971271298, "g2": 0.01389830971271298, "g3": 0.004467313836229172, "g4": 0, "shards": 0.30541573329819477, "money": 1676.7294768744237, "starf": 0.014891046120763907, "plate": 0.005956418448305563, "geoVal": 0.13302667867882423}, {"minFloor": 150, "g0": 0.0050136759241515075, "g1": 0.014038292587624221, "g2": 0.017046498142115125, "g3": 0.012032822217963618, "g4": 0.0005013675924151507, "shards": 0.41025358324145533, "money": 2050.661521499449, "starf": 0.022561541658681784, "plate": 0.006016411108981809, "geoVal": 0.22862362214130874}, {"minFloor": 200, "g0": 0.005007832301852692, "g1": 0.014021930445187542, "g2": 0.017026629826299156, "g3": 0.012018797524446463, "g4": 0.001502349690555808, "shards": 0.4102232019840176, "money": 2050.1928906034723, "starf": 0.02253524535833712, "plate": 0.006009398762223232, "geoVal": 0.24237908340967035}]` |  |

## Fabrique de bonbons (Candy Run)

| Paramètre | Valeur | Signification |
|---|---|---|
| `TEAM` | `6` |  |
| `SIZE` | `6` |  |
| `CURVE` | `[[1, 80], [56, 100]]` |  |
| `RANK_FROM` | `60` |  |
| `RANK_EVERY` | `5` |  |
| `OVER_AFTER` | `0.04` |  |
| `CAMP` | `5` |  |
| `STEP` | `5` |  |
| `SB_N` | `5` |  |
| `SB_AT` | `10` |  |
| `SB_EVERY` | `10` |  |
| `SB_DAY` | `null` |  |
| `DOUBLE_CHANCE` | `0.3` |  |
| `pools` | `{"normal": [18, 20, 22, 40, 53, 83, 85, 115, 128, 132, 137, 143, 162, 164, 203, 206, 217, 233, 234, 235, 241, 242, 264, 277, 289, 295, 301, 327, 335, 351, 352, 398, 400, 424, 428, 432, 441, 463, 474, 505, 508, 521, 531, 573, 586, 626, 628, 660, 668, 676, 695], "fire": [6, 38, 59, 78, 136, 157, 219, 229, 257, 323, 324, 392, 467, 500, 514, 555, 609, 631, 637, 655, 663, 668], "water": [9, 55, 62, 73, 80, 87, 91, 99, 119, 121, 130, 131, 134, 139, 141, 160, 171, 184, 186, 195, 199, 211, 222, 224, 226, 230, 260, 272, 279, 319, 321, 340, 342, 350, 365, 367, 368, 369, 370, 395, 400, 419, 423, 457, 503, 516, 537, 550, 565, 581, 593, 594, 658, 689, 693], "grass": [3, 45, 47, 71, 103, 154, 182, 189, 192, 254, 272, 275, 286, 332, 346, 357, 389, 407, 413, 421, 455, 460, 465, 470, 497, 512, 542, 547, 549, 556, 586, 591, 598, 652, 673, 709, 711], "electric": [26, 101, 135, 171, 181, 310, 311, 312, 405, 417, 462, 466, 479, 523, 587, 596, 604, 618, 695, 702], "ice": [87, 91, 124, 131, 225, 362, 365, 460, 461, 471, 473, 478, 584, 614, 615, 699, 713], "fighting": [57, 62, 68, 106, 107, 214, 237, 257, 286, 297, 308, 392, 448, 454, 475, 500, 534, 538, 539, 560, 620, 652, 675, 701], "poison": [3, 15, 24, 31, 34, 45, 49, 71, 73, 89, 94, 110, 168, 169, 211, 269, 317, 336, 407, 435, 452, 454, 545, 569, 591, 691], "ground": [28, 31, 34, 51, 76, 105, 195, 208, 232, 260, 323, 330, 340, 344, 389, 423, 445, 450, 464, 472, 473, 530, 537, 553, 618, 623, 660], "flying": [6, 12, 18, 22, 83, 85, 130, 142, 149, 164, 166, 169, 178, 189, 225, 226, 227, 267, 277, 279, 284, 291, 334, 357, 373, 398, 414, 416, 426, 430, 441, 468, 469, 472, 521, 528, 561, 567, 581, 587, 628, 630, 663, 666, 701, 715], "psychic": [65, 80, 97, 103, 121, 122, 124, 178, 196, 199, 201, 202, 203, 282, 308, 326, 337, 338, 344, 358, 376, 437, 475, 518, 528, 561, 576, 579, 606, 655, 678, 687], "bug": [12, 15, 47, 49, 127, 166, 168, 205, 212, 213, 214, 267, 269, 284, 291, 292, 313, 314, 348, 402, 413, 414, 416, 469, 542, 545, 558, 589, 596, 617, 632, 637, 666], "rock": [76, 139, 141, 142, 185, 213, 219, 222, 248, 306, 337, 338, 346, 348, 369, 409, 411, 464, 476, 526, 558, 565, 567, 689, 697, 699, 703], "ghost": [94, 292, 302, 354, 426, 429, 442, 477, 478, 479, 563, 593, 609, 623, 681, 709, 711], "dragon": [149, 230, 330, 334, 373, 445, 612, 621, 635, 691, 697, 706, 715], "dark": [197, 229, 248, 262, 275, 302, 319, 332, 342, 359, 430, 435, 442, 452, 461, 510, 553, 560, 571, 625, 630, 635, 658, 675, 687], "steel": [205, 208, 212, 227, 303, 306, 376, 395, 411, 437, 448, 462, 476, 530, 589, 598, 601, 625, 632, 681, 707], "fairy": [36, 40, 122, 184, 210, 282, 303, 468, 547, 671, 683, 685, 700, 702, 703, 707]}` |  |
| `stepRewards` | `{"5": {"item": "exp-candy-xl", "qty": 8, "xpEach": 250000, "sb": 0}, "10": {"item": "exp-candy-xl", "qty": 9, "xpEach": 250000, "sb": 5}, "15": {"item": "exp-candy-xl", "qty": 10, "xpEach": 250000, "sb": 0}, "20": {"item": "exp-candy-xl", "qty": 11, "xpEach": 250000, "sb": 5}, "25": {"item": "exp-candy-xl", "qty": 13, "xpEach": 250000, "sb": 0}, "30": {"item": "exp-candy-big", "qty": 4, "xpEach": 1000000, "sb": 5}, "35": {"item": "exp-candy-big", "qty": 4, "xpEach": 1000000, "sb": 0}, "40": {"item": "exp-candy-big", "qty": 4, "xpEach": 1000000, "sb": 0}, "45": {"item": "exp-candy-big", "qty": 5, "xpEach": 1000000, "sb": 0}, "50": {"item": "exp-candy-big", "qty": 5, "xpEach": 1000000, "sb": 5}, "55": {"item": "exp-candy-big", "qty": 6, "xpEach": 1000000, "sb": 0}, "60": {"item": "exp-candy-big", "qty": 7, "xpEach": 1000000, "sb": 0}, "65": {"item": "exp-candy-big", "qty": 8, "xpEach": 1000000, "sb": 0}, "70": {"item": "exp-candy-big", "qty": 10, "xpEach": 1000000, "sb": 5}, "75": {"item": "exp-candy-big", "qty": 12, "xpEach": 1000000, "sb": 0}, "80": {"item": "exp-candy-big", "qty": 14, "xpEach": 1000000, "sb": 0}, "85": {"item": "exp-candy-big", "qty": 17, "xpEach": 1000000, "sb": 0}, "90": {"item": "exp-candy-big", "qty": 21, "xpEach": 1000000, "sb": 5}, "95": {"item": "exp-candy-big", "qty": 26, "xpEach": 1000000, "sb": 0}, "100": {"item": "exp-candy-big", "qty": 31, "xpEach": 1000000, "sb": 0}, "105": {"item": "exp-candy-big", "qty": 37, "xpEach": 1000000, "sb": 0}, "110": {"item": "exp-candy-big", "qty": 45, "xpEach": 1000000, "sb": 5}, "115": {"item": "exp-candy-big", "qty": 55, "xpEach": 1000000, "sb": 0}, "120": {"item": "exp-candy-big", "qty": 66, "xpEach": 1000000, "sb": 0}, "125": {"item": "exp-candy-big", "qty": 80, "xpEach": 1000000, "sb": 0}, "130": {"item": "exp-candy-big", "qty": 97, "xpEach": 1000000, "sb": 5}, "135": {"item": "exp-candy-big", "qty": 118, "xpEach": 1000000, "sb": 0}, "140": {"item": "exp-candy-big", "qty": 142, "xpEach": 1000000, "sb": 0}, "145": {"item": "exp-candy-big", "qty": 172, "xpEach": 1000000, "sb": 0}, "150": {"item": "exp-candy-big", "qty": 208, "xpEach": 1000000, "sb": 5}}` |  |

## Bloc Boss

| Paramètre | Valeur | Signification |
|---|---|---|
| `TEAM` | `10` |  |
| `RIPOSTE_S` | `150` |  |
| `HIT_S` | `1.1` |  |
| `SPECIAL_S` | `12` |  |
| `SPECIAL_X` | `3` |  |
| `BOSS_S` | `5` |  |
| `SPREAD_X` | `0.5` |  |
| `LIKE` | `0.2` |  |
| `BST` | `560` |  |
| `HP_K` | `200` |  |
| `TEAM_K` | `1` |  |
| `BOSS_K` | `1` |  |
| `STEPS` | `[{"lv": 50}, {"lv": 70, "g": 1}, {"lv": 85, "g": 2}, {"lv": 100, "g": 2}, {"lv": 100, "r": 1, "g": 3}, {"lv": 100, "r": 2, "g": 3}, {"lv": 100, "r": 3, "g": 4}, {"lv": 100, "r": 4, "g": 5}, {"lv": 100, "r": 5, "rb": 3}, {"lv": 100, "r": 6, "g": 2}, {"lv": 100, "r": 7, "g": 2}, {"lv": 100, "r": 8, "g": 2}, {"lv": 100, "r": 9, "g": 2}, {"lv": 100, "r": 10, "g": 2}]` |  |
| `MULTI` | `{"TASTE": "all", "STEPS": [{"lv": 50}, {"lv": 70, "g": 2}, {"lv": 78, "rb": 1, "hp": 0.3}, {"lv": 85, "g": 3}, {"lv": 92, "rb": 1, "hp": 0.3}, {"lv": 100, "g": 3}, {"lv": 100, "r": 1, "g": 4}, {"lv": 100, "r": 1.5, "rb": 1, "hp": 0.3}, {"lv": 100, "r": 2, "g": 4}, {"lv": 100, "r": 2.5, "rb": 1, "hp": 0.3}, {"lv": 100, "r": 3, "g": 5}, {"lv": 100, "r": 4, "g": 5}, {"lv": 100, "r": 5, "rb": 1}, {"lv": 100, "r": 6, "g": 2}, {"lv": 100, "r": 7, "g": 2}, {"lv": 100, "r": 8, "g": 2}, {"lv": 100, "r": 9, "g": 2}, {"lv": 100, "r": 10, "g": 2}]}` |  |
| `BOSSES` | `[143, 217, 463, 631, 317, 89, 518, 321, 71, 450, 306, 604, 473, 297, 214, 279]` |  |
| `MOVES` | `{"71": ["power-whip", "leaf-blade", "sludge-bomb"], "89": ["gunk-shot", "sludge-bomb", "fire-blast"], "143": ["body-slam", "crunch", "earthquake"], "214": ["megahorn", "close-combat", "stone-edge"], "217": ["body-slam", "crunch", "close-combat"], "279": ["hurricane", "hydro-pump", "air-slash"], "297": ["close-combat", "brick-break", "stone-edge"], "306": ["head-smash", "iron-tail", "earthquake"], "317": ["sludge-bomb", "gunk-shot", "earthquake"], "321": ["hydro-pump", "water-spout", "earthquake"], "450": ["earthquake", "stone-edge", "crunch"], "463": ["body-slam", "power-whip", "earthquake"], "473": ["icicle-crash", "earthquake", "ice-shard"], "518": ["psychic", "zen-headbutt", "hyper-voice"], "604": ["wild-charge", "thunderbolt", "crunch"], "631": ["fire-blast", "heat-wave", "crunch"]}` |  |
| `SPREAD` | `["earthquake", "heat-wave", "hyper-voice", "water-spout"]` |  |

## Tour de Combat

Équipe de 3, niveau des adversaires qui monte avec les étages.

| Paramètre | Valeur | Signification |
|---|---|---|
| `SIZE` | `3` |  |
| `MARGIN` | `10` |  |
| `LEVEL_START` | `50` |  |
| `LEVEL_STEP` | `1.5` |  |
| `LEVEL_MAX` | `100` |  |
| `BP_FLOOR` | `5` |  |
| `BP_BOSS` | `20` |  |
| `RANKS` | `{"CURVE": [[35, 0], [65, 3], [85, 6], [160, 15]], "BOSS": 2, "OVER_PT": 0.1}` |  |
| `THEME_FLOORS` | `10` |  |
| `BOSS_EVERY` | `10` |  |
| `BOSS_LEVEL` | `3` |  |
| `BOSS_TOP` | `8` |  |
| `MAX_DEX` | `721` |  |
| `STEPS` | `{"EVERY": 10, "BP": 15, "EGGS": [80, 150, 200], "FRAME": 90, "GOLD": 100, "TOP": {"from": 110, "bp": 20, "catchup": "2026-11-23"}}` |  |
| `TYPES_ORDER` | `["normal", "fire", "water", "grass", "electric", "ice", "fighting", "poison", "ground", "flying", "psychic", "bug", "rock", "ghost", "dragon", "dark", "steel", "fairy"]` |  |
