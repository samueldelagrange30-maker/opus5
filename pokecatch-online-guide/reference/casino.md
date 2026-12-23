# Game Corner (Casino)

_Source: https://eeeeeeeedison.github.io/pokecatch-online-guide/en/reference/casino — game data version 0.6.311 (build 3d4b31f6fd). Offline Markdown copy generated from the site's data files; Chinese-only data translated with the site's own English dictionary._

> PokeCatch Online Game Corner: 32 regular prizes at six locations, Coin budgets and five shiny Pachinko tiers. Eligible drop 3,300 releases Alakazite. Only the second and fourth bottom slots pay out.

## Notes shown on the page

- Each Coin costs about ‹g› ₽ on average. Spending 1M yields about ‹c› Coins. Unspent Gold stays in your wallet.
- Pick the fastest bet that allows 200 spins. Even 200 spins can miss both the 7-7-7 and BAR jackpots.
- At ×10 and above, reels run 2–5 times faster and skip the Pikachu intro. For example, a budget of 150M Gold allows ×250.
- Pachinko costs 5 Coins/ball and never refunds Coins. Farm Coins in Slots (use Auto or click Spin mid-roll to stop reels).
- This covers one tier from zero. Claim the previous reward and unlock this tier first.
- Both counters start at zero with no extra pauses. Push the stone into slot 2 or 4 to win.
- 20,000 simulated runs per bet with 1M ₽ each. Zero payout means no Coins over the entire run.
- Check other sources first. If only an exchange is listed here, select the Pokémon to check evolution and other ways to get it.
- The unit cost is fixed. ×‹q› is fastest: ‹c› Coins per batch, ‹ms› ms between balls.
- Each tier has its own Coin target. Progress carries across regions. Each reward is granted automatically once. Extra Coins count toward the next tier only if it is already unlocked.
- Fully charged bumpers grant bonus Exp. Candy (S, M, XL and Big in rotation).
- Eligible drop ‹n› releases Alakazite from the center and resets the counter. To win it, push the stone into the second or fourth bottom slot from the left.
- Every ‹n›th drop triggers a regular sky prize and does not count toward Alakazite. With both counters at zero and no other pauses, the stone appears on drop ‹drops›, after spending ‹cost› Coins.
- Bottom slot widths from left to right: ‹widths›. The center slot pays nothing.
- Counting pauses while the stone is queued, airborne, on the tray or being awarded. If it falls into an empty slot or off the side, you win nothing. Counting restarts after ‹s› seconds.
- Color is decided at payout. If both colors are missing, the odds are 90% normal and 10% shiny. If you have one color, you get the other.
- Stones in use count as owned. Counting stops once you own both colors. Redemptions and Pachinko do not advance this counter.

## Data

### Coin Pusher

- **Cost:** 10
- **Sky Every:** 50
- **Bin Widths:** 24, 80, 64, 80, 24
- **Slot:** 2
- **Eligible Threshold:** 3300
- **Cooldown Ms:** 1400
- **Reset On:** display
- **Award On:** prizeSlot
- **Blocked States:** sky, bothOwned, board, air, queued, awarding, cooldown

#### Color Policy

- **Shiny First:** 0.1
- **Fill Missing:** true
- **Stop When Complete:** true

### Slots

- **Base Bet:** 2500
- **Lines:** 5
- **Total Combos:** 8000
- **Ev Coins Per Spin 1x:** 2.311
- **Sd Per Spin 1x:** 12.25
- **Hit Rate Pct:** 35.14
- **Gold Per Coin:** 1082
- **Coins Per 1MGold:** 924

#### Symbol Breakdown

| Key | Label | Pay | Prob Pct | Ev Contrib | Share Pct |
|---|---|---|---|---|---|
| 3x_seven | 7-7-7 (Jackpot) | 220 | 0.25 | 0.55 | 23.8 |
| 3x_bar | BAR-BAR-BAR (Grand) | 66 | 0.5 | 0.33 | 14.3 |
| 2x_berry | First 2 Razz Berry ×2 | 2 | 12.75 | 0.255 | 11 |
| 3x_pika | Pikachu ×3 | 15 | 1.69 | 0.253 | 11 |
| 3x_koki | Shellder ×3 | 8 | 3 | 0.24 | 10.4 |
| 3x_psy | Psyduck ×3 | 10 | 2.25 | 0.225 | 9.7 |
| 3x_magneti | Magnemite ×3 | 12 | 1.69 | 0.203 | 8.8 |
| 3x_berry | Razz Berry ×3 | 6 | 2.25 | 0.135 | 5.8 |
| 2x_koki | First 2 Shellder ×2 | 1 | 12 | 0.12 | 5.2 |

#### Budget Comparison

| Mult | Bet Gold | Speed Mult | Skip Intro | Spins Per 1M | Avg Coins | P 10Coins | P 50Coins | P 90Coins | Zero Pct | Safe Budget Wan |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 2500 | 1 | false | 400 | 943 | 651 | 904 | 1290 | 0 | 50 |
| 5 | 12500 | 1.5 | false | 80 | 943 | 465 | 735 | 1765 | 0 | 250 |
| 10 | 25000 | 2 | true | 40 | 943 | 370 | 670 | 1990 | 0 | 500 |
| 50 | 125000 | 3 | true | 8 | 942 | 100 | 550 | 1500 | 2.8 | 2500 |
| 100 | 250000 | 4 | true | 4 | 942 | 0 | 300 | 1700 | 17.2 | 5000 |
| 250 | 625000 | 5 | true | 1 | 562 | 0 | 0 | 1500 | 64 | 12500 |

### Prizes Summary

- **Total Count:** 32
- **Exclusive Count:** 0
- **Total All Coins:** 27982
- **Total All Est Gold:** 30275358
- **Total Exclusive Coins:** 0
- **Total Exclusive Est Gold:** 0
- **Kanto Achieve Coins:** 1372
- **Unova Achieve Coins:** 4250

### Casinos

#### Celadon Game Corner

- **Region:** Kanto
- **Name:** Celadon Game Corner
- **Badge:** Thunder
- **Has Achievement:** true
- **Total Coins:** 1372
- **Total Est Gold:** 1484447
- **Exclusive Coins:** 0

##### Prizes

| Id | Name | Level | Price | Est Gold | Tag | Tag Label | Alt Sources |
|---|---|---|---|---|---|---|---|
| 63 | Abra | 9 | 24 | 25967 | achieve | Achievement Only | Ch.2 Nugget Bridge, Ch.3 Route 5 |
| 35 | Clefairy | 8 | 48 | 51934 | achieve | Achievement Only | Ch.2 Mt. Moon, Ch.51 Mt. Coronet |
| 30 | Nidorina | 17 | 100 | 108196 | achieve | Achievement Only | Ch.5 Safari Zone, Ch.89 Route 11 |
| 147 | Dratini | 18 | 240 | 259670 | achieve | Achievement Only | Ch.24 Dragon's Den (Story Gift), Ch.5 Safari Zone |
| 123 | Scyther | 25 | 360 | 389505 | achieve | Achievement Only | Ch.5 Safari Zone, Ch.18 National Park |
| 137 | Porygon | 26 | 600 | 649175 | achieve | Achievement Only | Ch.52 Veilstone City (Story Gift), Celadon Game Corner (600 Coins) |

#### Goldenrod Game Corner

- **Region:** Johto
- **Name:** Goldenrod Game Corner
- **Badge:** Plain
- **Has Achievement:** false
- **Total Coins:** 4960
- **Total Est Gold:** 5366513
- **Exclusive Coins:** 0

##### Prizes

| Id | Name | Level | Price | Est Gold | Tag | Tag Label | Alt Sources |
|---|---|---|---|---|---|---|---|
| 63 | Abra | 10 | 80 | 86557 | wild | Wild Catchable (Skip) | Ch.2 Nugget Bridge, Ch.3 Route 5 |
| 23 | Ekans | 12 | 160 | 173113 | wild | Wild Catchable (Skip) | Ch.2 Route 4, Ch.3 Route 11 |
| 27 | Sandshrew | 12 | 160 | 173113 | wild | Wild Catchable (Skip) | Ch.2 Route 3, Ch.2 Route 4 |
| 104 | Cubone | 18 | 320 | 346227 | wild | Wild Catchable (Skip) | Ch.5 Pokémon Tower (Gift after defeating the ghost with the Silph Scope), Ch.5 Pokémon Tower |
| 202 | Wobbuffet | 20 | 640 | 692453 | wild | Wild Catchable (Skip) | Ch.39 Safari Zone, Ch.89 Reflection Cave |
| 147 | Dratini | 25 | 1200 | 1298350 | wild | Wild Catchable (Skip) | Ch.24 Dragon's Den (Story Gift), Ch.5 Safari Zone |
| 233 | Porygon2 | 30 | 2400 | 2596700 | wild | Wild Catchable (Skip) | Goldenrod Game Corner (2,400 Coins) |

#### Mauville Game Corner

- **Region:** Hoenn
- **Name:** Mauville Game Corner
- **Badge:** Dynamo
- **Has Achievement:** false
- **Total Coins:** 6000
- **Total Est Gold:** 6491750
- **Exclusive Coins:** 0

##### Prizes

| Id | Name | Level | Price | Est Gold | Tag | Tag Label | Alt Sources |
|---|---|---|---|---|---|---|---|
| 311 | Plusle | 25 | 250 | 270490 | wild | Wild Catchable (Skip) | Ch.34 Route 110, Ch.53 Trophy Garden |
| 312 | Minun | 25 | 250 | 270490 | wild | Wild Catchable (Skip) | Ch.34 Route 110, Ch.53 Trophy Garden |
| 352 | Kecleon | 27 | 500 | 540979 | wild | Wild Catchable (Skip) | Ch.53 Trophy Garden, Ch.87 Route 6 |
| 359 | Absol | 30 | 1000 | 1081958 | wild | Wild Catchable (Skip) | Ch.84 Route 13, Ch.84 Giant Chasm |
| 371 | Bagon | 30 | 1500 | 1622938 | wild | Wild Catchable (Skip) | Ch.36 Meteor Falls, Ch.88 Route 8 |
| 374 | Beldum | 32 | 2500 | 2704896 | wild | Wild Catchable (Skip) | Ch.40 Steven's House (Story Gift, requires Hoenn League), Mauville Game Corner (2,500 Coins) |

#### Veilstone Game Corner

- **Region:** Sinnoh
- **Name:** Veilstone Game Corner
- **Badge:** Cobble
- **Has Achievement:** false
- **Total Coins:** 6800
- **Total Est Gold:** 7357317
- **Exclusive Coins:** 0

##### Prizes

| Id | Name | Level | Price | Est Gold | Tag | Tag Label | Alt Sources |
|---|---|---|---|---|---|---|---|
| 417 | Pachirisu | 28 | 300 | 324588 | wild | Wild Catchable (Skip) | Ch.50 Floaroma Meadow, Ch.50 Route 205 (south) |
| 441 | Chatot | 28 | 300 | 324588 | wild | Wild Catchable (Skip) | Ch.90 Azure Bay, Veilstone Game Corner (300 Coins) |
| 436 | Bronzor | 30 | 1200 | 1298350 | wild | Wild Catchable (Skip) | Ch.51 Route 206, Ch.51 Wayward Cave |
| 447 | Riolu | 30 | 2000 | 2163917 | wild | Wild Catchable (Skip) | Ch.55 Iron Island (Story Egg Gift), Veilstone Game Corner (2,000 Coins) |
| 474 | Porygon-Z | 35 | 3000 | 3245875 | wild | Wild Catchable (Skip) | Veilstone Game Corner (3,000 Coins) |

#### Nimbasa Game Corner

- **Region:** Unova
- **Name:** Nimbasa Game Corner
- **Badge:** Bolt
- **Has Achievement:** true
- **Total Coins:** 4250
- **Total Est Gold:** 4598323
- **Exclusive Coins:** 0

##### Prizes

| Id | Name | Level | Price | Est Gold | Tag | Tag Label | Alt Sources |
|---|---|---|---|---|---|---|---|
| 572 | Minccino | 25 | 250 | 270490 | achieve | Achievement Only | Ch.72 Cold Storage, Nimbasa Game Corner (250 Coins) |
| 561 | Sigilyph | 30 | 500 | 540979 | achieve | Achievement Only | Ch.89 Route 10, Nimbasa Game Corner (500 Coins) |
| 556 | Maractus | 30 | 1000 | 1081958 | achieve | Achievement Only | Nimbasa Game Corner (1,000 Coins), Ch.102 Friend Safari (Daily rotation: Grass, Day) |
| 633 | Deino | 32 | 2500 | 2704896 | achieve | Achievement Only | Ch.77 Victory Road, Ch.96 Victory Road |

#### Lumiose Game Corner

- **Region:** Kalos
- **Name:** Lumiose Game Corner
- **Badge:** Voltage
- **Has Achievement:** false
- **Total Coins:** 4600
- **Total Est Gold:** 4977008
- **Exclusive Coins:** 0

##### Prizes

| Id | Name | Level | Price | Est Gold | Tag | Tag Label | Alt Sources |
|---|---|---|---|---|---|---|---|
| 702 | Dedenne | 40 | 300 | 324588 | wild | Wild Catchable (Skip) | Ch.89 Route 11, Lumiose Game Corner (300 Coins) |
| 133 | Eevee | 40 | 600 | 649175 | wild | Wild Catchable (Skip) | Ch.4 Celadon Mansion (Story Gift), Ch.17 Bill's House (Story Gift) |
| 707 | Klefki | 42 | 1200 | 1298350 | wild | Wild Catchable (Skip) | Lumiose Game Corner (1,200 Coins) |
| 704 | Goomy | 40 | 2500 | 2704896 | wild | Wild Catchable (Skip) | Ch.92 Route 14, Ch.95 Route 19 |

### Pachinko

- **Unlock Note:** Unlocked after clearing the Kanto League
- **Coins Per Ball:** 5
- **Side Pocket Gold:** 750
- **Center Pocket Reward:** Rare Candy ×1

#### Multipliers

| Qty | Cost | Interval Ms |
|---|---|---|
| 1 | 5 | 260 |
| 5 | 25 | 220 |
| 10 | 50 | 150 |
| 50 | 250 | 55 |
| 100 | 500 | 20 |

#### Shiny Pity

| At | Id | Name | Unlock | Unlock Region | Unlock Kind | Est Gold |
|---|---|---|---|---|---|---|
| 25000 | 137 | Porygon | Clear the Kanto League | kanto | league | 27048959 |
| 50000 | 233 | Porygon2 | Clear the Kanto League | kanto | league | 54097917 |
| 100000 | 474 | Porygon-Z | Reach Sinnoh | sinnoh | reach | 108195834 |
| 150000 | 556 | Maractus | Reach Unova | unova | reach | 162293752 |
| 200000 | 707 | Klefki | Reach Kalos | kalos | reach | 216391669 |

#### Hole Drops

| Tier | Items |
|---|---|
| Common (53.5%) | Exp. Candy S (19%), Oran Berry (17%), Pecha Berry (9%), Razz Berry (8.5%) |
| Uncommon (25.0%) | Exp. Candy M (10%), Pinap Berry (5%), Lansat Berry (5%), Sitrus Berry (5%) |
| Rare (16.0%) | Random Evolution Stone (4%), Golden Razz Berry (3%), Nanab Berry (3%), Enigma Berry (3%), Starf/Kelpsy Berry (3%) |
| Ultra Rare (5.5%) | Bluk Berry (2.5%), Starf Berry (1.5%), Rare Candy (1%), Exp. Candy XL (0.5%) |

## Slot multipliers

- 1
- 5
- 10
- 50
- 100
- 250

## Speed tiers

- **1:** 1
- **5:** 1.5
- **10:** 2
- **50:** 3
- **100:** 4
- **250:** 5
