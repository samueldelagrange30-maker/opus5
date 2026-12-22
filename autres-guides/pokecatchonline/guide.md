# PokeCatch Online beginner's guide

_Source : <https://pokecatchonline.com/guide/> (copie hors ligne du 2026-12-22, guide de fans en anglais, non officiel)._


How the game works and the numbers behind it, read from the game's code (build b178f0526c).

**On this page**

1.  [What PokeCatch Online is and where to play](#start)
2.  [How the adventure moves](#loop)
3.  [Level caps: why your team stops levelling](#level-cap)
4.  [What happens while the game is closed](#offline)
5.  [Which starter to pick](#starter)
6.  [How catching works](#catching)
7.  [Night, weather, tide and seasons](#spawns)
8.  [Shinies](#shiny)
9.  [Day Care and eggs](#day-care)
10. [Money, the Poké Mart and evolution items](#money)
11. [Game Corner prizes](#game-corner)
12. [Trades and the Black Market](#trades)
13. [Raids, the World Boss and the Battle Tower](#raids)
14. [Moving to a new region](#regions)

## What PokeCatch Online is and where to play

Poke'Catch is a free Pokémon adventure that runs in the browser and plays itself: your team of up to 6 walks each route, battles every wild Pokémon and Trainer, and throws a ball at each wild Pokémon it knocks out. You choose the team, the chapter and the items; the fights are automatic. It is made by one fan developer, has no ads, and nothing is sold to progress. Version 1.0 came out on November 24, 2026.

The game is at [pokecatch-online.app](https://pokecatch-online.app/) (it moved there from its old Netlify address on November 23). The save lives in your browser; signing in with Discord or Google keeps it online and opens trades, friends, raids and leaderboards. **pokecatch.online** is a different site that runs its own copy with separate accounts, and its import page asks you to open "the original Poké'Catch" to move a save over. Everything in this guide comes from the original.

## How the adventure moves

Each region is split into chapters, and each Gym is one chapter: beat its Leader to earn the badge and open the next routes. A battle takes about 2.8 seconds, and your Pokémon choose their own moves: each one uses its best learned move against the opponent in front of it. A finished chapter can be replayed, and the loop button replays several chapters one after another to train or to farm a spawn.

Up to 6 Pokémon travel, and only they earn battle EXP; the rest wait in the PC with no size limit. Changing the team takes effect at the next Pokémon Center. Your **buddy** (the greyed Poké Ball on its card) gets +30% EXP.

## Level caps: why your team stops levelling

Your Pokémon cannot go above the next Leader's level; that Leader's badge lifts the cap. In the League the cap rises with each Elite Four member you beat, and the Champion is the hardest fight. A loss in the League sends you back to the first member, and a member you already beat gives half the reward until the League is won.

So when a Leader blocks you, more grinding on the same chapter does not help once you sit at the cap. Change the team instead: [gym leaders](gym-leaders.md) lists every Leader's exact team and level, the types that hit it hard, and the best Pokémon you can already catch in that region.

## What happens while the game is closed

The adventure keeps going for up to 8 hours after you close the tab, raids and legendary zones included, with half the battle EXP and at most 12 levels per Pokémon. The "Welcome back!" window sums up what happened, including any shiny caught while you were away. Berries keep running offline too, so eat one just before you leave.

## Which starter to pick

The game asks you to choose at the start of every region. None is required to finish, but the right one makes the first three Leaders easier. This table checks each starter's family against the counter list we compute for those Leaders (the game's own matchup score at the chapter's level cap):

| Region | Starter | Among the best counters for |
|---|---|---|
| [Kanto](kanto.md) — vs Brock, Misty, Lt. Surge | Bulbasaur | Brock, Misty |
| [Kanto](kanto.md) — vs Brock, Misty, Lt. Surge | Charmander | none of them |
| [Kanto](kanto.md) — vs Brock, Misty, Lt. Surge | Squirtle | Brock |
| [Johto](johto.md) — vs Falkner, Bugsy, Whitney | Chikorita | none of them |
| [Johto](johto.md) — vs Falkner, Bugsy, Whitney | Cyndaquil | Falkner, Bugsy |
| [Johto](johto.md) — vs Falkner, Bugsy, Whitney | Totodile | Falkner |
| [Hoenn](hoenn.md) — vs Roxanne, Brawly, Wattson | Treecko | Roxanne |
| [Hoenn](hoenn.md) — vs Roxanne, Brawly, Wattson | Torchic | none of them |
| [Hoenn](hoenn.md) — vs Roxanne, Brawly, Wattson | Mudkip | Roxanne, Wattson |
| [Sinnoh](sinnoh.md) — vs Roark, Gardenia, Fantina | Turtwig | Roark, Fantina |
| [Sinnoh](sinnoh.md) — vs Roark, Gardenia, Fantina | Chimchar | Gardenia |
| [Sinnoh](sinnoh.md) — vs Roark, Gardenia, Fantina | Piplup | Roark, Fantina |
| [Unova](unova.md) — vs Cilan, Lenora, Burgh | Snivy | none of them |
| [Unova](unova.md) — vs Cilan, Lenora, Burgh | Tepig | Cilan, Lenora |
| [Unova](unova.md) — vs Cilan, Lenora, Burgh | Oshawott | Lenora, Burgh |

## How catching works

No Poké Balls are bought or used up: every wild Pokémon your team knocks out gets one throw, and the ball shown on screen changes nothing. The chance follows the official catch rate × 0.6, capped at 60%. Pidgey and Rattata are caught 60% of the time, Squirtle and Dratini 11%, Snorlax 5.9%, and legendaries 1.2%. A shiny is no harder to catch than a normal one.

Berries from the Bag last one hour, keep running offline, and eating the same berry again adds an hour (up to 4). Only one berry per effect is active:

- **Razz Berry** ×1.25 and **Golden Razz Berry** ×1.5 to the catch chance, legendaries and raids included.
- **Nanab Berry**: the zone's rare species ×2. **Enigma Berry**: species never caught in the region ×3.
- **Starf Berry**: wild shinies ×2.

A Pokémon you already own turns into EXP for its family (about 3 levels' worth, shared between the members you own), unless it can still evolve into a species you are missing. The [hunt planner](home.md) folds the catch chance, the spawn share and the weather into a time to your first catch.

## Night, weather, tide and seasons

Morning runs 8 to 10 am, day 10 am to 8 pm and night 8 pm to 8 am on your own clock. Weather changes on the hour, per chapter, and is the same for every player; the game shows the next 24 hours of your chapter, and our [weather page](weather.md) reads any chapter a week ahead. Shoal Cave changes tide every 3 hours, and Unova seasons rotate every 3 days. Region pages ([Kanto](kanto.md), [Johto](johto.md), [Hoenn](hoenn.md), [Sinnoh](sinnoh.md), [Unova](unova.md)) list each route's morning, day and night rates and its weather-only Pokémon.

## Shinies

A wild Pokémon is shiny 1 time in 2,048. Completing a region's Pokédex (legendaries and mythicals included) doubles that in the region, and a Starf Berry doubles it again. Day Care eggs are shiny 1 in 512, or 1 in 16 when the parent is shiny (a shiny Ditto does not count). A shiny has +10% to all stats and counts separately from the normal form. Full numbers per chapter: [shiny hunting](shiny-hunting.md).

## Day Care and eggs

The Day Care unlocks with the Cascade Badge. Pokémon left there earn candies for their family even while you are away (up to 8 hours): every 2 minutes for a common one, up to every 30 minutes for a legendary, ten times more for a shiny. There are 4 slots; the first is free and the others cost ₽50,000, ₽500,000 and ₽2,500,000.

**Can't put a Pokémon in?** Before you have the Cascade Badge the Day Care stays locked, and tapping a Pokémon in the PC only opens its info page. Earn the badge first, then open the Day Care itself and fill a slot from there. If it is still not offered after the badge, send us a note with a screenshot via Feedback.

With a Ditto boarding, the others lay an egg of their family every 4 hours; it hatches 4 hours later at Lv 5, offline too. Eggs are the way to a second copy of a starter or of a one-time gift.

## Money, the Poké Mart and evolution items

You start with ₽3,000. Trainers and wild battles pay Pokédollars; the Poké Mart turns them into EXP candies and evolution items, and a stone or rare item only goes on sale after you find the first one on the road.

| Candy | EXP | Price | Sold after |
|---|---|---|---|
| Exp. Candy S | 1,000 | ₽1,200 | from the start |
| Exp. Candy M | 15,000 | ₽7,200 | 3 badges |
| Exp. Candy Xl | 250,000 | ₽48,000 | 6 badges |
| Exp. Candy Big | 1,000,000 | ₽96,000 | 8 badges |

## Game Corner prizes

Trainers never pay coins: only the Game Corner's slot machine turns Pokédollars into coins. Coins go into the pachinko (berries, candies, stones) or buy the prize Pokémon below. Winning a League opens the prizes of the earlier regions' Game Corners.

| Game Corner | Prize Pokémon |
|---|---|
| **Celadon City** — Kanto, after the Thunder Badge | Abra Lv 9, 24 coins · Clefairy Lv 8, 48 coins · Nidorina Lv 17, 100 coins · Dratini Lv 18, 240 coins · Scyther Lv 25, 360 coins · Porygon Lv 26, 600 coins |
| **Goldenrod City** — Johto, after the Plain Badge | Abra Lv 10, 80 coins · Ekans Lv 12, 160 coins · Sandshrew Lv 12, 160 coins · Cubone Lv 18, 320 coins · Wobbuffet Lv 20, 640 coins · Dratini Lv 25, 1,200 coins · Porygon2 Lv 30, 2,400 coins |
| **Mauville City** — Hoenn, after the Dynamo Badge | Plusle Lv 25, 250 coins · Minun Lv 25, 250 coins · Kecleon Lv 27, 500 coins · Absol Lv 30, 1,000 coins · Bagon Lv 30, 1,500 coins · Beldum Lv 32, 2,500 coins |
| **Veilstone City** — Sinnoh, after the Cobble Badge | Pachirisu Lv 28, 300 coins · Chatot Lv 28, 300 coins · Bronzor Lv 30, 1,200 coins · Riolu Lv 30, 2,000 coins · Porygon-Z Lv 35, 3,000 coins |
| **Nimbasa City** — Unova, after the Bolt Badge | Minccino Lv 25, 250 coins · Sigilyph Lv 30, 500 coins · Maractus Lv 30, 1,000 coins · Deino Lv 32, 2,500 coins |

## Trades and the Black Market

Online trades swap a Pokémon for a species of the same rarity; a shiny only trades for a shiny, and legendaries never trade. You can also offer a shiny for "any shiny" of the same rarity you are missing. The fee is ₽30,000 for a common, ₽120,000 for an uncommon and ₽450,000 for a rare Pokémon in Kanto, 5 times that for a shiny, and it is never refunded. An offer stays up 3 days; shiny trades need an account older than 3 days. Some species evolve when traded.

The Black Market behind the Game Corner poster, where players sold Pokémon at a fixed price, is closed in the current version: Team Rocket left with the till.

## Raids, the World Boss and the Battle Tower

**Shiny raids** open once you win a region's League. Each day you get one shiny boss, fought with 2 allies; after each knockout every ball has a 1% chance, tries are unlimited, and each miss fills the Master Ball gauge, so the catch is certain by the day's 150th throw. A friend who already fought the day's boss can join with their real Pokémon.

**The World Boss** is Arceus: every player hits its shield, 3 attacks a day, each with a different team. Once the shield falls, Arceus can be caught for 24 hours at 1% per ball, one catch per edition.

**The Battle Tower** is new every week and the same for everyone. Your whole PC climbs, strongest first, with no healing between floors; Battle Points buy berries and candies, and floors 80, 150 and 200 give a Shiny Egg. The Elite tiers bring a League or a legendary back at Lv 100 with ranks I to V, and Underground expeditions dig up gems that raise a Lv 100 Pokémon's rank (+15% stats per rank, up to V).

## Moving to a new region

You do not need a full Pokédex to move on. In a new region only Pokémon caught there can battle, and the earlier Pokédexes are hidden until you win the new League; then the regions link up, money and items add up, and every Pokémon can fight anywhere. The old region stays playable. Legendaries open through zones with unlock conditions: [legendaries](legendaries.md) lists all of them.

Something here out of date after a patch? [Tell us](#feedback) and we will re-read the game.
