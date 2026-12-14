# Mega Evolution

_Source: https://eeeeeeeedison.github.io/pokecatch-online-guide/en/reference/mega — game data version 0.6.21 (build f4cf2d402b). Offline Markdown copy generated from the site's data files; Chinese-only data translated with the site's own English dictionary._

> Complete PokeCatch Online v0.6.21 Mega Evolution reference: all 50 Mega & Primal forms (Uncommon/Rare/Supreme), 84 Mega Stone slots with hints, chapter & Tuesday Legendary Mega Raids, 9-type Supreme Gems, and 14-mode eligibility.

## Notes shown on the page

- Reach Kalos and match the stone to the base Pokémon’s color. Normal and shiny stones fill ‹n› collection slots.
- Clear the Kalos League and own the base species. Tier I awards the normal Lv.100 form, no stone needed.
- The 42 stone forms use Uncommon or Rare Gems. Only the 8 Legendary or Primal forms need Supreme Gems.
- Requires exact base species at any rank (preserves current Rank); normal stone for normal, shiny stone for shiny.
- Blocked while in Day Care, Underground, trade/market, or if you already own that same form and color.
- Keeps level, XP, Rank, Taste, banned moves, shiny status, origin region, and proportional HP.
- Evolving from Mega Stones enforces the 1-Mega limit across active and saved teams.
- Reverts the Pokémon on its card to base form, returns its matching stone to your bag, and preserves its current Rank.
- Works for all 42 stone-evolved Megas at any rank; only the 8 Tuesday raid-obtained forms have no stone to take back.
- Blocked in Day Care, Underground, or trade; allowed while inside your adventure party.
- Preserves level, XP, Rank, Taste, banned moves, shiny status, and Mega Pokédex registration.
- Releasing a non-legendary Mega (even if ranked) refunds its matching Mega Stone.
- Historically released Megas are reconciled and refunded automatically on load.
- In Kalos, each available non-legendary Mega adds +1 family storage slot (+2 for Charizard X/Y).
- You can either Mega Evolve an already-ranked base Pokémon directly (keeping its rank) or use the extra family slot to keep both base and Mega forms.
- The 8 Legendary/Primal Megas also use the 1-Legendary slot in Elite modes
- All 50 Megas do not inflate regular or Shiny Dex denominators (Shiny denominators Kanto→Kalos: 146 / 94 / 125 / 91 / 138 / 66).
- Registering a Shiny Mega credits its base species in that base species’ regional Shiny Dex.
- Once Kalos opens, each Mega sits right after its base species in that species’ regional Pokédex. A Shiny Mega’s stat bonus uses its base species’ regional Shiny Dex (+2% per 10%, up to +20%; e.g., Kanto for Shiny Mega Charizard, Hoenn for Shiny Mega Metagross, Kalos for Shiny Mega Diancie).
- v0.6.1 fixed Underground expeditions to apply Shiny Dex bonus; World Boss shield phase uses a flat +10% for shinies.
- Added Kalos, Mega Stone case, 42 dual-color stones, 8 Tuesday Legendary Mega Raids, chapter Mega Raids, and 150F+ Tier-5 Geodes.
- Fixed full-line move inheritance; added release refunds, high-tier gem fusion (temporarily removed in v0.6.2), pre-League stone side lock, and duplicate Charizardite cleanup.
- Added "Take back the Mega Stone", 1-Mega enforcement from Mega Stones, 5,000-Shard high-tier counter offers (removed in v0.6.21), mandatory Mega Mawile/Tyranitar boss rules, Mega Slowbro sprite, and Underground shiny bonus.
- Enabled rank-preserving bidirectional Mega Evolve & Take Back Stone; added Supreme rarity (only the 8 Legendary/Primal Megas use 9-type Supreme Gems; the 42 non-legendary Megas use regular gems with past gem refunds); renamed Supreme Gem / Supreme Geode and removed 3-Legendary-Gem fusion; chapter raid drop 5%→3%, 6 wild stone drops lowered, Supreme Geode weight cut to 1/4 with stone drop raised 5%→10%, and Audinite lowered 100→25 eggs.
- Shiny Mega combat bonus and Pokédex placement now follow the base species’ region (listed right after their base form). Chapter weather Mega Raids progress offline and resume the origin chapter after weather ends. Removed Supreme Gems from the Underground Counter and fixed ranked Megas resetting in expeditions. Audino alone with Ditto lays its own eggs again (watches over births only with another parent). Raised 9 base species to match their Megas’ rarities.
- 90 / 10 Missing-Color Fill (Wild, Spots, Coin Pusher, Supreme Geodes):
- When missing both colors: 90% Normal / 10% Shiny. Owning one guarantees the other next; owning both removes it from the pool. Independent of foe/team shininess.
- Each battle rolls 10% shiny boss; winning has a 3% chance to drop that boss’s color (2.7% normal / 0.3% shiny when missing both). Duplicate colors are discarded.
- Story grants normal stones only; post-League Korrina guarantees shiny Lucarionite; Battle Tower 165F/200F; Rank 5 and Day Care match the Pokémon’s color.
- Berries never raise drop rates or the 10% shiny stone roll—they only shift wild encounter weights. Starf Berry (Shiny ×2) does not affect shiny Mega Stones, and Pomeg Berry (Horde ×2) slows farming because a horde rolls Mega.drop only once on the final KO.
- Friend Safari rotates one type per day, so Larvitar/Pupitar (Rock/Ground) and Mawile (Steel/Fairy) never spawn on the same day; Houndour only spawns during daytime there, so Houndoominite (Night) cannot drop.
- On Foggy Nights with Medicham and Banette, Medichamite rolls first; Banettite rolls once Medichamite is waiting on the ground or both colors are owned.
- 4 guaranteed per save (pick 1 of 4 Kanto starters in Ch.86; other 3 are 1% wild drops)
- Same source as Normal (90% Normal / 10% Shiny when missing both; guaranteed Shiny once Normal is owned)
- *Live weekly bosses are determined by the server mega_week RPC; dates above are local 2026-12-01 anchor fallback estimates only.
- Official launch date is 2026-12-15. Live weekly bosses are determined by the server mega_week RPC; preview dates follow the local 2026-12-01 anchor rotation formula.
- On fresh saves after Elite V, chromaStage jumps to 2 without initializing S.elite[id].cx; catching the shiny adds it to storage but does not record tries/caught or close the ✦ entry.
- Post-Kalos League · Lv.100 6-slot uncatchable · Offline progress supported
- 7.5% is an hourly hash threshold (not per-battle); the raid opens only when consecutive hits are odd (~6.98% uptime). Since v0.6.21, chapter Mega Raids progress while offline; when the window/weather ends, the raid stops and any remaining away time resumes on your origin chapter.
- Chapter Mega bosses scale with party rankAura (HP×A, damage×A²). Normal R5 allies contribute 2.011 and inflate boss stats, while Shiny allies contribute 1—bring Shinies to keep boss stats at baseline.
- 3% boss-color drop on win (2.7% normal / 0.3% shiny when missing both; dupes discarded)
- Opening a Supreme Geode always awards 1 random Supreme Gem from the 9-type pool (geodes drop once Kalos is open; drop weight cut to 1/4 in v0.6.2).
- Post-Kalos League: adds an independent 10% roll (raised from 5% in v0.6.2) shared evenly across incomplete Aerodactylite / Steelixite / Sablenite (90/10 color fill).
- Underground Counter (removed in v0.6.21): Tier 4 gems are temporarily filtered out of counter offers; 5,000-Shard Supreme Gems are no longer sold there.
- Cost: 10 Game Corner Coins per drop (every-100th sky drop branch takes priority and skips the stone counter).
- Pity spawn: While missing a color and no stone is on tray/queue, the 2,000th eligible coin guarantees a center spawn.
- Award & side loss: Must fall into a prize slot (90/10 color fill); side-loss triggers return animation and 1,400 ms cooldown before counting restarts.
- Note: v0.6.2 removed 3-Legendary-Gem fusion into Supreme Gems (Common/Uncommon Gems still fuse 3→1 up to Rare), and v0.6.21 temporarily removed 5,000-Shard Supreme Gems from the Underground Counter. Supreme Gems currently come only from 150F+ Supreme Geodes and Tuesday Legendary Mega Raids; all 42 non-legendary Megas rank up with regular Uncommon/Rare Gems.
- Rarity split (v0.6.2–0.6.21): The 8 Legendary/Primal Megas belong to Supreme rarity and use Supreme Gems; all 42 non-legendary Megas share their base species’ rarity (16 Uncommon, 26 Rare—v0.6.21 aligned Alakazam, Gengar, Gyarados, Ampharos, Steelix, Houndoom, and Aggron to Rare, and Sableye and Mawile to Uncommon) and rank up with regular gems.
- Material type uses the Mega form’s current type(s); dual-type Megas accept any mix (spends higher stock first). Both Mega Evolving a ranked base and taking back a Mega Stone keep the current Rank.
- Each rank-up resets level to Lv.5; ranks above the current Elite tier count at 1/10 in Elite modes.
- Note: In Chapter Mega Raids, Mega Slowbro, Mega Gyarados, Mega Absol, and Mega Abomasnow also play dedicated intro cutscenes on the first encounter of each hourly window.

## How to unlock

| Step | Title | Desc |
|---|---|---|
| 1 | Reach Kalos | Clear the Unova story and travel to Kalos to unlock Collection › Mega Stones. |
| 2 | Get four normal stones in the story | Ch.86 Sycamore Lab starter, Ch.87 Mega Mawile, Ch.90 Korrina, and Ch.96 Mega Tyranitar. |
| 3 | Before the Kalos League | Until the Kalos League is cleared, Kalos Mega Stones only work on Kalos-side Pokémon (ranked Pokémon can Mega Evolve and keep their rank). |
| 4 | Clear the Kalos League | Lifts region separation and unlocks the remaining 80 stone slots, 10% Supreme Geode stone drops, and Tuesday Legendary Mega Raids. |

## Mode rules

| Mode | Unlock | Limit | Tone | Opt | Note |
|---|---|---|---|---|---|
| Adventure | Always open | 1 per team | neutral | No | Side-locked before League; evolving from Mega Stones enforces the 1-Mega party limit. |
| Elite Legends | Underground + base owned | 1 per team | neutral | No | Legendary/Primal Megas also consume the 1 Legendary/Mythical slot. |
| Elite Leagues | Underground + region League | 1 per team | neutral | No | Filtered by region; Legendary Megas also count toward the 1-Legendary limit. |
| Tuesday Legendary Mega Raid | Kalos League + base owned | 1 per team | neutral | No | Legendary Megas take the 1-Legendary slot; same base species as boss is blocked. |
| Battle Tower | Hoenn League | Multiple allowed | ok | Auto top-6 by stats | Auto-picks top 6 living Pokémon; normal & shiny of the same Mega ID share one slot. |
| Underground | Sinnoh Forest Badge | 1 per expedition (multiple across slots) | purple | Yes | 3-slot teams, up to 10 runs/day; concurrent expeditions may each bring a different Mega. |
| World Boss (Shield) | Sinnoh League | 1 per wave (up to 3/day) | purple | Auto-team | 3 waves of 6/day, no same-day reuse; shinies get a flat +10% bonus in shield phase. |
| World Boss (Capture) | After shield breaks | 1 per team | neutral | Yes | Uses standard 6-slot event team. |
| Candy Factory | Hoenn Champion | 1 per team | neutral | No | Once daily, up to 6 slots; excludes separated region side. |
| Pokéblock Boss | Unova League | 1 per team | neutral | Yes | Once daily, up to 10 slots; excludes separated region side. |
| Daily Shiny Raid | Kanto Champ + region clear | 1 in your 2 slots | neutral | Yes | Friend ally snapshots with Megas do not count against your limit. |
| Event Legends | Disabled in current build | 1 per team when active | neutral | Yes when active | CONFIG.EVENT.ENABLED = false in v0.6.21. |
| Day Care | Always open | Allowed; no eggs | warn | — | None of the 50 forms lay eggs; generates candy & XP every 5 min (separate candy family from base). |
| Trades / Release | — | No trades / non-legend releasable | danger | — | Megas cannot be traded; releasing a non-legendary Mega refunds its matching Mega Stone. |

## Overview

### Counts

- **Total Forms:** 50
- **Regular Megas:** 42
- **Stone Slots:** 84
- **Legend Raids:** 8
- **Supreme Forms:** 8
- **Rare Forms:** 26
- **Uncommon Forms:** 16
- **Chapter Raids:** 10
- **Type Changed:** 11
- **Stat Drop:** 9
- **Move Diff:** 23

### Mechanics

- **Rank Max:** 5
- **Rank Costs:** 1, 2, 3, 4, 5
- **Rank Total Gems:** 15
- **Rank Stat Base:** 1.15
- **Rank Xp Base:** 1.5
- **Elite Over Factor:** 0.1
- **Gem Fuse Top:** 2
- **Gem Prices:** 100, 170, 340, 1000, 5000
- **Supreme Gem In Shop:** false
- **Supreme Gem Shop Price:** 
- **Gem Shop Hours:** 3
- **Gem Shop Slots:** 8
- **Gem Shop Reroll Base:** 5000
- **Supreme Gem Types:** psychic, fighting, dragon, flying, water, ground, fire, rock, fairy
- **Geode Stone Rate:** 0.1
- **Geode Stone Keys:** aerodactylite, steelixite, sablenite
- **Audinite Eggs:** 25
- **Chapter Window Threshold:** 0.075
- **Chapter Window Effective Pct:** 6.98
- **Chapter Drop Rate:** 0.03
- **Chapter Shiny Rate:** 0.1
- **Spot Gap:** 15
- **Spot Rate:** 0.01
- **Coin Pusher Cost:** 10
- **Coin Pusher Pity:** 2000
- **Coin Pusher Cooldown Ms:** 1400
- **First Raid Date:** 2026-12-15

#### Geode 4Bands

| Band | Weight | Wall Pct | Guard Pct |
|---|---|---|---|
| 1–149F | 0 | 0 | 0 |
| 150–199F | 0.1 | 0.014 | 0.113 |
| 200–1000F | 0.3 | 0.041 | 0.338 |

#### Shiny Dex Denominators

- **Kanto:** 146
- **Johto:** 94
- **Hoenn:** 125
- **Sinnoh:** 91
- **Unova:** 138
- **Kalos:** 66

## Mega Stones

### Mega Venusaur

- **Key:** venusaurite
- **Mega Id:** 70031
- **Base Id:** 3
- **Name:** Mega Venusaur
- **Base Name:** Venusaur
- **Stone:** Venusaurite
- **Stone Fr:** Florizarrite
- **Types:** Grass, Poison
- **Base Types:** grass, poison
- **Type Changed:** false
- **Categories:** story, wild
- **Primary Category:** story
- **Dual Rule:** split_90_10
- **Regions:** kalos, kanto
- **Weather:** 
- **Normal Sources:** Ch.86 Sycamore Lab: pick Bulbasaur and defeat Prof. Sycamore, Post-League: defeat wild Bulbasaur / Ivysaur / Venusaur on the routes below for a 1% drop chance.
- **Shiny Sources:** Post-League: defeat wild Bulbasaur / Ivysaur / Venusaur on the routes below for a 1% drop chance.
- **Hint:** A bulb guards it under the tall trees where Kanto's trainers take their first steps.
- **Hint Fr:** Un bulbe la garde sous les grands arbres où les dresseurs de Kanto font leurs premiers pas.

#### Wild Locations

| Chapter | Region | Zh | En |
|---|---|---|---|
| 1 | Kanto | Ch.1 Kanto · Viridian Forest: Day (incl. morning) | Ch.1 Kanto · Viridian Forest (daytime, including morning) |
| 8 | Kanto | Ch.8 Kanto · Viridian Forest: Day (incl. morning) | Ch.8 Kanto · Viridian Forest (daytime, including morning) |

### Mega Charizard X

- **Key:** charizardite-x
- **Mega Id:** 70061
- **Base Id:** 6
- **Name:** Mega Charizard X
- **Base Name:** Charizard
- **Stone:** Charizardite X
- **Stone Fr:** Dracaufite X
- **Types:** Fire, Dragon
- **Base Types:** fire, flying
- **Type Changed:** true
- **Categories:** story, wild
- **Primary Category:** story
- **Dual Rule:** split_90_10
- **Regions:** kalos, kanto
- **Weather:** night
- **Normal Sources:** Ch.86 Sycamore Lab: pick Charmander and defeat Prof. Sycamore (choose X or Y), Post-League: defeat wild Charmander / Charmeleon / Charizard on the routes below for a 1% drop chance (shared roll for X & Y; picks evenly among incomplete stones).
- **Shiny Sources:** Post-League: defeat wild Charmander / Charmeleon / Charizard on the routes below for a 1% drop chance (shared roll for X & Y; picks evenly among incomplete stones).
- **Hint:** A dark flame shines at night, on the paths that lead to Kanto's mountains.
- **Hint Fr:** Une flamme sombre brille la nuit, sur les chemins qui mènent aux montagnes de Kanto.

#### Wild Locations

| Chapter | Region | Zh | En |
|---|---|---|---|
| 2 | Kanto | Ch.2 Kanto · Route 3: Night | Ch.2 Kanto · Route 3 (Night) |
| 4 | Kanto | Ch.4 Kanto · Route 9: Night | Ch.4 Kanto · Route 9 (Night) |

### Mega Charizard Y

- **Key:** charizardite-y
- **Mega Id:** 70062
- **Base Id:** 6
- **Name:** Mega Charizard Y
- **Base Name:** Charizard
- **Stone:** Charizardite Y
- **Stone Fr:** Dracaufite Y
- **Types:** Fire, Flying
- **Base Types:** fire, flying
- **Type Changed:** false
- **Categories:** story, wild
- **Primary Category:** story
- **Dual Rule:** split_90_10
- **Regions:** kalos, kanto
- **Weather:** night
- **Normal Sources:** Ch.86 Sycamore Lab: pick Charmander and defeat Prof. Sycamore (choose X or Y), Post-League: defeat wild Charmander / Charmeleon / Charizard on the routes below for a 1% drop chance (shared roll for X & Y; picks evenly among incomplete stones).
- **Shiny Sources:** Post-League: defeat wild Charmander / Charmeleon / Charizard on the routes below for a 1% drop chance (shared roll for X & Y; picks evenly among incomplete stones).
- **Hint:** Its twin shines on the same paths at night; the flame chooses which one it leaves you.
- **Hint Fr:** Sa jumelle brille sur les mêmes chemins de nuit ; la flamme choisit laquelle elle te laisse.

#### Wild Locations

| Chapter | Region | Zh | En |
|---|---|---|---|
| 2 | Kanto | Ch.2 Kanto · Route 3: Night | Ch.2 Kanto · Route 3 (Night) |
| 4 | Kanto | Ch.4 Kanto · Route 9: Night | Ch.4 Kanto · Route 9 (Night) |

### Mega Blastoise

- **Key:** blastoisinite
- **Mega Id:** 70091
- **Base Id:** 9
- **Name:** Mega Blastoise
- **Base Name:** Blastoise
- **Stone:** Blastoisinite
- **Stone Fr:** Tortankite
- **Types:** Water
- **Base Types:** water
- **Type Changed:** false
- **Categories:** story, wild
- **Primary Category:** story
- **Dual Rule:** split_90_10
- **Regions:** kalos, kanto
- **Weather:** Rain
- **Normal Sources:** Ch.86 Sycamore Lab: pick Squirtle and defeat Prof. Sycamore, Post-League: defeat wild Squirtle / Wartortle / Blastoise on the routes below for a 1% drop chance.
- **Shiny Sources:** Post-League: defeat wild Squirtle / Wartortle / Blastoise on the routes below for a 1% drop chance.
- **Hint:** The water cannons come out in the rain, from the very first path to the golden bridge.
- **Hint Fr:** Les canons à eau sortent sous la pluie, du tout premier chemin jusqu'au pont doré.

#### Wild Locations

| Chapter | Region | Zh | En |
|---|---|---|---|
| 1 | Kanto | Ch.1 Kanto · Route 1: Rain | Ch.1 Kanto · Route 1 (Rain) |
| 2 | Kanto | Ch.2 Kanto · Nugget Bridge: Rain | Ch.2 Kanto · Nugget Bridge (Rain) |
| 8 | Kanto | Ch.8 Kanto · Route 1: Rain | Ch.8 Kanto · Route 1 (Rain) |

### Mega Beedrill

- **Key:** beedrillite
- **Mega Id:** 70151
- **Base Id:** 15
- **Name:** Mega Beedrill
- **Base Name:** Beedrill
- **Stone:** Beedrillite
- **Stone Fr:** Dardargnite
- **Types:** Bug, Poison
- **Base Types:** bug, poison
- **Type Changed:** false
- **Categories:** wild
- **Primary Category:** wild
- **Dual Rule:** split_90_10
- **Regions:** kanto
- **Weather:** day
- **Normal Sources:** Post-League: defeat wild Weedle / Kakuna / Beedrill on the routes below for a 1% drop chance.
- **Shiny Sources:** Post-League: defeat wild Weedle / Kakuna / Beedrill on the routes below for a 1% drop chance.
- **Hint:** It buzzes in the forest, as long as the sun is high.
- **Hint Fr:** Elle bourdonne dans la forêt, tant que le soleil est haut.

#### Wild Locations

| Chapter | Region | Zh | En |
|---|---|---|---|
| 1 | Kanto | Ch.1 Kanto · Viridian Forest: Day (incl. morning) | Ch.1 Kanto · Viridian Forest (daytime, including morning) |
| 8 | Kanto | Ch.8 Kanto · Viridian Forest: Day (incl. morning) | Ch.8 Kanto · Viridian Forest (daytime, including morning) |

### Mega Pidgeot

- **Key:** pidgeotite
- **Mega Id:** 70181
- **Base Id:** 18
- **Name:** Mega Pidgeot
- **Base Name:** Pidgeot
- **Stone:** Pidgeotite
- **Stone Fr:** Roucarnagite
- **Types:** Normal, Flying
- **Base Types:** normal, flying
- **Type Changed:** false
- **Categories:** chapter_raid
- **Primary Category:** chapter_raid
- **Dual Rule:** raid_boss_color
- **Regions:** kanto
- **Weather:** Gale
- **Normal Sources:** Post-League: Ch.1 Kanto Route 1 (Gale) hourly normal boss (3% drop on win) (Kanto Route 2 syncs weather only)
- **Shiny Sources:** Same node: 10% shiny boss spawn, 3% shiny stone drop on win (0.3% overall; duplicate color is discarded)
- **Wild Locations:** 
- **Hint:** When a gale blows, a giant bird lands on Kanto's very first paths.
- **Hint Fr:** Quand souffle la bourrasque, un oiseau géant se pose sur les tout premiers chemins de Kanto.

### Mega Alakazam

- **Key:** alakazite
- **Mega Id:** 70651
- **Base Id:** 65
- **Name:** Mega Alakazam
- **Base Name:** Alakazam
- **Stone:** Alakazite
- **Stone Fr:** Alakazamite
- **Types:** Psychic
- **Base Types:** psychic
- **Type Changed:** false
- **Categories:** casino
- **Primary Category:** casino
- **Dual Rule:** split_90_10
- **Regions:** kalos
- **Weather:** 
- **Normal Sources:** After clearing the Kalos League, use the Coin Pusher at the Lumiose City Game Corner (city index: Ch.91). Each drop costs 10 Coins. The stone appears at center on the 2,000th eligible drop and is awarded when pushed into a prize slot.
- **Shiny Sources:** After clearing the Kalos League, use the Coin Pusher at the Lumiose City Game Corner (city index: Ch.91). Each drop costs 10 Coins. The stone appears at center on the 2,000th eligible drop and is awarded when pushed into a prize slot.
- **Wild Locations:** 
- **Hint:** The Game Corner's first prize, pushed all the way to the edge of the tray.
- **Hint Fr:** Le premier lot de la Salle de jeux, poussé jusqu'au bord du plateau.

### Mega Slowbro

- **Key:** slowbronite
- **Mega Id:** 70801
- **Base Id:** 80
- **Name:** Mega Slowbro
- **Base Name:** Slowbro
- **Stone:** Slowbronite
- **Stone Fr:** Flagadossite
- **Types:** Water, Psychic
- **Base Types:** water, psychic
- **Type Changed:** false
- **Categories:** chapter_raid
- **Primary Category:** chapter_raid
- **Dual Rule:** raid_boss_color
- **Regions:** kanto
- **Weather:** Rain
- **Normal Sources:** Post-League: Ch.5 Kanto Routes 12–13 (Rain) hourly normal boss (3% drop on win)
- **Shiny Sources:** Same node: 10% shiny boss spawn, 3% shiny stone drop on win (0.3% overall; duplicate color is discarded)
- **Wild Locations:** 
- **Hint:** A bitten tail stirs in the rain, wherever Slowpoke hang around.
- **Hint Fr:** Une queue mordue s'agite sous la pluie, partout où traînent les Ramoloss.

### Mega Gengar

- **Key:** gengarite
- **Mega Id:** 70941
- **Base Id:** 94
- **Name:** Mega Gengar
- **Base Name:** Gengar
- **Stone:** Gengarite
- **Stone Fr:** Ectoplasmite
- **Types:** Ghost, Poison
- **Base Types:** ghost, poison
- **Type Changed:** false
- **Categories:** spot
- **Primary Category:** spot
- **Dual Rule:** split_90_10
- **Regions:** kanto
- **Weather:** 
- **Normal Sources:** Post-League: bring Gengar to Ch.5 Kanto · Pokémon Tower; 1% chance to spawn a pickup every ≥15 battles
- **Shiny Sources:** Post-League: bring Gengar to Ch.5 Kanto · Pokémon Tower; 1% chance to spawn a pickup every ≥15 battles
- **Wild Locations:** 
- **Hint:** Where Lavender Town's Pokémon rest, a prankster shadow guards it.
- **Hint Fr:** Là où reposent les Pokémon de Lavanville, une ombre farceuse la garde.

### Mega Kangaskhan

- **Key:** kangaskhanite
- **Mega Id:** 71151
- **Base Id:** 115
- **Name:** Mega Kangaskhan
- **Base Name:** Kangaskhan
- **Stone:** Kangaskhanite
- **Stone Fr:** Kangourexite
- **Types:** Normal
- **Base Types:** normal
- **Type Changed:** false
- **Categories:** milestone
- **Primary Category:** milestone
- **Dual Rule:** exact_split
- **Regions:** 
- **Weather:** 
- **Normal Sources:** Post-League: hatch a normal Kangaskhan at Day Care (or own a previously hatched one)
- **Shiny Sources:** Post-League: hatch a shiny Kangaskhan at Day Care (or own a previously hatched one)
- **Wild Locations:** 
- **Hint:** A mother entrusts it to her little one, the day it hatches.
- **Hint Fr:** Une mère la confie à son petit, le jour où il éclot.

### Mega Pinsir

- **Key:** pinsirite
- **Mega Id:** 71271
- **Base Id:** 127
- **Name:** Mega Pinsir
- **Base Name:** Pinsir
- **Stone:** Pinsirite
- **Stone Fr:** Scarabruite
- **Types:** Bug, Flying
- **Base Types:** bug
- **Type Changed:** true
- **Categories:** wild
- **Primary Category:** wild
- **Dual Rule:** split_90_10
- **Regions:** kanto, johto, hoenn
- **Weather:** day
- **Normal Sources:** Post-League: defeat wild Pinsir on the routes below for a 3% drop chance.
- **Shiny Sources:** Post-League: defeat wild Pinsir on the routes below for a 3% drop chance.
- **Hint:** Two big pincers grip it, in the parks where people hunt in broad daylight.
- **Hint Fr:** Deux grandes pinces la serrent, dans les parcs où l'on chasse en plein jour.

#### Wild Locations

| Chapter | Region | Zh | En |
|---|---|---|---|
| 5 | Kanto | Ch.5 Kanto · Safari Zone: Day (incl. morning) | Ch.5 Kanto · Safari Zone (daytime, including morning) |
| 18 | Johto | Ch.18 Johto · National Park: Day (incl. morning) | Ch.18 Johto · National Park (daytime, including morning) |
| 39 | Hoenn | Ch.39 Hoenn · Safari Zone: Day (incl. morning) | Ch.39 Hoenn · Safari Zone (daytime, including morning) |

### Mega Gyarados

- **Key:** gyaradosite
- **Mega Id:** 71301
- **Base Id:** 130
- **Name:** Mega Gyarados
- **Base Name:** Gyarados
- **Stone:** Gyaradosite
- **Stone Fr:** Léviatorite
- **Types:** Water, Dark
- **Base Types:** water, flying
- **Type Changed:** true
- **Categories:** chapter_raid
- **Primary Category:** chapter_raid
- **Dual Rule:** raid_boss_color
- **Regions:** johto
- **Weather:** Storm
- **Normal Sources:** Post-League: Ch.21 Lake of Rage (Storm) hourly normal boss (3% drop on win)
- **Shiny Sources:** Same node: 10% shiny boss spawn, 3% shiny stone drop on win (0.3% overall; duplicate color is discarded)
- **Wild Locations:** 
- **Hint:** When the storm rumbles over the lake, a red rage awakens.
- **Hint Fr:** Quand l'orage gronde sur le lac, une colère rouge se réveille.

### Mega Aerodactyl

- **Key:** aerodactylite
- **Mega Id:** 71421
- **Base Id:** 142
- **Name:** Mega Aerodactyl
- **Base Name:** Aerodactyl
- **Stone:** Aerodactylite
- **Stone Fr:** Ptéraïte
- **Types:** Rock, Flying
- **Base Types:** rock, flying
- **Type Changed:** false
- **Categories:** geode
- **Primary Category:** geode
- **Dual Rule:** split_90_10
- **Regions:** 
- **Weather:** 
- **Normal Sources:** Post-League: open an Underground Supreme Geode (from 150F+) for 1 guaranteed Supreme Gem (9-type pool) plus a 10% bonus roll shared evenly across incomplete stones in the 3-stone pool
- **Shiny Sources:** Post-League: open an Underground Supreme Geode (from 150F+) for 1 guaranteed Supreme Gem (9-type pool) plus a 10% bonus roll shared evenly across incomplete stones in the 3-stone pool
- **Wild Locations:** 
- **Hint:** A sky from before history buried it underground.
- **Hint Fr:** Un ciel d'avant l'histoire l'a enfouie sous terre.

### Mega Ampharos

- **Key:** ampharosite
- **Mega Id:** 71811
- **Base Id:** 181
- **Name:** Mega Ampharos
- **Base Name:** Ampharos
- **Stone:** Ampharosite
- **Stone Fr:** Pharampite
- **Types:** Electric, Dragon
- **Base Types:** electric
- **Type Changed:** true
- **Categories:** spot
- **Primary Category:** spot
- **Dual Rule:** split_90_10
- **Regions:** johto
- **Weather:** 
- **Normal Sources:** Post-League: bring Ampharos to Ch.20 Johto · Glitter Lighthouse; 1% chance to spawn a pickup every ≥15 battles
- **Shiny Sources:** Post-League: bring Ampharos to Ch.20 Johto · Glitter Lighthouse; 1% chance to spawn a pickup every ≥15 battles
- **Wild Locations:** 
- **Hint:** It guides the boats, with the light that keeps watch at the top of the tower.
- **Hint Fr:** Elle guide les bateaux, avec la lumière qui veille en haut de la tour.

### Mega Steelix

- **Key:** steelixite
- **Mega Id:** 72081
- **Base Id:** 208
- **Name:** Mega Steelix
- **Base Name:** Steelix
- **Stone:** Steelixite
- **Stone Fr:** Steelixite
- **Types:** Steel, Ground
- **Base Types:** steel, ground
- **Type Changed:** false
- **Categories:** geode
- **Primary Category:** geode
- **Dual Rule:** split_90_10
- **Regions:** 
- **Weather:** 
- **Normal Sources:** Post-League: open an Underground Supreme Geode (from 150F+) for 1 guaranteed Supreme Gem (9-type pool) plus a 10% bonus roll shared evenly across incomplete stones in the 3-stone pool
- **Shiny Sources:** Post-League: open an Underground Supreme Geode (from 150F+) for 1 guaranteed Supreme Gem (9-type pool) plus a 10% bonus roll shared evenly across incomplete stones in the 3-stone pool
- **Wild Locations:** 
- **Hint:** It sleeps in the rock, as hard as the steel that grips it.
- **Hint Fr:** Elle dort dans la roche, aussi dure que l'acier qui l'enserre.

### Mega Scizor

- **Key:** scizorite
- **Mega Id:** 72121
- **Base Id:** 212
- **Name:** Mega Scizor
- **Base Name:** Scizor
- **Stone:** Scizorite
- **Stone Fr:** Cizayoxite
- **Types:** Bug, Steel
- **Base Types:** bug, steel
- **Type Changed:** false
- **Categories:** wild
- **Primary Category:** wild
- **Dual Rule:** split_90_10
- **Regions:** johto
- **Weather:** day
- **Normal Sources:** Post-League: defeat wild Scyther / Scizor on the routes below for a 3% drop chance.
- **Shiny Sources:** Post-League: defeat wild Scyther / Scizor on the routes below for a 3% drop chance.
- **Hint:** Green blades hide it, in the park where people compete in broad daylight.
- **Hint Fr:** Des lames vertes la cachent, dans le parc où l'on concourt en plein jour.

#### Wild Locations

| Chapter | Region | Zh | En |
|---|---|---|---|
| 18 | Johto | Ch.18 Johto · National Park: Day (incl. morning) | Ch.18 Johto · National Park (daytime, including morning) |

### Mega Heracross

- **Key:** heracronite
- **Mega Id:** 72141
- **Base Id:** 214
- **Name:** Mega Heracross
- **Base Name:** Heracross
- **Stone:** Heracronite
- **Stone Fr:** Scarhinoïte
- **Types:** Bug, Fighting
- **Base Types:** bug, fighting
- **Type Changed:** false
- **Categories:** wild
- **Primary Category:** wild
- **Dual Rule:** split_90_10
- **Regions:** johto
- **Weather:** day
- **Normal Sources:** Post-League: defeat wild Heracross on the routes below for a 3% drop chance.
- **Shiny Sources:** Post-League: defeat wild Heracross on the routes below for a 3% drop chance.
- **Hint:** A horn guards it, in Johto's trees in broad daylight.
- **Hint Fr:** Une corne la garde, sur les arbres de Johto en plein jour.

#### Wild Locations

| Chapter | Region | Zh | En |
|---|---|---|---|
| 16 | Johto | Ch.16 Johto · Route 33: Day (incl. morning) | Ch.16 Johto · Route 33 (daytime, including morning) |
| 21 | Johto | Ch.21 Johto · Route 42: Day (incl. morning) | Ch.21 Johto · Route 42 (daytime, including morning) |

### Mega Houndoom

- **Key:** houndoominite
- **Mega Id:** 72291
- **Base Id:** 229
- **Name:** Mega Houndoom
- **Base Name:** Houndoom
- **Stone:** Houndoominite
- **Stone Fr:** Démolossite
- **Types:** Dark, Fire
- **Base Types:** dark, fire
- **Type Changed:** false
- **Categories:** wild
- **Primary Category:** wild
- **Dual Rule:** split_90_10
- **Regions:** sinnoh, kalos
- **Weather:** night
- **Normal Sources:** Post-League: defeat wild Houndour / Houndoom on the routes below for a 1.5% drop chance.
- **Shiny Sources:** Post-League: defeat wild Houndour / Houndoom on the routes below for a 1.5% drop chance.
- **Hint:** When night falls, hellhounds howl; one of them wears it on its collar.
- **Hint Fr:** Quand la nuit tombe, des chiens de l'enfer hurlent ; l'un d'eux la porte à son collier.

#### Wild Locations

| Chapter | Region | Zh | En |
|---|---|---|---|
| 53 | Sinnoh | Ch.53 Sinnoh · Route 214: Night | Ch.53 Sinnoh · Route 214 (Night) |
| 53 | Sinnoh | Ch.53 Sinnoh · Valor Lakefront: Night | Ch.53 Sinnoh · Valor Lakefront (Night) |
| 89 | Kalos | Ch.89 Kalos · Route 10: Night | Ch.89 Kalos · Route 10 (Night) |
| 89 | Kalos | Ch.89 Kalos · Route 11: Night | Ch.89 Kalos · Route 11 (Night) |
| 91 | Kalos | Ch.91 Kalos · Route 13: Night | Ch.91 Kalos · Route 13 (Night) |
| 91 | Kalos | Ch.91 Kalos · Route 13 (North): Night | Ch.91 Kalos · Route 13 (north) (Night) |
| 93 | Kalos | Ch.93 Kalos · Route 16: Night | Ch.93 Kalos · Route 16 (Night) |
| 96 | Kalos | Ch.96 Kalos · Route 21: Night | Ch.96 Kalos · Route 21 (Night) |

### Mega Tyranitar

- **Key:** tyranitarite
- **Mega Id:** 72481
- **Base Id:** 248
- **Name:** Mega Tyranitar
- **Base Name:** Tyranitar
- **Stone:** Tyranitarite
- **Stone Fr:** Tyranocivite
- **Types:** Rock, Dark
- **Base Types:** rock, dark
- **Type Changed:** false
- **Categories:** story, wild
- **Primary Category:** story
- **Dual Rule:** split_90_10
- **Regions:** kalos, johto, unova
- **Weather:** 
- **Normal Sources:** Ch.96 Victory Road: defeat mandatory boss Mega Tyranitar, Post-League: defeat wild Larvitar / Pupitar / Tyranitar on the routes below for a 3% drop chance.
- **Shiny Sources:** Post-League: defeat wild Larvitar / Pupitar / Tyranitar on the routes below for a 3% drop chance.
- **Hint:** A raging Mega leaves it behind, somewhere in Kalos.
- **Hint Fr:** Une Méga en furie la laisse derrière elle, quelque part dans Kalos.

#### Wild Locations

| Chapter | Region | Zh | En |
|---|---|---|---|
| 31 | Johto | Ch.31 Johto · Mt. Silver | Ch.31 Johto · Mt. Silver |
| 31 | Johto | Ch.31 Johto · Summit | Ch.31 Johto · Summit |
| 84 | Unova | Ch.84 Unova · Route 15 | Ch.84 Unova · Route 15 |
| 95 | Kalos | Ch.95 Kalos · Route 18: Night | Ch.95 Kalos · Route 18 (Night) |
| 102 | Kalos | Ch.102 Kalos · Friend Safari: Night / rock or Ground Types rotation | Ch.102 Kalos · Friend Safari (Night; Rock or Ground rotation) |

### Mega Sceptile

- **Key:** sceptilite
- **Mega Id:** 72541
- **Base Id:** 254
- **Name:** Mega Sceptile
- **Base Name:** Sceptile
- **Stone:** Sceptilite
- **Stone Fr:** Jungkite
- **Types:** Grass, Dragon
- **Base Types:** grass
- **Type Changed:** true
- **Categories:** wild
- **Primary Category:** wild
- **Dual Rule:** split_90_10
- **Regions:** hoenn
- **Weather:** 
- **Normal Sources:** Post-League: defeat wild Treecko / Grovyle / Sceptile on the routes below for a 1% drop chance.
- **Shiny Sources:** Post-League: defeat wild Treecko / Grovyle / Sceptile on the routes below for a 1% drop chance.
- **Hint:** Sharp leaves hide it, from Hoenn's first grass to its great forest.
- **Hint Fr:** Des feuilles tranchantes la cachent, des premières herbes de Hoenn à sa grande forêt.

#### Wild Locations

| Chapter | Region | Zh | En |
|---|---|---|---|
| 32 | Hoenn | Ch.32 Hoenn · Route 101: Day (incl. morning) | Ch.32 Hoenn · Route 101 (daytime, including morning) |
| 38 | Hoenn | Ch.38 Hoenn · Route 119: Day (incl. morning) | Ch.38 Hoenn · Route 119 (daytime, including morning) |

### Mega Blaziken

- **Key:** blazikenite
- **Mega Id:** 72571
- **Base Id:** 257
- **Name:** Mega Blaziken
- **Base Name:** Blaziken
- **Stone:** Blazikenite
- **Stone Fr:** Braségalite
- **Types:** Fire, Fighting
- **Base Types:** fire, fighting
- **Type Changed:** false
- **Categories:** wild
- **Primary Category:** wild
- **Dual Rule:** split_90_10
- **Regions:** hoenn
- **Weather:** night
- **Normal Sources:** Post-League: defeat wild Torchic / Combusken / Blaziken on the routes below for a 1% drop chance.
- **Shiny Sources:** Post-League: defeat wild Torchic / Combusken / Blaziken on the routes below for a 1% drop chance.
- **Hint:** A fire chick broods over it at night, close to where Hoenn begins.
- **Hint Fr:** Un poussin de feu la couve, la nuit, tout près du départ de Hoenn.

#### Wild Locations

| Chapter | Region | Zh | En |
|---|---|---|---|
| 32 | Hoenn | Ch.32 Hoenn · 102- Route 103: Night | Ch.32 Hoenn · Routes 102-103 (Night) |

### Mega Swampert

- **Key:** swampertite
- **Mega Id:** 72601
- **Base Id:** 260
- **Name:** Mega Swampert
- **Base Name:** Swampert
- **Stone:** Swampertite
- **Stone Fr:** Laggronite
- **Types:** Water, Ground
- **Base Types:** water, ground
- **Type Changed:** false
- **Categories:** wild
- **Primary Category:** wild
- **Dual Rule:** split_90_10
- **Regions:** hoenn
- **Weather:** Rain
- **Normal Sources:** Post-League: defeat wild Mudkip / Marshtomp / Swampert on the routes below for a 1% drop chance.
- **Shiny Sources:** Post-League: defeat wild Mudkip / Marshtomp / Swampert on the routes below for a 1% drop chance.
- **Hint:** It comes up with the rain, at the edge of Hoenn's woods.
- **Hint Fr:** Elle remonte avec la pluie, au bord des bois de Hoenn.

#### Wild Locations

| Chapter | Region | Zh | En |
|---|---|---|---|
| 32 | Hoenn | Ch.32 Hoenn · Route 104: Rain | Ch.32 Hoenn · Route 104 (Rain) |
| 37 | Hoenn | Ch.37 Hoenn · Route 104: Rain | Ch.37 Hoenn · Route 104 (Rain) |

### Mega Gardevoir

- **Key:** gardevoirite
- **Mega Id:** 72821
- **Base Id:** 282
- **Name:** Mega Gardevoir
- **Base Name:** Gardevoir
- **Stone:** Gardevoirite
- **Stone Fr:** Gardevoirite
- **Types:** Psychic, Fairy
- **Base Types:** psychic, fairy
- **Type Changed:** false
- **Categories:** milestone
- **Primary Category:** milestone
- **Dual Rule:** exact_split
- **Regions:** 
- **Weather:** 
- **Normal Sources:** Post-League: own a normal Rank 5 Gardevoir (final form only; retroactive)
- **Shiny Sources:** Post-League: own a shiny Rank 5 Gardevoir (final form only; retroactive)
- **Wild Locations:** 
- **Hint:** It rewards the strongest bond with a devoted protector.
- **Hint Fr:** Elle récompense le lien le plus fort avec une protectrice dévouée.

### Mega Sableye

- **Key:** sablenite
- **Mega Id:** 73021
- **Base Id:** 302
- **Name:** Mega Sableye
- **Base Name:** Sableye
- **Stone:** Sablenite
- **Stone Fr:** Ténéfixite
- **Types:** Dark, Ghost
- **Base Types:** dark, ghost
- **Type Changed:** false
- **Categories:** geode
- **Primary Category:** geode
- **Dual Rule:** split_90_10
- **Regions:** 
- **Weather:** 
- **Normal Sources:** Post-League: open an Underground Supreme Geode (from 150F+) for 1 guaranteed Supreme Gem (9-type pool) plus a 10% bonus roll shared evenly across incomplete stones in the 3-stone pool
- **Shiny Sources:** Post-League: open an Underground Supreme Geode (from 150F+) for 1 guaranteed Supreme Gem (9-type pool) plus a 10% bonus roll shared evenly across incomplete stones in the 3-stone pool
- **Wild Locations:** 
- **Hint:** A gem glutton left one under the ground.
- **Hint Fr:** Un gourmand de pierres précieuses en a laissé une sous la terre.

### Mega Mawile

- **Key:** mawilite
- **Mega Id:** 73031
- **Base Id:** 303
- **Name:** Mega Mawile
- **Base Name:** Mawile
- **Stone:** Mawilite
- **Stone Fr:** Mysdibulite
- **Types:** Steel, Fairy
- **Base Types:** steel, fairy
- **Type Changed:** false
- **Categories:** story, wild
- **Primary Category:** story
- **Dual Rule:** split_90_10
- **Regions:** kalos, hoenn
- **Weather:** 
- **Normal Sources:** Ch.87 Connecting Cave: defeat mandatory boss Mega Mawile, Post-League: defeat wild Mawile on the routes below for a 3% drop chance.
- **Shiny Sources:** Post-League: defeat wild Mawile on the routes below for a 3% drop chance.
- **Hint:** A giant jaw leaves it behind, somewhere in Kalos.
- **Hint Fr:** Une mâchoire géante la laisse derrière elle, quelque part dans Kalos.

#### Wild Locations

| Chapter | Region | Zh | En |
|---|---|---|---|
| 33 | Hoenn | Ch.33 Hoenn · Granite Cave | Ch.33 Hoenn · Granite Cave |
| 42 | Hoenn | Ch.42 Hoenn · Cave of Origin | Ch.42 Hoenn · Cave of Origin |
| 43 | Hoenn | Ch.43 Hoenn · Victory Road | Ch.43 Hoenn · Victory Road |
| 88 | Kalos | Ch.88 Kalos · Glittering Cave | Ch.88 Kalos · Glittering Cave |
| 102 | Kalos | Ch.102 Kalos · Friend Safari: Night / Fairy or Steel Types rotation | Ch.102 Kalos · Friend Safari (Night; Fairy or Steel rotation) |

### Mega Aggron

- **Key:** aggronite
- **Mega Id:** 73061
- **Base Id:** 306
- **Name:** Mega Aggron
- **Base Name:** Aggron
- **Stone:** Aggronite
- **Stone Fr:** Galekingite
- **Types:** Steel
- **Base Types:** steel, rock
- **Type Changed:** true
- **Categories:** wild
- **Primary Category:** wild
- **Dual Rule:** split_90_10
- **Regions:** hoenn
- **Weather:** 
- **Normal Sources:** Post-League: defeat wild Aron / Lairon / Aggron on the routes below for a 1% drop chance.
- **Shiny Sources:** Post-League: defeat wild Aron / Lairon / Aggron on the routes below for a 1% drop chance.
- **Hint:** Little iron eaters guard it, deep in a cave on the island.
- **Hint Fr:** Des petits mangeurs de fer la gardent, au fond d'une grotte de l'île.

#### Wild Locations

| Chapter | Region | Zh | En |
|---|---|---|---|
| 33 | Hoenn | Ch.33 Hoenn · Granite Cave | Ch.33 Hoenn · Granite Cave |

### Mega Medicham

- **Key:** medichamite
- **Mega Id:** 73081
- **Base Id:** 308
- **Name:** Mega Medicham
- **Base Name:** Medicham
- **Stone:** Medichamite
- **Stone Fr:** Charminite
- **Types:** Fighting, Psychic
- **Base Types:** fighting, psychic
- **Type Changed:** false
- **Categories:** spot
- **Primary Category:** spot
- **Dual Rule:** split_90_10
- **Regions:** hoenn
- **Weather:** Fog
- **Normal Sources:** Post-League: bring Medicham to Ch.39 Hoenn · Mt. Pyre Summit (Fog); 1% chance to spawn a pickup every ≥15 battles
- **Shiny Sources:** Post-League: bring Medicham to Ch.39 Hoenn · Mt. Pyre Summit (Fog); 1% chance to spawn a pickup every ≥15 battles
- **Wild Locations:** 
- **Hint:** It comes to whoever meditates in the mist, on the summit where souls rest.
- **Hint Fr:** Elle vient à qui médite dans la brume, au sommet où reposent les âmes.

### Mega Manectric

- **Key:** manectite
- **Mega Id:** 73101
- **Base Id:** 310
- **Name:** Mega Manectric
- **Base Name:** Manectric
- **Stone:** Manectite
- **Stone Fr:** Élecsprintite
- **Types:** Electric
- **Base Types:** electric
- **Type Changed:** false
- **Categories:** chapter_raid
- **Primary Category:** chapter_raid
- **Dual Rule:** raid_boss_color
- **Regions:** hoenn
- **Weather:** Storm
- **Normal Sources:** Post-League: Ch.34 Hoenn Route 110 (Storm) hourly normal boss (3% drop on win)
- **Shiny Sources:** Same node: 10% shiny boss spawn, 3% shiny stone drop on win (0.3% overall; duplicate color is discarded)
- **Wild Locations:** 
- **Hint:** When a storm rumbles over the cycling road above the sea, lightning makes it spring from a mane.
- **Hint Fr:** Quand l'orage gronde sur la piste cyclable au-dessus de la mer, la foudre la fait jaillir d'une crinière.

### Mega Sharpedo

- **Key:** sharpedonite
- **Mega Id:** 73191
- **Base Id:** 319
- **Name:** Mega Sharpedo
- **Base Name:** Sharpedo
- **Stone:** Sharpedonite
- **Stone Fr:** Sharpedite
- **Types:** Water, Dark
- **Base Types:** water, dark
- **Type Changed:** false
- **Categories:** chapter_raid
- **Primary Category:** chapter_raid
- **Dual Rule:** raid_boss_color
- **Regions:** hoenn
- **Weather:** Rain
- **Normal Sources:** Post-League: Ch.40 Hoenn Route 124 (Rain) hourly normal boss (3% drop on win)
- **Shiny Sources:** Same node: 10% shiny boss spawn, 3% shiny stone drop on win (0.3% overall; duplicate color is discarded)
- **Wild Locations:** 
- **Hint:** When heavy rain pours over Hoenn's open sea, fangs cut through the waves.
- **Hint Fr:** Quand une grosse pluie s'abat sur la haute mer de Hoenn, des crocs fendent les vagues.

### Mega Camerupt

- **Key:** cameruptite
- **Mega Id:** 73231
- **Base Id:** 323
- **Name:** Mega Camerupt
- **Base Name:** Camerupt
- **Stone:** Cameruptite
- **Stone Fr:** Caméruptite
- **Types:** Fire, Ground
- **Base Types:** fire, ground
- **Type Changed:** false
- **Categories:** spot
- **Primary Category:** spot
- **Dual Rule:** split_90_10
- **Regions:** hoenn
- **Weather:** Sunny
- **Normal Sources:** Post-League: bring Camerupt to Ch.35 Hoenn · Route 112 (Sun); 1% chance to spawn a pickup every ≥15 battles
- **Shiny Sources:** Post-League: bring Camerupt to Ch.35 Hoenn · Route 112 (Sun); 1% chance to spawn a pickup every ≥15 battles
- **Wild Locations:** 
- **Hint:** At the foot of the volcano, under a blazing sun, a burning back draws it in.
- **Hint Fr:** Au pied du volcan, sous un soleil de plomb, un dos brûlant l'attire.

### Mega Altaria

- **Key:** altarianite
- **Mega Id:** 73341
- **Base Id:** 334
- **Name:** Mega Altaria
- **Base Name:** Altaria
- **Stone:** Altarianite
- **Stone Fr:** Altarite
- **Types:** Dragon, Fairy
- **Base Types:** dragon, flying
- **Type Changed:** true
- **Categories:** chapter_raid
- **Primary Category:** chapter_raid
- **Dual Rule:** raid_boss_color
- **Regions:** hoenn
- **Weather:** Gale
- **Normal Sources:** Post-League: Ch.36 Hoenn Route 114 (Gale) hourly normal boss (3% drop on win)
- **Shiny Sources:** Same node: 10% shiny boss spawn, 3% shiny stone drop on win (0.3% overall; duplicate color is discarded)
- **Wild Locations:** 
- **Hint:** When a gale blows, cotton wings swirl over the valley at the foot of the volcano.
- **Hint Fr:** Quand souffle la bourrasque, des ailes de coton tournoient dans la vallée au pied du volcan.

### Mega Banette

- **Key:** banettite
- **Mega Id:** 73541
- **Base Id:** 354
- **Name:** Mega Banette
- **Base Name:** Banette
- **Stone:** Banettite
- **Stone Fr:** Branettite
- **Types:** Ghost
- **Base Types:** ghost
- **Type Changed:** false
- **Categories:** spot
- **Primary Category:** spot
- **Dual Rule:** split_90_10
- **Regions:** hoenn
- **Weather:** night
- **Normal Sources:** Post-League: bring Banette to Ch.39 Hoenn · Mt. Pyre Summit (Night); 1% chance to spawn a pickup every ≥15 battles
- **Shiny Sources:** Post-League: bring Banette to Ch.39 Hoenn · Mt. Pyre Summit (Night); 1% chance to spawn a pickup every ≥15 battles
- **Wild Locations:** 
- **Hint:** A forgotten doll looks for it at night, above the graves.
- **Hint Fr:** Une poupée oubliée la cherche, la nuit, au-dessus des tombes.

### Mega Absol

- **Key:** absolite
- **Mega Id:** 73591
- **Base Id:** 359
- **Name:** Mega Absol
- **Base Name:** Absol
- **Stone:** Absolite
- **Stone Fr:** Absolite
- **Types:** Dark
- **Base Types:** dark
- **Type Changed:** false
- **Categories:** chapter_raid
- **Primary Category:** chapter_raid
- **Dual Rule:** raid_boss_color
- **Regions:** hoenn
- **Weather:** Storm
- **Normal Sources:** Post-League: Ch.38 Hoenn Route 120 (Storm) hourly normal boss (3% drop on win)
- **Shiny Sources:** Same node: 10% shiny boss spawn, 3% shiny stone drop on win (0.3% overall; duplicate color is discarded)
- **Wild Locations:** 
- **Hint:** It shines when disaster is coming, on a road lashed by the storm.
- **Hint Fr:** Elle brille quand la catastrophe s'annonce, sur une route battue par l'orage.

### Mega Glalie

- **Key:** glalitite
- **Mega Id:** 73621
- **Base Id:** 362
- **Name:** Mega Glalie
- **Base Name:** Glalie
- **Stone:** Glalitite
- **Stone Fr:** Oniglalite
- **Types:** Ice
- **Base Types:** ice
- **Type Changed:** false
- **Categories:** chapter_raid
- **Primary Category:** chapter_raid
- **Dual Rule:** raid_boss_color
- **Regions:** hoenn
- **Weather:** Snow
- **Normal Sources:** Post-League: Ch.39 Mt. Pyre Summit (Snow) hourly normal boss (3% drop on win)
- **Shiny Sources:** Same node: 10% shiny boss spawn, 3% shiny stone drop on win (0.3% overall; duplicate color is discarded)
- **Wild Locations:** 
- **Hint:** When it snows high up above the graves, a mask of ice appears.
- **Hint Fr:** Quand il neige tout là-haut, au-dessus des tombes, un masque de glace se montre.

### Mega Salamence

- **Key:** salamencite
- **Mega Id:** 73731
- **Base Id:** 373
- **Name:** Mega Salamence
- **Base Name:** Salamence
- **Stone:** Salamencite
- **Stone Fr:** Drattakite
- **Types:** Dragon, Flying
- **Base Types:** dragon, flying
- **Type Changed:** false
- **Categories:** milestone
- **Primary Category:** milestone
- **Dual Rule:** exact_split
- **Regions:** 
- **Weather:** 
- **Normal Sources:** Post-League: own a normal Rank 5 Salamence (final form only; retroactive)
- **Shiny Sources:** Post-League: own a shiny Rank 5 Salamence (final form only; retroactive)
- **Wild Locations:** 
- **Hint:** A dragon that dreamed of flying, pushed to the limit of its strength.
- **Hint Fr:** Un dragon qui rêvait de voler, poussé au bout de sa force.

### Mega Metagross

- **Key:** metagrossite
- **Mega Id:** 73761
- **Base Id:** 376
- **Name:** Mega Metagross
- **Base Name:** Metagross
- **Stone:** Metagrossite
- **Stone Fr:** Métalossite
- **Types:** Steel, Psychic
- **Base Types:** steel, psychic
- **Type Changed:** false
- **Categories:** milestone
- **Primary Category:** milestone
- **Dual Rule:** exact_split
- **Regions:** 
- **Weather:** 
- **Normal Sources:** Post-League: reach Battle Tower best floor 165 (retroactive)
- **Shiny Sources:** Post-League: reach Battle Tower best floor 200 (retroactive)
- **Wild Locations:** 
- **Hint:** It waits at the very top of the Tower, far higher than most trainers go.
- **Hint Fr:** Elle attend tout en haut de la Tour, bien plus haut que la plupart des dresseurs.

### Mega Lopunny

- **Key:** lopunnite
- **Mega Id:** 74281
- **Base Id:** 428
- **Name:** Mega Lopunny
- **Base Name:** Lopunny
- **Stone:** Lopunnite
- **Stone Fr:** Lockpinite
- **Types:** Normal, Fighting
- **Base Types:** normal
- **Type Changed:** true
- **Categories:** wild
- **Primary Category:** wild
- **Dual Rule:** split_90_10
- **Regions:** sinnoh
- **Weather:** 
- **Normal Sources:** Post-League: defeat wild Buneary / Lopunny on the routes below for a 1% drop chance.
- **Shiny Sources:** Post-League: defeat wild Buneary / Lopunny on the routes below for a 1% drop chance.
- **Hint:** Long ears hide it, in Sinnoh's flower meadows.
- **Hint Fr:** De longues oreilles la cachent, dans les prés fleuris de Sinnoh.

#### Wild Locations

| Chapter | Region | Zh | En |
|---|---|---|---|
| 50 | Sinnoh | Ch.50 Sinnoh · Floaroma Meadow | Ch.50 Sinnoh · Floaroma Meadow |
| 51 | Sinnoh | Ch.51 Sinnoh · Amity Square | Ch.51 Sinnoh · Amity Square |

### Mega Garchomp

- **Key:** garchompite
- **Mega Id:** 74451
- **Base Id:** 445
- **Name:** Mega Garchomp
- **Base Name:** Garchomp
- **Stone:** Garchompite
- **Stone Fr:** Carchacrokite
- **Types:** Dragon, Ground
- **Base Types:** dragon, ground
- **Type Changed:** false
- **Categories:** milestone
- **Primary Category:** milestone
- **Dual Rule:** exact_split
- **Regions:** 
- **Weather:** 
- **Normal Sources:** Post-League: own a normal Rank 5 Garchomp (final form only; retroactive)
- **Shiny Sources:** Post-League: own a shiny Rank 5 Garchomp (final form only; retroactive)
- **Wild Locations:** 
- **Hint:** Sinnoh's fastest dragon, pushed to the limit of its strength.
- **Hint Fr:** Le dragon le plus rapide de Sinnoh, poussé au bout de sa force.

### Mega Lucario

- **Key:** lucarionite
- **Mega Id:** 74481
- **Base Id:** 448
- **Name:** Mega Lucario
- **Base Name:** Lucario
- **Stone:** Lucarionite
- **Stone Fr:** Lucarite
- **Types:** Fighting, Steel
- **Base Types:** fighting, steel
- **Type Changed:** false
- **Categories:** story, chapter_raid
- **Primary Category:** story
- **Dual Rule:** exact_split
- **Regions:** kalos
- **Weather:** 
- **Normal Sources:** Ch.90 Tower of Mastery: defeat Korrina after receiving Lucario
- **Shiny Sources:** Post-League: defeat Korrina (guaranteed shiny) at Ch.90 Tower of Mastery during its hourly window for a 100% shiny stone drop
- **Wild Locations:** 
- **Hint:** A champion entrusts it to whoever masters aura.
- **Hint Fr:** Une championne la confie à qui maîtrise l'aura.

### Mega Abomasnow

- **Key:** abomasite
- **Mega Id:** 74601
- **Base Id:** 460
- **Name:** Mega Abomasnow
- **Base Name:** Abomasnow
- **Stone:** Abomasite
- **Stone Fr:** Blizzarite
- **Types:** Grass, Ice
- **Base Types:** grass, ice
- **Type Changed:** false
- **Categories:** chapter_raid
- **Primary Category:** chapter_raid
- **Dual Rule:** raid_boss_color
- **Regions:** sinnoh
- **Weather:** Blizzard
- **Normal Sources:** Post-League: Ch.56 Sinnoh Route 216 (Blizzard) hourly normal boss (3% drop on win) (Sinnoh Route 217 syncs weather only)
- **Shiny Sources:** Same node: 10% shiny boss spawn, 3% shiny stone drop on win (0.3% overall; duplicate color is discarded)
- **Wild Locations:** 
- **Hint:** It hides in the blizzard, on Sinnoh's frozen routes.
- **Hint Fr:** Elle se cache dans le blizzard, sur les routes gelées de Sinnoh.

### Mega Gallade

- **Key:** galladite
- **Mega Id:** 74751
- **Base Id:** 475
- **Name:** Mega Gallade
- **Base Name:** Gallade
- **Stone:** Galladite
- **Stone Fr:** Gallamite
- **Types:** Psychic, Fighting
- **Base Types:** psychic, fighting
- **Type Changed:** false
- **Categories:** spot
- **Primary Category:** spot
- **Dual Rule:** split_90_10
- **Regions:** sinnoh
- **Weather:** 
- **Normal Sources:** Post-League: bring Gallade + Gardevoir to Ch.52 Sinnoh · Route 209; 1% chance to spawn a pickup every ≥15 battles
- **Shiny Sources:** Post-League: bring Gallade + Gardevoir to Ch.52 Sinnoh · Route 209; 1% chance to spawn a pickup every ≥15 battles
- **Wild Locations:** 
- **Hint:** Kirlia's two paths, together on a peaceful route in Sinnoh.
- **Hint Fr:** Les deux chemins de Kirlia, réunis sur une route paisible de Sinnoh.

### Mega Audino

- **Key:** audinite
- **Mega Id:** 75311
- **Base Id:** 531
- **Name:** Mega Audino
- **Base Name:** Audino
- **Stone:** Audinite
- **Stone Fr:** Nanméouïte
- **Types:** Normal, Fairy
- **Base Types:** normal
- **Type Changed:** true
- **Categories:** milestone
- **Primary Category:** milestone
- **Dual Rule:** exact_split
- **Regions:** 
- **Weather:** 
- **Normal Sources:** Post-League: keep a normal Audino at Day Care (lays its own eggs when alone with Ditto; shows "Watching over births · n / 25" when another parent is present until earned) while hatching 25 eggs (any species)
- **Shiny Sources:** Post-League: keep a shiny Audino at Day Care (likewise lays own eggs alone with Ditto, or watches over births with another parent until earned) while hatching 25 eggs (tracked independently; runs in parallel)
- **Wild Locations:** 
- **Hint:** It rewards a devoted nurse, after many births.
- **Hint Fr:** Elle récompense une infirmière dévouée, après beaucoup de naissances.

## Multi-stone routes

### Kanto

- **Chapter:** 1
- **Region:** Kanto
- **Chapter Name:** Boulder Badge
- **Wild Battles:** 9
- **Total Battles:** 10
- **Max Stones:** 3
- **Best Ease:** 1
- **Note:** Only 10 battles/loop: 3 stones on rainy days (2 stones on non-rain days: Venusaurite + Beedrillite), plus Gale Pidgeotite raid. Ch.8 shares these routes but is slower with lower encounter rates.

#### Windows

##### #1

- **Stone Count:** 3
- **Any Time:** false
- **Any Weather:** false
- **Cond:** Day · Rain
- **Base Total Drop Pct:** 2.14
- **Berry Key:** nanab-berry
- **Berry Total Drop Pct:** 2.42

###### Stones

| Key | Mega Id | Stone | Name | Kind | Node | Rate | Enc Pct | Wild Slots | Exp Drop Pct | Shared | Berry Exp Drop Pct |
|---|---|---|---|---|---|---|---|---|---|---|---|
| blastoisinite | 70091 | Blastoisinite | Mega Blastoise | wild | Route 1 | 0.01 | 4.58 | 3 | 0.14 | false | 0.26 |
| venusaurite | 70031 | Venusaurite | Mega Venusaur | wild | Viridian Forest | 0.01 | 8.33 | 4 | 0.33 | false | 0.62 |
| beedrillite | 70151 | Beedrillite | Mega Beedrill | wild | Viridian Forest | 0.01 | 41.67 | 4 | 1.67 | false | 1.54 |

##### #2

- **Stone Count:** 2
- **Any Time:** false
- **Any Weather:** false
- **Cond:** Day · Non-Rain
- **Base Total Drop Pct:** 2
- **Berry Key:** nanab-berry
- **Berry Total Drop Pct:** 2.15

###### Stones

| Key | Mega Id | Stone | Name | Kind | Node | Rate | Enc Pct | Wild Slots | Exp Drop Pct | Shared | Berry Exp Drop Pct |
|---|---|---|---|---|---|---|---|---|---|---|---|
| venusaurite | 70031 | Venusaurite | Mega Venusaur | wild | Viridian Forest | 0.01 | 8.33 | 4 | 0.33 | false | 0.62 |
| beedrillite | 70151 | Beedrillite | Mega Beedrill | wild | Viridian Forest | 0.01 | 41.67 | 4 | 1.67 | false | 1.54 |

#### Recommended Berry

- **Key:** nanab-berry
- **Zh:** Nanab Berry
- **En:** Nanab Berry
- **Effect:** Rare ×2
- **Rarity:** rare
- **Base Total Drop Pct:** 2.14
- **Berry Total Drop Pct:** 2.42
- **Lift Pct:** 13
- **Conditional:** 
- **Alt:** 
- **Note:** Nearly doubles Venusaurite & Blastoisinite while keeping Beedrillite at 1.68%/loop; avoid Cheri Berry (zeroes starters and lowers Beedrillite to 1.75%).

#### Chapter Raids

| Key | Mega Id | Stone | Weather | Node |
|---|---|---|---|---|
| pidgeotite | Mega Pidgeot (#70181) | Pidgeotite | Gale | Route 1 |

### Kanto

- **Chapter:** 2
- **Region:** Kanto
- **Chapter Name:** Cascade Badge
- **Wild Battles:** 13
- **Total Battles:** 14
- **Max Stones:** 3
- **Best Ease:** 1
- **Chapter Raids:** 
- **Note:** Rainy nights farm Charizardite X/Y + Blastoisinite (3 stones / 6 slots) in one loop; non-rain nights farm X/Y with slightly higher Charmander odds than Ch.4 Route 9.

#### Windows

##### #1

- **Stone Count:** 3
- **Any Time:** false
- **Any Weather:** false
- **Cond:** Night · Rain
- **Base Total Drop Pct:** 0.39
- **Berry Key:** nanab-berry
- **Berry Total Drop Pct:** 0.72

###### Stones

| Key | Mega Id | Stone | Name | Kind | Node | Rate | Enc Pct | Wild Slots | Exp Drop Pct | Shared | Berry Exp Drop Pct |
|---|---|---|---|---|---|---|---|---|---|---|---|
| charizardite-x | 70061 | Charizardite X | Mega Charizard X | wild | Route 3 | 0.01 | 6.45 | 2 | 0.13 | true | 0.24 |
| charizardite-y | 70062 | Charizardite Y | Mega Charizard Y | wild | Route 3 | 0.01 | 6.45 | 2 | 0.13 | true | 0.24 |
| blastoisinite | 70091 | Blastoisinite | Mega Blastoise | wild | Nugget Bridge | 0.01 | 6.49 | 4 | 0.26 | false | 0.48 |

##### #2

- **Stone Count:** 2
- **Any Time:** false
- **Any Weather:** false
- **Cond:** Night · Non-Rain
- **Base Total Drop Pct:** 0.13
- **Berry Key:** nanab-berry
- **Berry Total Drop Pct:** 0.24

###### Stones

| Key | Mega Id | Stone | Name | Kind | Node | Rate | Enc Pct | Wild Slots | Exp Drop Pct | Shared | Berry Exp Drop Pct |
|---|---|---|---|---|---|---|---|---|---|---|---|
| charizardite-x | 70061 | Charizardite X | Mega Charizard X | wild | Route 3 | 0.01 | 6.45 | 2 | 0.13 | true | 0.24 |
| charizardite-y | 70062 | Charizardite Y | Mega Charizard Y | wild | Route 3 | 0.01 | 6.45 | 2 | 0.13 | true | 0.24 |

#### Recommended Berry

- **Key:** nanab-berry
- **Zh:** Nanab Berry
- **En:** Nanab Berry
- **Effect:** Rare ×2
- **Rarity:** rare
- **Base Total Drop Pct:** 0.39
- **Berry Total Drop Pct:** 0.72
- **Lift Pct:** 85
- **Conditional:** 
- **Alt:** 
- **Note:** Both Charizardite X/Y and Blastoisinite targets are Rare, lifting rainy-night total yield by ~+84%.

### Hoenn

- **Chapter:** 33
- **Region:** Hoenn
- **Chapter Name:** Knuckle Badge
- **Wild Battles:** 13
- **Total Battles:** 14
- **Max Stones:** 2
- **Best Ease:** 3
- **Chapter Raids:** 
- **Note:** The only 24/7 no-time, no-weather dual-stone wild farm in the game: Granite Cave drops both Mawilite (3%) and Aggronite (1%) on the same node.

#### Windows

##### #1

- **Stone Count:** 2
- **Any Time:** true
- **Any Weather:** true
- **Cond:** Any time · Any weather
- **Base Total Drop Pct:** 1.2
- **Berry Key:** bluk-berry
- **Berry Total Drop Pct:** 1.5

###### Stones

| Key | Mega Id | Stone | Name | Kind | Node | Rate | Enc Pct | Wild Slots | Exp Drop Pct | Shared | Berry Exp Drop Pct |
|---|---|---|---|---|---|---|---|---|---|---|---|
| mawilite | 73031 | Mawilite | Mega Mawile | wild | Granite Cave | 0.03 | 4 | 4 | 0.48 | false | 0.86 |
| aggronite | 73061 | Aggronite | Mega Aggron | wild | Granite Cave | 0.01 | 18 | 4 | 0.72 | false | 0.64 |

#### Recommended Berry

- **Key:** bluk-berry
- **Zh:** Bluk Berry
- **En:** Bluk Berry
- **Effect:** Uncommon ×2
- **Rarity:** uncommon
- **Base Total Drop Pct:** 1.2
- **Berry Total Drop Pct:** 1.5
- **Lift Pct:** 25
- **Conditional:** 
- **Note:** Boosts bottleneck Mawilite (+79%) and total yield (+25%); once both Mawilite colors are done, switch to Cheri Berry for solo Aggronite (0.72% → 0.82%/loop).

##### Alt

- **Key:** cheri-berry
- **Zh:** Cheri Berry
- **En:** Cheri Berry
- **Cond:** Solo Aggronite

### Kanto

- **Chapter:** 5
- **Region:** Kanto
- **Chapter Name:** Soul Badge
- **Wild Battles:** 15
- **Total Battles:** 16
- **Max Stones:** 2
- **Best Ease:** 2
- **Note:** Bring Gengar during daytime to roll both Pokémon Tower spot (Gengarite) and Safari Zone Pinsirite (3%); switch to the Route 12–13 Slowbronite raid during Rain windows.

#### Windows

##### #1

- **Stone Count:** 2
- **Any Time:** false
- **Any Weather:** true
- **Cond:** Day · Any weather
- **Base Total Drop Pct:** 0.17
- **Berry Key:** nanab-berry
- **Berry Total Drop Pct:** 0.32

###### Stones

| Key | Mega Id | Stone | Name | Kind | Node | Rate | Enc Pct | Wild Slots | Exp Drop Pct | Shared | Team | Berry Exp Drop Pct |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| gengarite | 70941 | Gengarite | Mega Gengar | spot | Pokémon Tower | 0.01 |  |  |  | false | Gengar |  |
| pinsirite | 71271 | Pinsirite | Mega Pinsir | wild | Safari Zone | 0.03 | 1.15 | 5 | 0.17 | false |  | 0.32 |

#### Recommended Berry

- **Key:** nanab-berry
- **Zh:** Nanab Berry
- **En:** Nanab Berry
- **Effect:** Rare ×2
- **Rarity:** rare
- **Base Total Drop Pct:** 0.17
- **Berry Total Drop Pct:** 0.32
- **Lift Pct:** 88
- **Conditional:** 
- **Alt:** 
- **Note:** Boosts Safari Zone Pinsirite by +71% (0.63% → 1.08%/loop) without affecting Pokémon Tower Gengarite spot rolls.

#### Chapter Raids

| Key | Mega Id | Stone | Weather | Node |
|---|---|---|---|---|
| slowbronite | Mega Slowbro (#70801) | Slowbronite | Rain | Route 12-13 |

### Johto

- **Chapter:** 18
- **Region:** Johto
- **Chapter Name:** Fog Badge
- **Wild Battles:** 13
- **Total Battles:** 19
- **Max Stones:** 2
- **Best Ease:** 2
- **Chapter Raids:** 
- **Note:** Daytime with any weather: National Park farms both Pinsirite (3%) and Scizorite (3%) on the same node (Kanto Safari Zone does not drop Scizorite).

#### Windows

##### #1

- **Stone Count:** 2
- **Any Time:** false
- **Any Weather:** true
- **Cond:** Day · Any weather
- **Base Total Drop Pct:** 1.64
- **Berry Key:** nanab-berry
- **Berry Total Drop Pct:** 2.89

###### Stones

| Key | Mega Id | Stone | Name | Kind | Node | Rate | Enc Pct | Wild Slots | Exp Drop Pct | Shared | Berry Exp Drop Pct |
|---|---|---|---|---|---|---|---|---|---|---|---|
| pinsirite | 71271 | Pinsirite | Mega Pinsir | wild | National Park | 0.03 | 6.85 | 4 | 0.82 | false | 1.45 |
| scizorite | 72121 | Scizorite | Mega Scizor | wild | National Park | 0.03 | 6.85 | 4 | 0.82 | false | 1.45 |

#### Recommended Berry

- **Key:** nanab-berry
- **Zh:** Nanab Berry
- **En:** Nanab Berry
- **Effect:** Rare ×2
- **Rarity:** rare
- **Base Total Drop Pct:** 1.64
- **Berry Total Drop Pct:** 2.89
- **Lift Pct:** 76
- **Conditional:** 
- **Alt:** 
- **Note:** Both Pinsir and Scyther are Rare, giving a +78% lift to both stones (1.48% → 2.64%/loop total).

### Hoenn

- **Chapter:** 32
- **Region:** Hoenn
- **Chapter Name:** Stone Badge
- **Wild Battles:** 15
- **Total Battles:** 16
- **Max Stones:** 2
- **Best Ease:** 1
- **Chapter Raids:** 
- **Note:** During Rain, stay in Ch.32 across day and night for Hoenn starters: Day+Rain farms Sceptilite + Swampertite, Night+Rain farms Blazikenite + Swampertite.

#### Windows

##### #1

- **Stone Count:** 2
- **Any Time:** false
- **Any Weather:** false
- **Cond:** Night · Rain
- **Base Total Drop Pct:** 0.49
- **Berry Key:** nanab-berry
- **Berry Total Drop Pct:** 0.91

###### Stones

| Key | Mega Id | Stone | Name | Kind | Node | Rate | Enc Pct | Wild Slots | Exp Drop Pct | Shared | Berry Exp Drop Pct |
|---|---|---|---|---|---|---|---|---|---|---|---|
| blazikenite | 72571 | Blazikenite | Mega Blaziken | wild | Routes 102-103 | 0.01 | 4.62 | 5 | 0.23 | false | 0.44 |
| swampertite | 72601 | Swampertite | Mega Swampert | wild | Route 104 | 0.01 | 8.47 | 3 | 0.25 | false | 0.47 |

##### #2

- **Stone Count:** 2
- **Any Time:** false
- **Any Weather:** false
- **Cond:** Day · Rain
- **Base Total Drop Pct:** 0.27
- **Berry Key:** nanab-berry
- **Berry Total Drop Pct:** 0.52

###### Stones

| Key | Mega Id | Stone | Name | Kind | Node | Rate | Enc Pct | Wild Slots | Exp Drop Pct | Shared | Berry Exp Drop Pct |
|---|---|---|---|---|---|---|---|---|---|---|---|
| sceptilite | 72541 | Sceptilite | Mega Sceptile | wild | Route 101 | 0.01 | 4.35 | 3 | 0.13 | false | 0.25 |
| swampertite | 72601 | Swampertite | Mega Swampert | wild | Route 104 | 0.01 | 4.67 | 3 | 0.14 | false | 0.27 |

#### Recommended Berry

- **Key:** nanab-berry
- **Zh:** Nanab Berry
- **En:** Nanab Berry
- **Effect:** Rare ×2
- **Rarity:** rare
- **Base Total Drop Pct:** 0.49
- **Berry Total Drop Pct:** 0.91
- **Lift Pct:** 86
- **Conditional:** 
- **Alt:** 
- **Note:** All three Hoenn starters are Rare (+85%–93% in both rainy windows; Night+Rain reaches 1.00%/loop total).

### Hoenn

- **Chapter:** 39
- **Region:** Hoenn
- **Chapter Name:** Mt. Pyre
- **Wild Battles:** 19
- **Total Battles:** 20
- **Max Stones:** 2
- **Best Ease:** 1
- **Note:** Day+Fog with Medicham farms Pinsirite + Medichamite; on Night+Fog with Medicham + Banette, Medichamite rolls first until waiting on the ground or both colors are owned, then Banettite rolls. Snow opens Glalitite raid.

#### Windows

##### #1

- **Stone Count:** 2
- **Any Time:** false
- **Any Weather:** false
- **Cond:** Day · Fog
- **Base Total Drop Pct:** 0.42
- **Berry Key:** nanab-berry
- **Berry Total Drop Pct:** 0.79

###### Stones

| Key | Mega Id | Stone | Name | Kind | Node | Rate | Enc Pct | Wild Slots | Exp Drop Pct | Shared | Team | Berry Exp Drop Pct |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| pinsirite | 71271 | Pinsirite | Mega Pinsir | wild | Safari Zone | 0.03 | 3.53 | 4 | 0.42 | false |  | 0.79 |
| medichamite | 73081 | Medichamite | Mega Medicham | spot | Mt. Pyre Summit | 0.01 |  |  |  | false | Medicham |  |

##### #2

- **Stone Count:** 2
- **Any Time:** false
- **Any Weather:** false
- **Cond:** Night · Fog
- **Base Total Drop Pct:** 0
- **Berry Key:** 
- **Berry Total Drop Pct:** 

###### Stones

| Key | Mega Id | Stone | Name | Kind | Node | Rate | Shared | Team |
|---|---|---|---|---|---|---|---|---|
| medichamite | 73081 | Medichamite | Mega Medicham | spot | Mt. Pyre Summit | 0.01 | false | Medicham |
| banettite | 73541 | Banettite | Mega Banette | spot | Mt. Pyre Summit | 0.01 | false | Banette |

#### Recommended Berry

- **Key:** nanab-berry
- **Zh:** Nanab Berry
- **En:** Nanab Berry
- **Effect:** Rare ×2
- **Rarity:** rare
- **Base Total Drop Pct:** 0.42
- **Berry Total Drop Pct:** 0.79
- **Lift Pct:** 88
- **Conditional:** Day+Fog only; none on Night+Fog
- **Alt:** 
- **Note:** Use Nanab Berry on Day+Fog for Pinsirite (0.42% → 0.79%/loop, +88%); Night+Fog dual spots ignore wild species, so no encounter berry is needed.

#### Chapter Raids

| Key | Mega Id | Stone | Weather | Node |
|---|---|---|---|---|
| glalitite | Mega Glalie (#73621) | Glalitite | Snow | Mt. Pyre Summit |

## Chapter Mega Raids

| Key | Mega Id | Base Id | Name | Stone | Chapter | Region | Place | Extra Weather Places | Weather | Trainer | Shiny Only | Drop Rate | Power | Hp Mult | Normal Hp | Shiny Hp | Has Intro Cutscene |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| pidgeotite | 70181 | 18 | Mega Pidgeot | Pidgeotite | 1 | Kanto | Kanto Route 1 | Kanto Route 2 | Gale |  | false | 0.03 | 1.138 | 7.56 | 25821 | 28347 | false |
| slowbronite | 70801 | 80 | Mega Slowbro | Slowbronite | 5 | Kanto | Kanto Routes 12–13 |  | Rain |  | false | 0.03 | 0.6 | 7.2 | 26730 | 29403 | false |
| gyaradosite | 71301 | 130 | Mega Gyarados | Gyaradosite | 21 | Johto | Lake of Rage |  | Storm |  | false | 0.03 | 0.419 | 5.07 | 18822 | 20704 | false |
| manectite | 73101 | 310 | Mega Manectric | Manectite | 34 | Hoenn | Hoenn Route 110 |  | Storm |  | false | 0.03 | 2.15 | 7.27 | 22491 | 24740 | false |
| altarianite | 73341 | 334 | Mega Altaria | Altarianite | 36 | Hoenn | Hoenn Route 114 |  | Gale |  | false | 0.03 | 0.82 | 5.2 | 16731 | 18404 | false |
| absolite | 73591 | 359 | Mega Absol | Absolite | 38 | Hoenn | Hoenn Route 120 |  | Storm |  | false | 0.03 | 0.575 | 10.35 | 30739 | 33813 | false |
| glalitite | 73621 | 362 | Mega Glalie | Glalitite | 39 | Hoenn | Mt. Pyre Summit |  | Snow |  | false | 0.03 | 0.635 | 10.21 | 34114 | 37525 | false |
| sharpedonite | 73191 | 319 | Mega Sharpedo | Sharpedonite | 40 | Hoenn | Hoenn Route 124 |  | Rain |  | false | 0.03 | 0.43 | 12.19 | 37712 | 41484 | false |
| abomasite | 74601 | 460 | Mega Abomasnow | Abomasite | 56 | Sinnoh | Sinnoh Route 216 | Sinnoh Route 217 | Blizzard |  | false | 0.03 | 0.5 | 14.68 | 52682 | 57951 | false |
| lucarionite | 74481 | 448 | Mega Lucario | Lucarionite | 90 | Kalos | Tower of Mastery |  | Any weather | Korrina | true | 1 | 0.42 | 10 |  | 34031 | false |

## Legendary Mega Raids

| Rotation Order | Preview Date | Foe Id | Base Id | Name | Base Name | Stone | Types | Base Types | Type Changed | Zone | Weather | Burst Key | Burst | Gem Main | Gem Sub | Hp Mult | Power | Hps |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 2027-01-26 | 71501 | 150 | Mega Mewtwo X | Mewtwo | Mewtwonite X | Psychic, Fighting | psychic | true | Cerulean Cave | Any weather | psystrike | Psystrike | psychic | fighting | 3.6 | 0.95 | 1: 14985 · 2: 17212 · 3: 19804 · 4: 22801 · 5: 26203 · Chroma: 28836 |
| 2 | 2027-02-02 | 73801 | 380 | Mega Latias | Latias | Latiasite | Dragon, Psychic | dragon, psychic | false | Southern Island | Breeze | mist-ball | Mist Ball | dragon | psychic | 4.5 | 0.83 | 1: 15693 · 2: 18073 · 3: 20756 · 4: 23895 · 5: 27489 · Chroma: 30223 |
| 3 | 2026-12-15 | 73821 | 382 | Primal Kyogre | Kyogre | Blue Orb | Water | water | false | Cave of Origin | Storm | origin-pulse | Origin Pulse | water | water | 4.5 | 0.71 | 1: 18022 · 2: 20705 · 3: 23844 · 4: 27438 · 5: 31539 · Chroma: 34678 |
| 4 | 2026-12-22 | 77191 | 719 | Mega Diancie | Diancie | Diancite | Rock, Fairy | rock, fairy | false | Reflection Cave | Any weather | diamond-storm | Diamond Storm | rock | fairy | 6 | 1.68 | 1: 16267 · 2: 18697 · 3: 21532 · 4: 24772 · 5: 28485 · Chroma: 31320 |
| 5 | 2026-12-29 | 71502 | 150 | Mega Mewtwo Y | Mewtwo | Mewtwonite Y | Psychic | psychic | false | Cerulean Cave | Any weather | psystrike | Psystrike | psychic | psychic | 4.5 | 0.75 | 1: 18731 · 2: 21515 · 3: 24755 · 4: 28501 · 5: 32754 · Chroma: 36045 |
| 6 | 2027-01-05 | 73841 | 384 | Mega Rayquaza | Rayquaza | Meteorite | Dragon, Flying | dragon, flying | false | Sky Pillar | Gale | dragon-ascent | Dragon Ascent | dragon | flying | 4.5 | 0.68 | 1: 18630 · 2: 21414 · 3: 24603 · 4: 28299 · 5: 32551 · Chroma: 35791 |
| 7 | 2027-01-12 | 73811 | 381 | Mega Latios | Latios | Latiosite | Dragon, Psychic | dragon, psychic | false | Southern Island | Breeze | luster-purge | Luster Purge | dragon | psychic | 4.5 | 0.87 | 1: 15693 · 2: 18073 · 3: 20756 · 4: 23895 · 5: 27489 · Chroma: 30223 |
| 8 | 2027-01-19 | 73831 | 383 | Primal Groudon | Groudon | Red Orb | Ground, Fire | ground | true | Cave of Origin | Sun | precipice-blades | Precipice Blades | ground | fire | 4.5 | 0.79 | 1: 18022 · 2: 20705 · 3: 23844 · 4: 27438 · 5: 31539 · Chroma: 34678 |

## Forms

**Kind: stone** (42)

| Id | Base Id | Tag | Kind | Stone Key | Rarity | Rarity Color | Base Rarity | Rarity Upgraded | Rank Gem Tier | Rank Gem | Name | Base Name | Base Types | Types | Type Changed | Base Stats | Stats | Stats Diff | Bst Base | Bst Mega | Bst Diff | Has Stat Drop | Dropped Stats | Moves Added | Moves Removed | Has Move Diff |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 70031 | 3 | M | stone | venusaurite | Rare | #a855f7 | rare | false | 2 | Rare Gem | Mega Venusaur | Venusaur | grass, poison | Grass, Poison | false | 80, 82, 83, 100, 100, 80 | 80, 100, 123, 122, 120, 80 | 0, 18, 40, 22, 20, 0 | 525 | 625 | 100 | false |  |  |  | false |
| 70061 | 6 | MX | stone | charizardite-x | Rare | #a855f7 | rare | false | 2 | Rare Gem | Mega Charizard X | Charizard | fire, flying | Fire, Dragon | true | 78, 84, 78, 109, 85, 100 | 78, 130, 111, 130, 85, 100 | 0, 46, 33, 21, 0, 0 | 534 | 634 | 100 | false |  | Key: flame-charge · Lv: 22 · Zh: Flame Charge · En: Flame Charge; Key: fire-fang · Lv: 35 · Zh: Fire Fang · En: Fire Fang; Key: dragon-claw · Lv: 48 · Zh: Dragon Claw · En: Dragon Claw; Key: dragon-rush · Lv: 69 · Zh: Dragon Rush · En: Dragon Rush; Key: flare-blitz · Lv: 85 · Zh: Flare Blitz · En: Flare Blitz; Key: outrage · Lv: 89 · Zh: Outrage · En: Outrage |  | true |
| 70062 | 6 | MY | stone | charizardite-y | Rare | #a855f7 | rare | false | 2 | Rare Gem | Mega Charizard Y | Charizard | fire, flying | Fire, Flying | false | 78, 84, 78, 109, 85, 100 | 78, 104, 78, 159, 115, 100 | 0, 20, 0, 50, 30, 0 | 534 | 634 | 100 | false |  |  |  | false |
| 70091 | 9 | M | stone | blastoisinite | Rare | #a855f7 | rare | false | 2 | Rare Gem | Mega Blastoise | Blastoise | water | Water | false | 79, 83, 100, 85, 105, 78 | 79, 103, 120, 135, 115, 78 | 0, 20, 20, 50, 10, 0 | 530 | 630 | 100 | false |  |  | Key: wave-crash · Zh: Wave Crash · En: Wave Crash | true |
| 70151 | 15 | M | stone | beedrillite | Uncommon | #3b82f6 | uncommon | false | 1 | Uncommon Gem | Mega Beedrill | Beedrill | bug, poison | Bug, Poison | false | 65, 90, 40, 45, 80, 75 | 65, 150, 40, 15, 80, 145 | 0, 60, 0, -30, 0, 70 | 395 | 495 | 100 | true | Key: spa · Diff: -30 |  | Key: venoshock · Zh: Venoshock · En: Venoshock | true |
| 70181 | 18 | M | stone | pidgeotite | Uncommon | #3b82f6 | uncommon | false | 1 | Uncommon Gem | Mega Pidgeot | Pidgeot | normal, flying | Normal, Flying | false | 83, 80, 75, 70, 70, 101 | 83, 80, 80, 135, 80, 121 | 0, 0, 5, 65, 10, 20 | 479 | 579 | 100 | false |  | Key: air-slash · Lv: 62 · Zh: Air Slash · En: Air Slash | Key: pluck · Zh: Pluck · En: Pluck; Key: take-down · Zh: Take Down · En: Take Down; Key: double-edge · Zh: Double-Edge · En: Double-Edge; Key: sky-attack · Zh: Sky Attack · En: Sky Attack | true |
| 70651 | 65 | M | stone | alakazite | Rare | #a855f7 | rare | false | 2 | Rare Gem | Mega Alakazam | Alakazam | psychic | Psychic | false | 55, 50, 45, 135, 95, 120 | 55, 50, 65, 175, 105, 150 | 0, 0, 20, 40, 10, 30 | 500 | 600 | 100 | false |  |  |  | false |
| 70801 | 80 | M | stone | slowbronite | Uncommon | #3b82f6 | uncommon | false | 1 | Uncommon Gem | Mega Slowbro | Slowbro | water, psychic | Water, Psychic | false | 95, 75, 110, 100, 80, 30 | 95, 75, 180, 130, 80, 30 | 0, 0, 70, 30, 0, 0 | 490 | 590 | 100 | false |  |  |  | false |
| 70941 | 94 | M | stone | gengarite | Rare | #a855f7 | rare | false | 2 | Rare Gem | Mega Gengar | Gengar | ghost, poison | Ghost, Poison | false | 60, 65, 60, 130, 75, 110 | 60, 65, 80, 170, 95, 130 | 0, 0, 20, 40, 20, 20 | 500 | 600 | 100 | false |  |  |  | false |
| 71151 | 115 | M | stone | kangaskhanite | Uncommon | #3b82f6 | uncommon | false | 1 | Uncommon Gem | Mega Kangaskhan | Kangaskhan | normal | Normal | false | 105, 95, 80, 40, 80, 90 | 105, 125, 100, 60, 100, 100 | 0, 30, 20, 20, 20, 10 | 490 | 590 | 100 | false |  |  |  | false |
| 71271 | 127 | M | stone | pinsirite | Rare | #a855f7 | rare | false | 2 | Rare Gem | Mega Pinsir | Pinsir | bug | Bug, Flying | true | 65, 125, 100, 55, 70, 85 | 65, 155, 120, 65, 90, 105 | 0, 30, 20, 10, 20, 20 | 500 | 600 | 100 | false |  | Key: wing-attack · Lv: 29 · Zh: Wing Attack · En: Wing Attack; Key: drill-peck · Lv: 47 · Zh: Drill Peck · En: Drill Peck; Key: brave-bird · Lv: 88 · Zh: Brave Bird · En: Brave Bird |  | true |
| 71301 | 130 | M | stone | gyaradosite | Rare | #a855f7 | rare | false | 2 | Rare Gem | Mega Gyarados | Gyarados | water, flying | Water, Dark | true | 95, 125, 79, 60, 100, 81 | 95, 155, 109, 70, 130, 81 | 0, 30, 30, 10, 30, 0 | 540 | 640 | 100 | false |  |  |  | false |
| 71421 | 142 | M | stone | aerodactylite | Rare | #a855f7 | rare | false | 2 | Rare Gem | Mega Aerodactyl | Aerodactyl | rock, flying | Rock, Flying | false | 80, 105, 65, 60, 75, 130 | 80, 135, 85, 70, 95, 150 | 0, 30, 20, 10, 20, 20 | 515 | 615 | 100 | false |  |  |  | false |
| 71811 | 181 | M | stone | ampharosite | Rare | #a855f7 | rare | false | 2 | Rare Gem | Mega Ampharos | Ampharos | electric | Electric, Dragon | true | 90, 75, 85, 115, 90, 55 | 90, 95, 105, 165, 110, 45 | 0, 20, 20, 50, 20, -10 | 510 | 610 | 100 | true | Key: spe · Diff: -10 | Key: dragon-breath · Lv: 46 · Zh: Dragon Breath · En: Dragon Breath |  | true |
| 72081 | 208 | M | stone | steelixite | Rare | #a855f7 | rare | false | 2 | Rare Gem | Mega Steelix | Steelix | steel, ground | Steel, Ground | false | 75, 85, 200, 55, 65, 30 | 75, 125, 230, 55, 95, 30 | 0, 40, 30, 0, 30, 0 | 510 | 610 | 100 | false |  |  |  | false |
| 72121 | 212 | M | stone | scizorite | Rare | #a855f7 | rare | false | 2 | Rare Gem | Mega Scizor | Scizor | bug, steel | Bug, Steel | false | 70, 130, 100, 55, 80, 65 | 70, 150, 140, 65, 100, 75 | 0, 20, 40, 10, 20, 10 | 500 | 600 | 100 | false |  |  |  | false |
| 72141 | 214 | M | stone | heracronite | Rare | #a855f7 | rare | false | 2 | Rare Gem | Mega Heracross | Heracross | bug, fighting | Bug, Fighting | false | 80, 125, 75, 40, 95, 85 | 80, 185, 115, 40, 105, 75 | 0, 60, 40, 0, 10, -10 | 500 | 600 | 100 | true | Key: spe · Diff: -10 |  |  | false |
| 72291 | 229 | M | stone | houndoominite | Rare | #a855f7 | rare | false | 2 | Rare Gem | Mega Houndoom | Houndoom | dark, fire | Dark, Fire | false | 75, 90, 50, 110, 80, 95 | 75, 90, 90, 140, 90, 115 | 0, 0, 40, 30, 10, 20 | 500 | 600 | 100 | false |  |  | Key: flame-charge · Zh: Flame Charge · En: Flame Charge; Key: lash-out · Zh: Lash Out · En: Lash Out | true |
| 72481 | 248 | M | stone | tyranitarite | Rare | #a855f7 | rare | false | 2 | Rare Gem | Mega Tyranitar | Tyranitar | rock, dark | Rock, Dark | false | 100, 134, 110, 95, 100, 61 | 100, 164, 150, 95, 120, 71 | 0, 30, 40, 0, 20, 10 | 600 | 700 | 100 | false |  |  |  | false |
| 72541 | 254 | M | stone | sceptilite | Rare | #a855f7 | rare | false | 2 | Rare Gem | Mega Sceptile | Sceptile | grass | Grass, Dragon | true | 70, 85, 65, 105, 85, 120 | 70, 110, 75, 145, 85, 145 | 0, 25, 10, 40, 0, 25 | 530 | 630 | 100 | false |  | Key: dragon-pulse · Lv: 56 · Zh: Dragon Pulse · En: Dragon Pulse; Key: draco-meteor · Lv: 83 · Zh: Draco Meteor · En: Draco Meteor |  | true |
| 72571 | 257 | M | stone | blazikenite | Rare | #a855f7 | rare | false | 2 | Rare Gem | Mega Blaziken | Blaziken | fire, fighting | Fire, Fighting | false | 80, 120, 70, 110, 70, 80 | 80, 160, 80, 130, 80, 100 | 0, 40, 10, 20, 10, 20 | 530 | 630 | 100 | false |  |  | Key: incinerate · Zh: Incinerate · En: Incinerate | true |
| 72601 | 260 | M | stone | swampertite | Rare | #a855f7 | rare | false | 2 | Rare Gem | Mega Swampert | Swampert | water, ground | Water, Ground | false | 100, 110, 90, 85, 90, 60 | 100, 150, 110, 95, 110, 70 | 0, 40, 20, 10, 20, 10 | 535 | 635 | 100 | false |  |  | Key: surf · Zh: Surf · En: Surf | true |
| 72821 | 282 | M | stone | gardevoirite | Rare | #a855f7 | rare | false | 2 | Rare Gem | Mega Gardevoir | Gardevoir | psychic, fairy | Psychic, Fairy | false | 68, 65, 65, 125, 115, 80 | 68, 85, 65, 165, 135, 100 | 0, 20, 0, 40, 20, 20 | 518 | 618 | 100 | false |  |  |  | false |
| 73021 | 302 | M | stone | sablenite | Uncommon | #3b82f6 | uncommon | false | 1 | Uncommon Gem | Mega Sableye | Sableye | dark, ghost | Dark, Ghost | false | 50, 75, 75, 65, 65, 50 | 50, 85, 125, 85, 115, 20 | 0, 10, 50, 20, 50, -30 | 380 | 480 | 100 | true | Key: spe · Diff: -30 | Key: shadow-ball · Lv: 73 · Zh: Shadow Ball · En: Shadow Ball |  | true |
| 73031 | 303 | M | stone | mawilite | Uncommon | #3b82f6 | uncommon | false | 1 | Uncommon Gem | Mega Mawile | Mawile | steel, fairy | Steel, Fairy | false | 50, 85, 85, 55, 55, 50 | 50, 105, 125, 55, 95, 50 | 0, 20, 40, 0, 40, 0 | 380 | 480 | 100 | false |  |  |  | false |
| 73061 | 306 | M | stone | aggronite | Rare | #a855f7 | rare | false | 2 | Rare Gem | Mega Aggron | Aggron | steel, rock | Steel | true | 70, 110, 180, 60, 60, 50 | 70, 140, 230, 60, 80, 50 | 0, 30, 50, 0, 20, 0 | 530 | 630 | 100 | false |  |  |  | false |
| 73081 | 308 | M | stone | medichamite | Uncommon | #3b82f6 | uncommon | false | 1 | Uncommon Gem | Mega Medicham | Medicham | fighting, psychic | Fighting, Psychic | false | 60, 60, 75, 60, 75, 80 | 60, 100, 85, 80, 85, 100 | 0, 40, 10, 20, 10, 20 | 410 | 510 | 100 | false |  |  | Key: psychic · Zh: Psychic · En: Psychic | true |
| 73101 | 310 | M | stone | manectite | Uncommon | #3b82f6 | uncommon | false | 1 | Uncommon Gem | Mega Manectric | Manectric | electric | Electric | false | 70, 75, 60, 105, 60, 105 | 70, 75, 80, 135, 80, 135 | 0, 0, 20, 30, 20, 30 | 475 | 575 | 100 | false |  |  |  | false |
| 73191 | 319 | M | stone | sharpedonite | Uncommon | #3b82f6 | uncommon | false | 1 | Uncommon Gem | Mega Sharpedo | Sharpedo | water, dark | Water, Dark | false | 70, 120, 40, 95, 40, 95 | 70, 140, 70, 110, 65, 105 | 0, 20, 30, 15, 25, 10 | 460 | 560 | 100 | false |  |  |  | false |
| 73231 | 323 | M | stone | cameruptite | Uncommon | #3b82f6 | uncommon | false | 1 | Uncommon Gem | Mega Camerupt | Camerupt | fire, ground | Fire, Ground | false | 70, 100, 70, 105, 75, 40 | 70, 120, 100, 145, 105, 20 | 0, 20, 30, 40, 30, -20 | 460 | 560 | 100 | true | Key: spe · Diff: -20 |  | Key: earthquake · Zh: Earthquake · En: Earthquake; Key: flare-blitz · Zh: Flare Blitz · En: Flare Blitz | true |
| 73341 | 334 | M | stone | altarianite | Uncommon | #3b82f6 | uncommon | false | 1 | Uncommon Gem | Mega Altaria | Altaria | dragon, flying | Dragon, Fairy | true | 75, 70, 90, 70, 105, 80 | 75, 110, 110, 110, 105, 80 | 0, 40, 20, 40, 0, 0 | 490 | 590 | 100 | false |  |  |  | false |
| 73541 | 354 | M | stone | banettite | Uncommon | #3b82f6 | uncommon | false | 1 | Uncommon Gem | Mega Banette | Banette | ghost | Ghost | false | 64, 115, 65, 83, 63, 65 | 64, 165, 75, 93, 83, 75 | 0, 50, 10, 10, 20, 10 | 455 | 555 | 100 | false |  |  | Key: hex · Zh: Hex · En: Hex | true |
| 73591 | 359 | M | stone | absolite | Uncommon | #3b82f6 | uncommon | false | 1 | Uncommon Gem | Mega Absol | Absol | dark | Dark | false | 65, 130, 60, 75, 60, 75 | 65, 150, 60, 115, 60, 115 | 0, 20, 0, 40, 0, 40 | 465 | 565 | 100 | false |  | Key: future-sight · Lv: 65 · Zh: Future Sight · En: Future Sight |  | true |
| 73621 | 362 | M | stone | glalitite | Uncommon | #3b82f6 | uncommon | false | 1 | Uncommon Gem | Mega Glalie | Glalie | ice | Ice | false | 80, 80, 80, 80, 80, 80 | 80, 120, 80, 120, 80, 100 | 0, 40, 0, 40, 0, 20 | 480 | 580 | 100 | false |  |  |  | false |
| 73731 | 373 | M | stone | salamencite | Rare | #a855f7 | rare | false | 2 | Rare Gem | Mega Salamence | Salamence | dragon, flying | Dragon, Flying | false | 95, 135, 80, 110, 80, 100 | 95, 145, 130, 120, 90, 120 | 0, 10, 50, 10, 10, 20 | 600 | 700 | 100 | false |  |  |  | false |
| 73761 | 376 | M | stone | metagrossite | Rare | #a855f7 | rare | false | 2 | Rare Gem | Mega Metagross | Metagross | steel, psychic | Steel, Psychic | false | 80, 135, 130, 95, 90, 70 | 80, 145, 150, 105, 110, 110 | 0, 10, 20, 10, 20, 40 | 600 | 700 | 100 | false |  | Key: future-sight · Lv: 87 · Zh: Future Sight · En: Future Sight |  | true |
| 74281 | 428 | M | stone | lopunnite | Uncommon | #3b82f6 | uncommon | false | 1 | Uncommon Gem | Mega Lopunny | Lopunny | normal | Normal, Fighting | true | 65, 76, 84, 54, 96, 105 | 65, 136, 94, 54, 96, 135 | 0, 60, 10, 0, 0, 30 | 480 | 580 | 100 | false |  | Key: drain-punch · Lv: 40 · Zh: Drain Punch · En: Drain Punch |  | true |
| 74451 | 445 | M | stone | garchompite | Rare | #a855f7 | rare | false | 2 | Rare Gem | Mega Garchomp | Garchomp | dragon, ground | Dragon, Ground | false | 108, 130, 95, 80, 85, 102 | 108, 170, 115, 120, 95, 92 | 0, 40, 20, 40, 10, -10 | 600 | 700 | 100 | true | Key: spe · Diff: -10 |  |  | false |
| 74481 | 448 | M | stone | lucarionite | Rare | #a855f7 | rare | false | 2 | Rare Gem | Mega Lucario | Lucario | fighting, steel | Fighting, Steel | false | 70, 110, 70, 115, 70, 90 | 70, 145, 88, 140, 70, 112 | 0, 35, 18, 25, 0, 22 | 525 | 625 | 100 | false |  |  |  | false |
| 74601 | 460 | M | stone | abomasite | Uncommon | #3b82f6 | uncommon | false | 1 | Uncommon Gem | Mega Abomasnow | Abomasnow | grass, ice | Grass, Ice | false | 90, 92, 75, 92, 85, 60 | 90, 132, 105, 132, 105, 30 | 0, 40, 30, 40, 20, -30 | 494 | 594 | 100 | true | Key: spe · Diff: -30 |  |  | false |
| 74751 | 475 | M | stone | galladite | Rare | #a855f7 | rare | false | 2 | Rare Gem | Mega Gallade | Gallade | psychic, fighting | Psychic, Fighting | false | 68, 125, 65, 65, 115, 80 | 68, 165, 95, 65, 115, 110 | 0, 40, 30, 0, 0, 30 | 518 | 618 | 100 | false |  | Key: feint · Lv: 20 · Zh: Feint · En: Feint; Key: fury-cutter · Lv: 25 · Zh: Fury Cutter · En: Fury Cutter; Key: false-swipe · Lv: 56 · Zh: False Swipe · En: False Swipe | Key: psychic · Zh: Psychic · En: Psychic; Key: psycho-cut · Zh: Psycho Cut · En: Psycho Cut; Key: future-sight · Zh: Future Sight · En: Future Sight | true |
| 75311 | 531 | M | stone | audinite | Rare | #a855f7 | rare | false | 2 | Rare Gem | Mega Audino | Audino | normal | Normal, Fairy | true | 103, 60, 86, 60, 86, 50 | 103, 60, 126, 80, 126, 50 | 0, 0, 40, 20, 40, 0 | 445 | 545 | 100 | false |  | Key: draining-kiss · Lv: 25 · Zh: Draining Kiss · En: Draining Kiss; Key: dazzling-gleam · Lv: 47 · Zh: Dazzling Gleam · En: Dazzling Gleam; Key: hyper-voice · Lv: 51 · Zh: Hyper Voice · En: Hyper Voice; Key: moonblast · Lv: 56 · Zh: Moonblast · En: Moonblast | Key: double-edge · Zh: Double-Edge · En: Double-Edge | true |

**Kind: legend** (8)

| Id | Base Id | Tag | Kind | Rarity | Rarity Color | Base Rarity | Rarity Upgraded | Rank Gem Tier | Rank Gem | Name | Base Name | Base Types | Types | Type Changed | Base Stats | Stats | Stats Diff | Bst Base | Bst Mega | Bst Diff | Has Stat Drop | Dropped Stats | Moves Added | Moves Removed | Has Move Diff |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 71501 | 150 | MX | legend | Supreme | #f5b84a | legendary | false | 4 | Supreme Gem | Mega Mewtwo X | Mewtwo | psychic | Psychic, Fighting | true | 106, 110, 90, 154, 90, 130 | 106, 190, 100, 154, 100, 130 | 0, 80, 10, 0, 10, 0 | 680 | 780 | 100 | false |  | Key: psycho-cut · Lv: 19 · Zh: Psycho Cut · En: Psycho Cut; Key: sky-uppercut · Lv: 41 · Zh: Sky Uppercut · En: Sky Uppercut; Key: close-combat · Lv: 85 · Zh: Close Combat · En: Close Combat | Key: psybeam · Zh: Psybeam · En: Psybeam; Key: psychic-noise · Zh: Psychic Noise · En: Psychic Noise; Key: psyshock · Zh: Psyshock · En: Psyshock | true |
| 71502 | 150 | MY | legend | Supreme | #f5b84a | legendary | false | 4 | Supreme Gem | Mega Mewtwo Y | Mewtwo | psychic | Psychic | false | 106, 110, 90, 154, 90, 130 | 106, 150, 70, 194, 120, 140 | 0, 40, -20, 40, 30, 10 | 680 | 780 | 100 | true | Key: def · Diff: -20 | Key: psycho-cut · Lv: 19 · Zh: Psycho Cut · En: Psycho Cut |  | true |
| 73801 | 380 | M | legend | Supreme | #f5b84a | legendary | false | 4 | Supreme Gem | Mega Latias | Latias | dragon, psychic | Dragon, Psychic | false | 80, 80, 90, 110, 130, 110 | 80, 100, 120, 140, 150, 110 | 0, 20, 30, 30, 20, 0 | 600 | 700 | 100 | false |  |  | Key: psycho-cut · Zh: Psycho Cut · En: Psycho Cut | true |
| 73811 | 381 | M | legend | Supreme | #f5b84a | legendary | false | 4 | Supreme Gem | Mega Latios | Latios | dragon, psychic | Dragon, Psychic | false | 80, 90, 80, 130, 110, 110 | 80, 130, 100, 160, 120, 110 | 0, 40, 20, 30, 10, 0 | 600 | 700 | 100 | false |  |  |  | false |
| 73821 | 382 | P | legend | Supreme | #f5b84a | legendary | false | 4 | Supreme Gem | Primal Kyogre | Kyogre | water | Water | false | 100, 100, 90, 150, 140, 90 | 100, 150, 90, 180, 160, 90 | 0, 50, 0, 30, 20, 0 | 670 | 770 | 100 | false |  | Key: aqua-tail · Lv: 14 · Zh: Aqua Tail · En: Aqua Tail |  | true |
| 73831 | 383 | P | legend | Supreme | #f5b84a | legendary | false | 4 | Supreme Gem | Primal Groudon | Groudon | ground | Ground, Fire | true | 100, 150, 140, 100, 90, 90 | 100, 180, 160, 150, 90, 90 | 0, 30, 20, 50, 0, 0 | 670 | 770 | 100 | false |  |  |  | false |
| 73841 | 384 | M | legend | Supreme | #f5b84a | legendary | false | 4 | Supreme Gem | Mega Rayquaza | Rayquaza | dragon, flying | Dragon, Flying | false | 105, 150, 90, 150, 90, 95 | 105, 180, 100, 180, 100, 115 | 0, 30, 10, 30, 10, 20 | 680 | 780 | 100 | false |  |  |  | false |
| 77191 | 719 | M | legend | Supreme | #f5b84a | legendary | false | 4 | Supreme Gem | Mega Diancie | Diancie | rock, fairy | Rock, Fairy | false | 50, 100, 150, 100, 150, 50 | 50, 160, 110, 160, 110, 110 | 0, 60, -40, 60, -40, 60 | 600 | 700 | 100 | true | Key: def · Diff: -40; Key: spd · Diff: -40 |  |  | false |

## Collection

### Frames

| Id | Name | Kind | Cond |
|---|---|---|---|
| mega | Mega Evolution Frame | Spinning Frame | Register 40 different Megas in Pokédex (out of 50; normal or shiny; reverting or releasing keeps progress) |
| megashiny | Shiny Mega Frame | Animated Frame | Register 40 different Shiny Megas in Pokédex (out of 50) |
| el-mega-raid-3 | Tuesday Legendary Mega Raid Frames (8) | Animated Frame | Clear Elite III for each of the 8 Legendary Mega Raid bosses to unlock its animated frame |

### Looks

| Id | Name | Mega Id | Mega |
|---|---|---|---|
| korrina | Korrina | 74481 | Mega Lucario |
| lysandre | Lysandre | 71301 | Mega Gyarados |
| mable | Mable | 72291 | Mega Houndoom |
| celosia | Celosia | 73101 | Mega Manectric |

### Cutscenes

| Foe Id | Name | Zone |
|---|---|---|
| 71501 | Mega Mewtwo X | Cerulean Cave |
| 73801 | Mega Latias | Southern Island |
| 73821 | Primal Kyogre | Cave of Origin |
| 77191 | Mega Diancie | Reflection Cave |
| 71502 | Mega Mewtwo Y | Cerulean Cave |
| 73841 | Mega Rayquaza | Sky Pillar |
| 73811 | Mega Latios | Southern Island |
| 73831 | Primal Groudon | Cave of Origin |

## Rank table

| Rank | Need | Cum | Mult | Xp |
|---|---|---|---|---|
| 1 | 1 | 1 | ×1.150 | ×1.50 |
| 2 | 2 | 3 | ×1.323 | ×2.25 |
| 3 | 3 | 6 | ×1.521 | ×3.38 |
| 4 | 4 | 10 | ×1.749 | ×5.06 |
| 5 | 5 | 15 | ×2.011 | ×7.59 |

## Legend tiers

| Tier | Zh | En | Tone |
|---|---|---|---|
| I | Directly obtain the regular form at Lv.100 | Direct Normal Lv.100 Form | brand |
| II | Primary-type Supreme Gem ×1 | Primary Supreme Gem ×1 | neutral |
| III | Exclusive animated frame | Animated Frame | purple |
| IV | Primary-type Supreme Gem ×1 | Primary Supreme Gem ×1 | neutral |
| V | Secondary-type Supreme Gem ×1 + unlocks ✦ | Secondary Supreme Gem ×1 + Unlock ✦ | ok |
| ✦ | Shiny capture at 1% (no pity) | 1% Shiny Catch (No Pity) | warn |
