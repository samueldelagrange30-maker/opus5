# Table des types et météo

_Données extraites du jeu v0.6.292 (build 34d9d7d808, 2026-12-21) via [nukoahgnay/pokecatch-sim](https://github.com/nukoahgnay/pokecatch-sim) (licence MIT). Mise en forme française : 2026-12-22. Météo : [yu-echo/pokecatch-assistant](https://github.com/yu-echo/pokecatch-assistant) (licence MIT)._

## Efficacité des types (ligne = attaque, colonne = défense)

| Att. \ Déf. | Norm | Feu | Eau | Plan | Élec | Glac | Comb | Pois | Sol | Vol | Psy | Inse | Roch | Spec | Drag | Ténè | Acie | Fée |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| **Normal** |  |  |  |  |  |  |  |  |  |  |  |  | ½ | 0 |  |  | ½ |  |
| **Feu** |  | ½ | ½ | ×2 |  | ×2 |  |  |  |  |  | ×2 | ½ |  | ½ |  | ×2 |  |
| **Eau** |  | ×2 | ½ | ½ |  |  |  |  | ×2 |  |  |  | ×2 |  | ½ |  |  |  |
| **Plante** |  | ½ | ×2 | ½ |  |  |  | ½ | ×2 | ½ |  | ½ | ×2 |  | ½ |  | ½ |  |
| **Électrik** |  |  | ×2 | ½ | ½ |  |  |  | 0 | ×2 |  |  |  |  | ½ |  |  |  |
| **Glace** |  | ½ | ½ | ×2 |  | ½ |  |  | ×2 | ×2 |  |  |  |  | ×2 |  | ½ |  |
| **Combat** | ×2 |  |  |  |  | ×2 |  | ½ |  | ½ | ½ | ½ | ×2 | 0 |  | ×2 | ×2 | ½ |
| **Poison** |  |  |  | ×2 |  |  |  | ½ | ½ |  |  |  | ½ | ½ |  |  | 0 | ×2 |
| **Sol** |  | ×2 |  | ½ | ×2 |  |  | ×2 |  | 0 |  | ½ | ×2 |  |  |  | ×2 |  |
| **Vol** |  |  |  | ×2 | ½ |  | ×2 |  |  |  |  | ×2 | ½ |  |  |  | ½ |  |
| **Psy** |  |  |  |  |  |  | ×2 | ×2 |  |  | ½ |  |  |  |  | 0 | ½ |  |
| **Insecte** |  | ½ |  | ×2 |  |  | ½ | ½ |  | ½ | ×2 |  |  | ½ |  | ×2 | ½ | ½ |
| **Roche** |  | ×2 |  |  |  | ×2 | ½ |  | ½ | ×2 |  | ×2 |  |  |  |  | ½ |  |
| **Spectre** | 0 |  |  |  |  |  |  |  |  |  | ×2 |  |  | ×2 |  | ½ |  |  |
| **Dragon** |  |  |  |  |  |  |  |  |  |  |  |  |  |  | ×2 |  | ½ | 0 |
| **Ténèbres** |  |  |  |  |  |  | ½ |  |  |  | ×2 |  |  | ×2 |  | ½ |  | ½ |
| **Acier** |  | ½ | ½ |  | ½ | ×2 |  |  |  |  |  |  | ×2 |  |  |  | ½ | ×2 |
| **Fée** |  | ½ |  |  |  |  | ×2 | ½ |  |  |  |  |  |  | ×2 | ×2 | ½ |  |

## Météo

La météo change toutes les heures (54 % de chance d’avoir une météo spéciale). Effets sur les apparitions et les dégâts :

| Météo | Apparitions | Dégâts |
|---|---|---|
| 🌧️ Pluie | Eau ×1,6, Électrik ×1,2, Feu ×0,6 | Eau ×1,1, Feu ×0,9 |
| ⛈️ Orage | Électrik ×1,8, Eau ×1,4, Feu ×0,5 | Eau ×1,1, Électrik ×1,1, Feu ×0,9 |
| 🔆 Soleil ardent | Feu ×1,6, Plante ×1,3, Eau ×0,7 | Feu ×1,1, Eau ×0,9 |
| 🌪️ Tempête de sable | Sol ×1,6, Roche ×1,6, Acier ×1,4, Plante ×0,7 | — |
| ❄️ Neige | Glace ×2, Eau ×1,2, Feu ×0,6, Plante ×0,7 | — |
| 🌋 Cendres | Feu ×1,4, Sol ×1,2, Plante ×0,6, Eau ×0,7 | — |
| 🌫️ Brouillard | Spectre ×1,8, Psy ×1,3, Vol ×0,6 | Spectre ×1,1 |
| 🌨️ Blizzard | Glace ×2,6, Eau ×1,1, Feu ×0,25, Plante ×0,5, Insecte ×0,5 | Glace ×1,1, Feu ×0,9 |
| 🍃 Vent léger | Vol ×1,5, Dragon ×1,2 | — |
| 🌬️ Bourrasque | Vol ×1,8, Dragon ×1,2, Insecte ×0,6 | Vol ×1,1 |

La nuit : dégâts Spectre ×1,1, Ténèbres ×1,1.

### Poids de météo par décor

| Décor | Poids |
|---|---|
| Prairie | Pluie 2, Soleil ardent 2, Orage 0,5 |
| Ville | Pluie 2, Soleil ardent 1 |
| Forêt | Pluie 3, Soleil ardent 1, Orage 0,5 |
| Lac | Pluie 3, Soleil ardent 1, Orage 1 |
| Jetée | Pluie 3, Soleil ardent 1, Orage 1 |
| Plage | Soleil ardent 3, Pluie 1, Orage 0,5 |
| Montagne | Pluie 2, Soleil ardent 1, Neige 1, Orage 0,5 |

Kanto et Johto n’ont jamais de soleil ardent. Légendaires errants et leur météo : Raikou (Orage), Entei (Soleil ardent), Suicune (Pluie), Latias (Vent léger), Latios (Vent léger), Boréas (Bourrasque), Fulguris (Orage).
