# Casino — machine à sous, prix et paliers

_Données extraites du jeu v0.6.292 (build 34d9d7d808, 2026-12-21) via [yu-echo/pokecatch-assistant](https://github.com/yu-echo/pokecatch-assistant) (licence MIT). Mise en forme française : 2026-12-22._

Mise de base : 2500 ₽. Les jetons ne s’obtiennent qu’à la machine à sous.

## Symboles (gain pour 3 identiques)

| Symbole | Gain (jetons) | Remarque |
|---|---|---|
| 7 | 220 |  |
| BAR | 66 |  |
| Pikachu | 15 |  |
| Magnéti | 12 |  |
| Psykokwak | 10 |  |
| Kokiyas | 8 |  |
| Baie | 6 | donne aussi : Baie Framby |

2 baies : 2 jetons ; 2 Kokiyas : 1 jeton.

## Lignes et multiplicateurs

- Lignes jouées : 1 ligne(s) → ×1, 2 ligne(s) → ×3, 3 ligne(s) → ×5.
- Multiplicateurs de mise : ×1 (coef. 1), ×5 (coef. 1,5), ×10 (coef. 2), ×50 (coef. 3), ×100 (coef. 4), ×250 (coef. 5).
- Jackpot : ×1 → 5, ×5 → 25, ×10 → 50, ×50 → 250, ×100 → 500.

## Bouton mystère (lots et poids par rang)

| Rang | Lots (poids) |
|---|---|
| 1 | Bonbon Exp. S (19), Baie Oran (17), Baie Pêcha (9), Baie Ceriz (8,5) |
| 2 | Bonbon Exp. M (10), Baie Nanana (5), Baie Lansat (5), Baie Sitrus (5) |
| 3 | Pierre d'évolution (4), Baie Framby dorée (3), Baie Nanab (3), Baie Enigma (3), Baie Pommo (3) |
| 4 | Super Bonbon (1), Bonbon Exp. XL (0,5), Baie Frista (1,5), Baie Myrte (2,5) |

## Paliers de jetons cumulés

| Jetons | Récompense |
|---|---|
| 25 000 | Porygon |
| 50 000 | Porygon2 |
| 100 000 | Porygon-Z |
| 150 000 | Maracachi |
| 200 000 | Trousselin |

## Prix des Casinos

### Casino de Céladopole (Kanto, après le badge Foudre)

| Pokémon | Niveau | Prix (jetons) |
|---|---|---|
| Abra | 9 | 24 |
| Mélofée | 8 | 48 |
| Nidorina | 17 | 100 |
| Minidraco | 18 | 240 |
| Insécateur | 25 | 360 |
| Porygon | 26 | 600 |

### Casino de Doublonville (Johto, après le badge Plaine)

| Pokémon | Niveau | Prix (jetons) |
|---|---|---|
| Abra | 10 | 80 |
| Abo | 12 | 160 |
| Sabelette | 12 | 160 |
| Osselait | 18 | 320 |
| Qulbutoké | 20 | 640 |
| Minidraco | 25 | 1200 |
| Porygon2 | 30 | 2400 |

### Casino de Lavandia (Hoenn, après le badge Dynamo)

| Pokémon | Niveau | Prix (jetons) |
|---|---|---|
| Posipi | 25 | 250 |
| Négapi | 25 | 250 |
| Kecleon | 27 | 500 |
| Absol | 30 | 1000 |
| Draby | 30 | 1500 |
| Terhal | 32 | 2500 |

### Casino de Voilaroc (Sinnoh, après le badge Pavé)

| Pokémon | Niveau | Prix (jetons) |
|---|---|---|
| Pachirisu | 28 | 300 |
| Pijako | 28 | 300 |
| Archéomire | 30 | 1200 |
| Riolu | 30 | 2000 |
| Porygon-Z | 35 | 3000 |

### Casino de Méanville (Unys, après le badge Volt)

| Pokémon | Niveau | Prix (jetons) |
|---|---|---|
| Chinchidou | 25 | 250 |
| Cryptéro | 30 | 500 |
| Maracachi | 30 | 1000 |
| Solochi | 32 | 2500 |

### Casino d'Illumis (Kalos, après le badge Tension)

| Pokémon | Niveau | Prix (jetons) |
|---|---|---|
| Dedenne | 40 | 300 |
| Évoli | 40 | 600 |
| Trousselin | 42 | 1200 |
| Mucuscule | 40 | 2500 |

## Pousse-pièces (données brutes)

```json
{
 "coin": 10,
 "sky": {
  "every": 50,
  "slots": [
   [
    0.3,
    0
   ],
   [
    0.4,
    1
   ],
   [
    0.5,
    0
   ],
   [
    0.6,
    1
   ],
   [
    0.7,
    0
   ]
  ],
  "megaSlot": 2,
  "kinds": {
   "gem": 0.55,
   "stone": 0.3,
   "evo": 0.15
  }
 },
 "gemTiers": [
  0.6,
  0.28,
  0.1,
  0.02
 ],
 "gemTypes": [
  "normal",
  "fire",
  "water",
  "grass",
  "electric",
  "ice",
  "fighting",
  "poison",
  "ground",
  "flying",
  "psychic",
  "bug",
  "rock",
  "ghost",
  "dragon",
  "dark",
  "steel",
  "fairy"
 ],
 "bins": [
  {
   "k": "lost",
   "w": 24
  },
  {
   "k": "coin",
   "w": 80
  },
  {
   "k": "lost",
   "w": 64
  },
  {
   "k": "coin",
   "w": 80
  },
  {
   "k": "lost",
   "w": 24
  }
 ]
}
```
