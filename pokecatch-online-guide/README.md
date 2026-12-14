# PokeCatch Online Guide — full offline copy (English)

Offline Markdown copy of every English page of **eeeeeeeedison.github.io/pokecatch-online-guide/en/** (game data version 0.6.21, build f4cf2d402b, data generated 2026-12-09/10).

The site builds its pages in the browser from JSON data files, most of them written in Chinese. This copy was made from the site's public source repository (`eeeeeeeedison/pokecatch-online-guide`): each page's data was converted to Markdown, and names, moves, places and items were translated with the site's own English dictionary (3,800 terms, 660 moves, every Pokémon name). The free-text sentences that the dictionary does not cover were translated by hand: about 90 one-off sentences plus about 35 rules for repeated phrasings (see `scripts/manual.mjs`). The explanatory English text that each page shows is listed under "Notes shown on the page".

## Home

- [Home](home.md): daily Shiny raid archive, Friend Safari daily rotation and pools, Chapter Mega Raid schedule

## Team Guides

- [Progression](guide/progression-teams.md): recommended teams for all 102 chapters and every starter/fossil setup, split by region ([Kanto](guide/progression-teams/kanto.md) · [Johto](guide/progression-teams/johto.md) · [Hoenn](guide/progression-teams/hoenn.md) · [Sinnoh](guide/progression-teams/sinnoh.md) · [Unova](guide/progression-teams/unova.md) · [Kalos](guide/progression-teams/kalos.md))
- [Zero-to-All Legendary Route](guide/legendary-route.md)
- [Elite Challenges](guide/legendary-challenges/README.md): 67 legendary bosses (Normal + Elite I–V), 6 leagues, 8 Legendary Mega Raids and 10 Chapter Mega Raids
- [Pokéblock Boss](guide/bloc-boss.md)
- [Underground](guide/underground.md)
- [Candy Factory](guide/candy-factory.md)
- [World Boss](guide/world-boss.md)
- [AFK Farming](guide/farming.md) (hidden from the site menu, but the page exists)

## Priority & Growth

- [Growth Route](guide/growth-route.md)
- [Shiny & Rank Priority](guide/shiny-rank-priority.md)
- [Shiny Priority](guide/shiny-priority.md) · [Taste Priority](guide/taste-priority.md) · [Rank Priority](guide/rank-priority.md) (hidden from the site menu)
- [Type Tier List](guide/type-tier-list.md) (hidden from the site menu)

## Reference

- [Pokédex](reference/pokedex.md): all 908 entries (forms included) with stats, locations, evolutions, top moves and recommended taste
- [Honey Tree](reference/honey-tree.md): full daily location schedule (2026–2030) and encounter pool
- [Mega Evolution](reference/mega.md)
- [Game Corner (Casino)](reference/casino.md)
- [Secrets & Puzzles](reference/secrets.md)
- [Evolutions & Special Forms](reference/evolutions.md)
- [Legendary & Mythical Obtaining Guide](reference/legendary-obtaining.md)

## Other folders

- [`raw-data/`](raw-data/): all 40 original JSON data files used by the site, unmodified
- [`scripts/`](scripts/): the converters that produced this copy (`pages.mjs` for the site, `legendary-challenges.mjs` for Elite Challenges). Rerun them on a fresh clone of the source repository to update this copy.

## Limits

- Interactive features (filters, sorting, search, team copy buttons, box filters) are not reproduced: every option is written out in full instead.
- Date-based widgets are written out as full tables: the Honey Tree and the Friend Safari are calculated from the date, and the Daily Shiny Raids come from the raid archive.
- Pages other than Elite Challenges, Progression, Pokédex, Secrets and Honey Tree use a generic layout. Every data field is shown, but table headers are the data's raw field names (for example "Rb" = rainbow blocks, "Got" = blocks obtained).
- The Chinese-only page "Core Pokémon pools" (`/guide/core-pokemon-pools`) has no English version and is not included.
