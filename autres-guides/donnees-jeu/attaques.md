# Attaques — puissance, précision, effets

_Données extraites du jeu v0.6.292 (build 34d9d7d808, 2026-12-21) via [nukoahgnay/pokecatch-sim](https://github.com/nukoahgnay/pokecatch-sim) (licence MIT). Mise en forme française : 2026-12-22. Noms français : [marvery-kj/pcg-sim](https://github.com/marvery-kj/pcg-sim) (licence MIT)._

Le jeu choisit seul l’attaque la plus utile parmi celles apprises. Particularités du moteur :

- **Puissance remplacée** : certaines attaques à puissance variable ont une valeur fixe dans le jeu (colonne « Puissance jeu »).
- **Attaques signature** renforcées : Frappe Psy 130, Aéroblast 150, Feu Sacré 160, Onde Originelle 160, Hurle-Temps 140, Spatio-Rift 140, Vortex Magma 140, Ball’Brume 130, Lumi-Éclat 130, Lame Ointe 130, Lame Sainte 130.
- **Jamais utilisées** par le moteur : Destruction, Explosion, Dévorêve, Abîme, Guillotine, Empal’Korne, Riposte, Ronflement, Dernier Recours, Mitra-Poing, Bluff, Éructation, Synchropeine, Upper Hand.
- **Coups multiples** : 2 à 5 coups avec les probabilités 35 %, 35 %, 15 %, 15 % (2, 3, 4, 5 coups).
- Coup critique : 4,2 % de chance, dégâts ×1,5.

## Normal (174)

| Attaque | Clé | Catégorie | Puissance | Puissance jeu | Précision | Effet | Notes |
|---|---|---|---|---|---|---|---|
| Devenir Dieu | `become-god` | Physique | 999 |  | 100 |  |  |
| Explosion | `explosion` | Physique | 250 |  | 100 |  | jamais utilisée |
| Destruction | `self-destruct` | Physique | 200 |  | 100 |  | jamais utilisée |
| Giga Impact | `giga-impact` | Physique | 150 | 90 | 90 |  |  |
| Ultralaser | `hyper-beam` | Spéciale | 150 | 90 | 90 |  |  |
| Bang Sonique | `boomburst` | Spéciale | 140 |  | 100 |  |  |
| Dernier Recours | `last-resort` | Physique | 140 |  | 100 |  | jamais utilisée |
| Coud’Krâne | `skull-bash` | Physique | 130 |  | 100 |  |  |
| Damoclès | `double-edge` | Physique | 120 |  | 100 |  |  |
| Mania | `thrash` | Physique | 120 |  | 100 |  |  |
| Peignée | `head-charge` | Physique | 120 |  | 100 |  |  |
| Techno-Buster | `techno-blast` | Spéciale | 120 |  | 100 |  |  |
| Ultimawashi | `mega-kick` | Physique | 120 |  | 75 |  |  |
| Bombe Œuf | `egg-bomb` | Physique | 100 |  | 75 |  |  |
| Hyperceuse | `hyper-drill` | Physique | 100 |  | 100 |  |  |
| Jugement | `judgment` | Spéciale | 100 |  | 100 |  |  |
| Brouhaha | `uproar` | Spéciale | 90 |  | 100 |  |  |
| Bélier | `take-down` | Physique | 90 |  | 85 |  |  |
| Escalade | `rock-climb` | Physique | 90 |  | 85 | Confusion 20 % |  |
| Mégaphone | `hyper-voice` | Spéciale | 90 |  | 100 |  |  |
| Taurogne | `raging-bull` | Physique | 90 |  | 100 |  |  |
| Plaquage | `body-slam` | Physique | 85 |  | 100 | Paralysie 30 % |  |
| Coupe-Vent | `razor-wind` | Spéciale | 80 |  | 100 |  |  |
| Croc de Mort | `hyper-fang` | Physique | 80 |  | 90 |  |  |
| Force | `strength` | Physique | 80 |  | 100 |  |  |
| Souplesse | `slam` | Physique | 80 |  | 75 |  |  |
| Triplattaque | `tri-attack` | Spéciale | 80 |  | 100 | Brûlure, gel ou paralysie 20 % |  |
| Téra Explosion | `tera-blast` | Spéciale | 80 |  | 100 |  |  |
| Ultimapoing | `mega-punch` | Physique | 80 |  | 85 |  |  |
| Vitesse Extrême | `extreme-speed` | Physique | 80 |  | 100 |  |  |
| Chant Antique | `relic-song` | Spéciale | 75 |  | 100 | Sommeil 10 % |  |
| Éclate Griffe | `crush-claw` | Physique | 75 |  | 95 |  |  |
| Attrition | `chip-away` | Physique | 70 |  | 100 |  |  |
| Coup d’Boule | `headbutt` | Physique | 70 |  | 100 |  |  |
| Façade | `facade` | Physique | 70 |  | 100 |  |  |
| Force Cachée | `secret-power` | Physique | 70 |  | 100 |  |  |
| Stimulant | `smelling-salts` | Physique | 70 |  | 100 |  |  |
| Tranche | `slash` | Physique | 70 |  | 100 |  |  |
| Uppercut | `dizzy-punch` | Physique | 70 |  | 100 | Confusion 20 % |  |
| Vengeance | `retaliate` | Physique | 70 |  | 100 |  |  |
| Koud’Korne | `horn-attack` | Physique | 65 |  | 100 |  |  |
| Écrasement | `stomp` | Physique | 65 |  | 100 |  |  |
| Chant Canon | `round` | Spéciale | 60 |  | 100 |  |  |
| Implore | `covet` | Physique | 60 |  | 100 |  |  |
| Météores | `swift` | Spéciale | 60 |  | 100 |  |  |
| Puissance Cachée | `hidden-power` | Spéciale | 60 |  | 100 |  |  |
| Force Poigne | `vice-grip` | Physique | 55 |  | 100 |  |  |
| Ball’Météo | `weather-ball` | Spéciale | 50 |  | 100 |  |  |
| Coupe | `cut` | Physique | 50 |  | 95 |  |  |
| Lutte | `struggle` | Physique | 50 |  | 100 |  |  |
| Ronflement | `snore` | Spéciale | 50 |  | 100 |  | jamais utilisée |
| Tour Rapide | `rapid-spin` | Physique | 50 |  | 100 |  |  |
| Bluff | `fake-out` | Physique | 40 |  | 100 |  | jamais utilisée |
| Charge | `tackle` | Physique | 40 |  | 100 |  |  |
| Faux-Chage | `false-swipe` | Physique | 40 |  | 100 |  |  |
| Griffe | `scratch` | Physique | 40 |  | 100 |  |  |
| Jackpot | `pay-day` | Physique | 40 |  | 100 |  |  |
| Vive-Attaque | `quick-attack` | Physique | 40 |  | 100 |  |  |
| Écho | `echoed-voice` | Spéciale | 40 |  | 100 |  |  |
| Écras’Face | `pound` | Physique | 40 |  | 100 |  |  |
| Coup Double | `double-hit` | Physique | 35 |  | 90 |  | 2 coups |
| Ruse | `feint` | Physique | 30 |  | 100 |  |  |
| Plumo-Queue | `tail-slap` | Physique | 25 |  | 85 |  | 2 à 5 coups |
| Frénésie | `rage` | Physique | 20 |  | 100 |  |  |
| Picanon | `spike-cannon` | Physique | 20 |  | 100 |  | 2 à 5 coups |
| Combo-Griffe | `fury-swipes` | Physique | 18 |  | 80 |  | 2 à 5 coups |
| Poing Comète | `comet-punch` | Physique | 18 |  | 85 |  | 2 à 5 coups |
| Furie | `fury-attack` | Physique | 15 |  | 85 |  | 2 à 5 coups |
| Ligotage | `wrap` | Physique | 15 |  | 90 |  |  |
| Pilonnage | `barrage` | Physique | 15 |  | 85 |  | 2 à 5 coups |
| Torgnoles | `double-slap` | Physique | 15 |  | 85 |  | 2 à 5 coups |
| Étreinte | `bind` | Physique | 15 |  | 85 |  |  |
| Constriction | `constrict` | Physique | 10 |  | 100 |  |  |
| Abri | `protect` | Statut | — |  | 100 |  |  |
| Acupression | `acupressure` | Statut | — |  | 100 |  |  |
| Affilage | `laser-focus` | Statut | — |  | 100 |  |  |
| Affûtage | `sharpen` | Statut | — |  | 100 |  |  |
| Air Veinard | `lucky-chant` | Statut | — |  | 100 |  |  |
| Après Vous | `after-you` | Statut | — |  | 100 |  |  |
| Armure | `harden` | Statut | — |  | 100 |  |  |
| Assistance | `assist` | Statut | — |  | 100 |  |  |
| Atout | `trump-card` | Spéciale | — |  | 100 |  |  |
| Attraction | `attract` | Statut | — |  | 100 |  |  |
| Aurore | `morning-sun` | Statut | — |  | 100 |  |  |
| Avale | `swallow` | Statut | — |  | 100 |  |  |
| Balance | `pain-split` | Statut | — |  | 100 |  |  |
| Barrage | `block` | Statut | — |  | 100 |  |  |
| Berceuse | `sing` | Statut | — |  | 55 | Sommeil 55 % |  |
| Blabla Dodo | `sleep-talk` | Statut | — |  | 100 |  |  |
| Boost | `psych-up` | Statut | — |  | 100 |  |  |
| Boul’Armure | `defense-curl` | Statut | — |  | 100 |  |  |
| Brouillard | `smokescreen` | Statut | — |  | 100 |  |  |
| Bâillement | `yawn` | Statut | — |  | 100 |  |  |
| Cadeau | `present` | Physique | — | 40 | 90 |  |  |
| Camaraderie | `play-nice` | Statut | — |  | 100 |  |  |
| Camouflage | `camouflage` | Statut | — |  | 100 |  |  |
| Chatouille | `tickle` | Statut | — |  | 100 |  |  |
| Clairvoyance | `foresight` | Statut | — |  | 100 |  |  |
| Clonage | `substitute` | Statut | — |  | 100 |  |  |
| Cognobidon | `belly-drum` | Statut | — |  | 100 |  |  |
| Confidence | `confide` | Statut | — |  | 100 |  |  |
| Conversion | `conversion` | Statut | — |  | 100 |  |  |
| Conversion 2 | `conversion-2` | Statut | — |  | 100 |  |  |
| Copie | `mimic` | Statut | — |  | 100 |  |  |
| Copie-Type | `reflect-type` | Statut | — |  | 100 |  |  |
| Coup d’Main | `helping-hand` | Statut | — |  | 100 |  |  |
| Croc Fatal | `super-fang` | Physique | — | 60 | 90 |  |  |
| Croissance | `growth` | Statut | — |  | 100 |  |  |
| Cyclone | `whirlwind` | Statut | — |  | 100 |  |  |
| Danse Folle | `teeter-dance` | Statut | — |  | 100 |  |  |
| Danse Lames | `swords-dance` | Statut | — |  | 100 |  |  |
| Don Naturel | `natural-gift` | Physique | — |  | 100 |  |  |
| Doux Parfum | `sweet-scent` | Statut | — |  | 100 |  |  |
| E-Coque | `soft-boiled` | Statut | — |  | 100 |  |  |
| Effort | `endeavor` | Physique | — |  | 100 |  |  |
| Empal’Korne | `horn-drill` | Physique | — |  | 30 |  | jamais utilisée |
| Encore | `encore` | Statut | — |  | 100 |  |  |
| Entrave | `disable` | Statut | — |  | 100 |  |  |
| Essorage | `wring-out` | Spéciale | — |  | 100 |  |  |
| Exuviation | `shell-smash` | Statut | — |  | 100 |  |  |
| Flair | `odor-sleuth` | Statut | — |  | 100 |  |  |
| Flash | `flash` | Statut | — |  | 100 |  |  |
| Force Nature | `nature-power` | Statut | — |  | 100 |  |  |
| Frustration | `frustration` | Physique | — |  | 100 |  |  |
| Gigotage | `flail` | Physique | — | 40 | 100 |  |  |
| Glas de Soin | `heal-bell` | Statut | — |  | 100 |  |  |
| Gribouille | `sketch` | Statut | — |  | 100 |  |  |
| Grimace | `scary-face` | Statut | — |  | 100 |  |  |
| Grincement | `screech` | Statut | — |  | 85 |  |  |
| Grobisou | `lovely-kiss` | Statut | — |  | 75 | Sommeil 75 % |  |
| Grondement | `howl` | Statut | — |  | 100 |  |  |
| Groz’Yeux | `leer` | Statut | — |  | 100 |  |  |
| Guillotine | `guillotine` | Physique | — |  | 30 |  | jamais utilisée |
| Hurlement | `roar` | Statut | — |  | 100 |  |  |
| Lait à Boire | `milk-drink` | Statut | — |  | 100 |  |  |
| Larme à l’Œil | `tearful-look` | Statut | — |  | 100 |  |  |
| Lilliput | `minimize` | Statut | — |  | 100 |  |  |
| Lire-Esprit | `mind-reader` | Statut | — |  | 100 |  |  |
| Mimi-Queue | `tail-whip` | Statut | — |  | 100 |  |  |
| Moi d’Abord | `me-first` | Statut | — |  | 100 |  |  |
| Morphing | `transform` | Statut | — |  | 100 |  |  |
| Métronome | `metronome` | Statut | — |  | 100 |  |  |
| Par Ici | `follow-me` | Statut | — |  | 100 |  |  |
| Paresse | `slack-off` | Statut | — |  | 100 |  |  |
| Passe-Cadeau | `bestow` | Statut | — |  | 100 |  |  |
| Patience | `bide` | Physique | — |  | 100 |  |  |
| Photocopie | `copycat` | Statut | — |  | 100 |  |  |
| Presse | `crush-grip` | Physique | — | 100 | 100 |  |  |
| Puissance | `focus-energy` | Statut | — |  | 100 |  |  |
| Rayon Simple | `simple-beam` | Statut | — |  | 100 |  |  |
| Recyclage | `recycle` | Statut | — |  | 100 |  |  |
| Reflet | `double-team` | Statut | — |  | 100 |  |  |
| Regard Médusant | `glare` | Statut | — |  | 100 | Paralysie 75 % |  |
| Regard Noir | `mean-look` | Statut | — |  | 100 |  |  |
| Relais | `baton-pass` | Statut | — |  | 100 |  |  |
| Relâche | `spit-up` | Spéciale | — |  | 100 |  |  |
| Rengorgement | `work-up` | Statut | — |  | 100 |  |  |
| Requiem | `perish-song` | Statut | — |  | 100 |  |  |
| Retour | `return` | Physique | — |  | 100 |  |  |
| Rugissement | `growl` | Statut | — |  | 100 |  |  |
| Rune Protect | `safeguard` | Statut | — |  | 100 |  |  |
| Râle Mâle | `noble-roar` | Statut | — |  | 100 |  |  |
| Régénération | `refresh` | Statut | — |  | 100 |  |  |
| Soin | `recover` | Statut | — |  | 100 |  |  |
| Sonic Boom | `sonic-boom` | Spéciale | — | 40 | 90 |  |  |
| Stockage | `stockpile` | Statut | — |  | 100 |  |  |
| Séduction | `captivate` | Statut | — |  | 100 |  |  |
| Ten-Danse | `entrainment` | Statut | — |  | 100 |  |  |
| Trempette | `splash` | Statut | — |  | 100 |  |  |
| Ténacité | `endure` | Statut | — |  | 100 |  |  |
| Ultrason | `supersonic` | Statut | — |  | 55 | Confusion 55 % |  |
| Vantardise | `swagger` | Statut | — |  | 85 |  |  |
| Verrouillage | `lock-on` | Statut | — |  | 100 |  |  |
| Vœu | `wish` | Statut | — |  | 100 |  |  |

## Feu (34)

| Attaque | Clé | Catégorie | Puissance | Puissance jeu | Précision | Effet | Notes |
|---|---|---|---|---|---|---|---|
| Coup Victoire | `v-create` | Physique | 180 |  | 95 |  |  |
| Éruption | `eruption` | Spéciale | 150 |  | 100 |  |  |
| Flamme Bleue | `blue-flare` | Spéciale | 130 | 140 | 85 | Brûlure 20 % |  |
| Surchauffe | `overheat` | Spéciale | 130 |  | 90 |  |  |
| Boutefeu | `flare-blitz` | Physique | 120 |  | 100 | Brûlure 10 % |  |
| Grand Courroux | `raging-fury` | Physique | 120 |  | 100 |  |  |
| Techno-Buster | `techno-blast-fire` | Spéciale | 120 |  | 100 |  |  |
| Déflagration | `fire-blast` | Spéciale | 110 |  | 85 | Brûlure 10 % |  |
| Feu Sacré | `sacred-fire` | Physique | 100 | 160 | 95 | Brûlure 50 % |  |
| Feu d’Enfer | `inferno` | Spéciale | 100 |  | 50 | Brûlure 100 % |  |
| Flamme Croix | `fusion-flare` | Spéciale | 100 |  | 100 |  |  |
| Incendie | `searing-shot` | Spéciale | 100 |  | 100 | Brûlure 30 % |  |
| Jugement | `judgment-fire` | Spéciale | 100 |  | 100 |  |  |
| Vortex Magma | `magma-storm` | Spéciale | 100 | 140 | 75 |  |  |
| Canicule | `heat-wave` | Spéciale | 95 |  | 90 | Brûlure 10 % |  |
| Lance-Flammes | `flamethrower` | Spéciale | 90 |  | 100 | Brûlure 10 % |  |
| Pied Brûleur | `blaze-kick` | Physique | 85 |  | 90 | Brûlure 10 % |  |
| Aire de Feu | `fire-pledge` | Spéciale | 80 |  | 100 |  |  |
| Fouet de Feu | `fire-lash` | Physique | 80 |  | 100 |  |  |
| Ébullilave | `lava-plume` | Spéciale | 80 |  | 100 | Brûlure 30 % |  |
| Feu Ensorcelé | `mystical-fire` | Spéciale | 75 |  | 100 |  |  |
| Indignition | `temper-flare` | Physique | 75 |  | 100 |  |  |
| Poing Feu | `fire-punch` | Physique | 75 |  | 100 | Brûlure 10 % |  |
| Feu Envieux | `burning-jealousy` | Spéciale | 70 |  | 100 |  |  |
| Rebondifeu | `flame-burst` | Spéciale | 70 |  | 100 |  |  |
| Crocs Feu | `fire-fang` | Physique | 65 |  | 95 | Brûlure 10 % |  |
| Calcination | `incinerate` | Spéciale | 60 |  | 100 |  |  |
| Roue de Feu | `flame-wheel` | Physique | 60 |  | 100 | Brûlure 10 % |  |
| Nitrocharge | `flame-charge` | Physique | 50 |  | 100 |  |  |
| Flammèche | `ember` | Spéciale | 40 |  | 100 | Brûlure 10 % |  |
| Danse Flammes | `fire-spin` | Spéciale | 35 |  | 85 |  |  |
| Feu Follet | `will-o-wisp` | Statut | — |  | 85 | Brûlure 85 % |  |
| Tacle Feu | `heat-crash` | Physique | — |  | 100 |  |  |
| Zénith | `sunny-day` | Statut | — |  | 100 |  |  |

## Eau (34)

| Attaque | Clé | Catégorie | Puissance | Puissance jeu | Précision | Effet | Notes |
|---|---|---|---|---|---|---|---|
| Giclédo | `water-spout` | Spéciale | 150 |  | 100 |  |  |
| Aquatacle | `wave-crash` | Physique | 120 |  | 100 |  |  |
| Techno-Buster | `techno-blast-water` | Spéciale | 120 |  | 100 |  |  |
| Hydrocanon | `hydro-pump` | Spéciale | 110 |  | 80 |  |  |
| Jet de Vapeur | `steam-eruption` | Spéciale | 110 |  | 95 | Brûlure 30 % |  |
| Onde Originelle | `origin-pulse` | Spéciale | 110 | 160 | 85 |  |  |
| Jugement | `judgment-water` | Spéciale | 100 |  | 100 |  |  |
| Pince-Masse | `crabhammer` | Physique | 100 |  | 90 |  |  |
| Hydro-Queue | `aqua-tail` | Physique | 90 |  | 90 |  |  |
| Ocroupi | `muddy-water` | Spéciale | 90 |  | 85 |  |  |
| Surf | `surf` | Spéciale | 90 |  | 100 |  |  |
| Aqua-Brèche | `liquidation` | Physique | 85 |  | 100 |  |  |
| Cascade | `waterfall` | Physique | 80 |  | 100 |  |  |
| Plongée | `dive` | Physique | 80 |  | 100 |  |  |
| Ébullition | `scald` | Spéciale | 80 |  | 100 | Brûlure 30 % |  |
| Coqui-Lame | `razor-shell` | Physique | 75 |  | 95 |  |  |
| Bulles d’O | `bubble-beam` | Spéciale | 65 |  | 100 |  |  |
| Octazooka | `octazooka` | Spéciale | 65 |  | 85 |  |  |
| Saumure | `brine` | Spéciale | 65 |  | 100 |  |  |
| Eau Revoir | `flip-turn` | Physique | 60 |  | 100 |  |  |
| Vibraqua | `water-pulse` | Spéciale | 60 |  | 100 | Confusion 20 % |  |
| Douche Froide | `chilling-water` | Spéciale | 50 |  | 100 |  |  |
| Aqua-Jet | `aqua-jet` | Physique | 40 |  | 100 |  |  |
| Pistolet à O | `water-gun` | Spéciale | 40 |  | 100 |  |  |
| Écume | `bubble` | Spéciale | 40 |  | 100 |  |  |
| Claquoir | `clamp` | Physique | 35 |  | 85 |  |  |
| Siphon | `whirlpool` | Spéciale | 35 |  | 85 |  |  |
| Sheauriken | `water-shuriken` | Spéciale | 15 |  | 100 |  | 2 à 5 coups |
| Anneau Hydro | `aqua-ring` | Statut | — |  | 100 |  |  |
| Danse Pluie | `rain-dance` | Statut | — |  | 100 |  |  |
| Détrempage | `soak` | Statut | — |  | 100 |  |  |
| Fontaine de Vie | `life-dew` | Statut | — |  | 100 |  |  |
| Repli | `withdraw` | Statut | — |  | 100 |  |  |
| Tourniquet | `water-sport` | Statut | — |  | 100 |  |  |

## Plante (42)

| Attaque | Clé | Catégorie | Puissance | Puissance jeu | Précision | Effet | Notes |
|---|---|---|---|---|---|---|---|
| Tempête Verte | `leaf-storm` | Spéciale | 130 |  | 90 |  |  |
| Lame Solaire | `solar-blade` | Physique | 125 |  | 100 |  |  |
| Danse Fleurs | `petal-dance` | Spéciale | 120 |  | 100 |  |  |
| Fulmigraine | `seed-flare` | Spéciale | 120 |  | 85 |  |  |
| Lance-Soleil | `solar-beam` | Spéciale | 120 |  | 100 |  |  |
| Martobois | `wood-hammer` | Physique | 120 |  | 100 |  |  |
| Mégafouet | `power-whip` | Physique | 120 |  | 85 |  |  |
| Jugement | `judgment-grass` | Spéciale | 100 |  | 100 |  |  |
| Lame Feuille | `leaf-blade` | Physique | 90 |  | 100 |  |  |
| Tempête Florale | `petal-blizzard` | Physique | 90 |  | 100 |  |  |
| Éco-Sphère | `energy-ball` | Spéciale | 90 |  | 100 |  |  |
| Aire d’Herbe | `grass-pledge` | Spéciale | 80 |  | 100 |  |  |
| Canon Graine | `seed-bomb` | Physique | 80 |  | 100 |  |  |
| Encornebois | `horn-leech` | Physique | 75 |  | 100 |  |  |
| Giga-Sangsue | `giga-drain` | Spéciale | 75 |  | 100 |  |  |
| Phytomixeur | `leaf-tornado` | Spéciale | 65 |  | 90 |  |  |
| Feuille Magik | `magical-leaf` | Spéciale | 60 |  | 100 |  |  |
| Poing Dard | `needle-arm` | Physique | 60 |  | 100 |  |  |
| Gliss’Herbe | `grassy-glide` | Physique | 55 |  | 100 |  |  |
| Tranch’Herbe | `razor-leaf` | Physique | 55 |  | 95 |  |  |
| Désherbaffe | `trailblaze` | Physique | 50 |  | 100 |  |  |
| Fouet Lianes | `vine-whip` | Physique | 45 |  | 100 |  |  |
| Feuillage | `leafage` | Physique | 40 |  | 100 |  |  |
| Méga-Sangsue | `mega-drain` | Spéciale | 40 |  | 100 |  |  |
| Tapotige | `branch-poke` | Physique | 40 |  | 100 |  |  |
| Balle Graine | `bullet-seed` | Physique | 25 |  | 100 |  | 2 à 5 coups |
| Vole-Vie | `absorb` | Spéciale | 20 |  | 100 |  |  |
| Aromathérapie | `aromatherapy` | Statut | — |  | 100 |  |  |
| Champ Herbu | `grassy-terrain` | Statut | — |  | 100 |  |  |
| Cotogarde | `cotton-guard` | Statut | — |  | 100 |  |  |
| Maléfice Sylvain | `forests-curse` | Statut | — |  | 100 |  |  |
| Nœud Herbe | `grass-knot` | Spéciale | — | 60 | 100 |  |  |
| Para-Spore | `stun-spore` | Statut | — |  | 75 | Paralysie 75 % |  |
| Pico-Défense | `spiky-shield` | Statut | — |  | 100 |  |  |
| Poudre Dodo | `sleep-powder` | Statut | — |  | 75 | Sommeil 75 % |  |
| Racines | `ingrain` | Statut | — |  | 100 |  |  |
| Siffl’Herbe | `grass-whistle` | Statut | — |  | 55 |  |  |
| Soucigraine | `worry-seed` | Statut | — |  | 100 |  |  |
| Spore | `spore` | Statut | — |  | 100 | Sommeil 100 % |  |
| Spore Coton | `cotton-spore` | Statut | — |  | 100 |  |  |
| Synthèse | `synthesis` | Statut | — |  | 100 |  |  |
| Vampigraine | `leech-seed` | Statut | — |  | 90 |  |  |

## Électrik (30)

| Attaque | Clé | Catégorie | Puissance | Puissance jeu | Précision | Effet | Notes |
|---|---|---|---|---|---|---|---|
| Charge Foudre | `bolt-strike` | Physique | 130 |  | 85 | Paralysie 20 % |  |
| Techno-Buster | `techno-blast-electric` | Spéciale | 120 |  | 100 |  |  |
| Élecanon | `zap-cannon` | Spéciale | 120 |  | 50 | Paralysie 100 % |  |
| Fatal-Foudre | `thunder` | Spéciale | 110 |  | 70 | Paralysie 30 % |  |
| Jugement | `judgment-electric` | Spéciale | 100 |  | 100 |  |  |
| Typhon Fulgurant | `wildbolt-storm` | Spéciale | 100 |  | 80 | Paralysie 20 % |  |
| Volt Assaut | `supercell-slam` | Physique | 100 |  | 95 |  |  |
| Éclair Croix | `fusion-bolt` | Physique | 100 |  | 100 |  |  |
| Tonnerre | `thunderbolt` | Spéciale | 90 |  | 100 | Paralysie 10 % |  |
| Éclair Fou | `wild-charge` | Physique | 90 |  | 100 |  |  |
| Coup d’Jus | `discharge` | Spéciale | 80 |  | 100 | Paralysie 30 % |  |
| Poing Éclair | `thunder-punch` | Physique | 75 |  | 100 | Paralysie 10 % |  |
| Change Éclair | `volt-switch` | Spéciale | 70 |  | 100 |  |  |
| Crocs Éclair | `thunder-fang` | Physique | 65 |  | 95 | Paralysie 10 % |  |
| Parabocharge | `parabolic-charge` | Spéciale | 65 |  | 100 |  |  |
| Étincelle | `spark` | Physique | 65 |  | 100 | Paralysie 30 % |  |
| Onde de Choc | `shock-wave` | Spéciale | 60 |  | 100 |  |  |
| Toile Élek | `electroweb` | Spéciale | 55 |  | 95 |  |  |
| Rayon Chargé | `charge-beam` | Spéciale | 50 |  | 90 |  |  |
| Éclair | `thunder-shock` | Spéciale | 40 |  | 100 | Paralysie 10 % |  |
| Frotte-Frimousse | `nuzzle` | Physique | 20 |  | 100 | Paralysie 100 % |  |
| Boule Élek | `electro-ball` | Spéciale | — | 60 | 100 |  |  |
| Cage Éclair | `thunder-wave` | Statut | — |  | 90 | Paralysie 100 % |  |
| Champ Électrifié | `electric-terrain` | Statut | — |  | 100 |  |  |
| Chargeur | `charge` | Statut | — |  | 100 |  |  |
| Déluge Plasmique | `ion-deluge` | Statut | — |  | 100 |  |  |
| Magné-Contrôle | `magnetic-flux` | Statut | — |  | 100 |  |  |
| Ondes Étranges | `eerie-impulse` | Statut | — |  | 100 |  |  |
| Vol Magnétik | `magnet-rise` | Statut | — |  | 100 |  |  |
| Électrisation | `electrify` | Statut | — |  | 100 |  |  |

## Glace (26)

| Attaque | Clé | Catégorie | Puissance | Puissance jeu | Précision | Effet | Notes |
|---|---|---|---|---|---|---|---|
| Feu Glacé | `ice-burn` | Spéciale | 140 |  | 90 | Brûlure 30 % |  |
| Éclair Gelé | `freeze-shock` | Physique | 140 |  | 90 | Paralysie 30 % |  |
| Techno-Buster | `techno-blast-ice` | Spéciale | 120 |  | 100 |  |  |
| Blizzard | `blizzard` | Spéciale | 110 |  | 70 | Gel 10 % |  |
| Jugement | `judgment-ice` | Spéciale | 100 |  | 100 |  |  |
| Laser Glace | `ice-beam` | Spéciale | 90 |  | 100 | Gel 10 % |  |
| Chute Glace | `icicle-crash` | Physique | 85 |  | 90 |  |  |
| Cryo-Pirouette | `ice-spinner` | Physique | 80 |  | 100 |  |  |
| Poing Glace | `ice-punch` | Physique | 75 |  | 100 | Gel 10 % |  |
| Lyophilisation | `freeze-dry` | Spéciale | 70 |  | 100 | Gel 10 % |  |
| Crocs Givre | `ice-fang` | Physique | 65 |  | 95 | Gel 10 % |  |
| Onde Boréale | `aurora-beam` | Spéciale | 65 |  | 100 |  |  |
| Ère Glaciaire | `glaciate` | Spéciale | 65 |  | 95 |  |  |
| Avalanche | `avalanche` | Physique | 60 |  | 100 |  |  |
| Souffle Glacé | `frost-breath` | Spéciale | 60 |  | 90 |  |  |
| Vent Glace | `icy-wind` | Spéciale | 55 |  | 95 |  |  |
| Poudreuse | `powder-snow` | Spéciale | 40 |  | 100 | Gel 10 % |  |
| Éclats Glace | `ice-shard` | Physique | 40 |  | 100 |  |  |
| Stalactite | `icicle-spear` | Physique | 25 |  | 100 |  | 2 à 5 coups |
| Triple Axel | `triple-axel` | Physique | 20 |  | 90 |  | 20/40/60 coups |
| Brume | `mist` | Statut | — |  | 100 |  |  |
| Buée Noire | `haze` | Statut | — |  | 100 |  |  |
| Chute de Neige | `snowscape` | Statut | — |  | 100 |  |  |
| Glaciation | `sheer-cold` | Spéciale | — |  | 30 |  |  |
| Grêle | `hail` | Statut | — |  | 100 |  |  |
| Voile Aurore | `aurora-veil` | Statut | — |  | 100 |  |  |

## Combat (44)

| Attaque | Clé | Catégorie | Puissance | Puissance jeu | Précision | Effet | Notes |
|---|---|---|---|---|---|---|---|
| Mitra-Poing | `focus-punch` | Physique | 150 |  | 100 |  | jamais utilisée |
| Pied Voltige | `high-jump-kick` | Physique | 130 |  | 90 |  |  |
| Close Combat | `close-combat` | Physique | 120 |  | 100 |  |  |
| Exploforce | `focus-blast` | Spéciale | 120 |  | 70 |  |  |
| Surpuissance | `superpower` | Physique | 120 |  | 100 |  |  |
| Talon-Marteau | `axe-kick` | Physique | 120 |  | 90 | Confusion 30 % |  |
| Coup Croix | `cross-chop` | Physique | 100 |  | 80 |  |  |
| Dynamo-Poing | `dynamic-punch` | Physique | 100 |  | 50 | Confusion 100 % |  |
| Flying Press | `flying-press` | Physique | 100 |  | 95 |  |  |
| Jugement | `judgment-fighting` | Spéciale | 100 |  | 100 |  |  |
| Marto-Poing | `hammer-arm` | Physique | 100 |  | 90 |  |  |
| Pied Sauté | `jump-kick` | Physique | 100 |  | 95 |  |  |
| Lame Sainte | `sacred-sword` | Physique | 90 | 130 | 100 |  |  |
| Lame Ointe | `secret-sword` | Spéciale | 85 | 130 | 100 |  |  |
| Stratopercut | `sky-uppercut` | Physique | 85 |  | 90 |  |  |
| Aurasphère | `aura-sphere` | Spéciale | 80 |  | 100 |  |  |
| Big Splash | `body-press` | Physique | 80 |  | 100 |  |  |
| Sacrifice | `submission` | Physique | 80 |  | 80 |  |  |
| Casse-Brique | `brick-break` | Physique | 75 |  | 100 |  |  |
| Vampi-Poing | `drain-punch` | Physique | 75 |  | 100 |  |  |
| Corps Perdu | `vital-throw` | Physique | 70 |  | 100 |  |  |
| Réveil Forcé | `wake-up-slap` | Physique | 70 |  | 100 |  |  |
| Balayette | `low-sweep` | Physique | 65 |  | 100 |  |  |
| Forte-Paume | `force-palm` | Physique | 60 |  | 100 | Paralysie 30 % |  |
| Projection | `circle-throw` | Physique | 60 |  | 90 |  |  |
| Vendetta | `revenge` | Physique | 60 |  | 100 |  |  |
| Yama Arashi | `storm-throw` | Physique | 60 |  | 100 |  |  |
| Poing Karaté | `karate-chop` | Physique | 50 |  | 100 |  |  |
| Mach Punch | `mach-punch` | Physique | 40 |  | 100 |  |  |
| Onde Vide | `vacuum-wave` | Spéciale | 40 |  | 100 |  |  |
| Poing Boost | `power-up-punch` | Physique | 40 |  | 100 |  |  |
| Éclate-Roc | `rock-smash` | Physique | 40 |  | 100 |  |  |
| Double Pied | `double-kick` | Physique | 30 |  | 100 |  | 2 coups |
| Cogne | `arm-thrust` | Physique | 15 |  | 100 |  | 2 à 5 coups |
| Triple Pied | `triple-kick` | Physique | 10 |  | 90 |  | 10/20/30 coups |
| Balayage | `low-kick` | Physique | — | 60 | 100 |  |  |
| Contre | `reversal` | Physique | — | 40 | 100 |  |  |
| Détection | `detect` | Statut | — |  | 100 |  |  |
| Frappe Atlas | `seismic-toss` | Physique | — | 60 | 100 |  |  |
| Gonflette | `bulk-up` | Statut | — |  | 100 |  |  |
| Prévention | `quick-guard` | Statut | — |  | 100 |  |  |
| Riposte | `counter` | Physique | — |  | 100 |  | jamais utilisée |
| Tatamigaeshi | `mat-block` | Statut | — |  | 100 |  |  |
| Tout ou Rien | `final-gambit` | Spéciale | — |  | 100 |  |  |

## Poison (25)

| Attaque | Clé | Catégorie | Puissance | Puissance jeu | Précision | Effet | Notes |
|---|---|---|---|---|---|---|---|
| Détricanon | `gunk-shot` | Physique | 120 |  | 80 | Poison 30 % |  |
| Éructation | `belch` | Spéciale | 120 |  | 90 |  | jamais utilisée |
| Jugement | `judgment-poison` | Spéciale | 100 |  | 100 |  |  |
| Cradovague | `sludge-wave` | Spéciale | 95 |  | 100 | Poison 10 % |  |
| Bombe Beurk | `sludge-bomb` | Spéciale | 90 |  | 100 | Poison 30 % |  |
| Direct Toxik | `poison-jab` | Physique | 80 |  | 100 | Poison 30 % |  |
| Poison Croix | `cross-poison` | Physique | 70 |  | 100 | Poison 10 % |  |
| Choc Venin | `venoshock` | Spéciale | 65 |  | 100 |  |  |
| Détritus | `sludge` | Spéciale | 65 |  | 100 | Poison 30 % |  |
| Bain de Smog | `clear-smog` | Spéciale | 50 |  | 100 |  |  |
| Crochet Venin | `poison-fang` | Physique | 50 |  | 100 | Poison 50 % |  |
| Queue-Poison | `poison-tail` | Physique | 50 |  | 100 | Poison 10 % |  |
| Acide | `acid` | Spéciale | 40 |  | 100 |  |  |
| Bombe Acide | `acid-spray` | Spéciale | 40 |  | 100 |  |  |
| Purédpois | `smog` | Spéciale | 30 |  | 70 | Poison 40 % |  |
| Dard-Venin | `poison-sting` | Physique | 15 |  | 100 | Poison 30 % |  |
| Acidarmure | `acid-armor` | Statut | — |  | 100 |  |  |
| Enroulement | `coil` | Statut | — |  | 100 |  |  |
| Fil Toxique | `toxic-thread` | Statut | — |  | 100 |  |  |
| Gaz Toxik | `poison-gas` | Statut | — |  | 90 | Poison 55 % |  |
| Pics Toxik | `toxic-spikes` | Statut | — |  | 100 |  |  |
| Piège de Venin | `venom-drench` | Statut | — |  | 100 |  |  |
| Poudre Toxik | `poison-powder` | Statut | — |  | 75 | Poison 75 % |  |
| Suc Digestif | `gastro-acid` | Statut | — |  | 100 |  |  |
| Toxik | `toxic` | Statut | — |  | 90 | Poison 90 % |  |

## Sol (27)

| Attaque | Clé | Catégorie | Puissance | Puissance jeu | Précision | Effet | Notes |
|---|---|---|---|---|---|---|---|
| Assaut Frontal | `headlong-rush` | Physique | 120 |  | 100 |  |  |
| Lame Pangéenne | `precipice-blades` | Physique | 120 |  | 85 |  |  |
| Jugement | `judgment-ground` | Spéciale | 100 |  | 100 |  |  |
| Séisme | `earthquake` | Physique | 100 |  | 100 |  |  |
| Typhon Pyrosable | `sandsear-storm` | Spéciale | 100 |  | 80 | Brûlure 20 % |  |
| Cavalerie Lourde | `high-horsepower` | Physique | 95 |  | 95 |  |  |
| Force Chtonienne | `lands-wrath` | Physique | 90 |  | 100 |  |  |
| Myria-Flèches | `thousand-arrows` | Physique | 90 |  | 100 |  |  |
| Myria-Vagues | `thousand-waves` | Physique | 90 |  | 100 |  |  |
| Telluriforce | `earth-power` | Spéciale | 90 |  | 100 |  |  |
| Tunnel | `dig` | Physique | 80 |  | 100 |  |  |
| Tunnelier | `drill-run` | Physique | 80 |  | 95 |  |  |
| Trépignement | `stomping-tantrum` | Physique | 75 |  | 100 |  |  |
| Sable Ardent | `scorching-sands` | Spéciale | 70 |  | 100 | Brûlure 30 % |  |
| Boue-Bombe | `mud-bomb` | Spéciale | 65 |  | 85 |  |  |
| Massd’Os | `bone-club` | Physique | 65 |  | 85 |  |  |
| Piétisol | `bulldoze` | Physique | 60 |  | 100 |  |  |
| Tir de Boue | `mud-shot` | Spéciale | 55 |  | 95 |  |  |
| Osmerang | `bonemerang` | Physique | 50 |  | 90 |  | 2 coups |
| Tourbi-Sable | `sand-tomb` | Physique | 35 |  | 85 |  |  |
| Charge Os | `bone-rush` | Physique | 25 |  | 90 |  | 2 à 5 coups |
| Coud’Boue | `mud-slap` | Spéciale | 20 |  | 100 |  |  |
| Abîme | `fissure` | Physique | — |  | 30 |  | jamais utilisée |
| Ampleur | `magnitude` | Physique | — | 70 | 100 |  |  |
| Jet de Sable | `sand-attack` | Statut | — |  | 100 |  |  |
| Lance-Boue | `mud-sport` | Statut | — |  | 100 |  |  |
| Picots | `spikes` | Statut | — |  | 100 |  |  |

## Vol (27)

| Attaque | Clé | Catégorie | Puissance | Puissance jeu | Précision | Effet | Notes |
|---|---|---|---|---|---|---|---|
| Piqué | `sky-attack` | Physique | 140 |  | 90 |  |  |
| Draco-Ascension | `dragon-ascent` | Physique | 120 |  | 100 |  |  |
| Rapace | `brave-bird` | Physique | 120 |  | 100 |  |  |
| Vent Violent | `hurricane` | Spéciale | 110 |  | 70 | Confusion 30 % |  |
| Aéroblast | `aeroblast` | Spéciale | 100 | 150 | 95 |  |  |
| Jugement | `judgment-flying` | Spéciale | 100 |  | 100 |  |  |
| Typhon Hivernal | `bleakwind-storm` | Spéciale | 100 |  | 80 |  |  |
| Vol | `fly` | Physique | 90 |  | 95 |  |  |
| Rebond | `bounce` | Physique | 85 |  | 85 | Paralysie 30 % |  |
| Bec Vrille | `drill-peck` | Physique | 80 |  | 100 |  |  |
| Mort’Ailes | `oblivion-wing` | Spéciale | 80 |  | 100 |  |  |
| Lame d’Air | `air-slash` | Spéciale | 75 |  | 95 |  |  |
| Babil | `chatter` | Spéciale | 65 |  | 100 | Confusion 100 % |  |
| Aéropique | `aerial-ace` | Physique | 60 |  | 100 |  |  |
| Chute Libre | `sky-drop` | Physique | 60 |  | 100 |  |  |
| Cru-Ailes | `wing-attack` | Physique | 60 |  | 100 |  |  |
| Picore | `pluck` | Physique | 60 |  | 100 |  |  |
| Tranch’Air | `air-cutter` | Spéciale | 60 |  | 95 |  |  |
| Acrobatie | `acrobatics` | Physique | 55 |  | 100 |  |  |
| Double Volée | `dual-wingbeat` | Physique | 40 |  | 90 |  | 2 coups |
| Tornade | `gust` | Spéciale | 40 |  | 100 |  |  |
| Picpic | `peck` | Physique | 35 |  | 100 |  |  |
| Anti-Brume | `defog` | Statut | — |  | 100 |  |  |
| Atterrissage | `roost` | Statut | — |  | 100 |  |  |
| Danse Plumes | `feather-dance` | Statut | — |  | 100 |  |  |
| Mimique | `mirror-move` | Statut | — |  | 100 |  |  |
| Vent Arrière | `tailwind` | Statut | — |  | 100 |  |  |

## Psy (62)

| Attaque | Clé | Catégorie | Puissance | Puissance jeu | Précision | Effet | Notes |
|---|---|---|---|---|---|---|---|
| Psycho-Boost | `psycho-boost` | Spéciale | 140 |  | 90 |  |  |
| Prescience | `future-sight` | Spéciale | 120 |  | 100 |  |  |
| Synchropeine | `synchronoise` | Spéciale | 120 |  | 100 |  | jamais utilisée |
| Dévorêve | `dream-eater` | Spéciale | 100 |  | 100 |  | jamais utilisée |
| Frappe Psy | `psystrike` | Spéciale | 100 | 130 | 100 |  |  |
| Jugement | `judgment-psychic` | Spéciale | 100 |  | 100 |  |  |
| Ball’Brume | `mist-ball` | Spéciale | 95 | 130 | 100 |  |  |
| Lumi-Éclat | `luster-purge` | Spéciale | 95 | 130 | 100 |  |  |
| Psyko | `psychic` | Spéciale | 90 |  | 100 |  |  |
| Psycho-Croc | `psychic-fangs` | Physique | 85 |  | 100 |  |  |
| Choc Psy | `psyshock` | Spéciale | 80 |  | 100 |  |  |
| Extrasenseur | `extrasensory` | Spéciale | 80 |  | 100 |  |  |
| Psykoud’Boul | `zen-headbutt` | Physique | 80 |  | 90 |  |  |
| TrouDimensionnel | `hyperspace-hole` | Spéciale | 80 |  | 100 |  |  |
| Vaste Pouvoir | `expanding-force` | Spéciale | 80 |  | 100 |  |  |
| Dissonance Psy | `psychic-noise` | Spéciale | 75 |  | 100 |  |  |
| Coupe Psycho | `psycho-cut` | Physique | 70 |  | 100 |  |  |
| Force Mystique | `mystical-power` | Spéciale | 70 |  | 90 |  |  |
| Rafale Psy | `psybeam` | Spéciale | 65 |  | 100 | Confusion 10 % |  |
| Crève-Cœur | `heart-stamp` | Physique | 60 |  | 100 |  |  |
| Choc Mental | `confusion` | Spéciale | 50 |  | 100 | Confusion 10 % |  |
| Double Laser | `twin-beam` | Spéciale | 40 |  | 100 |  | 2 coups |
| Force Ajoutée | `stored-power` | Spéciale | 20 |  | 100 |  |  |
| Amnésie | `amnesia` | Statut | — |  | 100 |  |  |
| Anti-Soin | `heal-block` | Statut | — |  | 100 |  |  |
| Astuce Force | `power-trick` | Statut | — |  | 100 |  |  |
| Bouclier | `barrier` | Statut | — |  | 100 |  |  |
| Danse Lune | `lunar-dance` | Statut | — |  | 100 |  |  |
| Distorsion | `trick-room` | Statut | — |  | 100 |  |  |
| Extravaillance | `take-heart` | Statut | — |  | 100 |  |  |
| Force Cosmique | `cosmic-power` | Statut | — |  | 100 |  |  |
| Gravité | `gravity` | Statut | — |  | 100 |  |  |
| Hypnose | `hypnosis` | Statut | — |  | 60 | Sommeil 60 % |  |
| Hâte | `agility` | Statut | — |  | 100 |  |  |
| Imitation | `role-play` | Statut | — |  | 100 |  |  |
| Interversion | `ally-switch` | Statut | — |  | 100 |  |  |
| Lévikinésie | `telekinesis` | Statut | — |  | 100 |  |  |
| Mur Lumière | `light-screen` | Statut | — |  | 100 |  |  |
| Partage Force | `power-split` | Statut | — |  | 100 |  |  |
| Partage Garde | `guard-split` | Statut | — |  | 100 |  |  |
| Permucœur | `heart-swap` | Statut | — |  | 100 |  |  |
| Permuforce | `power-swap` | Statut | — |  | 100 |  |  |
| Permugarde | `guard-swap` | Statut | — |  | 100 |  |  |
| Plénitude | `calm-mind` | Statut | — |  | 100 |  |  |
| Possessif | `imprison` | Statut | — |  | 100 |  |  |
| Prière Lunaire | `lunar-blessing` | Statut | — |  | 100 |  |  |
| Protection | `reflect` | Statut | — |  | 100 |  |  |
| Reflet Magik | `magic-coat` | Statut | — |  | 100 |  |  |
| Repos | `rest` | Statut | — |  | 100 |  |  |
| Tour de Magie | `trick` | Statut | — |  | 100 |  |  |
| Télékinésie | `kinesis` | Statut | — |  | 80 |  |  |
| Téléport | `teleport` | Statut | — |  | 100 |  |  |
| Vague Psy | `psywave` | Spéciale | — | 50 | 100 |  |  |
| Vibra Soin | `heal-pulse` | Statut | — |  | 100 |  |  |
| Voile Miroir | `mirror-coat` | Spéciale | — |  | 100 |  |  |
| Vœu Soin | `healing-wish` | Statut | — |  | 100 |  |  |
| Yoga | `meditate` | Statut | — |  | 100 |  |  |
| Zone Magique | `magic-room` | Statut | — |  | 100 |  |  |
| Zone Étrange | `wonder-room` | Statut | — |  | 100 |  |  |
| Échange | `skill-swap` | Statut | — |  | 100 |  |  |
| Échange Psy | `psycho-shift` | Statut | — |  | 100 |  |  |
| Œil Miracle | `miracle-eye` | Statut | — |  | 100 |  |  |

## Insecte (29)

| Attaque | Clé | Catégorie | Puissance | Puissance jeu | Précision | Effet | Notes |
|---|---|---|---|---|---|---|---|
| Mégacorne | `megahorn` | Physique | 120 |  | 85 |  |  |
| Jugement | `judgment-bug` | Spéciale | 100 |  | 100 |  |  |
| Appel Attaque | `attack-order` | Physique | 90 |  | 100 |  |  |
| Bourdon | `bug-buzz` | Spéciale | 90 |  | 100 |  |  |
| Furie-Bond | `lunge` | Physique | 80 |  | 100 |  |  |
| Plaie Croix | `x-scissor` | Physique | 80 |  | 100 |  |  |
| Vampirisme | `leech-life` | Physique | 80 |  | 100 |  |  |
| Rayon Signal | `signal-beam` | Spéciale | 75 |  | 100 | Confusion 10 % |  |
| Demi-Tour | `u-turn` | Physique | 70 |  | 100 |  |  |
| Ravage Rampant | `skitter-smack` | Physique | 70 |  | 90 |  |  |
| Bulldoboule | `steamroller` | Physique | 65 |  | 100 |  |  |
| Piqûre | `bug-bite` | Physique | 60 |  | 100 |  |  |
| Vent Argenté | `silver-wind` | Spéciale | 60 |  | 100 |  |  |
| Bond | `pounce` | Physique | 50 |  | 100 |  |  |
| Dard Mortel | `fell-stinger` | Physique | 50 |  | 100 |  |  |
| Survinsecte | `struggle-bug` | Spéciale | 50 |  | 100 |  |  |
| Taillade | `fury-cutter` | Physique | 40 |  | 95 |  |  |
| Dard-Nuée | `pin-missile` | Physique | 25 |  | 95 |  | 2 à 5 coups |
| Double Dard | `twineedle` | Physique | 25 |  | 100 | Poison 20 % | 2 coups |
| Harcèlement | `infestation` | Spéciale | 20 |  | 100 |  |  |
| Appel Défense | `defend-order` | Statut | — |  | 100 |  |  |
| Appel Soins | `heal-order` | Statut | — |  | 100 |  |  |
| Lumi-Queue | `tail-glow` | Statut | — |  | 100 |  |  |
| Nuée de Poudre | `powder` | Statut | — |  | 100 |  |  |
| Papillodanse | `quiver-dance` | Statut | — |  | 100 |  |  |
| Poudre Fureur | `rage-powder` | Statut | — |  | 100 |  |  |
| Sécrétion | `string-shot` | Statut | — |  | 95 |  |  |
| Toile | `spider-web` | Statut | — |  | 100 |  |  |
| Toile Gluante | `sticky-web` | Statut | — |  | 100 |  |  |

## Roche (18)

| Attaque | Clé | Catégorie | Puissance | Puissance jeu | Précision | Effet | Notes |
|---|---|---|---|---|---|---|---|
| Fracass’Tête | `head-smash` | Physique | 150 |  | 80 |  |  |
| Roc-Boulet | `rock-wrecker` | Physique | 150 | 100 | 90 |  |  |
| Laser Météore | `meteor-beam` | Spéciale | 120 |  | 90 |  |  |
| Jugement | `judgment-rock` | Spéciale | 100 |  | 100 |  |  |
| Lame de Roc | `stone-edge` | Physique | 100 |  | 80 |  |  |
| Orage Adamantin | `diamond-storm` | Physique | 100 |  | 95 |  |  |
| Rayon Gemme | `power-gem` | Spéciale | 80 |  | 100 |  |  |
| Éboulement | `rock-slide` | Physique | 75 |  | 90 |  |  |
| Pouvoir Antique | `ancient-power` | Spéciale | 60 |  | 100 |  |  |
| Tomberoche | `rock-tomb` | Physique | 60 |  | 95 |  |  |
| Anti-Air | `smack-down` | Physique | 50 |  | 100 |  |  |
| Jet-Pierres | `rock-throw` | Physique | 50 |  | 90 |  |  |
| Roulade | `rollout` | Physique | 30 |  | 90 |  |  |
| Boule Roc | `rock-blast` | Physique | 25 |  | 90 |  | 2 à 5 coups |
| Garde Large | `wide-guard` | Statut | — |  | 100 |  |  |
| Piège de Roc | `stealth-rock` | Statut | — |  | 100 |  |  |
| Poliroche | `rock-polish` | Statut | — |  | 100 |  |  |
| Tempête de Sable | `sandstorm` | Statut | — |  | 100 |  |  |

## Spectre (21)

| Attaque | Clé | Catégorie | Puissance | Puissance jeu | Précision | Effet | Notes |
|---|---|---|---|---|---|---|---|
| Revenant | `shadow-force` | Physique | 120 |  | 100 |  |  |
| Esprit Frappeur | `poltergeist` | Physique | 110 |  | 90 |  |  |
| Jugement | `judgment-ghost` | Spéciale | 100 |  | 100 |  |  |
| Hantise | `phantom-force` | Physique | 90 |  | 100 |  |  |
| Ball’Ombre | `shadow-ball` | Spéciale | 80 |  | 100 |  |  |
| Griffe Ombre | `shadow-claw` | Physique | 70 |  | 100 |  |  |
| Châtiment | `hex` | Spéciale | 65 |  | 100 |  |  |
| Poing Ombre | `shadow-punch` | Physique | 60 |  | 100 |  |  |
| Vent Mauvais | `ominous-wind` | Spéciale | 60 |  | 100 |  |  |
| Poing de Colère | `rage-fist` | Physique | 50 |  | 100 |  |  |
| Ombre Portée | `shadow-sneak` | Physique | 40 |  | 100 |  |  |
| Léchouille | `lick` | Physique | 30 |  | 100 | Paralysie 30 % |  |
| Étonnement | `astonish` | Physique | 30 |  | 100 |  |  |
| Cauchemar | `nightmare` | Statut | — |  | 100 |  |  |
| Dépit | `spite` | Statut | — |  | 100 |  |  |
| Halloween | `trick-or-treat` | Statut | — |  | 100 |  |  |
| Lien du Destin | `destiny-bond` | Statut | — |  | 100 |  |  |
| Malédiction | `curse` | Statut | — |  | 100 |  |  |
| Ombre Nocturne | `night-shade` | Spéciale | — | 60 | 100 |  |  |
| Onde Folie | `confuse-ray` | Statut | — |  | 100 | Confusion 100 % |  |
| Rancune | `grudge` | Statut | — |  | 100 |  |  |

## Dragon (17)

| Attaque | Clé | Catégorie | Puissance | Puissance jeu | Précision | Effet | Notes |
|---|---|---|---|---|---|---|---|
| Hurle-Temps | `roar-of-time` | Spéciale | 150 | 140 | 90 |  |  |
| Draco-Météore | `draco-meteor` | Spéciale | 130 |  | 90 |  |  |
| Colère | `outrage` | Physique | 120 |  | 100 |  |  |
| Draco-Charge | `dragon-rush` | Physique | 100 |  | 75 |  |  |
| Jugement | `judgment-dragon` | Spéciale | 100 |  | 100 |  |  |
| Sanction Suprême | `core-enforcer` | Spéciale | 100 |  | 100 |  |  |
| Spatio-Rift | `spacial-rend` | Spéciale | 100 | 140 | 95 |  |  |
| Draco-Choc | `dragon-pulse` | Spéciale | 85 |  | 100 |  |  |
| Draco-Griffe | `dragon-claw` | Physique | 80 |  | 100 |  |  |
| Abattage | `breaking-swipe` | Physique | 60 |  | 100 |  |  |
| Draco-Queue | `dragon-tail` | Physique | 60 |  | 90 |  |  |
| Draco-Souffle | `dragon-breath` | Spéciale | 60 |  | 100 | Paralysie 30 % |  |
| Double Baffe | `dual-chop` | Physique | 40 |  | 90 |  | 2 coups |
| Ouragan | `twister` | Spéciale | 40 |  | 100 |  |  |
| Rafale Écailles | `scale-shot` | Physique | 25 |  | 90 |  | 2 à 5 coups |
| Danse Draco | `dragon-dance` | Statut | — |  | 100 |  |  |
| Draco-Rage | `dragon-rage` | Spéciale | — | 60 | 100 |  |  |

## Ténèbres (37)

| Attaque | Clé | Catégorie | Puissance | Puissance jeu | Précision | Effet | Notes |
|---|---|---|---|---|---|---|---|
| Jugement | `judgment-dark` | Spéciale | 100 |  | 100 |  |  |
| Tricherie | `foul-play` | Physique | 95 |  | 100 |  |  |
| Dark Lariat | `darkest-lariat` | Physique | 85 |  | 100 |  |  |
| Explonuit | `night-daze` | Spéciale | 85 |  | 95 |  |  |
| Exécu-Son | `throat-chop` | Physique | 80 |  | 100 |  |  |
| Mâchouille | `crunch` | Physique | 80 |  | 100 |  |  |
| Vibrobscur | `dark-pulse` | Spéciale | 80 |  | 100 |  |  |
| Cent Rancunes | `lash-out` | Physique | 75 |  | 100 |  |  |
| Coup Bas | `sucker-punch` | Physique | 70 |  | 100 |  |  |
| Tranche-Nuit | `night-slash` | Physique | 70 |  | 100 |  |  |
| Sabotage | `knock-off` | Physique | 65 |  | 100 |  |  |
| Assurance | `assurance` | Physique | 60 |  | 100 |  |  |
| Feinte | `feint-attack` | Physique | 60 |  | 100 |  |  |
| Larcin | `thief` | Physique | 60 |  | 100 |  |  |
| Morsure | `bite` | Physique | 60 |  | 100 |  |  |
| Aboiement | `snarl` | Spéciale | 55 |  | 95 |  |  |
| Représailles | `payback` | Physique | 50 |  | 100 |  |  |
| Poursuite | `pursuit` | Physique | 40 |  | 100 |  |  |
| Arrogance | `power-trip` | Physique | 20 |  | 100 |  |  |
| Vindicte | `comeuppance` | Physique | 1 |  | 100 |  |  |
| Aiguisage | `hone-claws` | Statut | — |  | 100 |  |  |
| Baston | `beat-up` | Physique | — | 30 | 100 |  |  |
| Croco Larme | `fake-tears` | Statut | — |  | 100 |  |  |
| Dernier Mot | `parting-shot` | Statut | — |  | 100 |  |  |
| Dégommage | `fling` | Physique | — | 40 | 100 |  |  |
| Embargo | `embargo` | Statut | — |  | 100 |  |  |
| Flatterie | `flatter` | Statut | — |  | 100 |  |  |
| Machination | `nasty-plot` | Statut | — |  | 100 |  |  |
| Passe-Passe | `switcheroo` | Statut | — |  | 100 |  |  |
| Provoc | `taunt` | Statut | — |  | 100 |  |  |
| Punition | `punishment` | Physique | — |  | 100 |  |  |
| Renversement | `topsy-turvy` | Statut | — |  | 100 |  |  |
| Saisie | `snatch` | Statut | — |  | 100 |  |  |
| Souvenir | `memento` | Statut | — |  | 100 |  |  |
| Tourmente | `torment` | Statut | — |  | 100 |  |  |
| Trou Noir | `dark-void` | Statut | — |  | 50 |  |  |
| À la Queue | `quash` | Statut | — |  | 100 |  |  |

## Acier (21)

| Attaque | Clé | Catégorie | Puissance | Puissance jeu | Précision | Effet | Notes |
|---|---|---|---|---|---|---|---|
| Vœu Destructeur | `doom-desire` | Spéciale | 140 |  | 100 |  |  |
| Jugement | `judgment-steel` | Spéciale | 100 |  | 100 |  |  |
| Queue de Fer | `iron-tail` | Physique | 100 |  | 75 |  |  |
| Poing Météore | `meteor-mash` | Physique | 90 |  | 90 |  |  |
| Luminocanon | `flash-cannon` | Spéciale | 80 |  | 100 |  |  |
| Tête de Fer | `iron-head` | Physique | 80 |  | 100 |  |  |
| Ailes d’Acier | `steel-wing` | Physique | 70 |  | 90 |  |  |
| Estocorne | `smart-strike` | Physique | 70 |  | 100 |  |  |
| Miroi-Tir | `mirror-shot` | Spéciale | 65 |  | 85 |  |  |
| Bombe Aimant | `magnet-bomb` | Physique | 60 |  | 100 |  |  |
| Griffe Acier | `metal-claw` | Physique | 50 |  | 95 |  |  |
| Lancécrou | `gear-grind` | Physique | 50 |  | 85 |  | 2 coups |
| Pisto-Poing | `bullet-punch` | Physique | 40 |  | 100 |  |  |
| Allègement | `autotomize` | Statut | — |  | 100 |  |  |
| Bouclier Royal | `kings-shield` | Statut | — |  | 100 |  |  |
| Chgt Vitesse | `shift-gear` | Statut | — |  | 100 |  |  |
| Fulmifer | `metal-burst` | Physique | — |  | 100 |  |  |
| Gyroballe | `gyro-ball` | Physique | — | 60 | 100 |  |  |
| Mur de Fer | `iron-defense` | Statut | — |  | 100 |  |  |
| Strido-Son | `metal-sound` | Statut | — |  | 85 |  |  |
| Tacle Lourd | `heavy-slam` | Physique | — | 80 | 100 |  |  |

## Fée (17)

| Attaque | Clé | Catégorie | Puissance | Puissance jeu | Précision | Effet | Notes |
|---|---|---|---|---|---|---|---|
| Jugement (Fée) | `judgment-fairy` | Spéciale | 100 |  | 100 |  |  |
| Pouvoir Lunaire | `moonblast` | Spéciale | 95 |  | 100 |  |  |
| Câlinerie | `play-rough` | Physique | 90 |  | 90 |  |  |
| Voix Envoûtante | `alluring-voice` | Spéciale | 80 |  | 100 |  |  |
| Éclat Magique | `dazzling-gleam` | Spéciale | 80 |  | 100 |  |  |
| Vampibaiser | `draining-kiss` | Spéciale | 50 |  | 100 |  |  |
| Vent Féérique | `fairy-wind` | Spéciale | 40 |  | 100 |  |  |
| Voix Enjôleuse | `disarming-voice` | Spéciale | 40 |  | 100 |  |  |
| Brume Capiteuse | `aromatic-mist` | Statut | — |  | 100 |  |  |
| Champ Brumeux | `misty-terrain` | Statut | — |  | 100 |  |  |
| Charme | `charm` | Statut | — |  | 100 |  |  |
| Doux Baiser | `sweet-kiss` | Statut | — |  | 75 | Confusion 75 % |  |
| Géo-Contrôle | `geomancy` | Statut | — |  | 100 |  |  |
| Rayon Lune | `moonlight` | Statut | — |  | 100 |  |  |
| Regard Touchant | `baby-doll-eyes` | Statut | — |  | 100 |  |  |
| Verrou Enchanté | `fairy-lock` | Statut | — |  | 100 |  |  |
| Vigilance | `crafty-shield` | Statut | — |  | 100 |  |  |
