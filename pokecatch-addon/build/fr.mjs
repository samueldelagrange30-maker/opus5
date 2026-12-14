// English (guide data) -> French, for every text shown by the add-on.
// Official names come from PokeAPI (places, items, Pokémon, moves); recurring phrases are rewritten by rules.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
function csv(name) {
  return fs.readFileSync(path.join(HERE, 'fr', name + '.csv'), 'utf8').trim().split('\n').slice(1).map((l) => {
    const out = []; let cur = ''; let q = false;
    for (const c of l) { if (c === '"') q = !q; else if (c === ',' && !q) { out.push(cur); cur = ''; } else cur += c; }
    out.push(cur);
    return out;
  });
}
// id -> {en, fr} from a PokeAPI *_names table
function pairs(name) {
  const m = new Map();
  for (const [id, lang, n] of csv(name)) {
    if (lang !== '9' && lang !== '5') continue;
    const e = m.get(id) || {};
    if (lang === '9') e.en = n; else e.fr = n;
    m.set(id, e);
  }
  return [...m.values()].filter((e) => e.en && e.fr);
}

const TYPES = { Normal: 'Normal', Fire: 'Feu', Water: 'Eau', Grass: 'Plante', Electric: 'Électrik', Ice: 'Glace', Fighting: 'Combat', Poison: 'Poison', Ground: 'Sol', Flying: 'Vol', Psychic: 'Psy', Bug: 'Insecte', Rock: 'Roche', Ghost: 'Spectre', Dragon: 'Dragon', Dark: 'Ténèbres', Steel: 'Acier', Fairy: 'Fée' };

// gym leaders, Elite Four, champions and other trainers (official French names)
const PEOPLE = {
  Brock: 'Pierre', Misty: 'Ondine', 'Lt. Surge': 'Major Bob', Erika: 'Erika', Koga: 'Koga', Sabrina: 'Morgane', Blaine: 'Auguste', Giovanni: 'Giovanni', Blue: 'Blue',
  Lorelei: 'Olga', Bruno: 'Aldo', Agatha: 'Agatha', Lance: 'Peter', Falkner: 'Albert', Bugsy: 'Hector', Whitney: 'Blanche', Morty: 'Mortimer', Chuck: 'Chuck',
  Jasmine: 'Jasmine', Pryce: 'Frédo', Clair: 'Sandra', Silver: 'Silver', Will: 'Clément', Karen: 'Marion', Red: 'Red', Roxanne: 'Roxanne', Brawly: 'Bastien',
  Wattson: 'Voltère', Flannery: 'Adriane', Norman: 'Norman', Winona: 'Alizée', 'Tate & Liza': 'Lévy & Tatia', 'Tate and Liza': 'Lévy et Tatia', Tate: 'Lévy', Liza: 'Tatia',
  Wallace: 'Marc', Juan: 'Juan', Sidney: 'Damien', Phoebe: 'Spectra', Glacia: 'Glacia', Drake: 'Aragon', Steven: 'Pierre Rochard', Wally: 'Timmy', Maxie: 'Max', Archie: 'Arthur',
  Roark: 'Pierrick', Gardenia: 'Flo', Maylene: 'Mélina', 'Crasher Wake': 'Lovis', Fantina: 'Kiméra', Byron: 'Charles', Candice: 'Gladys', Volkner: 'Tanguy',
  Aaron: 'Aaron', Bertha: 'Terry', Flint: 'Adrien', Lucian: 'Lucio', Cynthia: 'Cynthia', Cyrus: 'Hélio', Barry: 'Barry', Cheren: 'Tcheren', Bianca: 'Bianca',
  Cilan: 'Rachid', Chili: 'Armando', Cress: 'Noa', Lenora: 'Aloé', Burgh: 'Artie', Elesa: 'Inezia', Clay: 'Bardane', Skyla: 'Carolina', Brycen: 'Zhu', Drayden: 'Watson',
  Iris: 'Iris', Shauntal: 'Anis', Grimsley: 'Pieris', Caitlin: 'Percila', Marshal: 'Kunz', Alder: 'Goyah', N: 'N', Ghetsis: 'Ghetis',
  Viola: 'Violette', Grant: 'Lino', Korrina: 'Cornélia', Ramos: 'Amaro', Clemont: 'Lem', Valerie: 'Valériane', Olympia: 'Astera', Wulfric: 'Urup',
  Malva: 'Malva', Siebold: 'Narcisse', Wikstrom: 'Thyméo', Drasna: 'Dracéna', Diantha: 'Dianthéa', Lysandre: 'Lysandre', Shauna: 'Sannah', Tierno: 'Tierno', Trevor: 'Trovato',
  AZ: 'AZ', 'Professor Oak': 'Professeur Chen', 'Professor Elm': 'Professeur Orme', 'Professor Birch': 'Professeur Seko', 'Professor Rowan': 'Professeur Sorbier',
  'Professor Juniper': 'Professeure Keteleeria', 'Professor Sycamore': 'Professeur Platane', 'Rocket Executive': 'Admin Rocket', 'Team Rocket': 'Team Rocket',
  'Team Magma': 'Team Magma', 'Team Aqua': 'Team Aqua', 'Team Galactic': 'Team Galaxie', 'Team Plasma': 'Team Plasma', 'Team Flare': 'Team Flare', Rival: 'Rival'
};
const BADGES = {
  Boulder: 'Roche', Cascade: 'Cascade', Thunder: 'Foudre', Rainbow: 'Prisme', Soul: 'Âme', Marsh: 'Marais', Volcano: 'Volcan', Earth: 'Terre',
  Zephyr: 'Zéphyr', Hive: 'Essaim', Plain: 'Plaine', Fog: 'Brume', Storm: 'Choc', Mineral: 'Minéral', Glacier: 'Glacier', Rising: 'Lever',
  Stone: 'Roche', Knuckle: 'Poing', Dynamo: 'Dynamo', Heat: 'Chaleur', Balance: 'Balance', Feather: 'Plume', Mind: 'Esprit', Rain: 'Pluie',
  Coal: 'Charbon', Forest: 'Forêt', Cobble: 'Pavé', Fen: 'Palustre', Relic: 'Relique', Mine: 'Mine', Icicle: 'Glaçon', Beacon: 'Phare',
  Trio: 'Trio', Basic: 'Basique', Insect: 'Élytre', Bolt: 'Volt', Quake: 'Sismique', Jet: 'Jet', Freeze: 'Stalactite', Legend: 'Légende',
  Bug: 'Insecte', Cliff: 'Falaise', Rumble: 'Lutte', Plant: 'Végétal', Voltage: 'Volt', Fairy: 'Fée', Psychic: 'Psy', Iceberg: 'Iceberg'
};
// places PokeAPI does not name the same way as the guide
const PLACES = {
  "Professor Oak's Lab": 'Labo du Prof. Chen', "Professor Elm's Lab": 'Labo du Prof. Orme', "Professor Birch's Lab": 'Labo du Prof. Seko', "Professor Rowan's Lab": 'Labo du Prof. Sorbier',
  "Professor Juniper's Lab": 'Labo de la Prof. Keteleeria', "Professor Sycamore's Lab": 'Labo du Prof. Platane', 'Friend Safari': 'Safari des Amis', 'Game Corner': 'Casino',
  'Sea Routes': 'Routes maritimes', 'Pokémon Center': 'Centre Pokémon', 'Pokémon League': 'Ligue Pokémon', 'Battle Tower': 'Tour de Combat', 'Tower Shop': 'Boutique de la Tour',
  'Team Flare Secret HQ': 'QG secret de la Team Flare', 'Nimbasa City Musical Theater': 'Théâtre de comédie musicale de Méanville', 'Musical Theater': 'Théâtre de comédie musicale',
  'Hall of Origin': 'Salle Originelle', Distortion: 'Monde Distorsion', 'Distortion World': 'Monde Distorsion', 'Blazing Cave': 'Grotte Ardente', 'Heart of Stark Mountain': 'Cœur du Mont Abrupt',
  'Island Cave': 'Grotte de l’Île', 'Desert Ruins': 'Ruines du Désert', 'Ancient Tomb': 'Tombeau Ancien', 'Wishing Summit': 'Sommet des Vœux',
  'Moor of Icirrus': 'Marais de Flocombe', 'Abundant Shrine': 'Sanctuaire de l’Abondance', 'Trial Chamber': 'Salle des Épreuves', 'P2 Laboratory': 'Laboratoire P2',
  'Amity Square': 'Place Bonamitié', 'Floaroma Meadow': 'Pré de Floraville', 'Valley Windworks': 'Éolienne', 'Pokémon Mansion': 'Manoir Pokémon', 'Pokémon Tower': 'Tour Pokémon',
  'Power Plant': 'Centrale', 'Indigo Plateau': 'Plateau Indigo', 'Nugget Bridge': 'Pont Pépite', 'Mt. Moon': 'Mont Sélénite', 'Mt. Silver': 'Mont Argenté', 'Mt. Mortar': 'Mont Creuset',
  'Mt. Pyre': 'Mont Mémoria', 'Mt. Pyre Summit': 'Sommet du Mont Mémoria', 'Mt. Coronet': 'Mont Couronné', 'Mt. Chimney': 'Mont Chimnée', 'Tower of Mastery': 'Tour Maîtrise',
  'Reflection Cave': 'Grotte Miroitante', 'Southern Island': 'Île du Sud', 'Cave of Origin': 'Grotte Origine', 'Sky Pillar': 'Pilier Céleste', 'Cerulean Cave': 'Caverne Azurée',
  'Faraway Island': 'Île Lointaine', 'Birth Island': 'Île Aurore', 'Navel Rock': 'Nombril de la Mer', 'Kiloude City': 'Ville Kiloude', 'Terminus Cave': 'Grotte Coda',
  'Fullmoon Island': 'Île Pleine Lune', 'Newmoon Island': 'Île Nouvellune', 'Flower Paradise': 'Paradis Fleuri', 'Turnback Cave': 'Grotte Retour', 'Snowpoint Temple': 'Temple de Frimapic',
  'Spear Pillar': 'Colonnes Lances', 'Acuity Cavern': 'Caverne Savoir', 'Valor Cavern': 'Caverne Courage', 'Giant Chasm': 'Grotte Abysse', 'Liberty Garden': 'Jardin Liberté',
  'Dragonspiral Tower': 'Tour Dragospire', 'Relic Castle': 'Château Enfoui', 'Mistralton Cave': 'Grotte Parsemille', 'Pinwheel Forest': 'Forêt d’Empoigne', 'Marine Cave': 'Grotte Marine',
  'Terra Cave': 'Grotte Terre', 'Seafoam Islands': 'Îles Écume', 'Whirl Islands': 'Tourbillon', 'Bell Tower': 'Tour Carillon', 'Ilex Forest': 'Bois aux Chênes',
  "Diglett's Cave": 'Cave Taupiqueur', 'Viridian Forest': 'Forêt de Jade', 'Safari Zone': 'Parc Safari', 'Rock Tunnel': 'Grotte', 'Victory Road': 'Route Victoire',
  'Lake of Rage': 'Lac Colère', 'Radio Tower': 'Tour Radio', 'National Park': 'Parc Naturel', 'Union Cave': 'Caves Jumelles', 'Dark Cave': 'Antre Noir', 'Ice Path': 'Route de Glace',
  'Slowpoke Well': 'Puits Ramoloss', 'Sprout Tower': 'Tour Chetiflor', 'Burned Tower': 'Tour Cendrée', 'Ruins of Alph': 'Ruines d’Alpha', 'Dragon’s Den': 'Antre du Dragon', "Dragon's Den": 'Antre du Dragon',
  'Eterna Forest': 'Forêt de Vestigion', 'Old Chateau': 'Vieux Château', 'Great Marsh': 'Grand Marais', 'Lost Tower': 'Tour Perdue', 'Iron Island': 'Île de Fer',
  'Wayward Cave': 'Grotte Égarée', 'Lake Verity': 'Lac Vérité', 'Lake Valor': 'Lac Courage', 'Lake Acuity': 'Lac Savoir', 'Fuego Ironworks': 'Forge Fuego',
  'Petalburg Woods': 'Bois Clémenti', 'Granite Cave': 'Grotte Granite', 'Meteor Falls': 'Site Météore', 'Fiery Path': 'Chemin Ardent', 'Jagged Pass': 'Passage Cendré',
  'Scorched Slab': 'Dalle Brûlée', 'Shoal Cave': 'Grotte Tréfonds', 'Seafloor Cavern': 'Grotte Fonds Marins', 'Abandoned Ship': 'Épave', 'New Mauville': 'New Lavandia',
  'Rusturf Tunnel': 'Tunnel Mérazon', 'Mirage Island': 'Île Mirage', 'Safari Zone (Hoenn)': 'Parc Safari',
  'Dreamyard': 'Ruines Rêve', 'Wellspring Cave': 'Grotte Parsemille', 'Chargestone Cave': 'Grotte Electrolithe', 'Twist Mountain': 'Mont Foré', 'Celestial Tower': 'Tour Céleste',
  'Cold Storage': 'Entrepôt Frigorifique', 'Desert Resort': 'Désert Délassant', 'Lostlorn Forest': 'Forêt Clémente', 'Village Bridge': 'Pont du Village', 'Driftveil Drawbridge': 'Pont Levant',
  'Tubeline Bridge': 'Pont Ferroviaire', 'Skyarrow Bridge': 'Pont Sagiciel', 'Marvelous Bridge': 'Pont Mérveilleux', 'Victory Road (Unova)': 'Route Victoire',
  'Santalune Forest': 'Forêt de Neuvartault', 'Glittering Cave': 'Grotte Scintillante', 'Connecting Cave': 'Grotte Transition', 'Frost Cavern': 'Grotte Cryos',
  'Lost Hotel': 'Hôtel Désolation', 'Pokéball Factory': 'Usine de Poké Balls', 'Poké Ball Factory': 'Usine de Poké Balls', 'Sea Spirit’s Den': 'Antre de l’Esprit Marin', "Sea Spirit's Den": 'Antre de l’Esprit Marin',
  'Parfum Palace': 'Palais Fleurdelis', 'Azure Bay': 'Baie Azur', 'Pokémon Village': 'Village Pokémon', 'Couriway Town': 'Romant-sous-Bois', 'Battle Maison': 'Château de Combat'
};
// game terms protected like names
const TERMS = {
  'Rustling Grass': 'herbes qui bougent', 'Dust Cloud': 'nuage de poussière', 'Rippling Water': 'eau qui ondule', 'Flying Pokémon Shadow': 'ombre d’un Pokémon volant',
  'Shaking Grass': 'herbes qui bougent', 'Volcanic Ash': 'cendres volcaniques', 'Day Care': 'Pension', 'Coin Pusher': 'pousse-jetons', 'Supreme Geode': 'Géode suprême',
  Underground: 'Souterrain', 'Weather Institute': 'Institut Météo', 'Hallowed Tower': 'Tour Sacrée', 'Glitter Lighthouse': 'Phare Oliville', 'Mega Stone': 'Méga-Gemme', 'Mega Stones': 'Méga-Gemmes',
  'Linking Cord': 'Fil de Liaison', 'Link Cable': 'Câble Link', 'Nugget Bridge': 'Pont Pépite', 'Game Corner': 'Casino', 'Battle Tower': 'Tour de Combat', 'Daytime': 'de jour', 'Nighttime': 'de nuit',
  'Paris time': 'heure de Paris', 'Kalos League': 'Ligue de Kalos', 'Kanto League': 'Ligue de Kanto', 'Johto League': 'Ligue de Johto', 'Hoenn League': 'Ligue de Hoenn', 'Sinnoh League': 'Ligue de Sinnoh', 'Unova League': 'Ligue d’Unys',
  Unova: 'Unys', 'Mauville Game Corner': 'Casino de Lavandia', 'Blue-Striped Form': 'Motif Bleu', 'Red-Striped Form': 'Motif Rouge', 'Goldenrod Game Corner': 'Casino de Doublonville', 'Lumiose Game Corner': 'Casino d’Illumis', 'Veilstone Game Corner': 'Casino de Voilaroc', 'Nimbasa Game Corner': 'Casino de Méanville',
  'Aqua Hideout': 'Planque Aqua', 'Legally obtainable at this stage': 'Obtenable à ce stade', 'Discord Emote Contest winner exclusive': 'Exclusivité des gagnants du concours d’emotes Discord',
  'Turn device upside down': 'retourner l’appareil', 'Starter-dependent story gift': 'cadeau du scénario selon le starter', 'Goldenrod Casino': 'Casino de Doublonville', 'Lumiose Casino': 'Casino d’Illumis', 'Veilstone Casino': 'Casino de Voilaroc', 'Nimbasa Casino': 'Casino de Méanville',
  'Celadon Game Corner': 'Casino de Céladopole', 'Celadon Mansion': 'Manoir de Céladopole', "Bill's House": 'Maison de Léo', 'Cinnabar Lab': 'Labo de Cramois’Île', 'Pewter Museum': 'Musée d’Argenta',
  'Nacrene Museum': 'Musée d’Ogoesse', 'Oreburgh Mining Museum': 'Musée Minier de Charbourg', 'Cianwood House': 'Maison d’Irisia', 'Rocket Hideout': 'Repaire Rocket', 'Ice Room': 'Salle de Glace',
  'Low tide': 'marée basse', 'Bridge Shadow': 'ombre sur le pont', 'Route 111 Desert': 'Désert de la Route 111', 'Cycling Road': 'Piste Cyclable', 'Seafloor': 'Fonds marins', 'Ash': 'cendres',
  'Revive fossil': 'Ranimer un fossile', 'Day Care Egg Hatch': 'Éclosion d’un Œuf de la Pension', 'NPC Trade': 'Échange avec un PNJ', 'Static Encounter': 'Rencontre fixe', 'Gale': 'vent fort',
  'Prof. Sycamore': 'Prof. Platane', Saturn: 'Saturne', Mars: 'Mars', Charon: 'Charon', 'After the League': 'Après la Ligue', 'The Crisis': 'La crise', 'The Lakes': 'Les lacs',
  Spring: 'printemps', Summer: 'été', Autumn: 'automne', Winter: 'hiver', summit: 'sommet', depths: 'profondeurs', 'Pokémon Center': 'Centre Pokémon', 'NPC': 'PNJ', 'Coins': 'jetons', 'Coin': 'jeton', 'BP': 'PCo'
};
const WEATHER_LC = { rain: 'pluie', storm: 'orage', snow: 'neige', fog: 'brouillard', blizzard: 'blizzard', sun: 'soleil', sunny: 'grand soleil', sandstorm: 'tempête de sable', clear: 'temps clair' };
// whole sentences of the "where to find" texts (names are already placeholders: \u0001n\u0002)
const N = '((?:\\u0001\\d+\\u0002)(?:(?: \\/ |, | ou | or )(?:\\u0001\\d+\\u0002))*)';
const SENTENCES = [
  [/After clearing the (.+?), /g, 'Après avoir terminé la $1, '], [/Clear the (.+?) and own (.+?)\. /g, 'Terminer la $1 et posséder $2. '],
  [/Join the Legendary Mega Raid at (.+?) on Tuesday \((.+?)\) when this boss is in rotation\. Defeat Elite I to receive the normal form and Elite V to unlock the shiny capture battle/g,
    'Participer au méga-raid légendaire à $1 le mardi ($2) quand ce boss est dans la rotation. Battre l’Élite I pour obtenir la forme normale, et l’Élite V pour débloquer le combat de capture chromatique'],
  [/defeat wild (.+?) at (.+?) for a ([\d.]+)% drop/g, 'battre des $1 sauvages à $2 : $3 % de chance de l’obtenir'], [/defeat wild (.+?) for a ([\d.]+)% drop/g, 'battre des $1 sauvages : $2 % de chance de l’obtenir'],
  [/bring (.+?) to (.+?)\. The 1% discovery rolls are at least 15 battles apart\. Pick up the stone at the site/g, 'amener $1 à $2. 1 % de chance de la découvrir, avec au moins 15 combats entre deux essais. Ramasser la pierre sur place'],
  [/raise (.+?) to rank (\d+) in the (.+)$/g, 'monter $1 au rang $2 dans le $3'],
  [/reach (.+?) floor (\d+) for the normal stone or floor (\d+) for the shiny stone/g, 'atteindre l’étage $2 de la $1 pour la pierre normale, ou l’étage $3 pour la pierre chromatique'],
  [/(.+?): choose (.+?) as your (.+?) starter to receive the stone/g, '$1 : choisir $2 comme starter de $3 pour recevoir la pierre'],
  [/win the stone from the (.+?) (\u0001\d+\u0002)/g, 'gagner la pierre au $2 du $1'],
  [/hatch a (.+?) at (.+?) or own a previously hatched (.+?) to receive the matching normal or shiny stone/g, 'faire éclore un $1 à la $2, ou posséder un $3 déjà éclos, pour recevoir la pierre normale ou chromatique correspondante'],
  [/open a (.+?) in the (.+?) for a shared 10% chance at one eligible (.+?) from the three-stone pool/g, 'ouvrir une $1 dans le $2 : 10 % de chance d’obtenir une des trois $3 possibles'],
  [/(.+?): defeat the story boss (.+)$/g, '$1 : battre le boss du scénario $2'], [/(.+?): defeat (.+?) to receive a normal (.+)$/g, '$1 : battre $2 pour recevoir une $3 normale'],
  [/win the Mega Raid against (.+?) at (.+?) for a 100% drop of the shiny stone if you do not have it yet/g, 'gagner le méga-raid contre $1 à $2 : pierre chromatique garantie si tu ne l’as pas encore'],
  [/win the Mega Raid against (.+?) at (.+?) for a (\d+)% drop matching the boss color \(10% shiny boss; duplicate color discarded\)/g, 'gagner le méga-raid contre $1 à $2 : $3 % de chance d’obtenir la pierre de la couleur du boss (boss chromatique 10 % ; couleur déjà obtenue ignorée)'],
  [/\(Route 2 syncs weather only\)/g, '(la Route 2 ne fait que synchroniser la météo)'],
  [/keep (.+?) at (.+?) \(lays its own eggs when alone with (.+?); watches over births only when another parent is present until earned\) while hatching (\d+) eggs\. (?:Normal|\u0001\d+\u0002) and shiny (.+?) count separately and award matching stones/g,
    'laisser $1 à la $2 (pond ses propres œufs s’il est seul avec $3 ; surveille les naissances quand un autre parent est présent, jusqu’à l’obtention) pendant l’éclosion de $4 œufs. Les $5 normal et chromatique comptent séparément et donnent chacun leur pierre'],
  [/one shared roll for (.+?) and (.+?), then one eligible stone is selected/g, 'un seul tirage pour $1 et $2, puis une des pierres possibles est choisie'],
  [/Not obtainable normally \(Unique special form; no wild spawns, breeding, or trading\)/g, 'Impossible à obtenir normalement (forme spéciale unique : ni sauvage, ni reproduction, ni échange)'],
  [/After the (.+?) quest/g, 'Après la quête « $1 »'], [/(\u0001\d+\u0002) Nest\b/g, 'Nid de $1'], [/(\u0001\d+\u0002) Egg\b/g, 'Œuf de $1'], [/(\u0001\d+\u0002) Fangs\b/g, 'Crocs de $1'],
  [/Collect (\d+) Souls from (.+?) (\u0001\d+\u0002)-types/g, 'Collecter $1 âmes sur des Pokémon $3 de $2'], [/Collect (\d+) (.+?) at (.+?) \((\d+)% drop\)/g, 'Collecter $1 $2 à $3 ($4 % de chance)'],
  [/First catch /g, 'première capture : '], [/(\d+)% encounter chance/g, '$1 % de chance de rencontre'], [/First clear guaranteed/g, 'garanti au premier passage'],
  [/(\d+)\+ eggs hatched/g, '$1 œufs éclos ou plus'], [/Requires (.+?)(?=[,)·]|$)/g, 'nécessite la $1'], [/Egg drop/g, 'Œuf lâché'], [/\(([\d.]+)% drop\)/g, '($1 % de chance)'], [/([\d.]+)% drop/g, '$1 % de chance'],
  [/(\u0001\d+\u0002) for (\u0001\d+\u0002)/g, '$1 contre $2'], [/When the daily (.+?) spot is here/g, 'quand le spot de $1 du jour est ici'], [/When the daily (.+?) is here/g, 'quand l’$1 du jour est ici'],
  [/(\u0001\d+\u0002)'s House/g, 'Maison de $1'], [/(\u0001\d+\u0002)'s Aide/g, 'Assistant du $1'], [/Hidden Starter, press Esc on starter pick/g, 'Starter caché : touche Échap au moment de choisir le starter'],
  [/ excluding morning/g, ' sauf le matin'], [/requires (.+?)(?=[,)·]|$)/g, 'nécessite la $1'], [/\(bring evolved parent\)/g, '(amener le parent évolué)'], [/\(bring (.+?)\)/g, '(amener $1)'], [/\bFossil pickup\b/g, 'Fossile à ramasser'], [/\brevive\b/g, 'ranimer'],
  [/\(Unique special form; no wild spawns, breeding, or trading\)/g, '(forme spéciale unique : ni sauvage, ni reproduction, ni échange)'], [/\(choose (\w) or (\w)\)/g, '(choisir $1 ou $2)'],
  [/Snowy (\u0001\d+\u0002)/g, '$1 enneigé'], [/Drained (\u0001\d+\u0002)/g, '$1 asséché'], [/(\u0001\d+\u0002) Shore\b/g, 'Rivage de $1'],
  [/(\u0001\d+\u0002) starter Gift/g, 'Cadeau (starter de $1)'], [/Cross-region evo\(≤(\w+)\)/g, (m, r) => `Évolution d’une autre région (jusqu’à ${r === 'unova' ? 'Unys' : r[0].toUpperCase() + r.slice(1)})`],
  [/after defeating the ghost with the (.+)/g, 'après avoir battu le fantôme avec le $1'], [/With the (.+)/g, 'Avec le $1'], [/Level up with (.+?) in party/g, 'Monter de niveau avec $1 dans l’équipe'],
  [/drop, ([\d.]+)%/g, 'objet lâché, $1 %'], [/pick the /g, 'choisir le '], [/bring evolved parent/g, 'amener le parent évolué'], [/\((\u0001\d+\u0002) syncs weather only\)/g, '($1 : synchronise seulement la météo)'],
  [/Pattern depends on world region/g, 'motif selon la région du monde'], [/Except (\w+)/g, (m, w) => `sauf ${WEATHER_LC[w.toLowerCase()] || w.toLowerCase()}`], [/\bStatic\b/g, 'Fixe'],
  [/Phenomenon/g, 'phénomène'], [/changes form in /g, 'change de forme par '], [/Receive regular /g, 'Recevoir un '], [/needs /g, 'nécessite '], [/\bstory reward\b/g, 'récompense du scénario'], [/\bstory\b/gi, 'scénario']
];
// whole words and short phrases, applied after the names above are protected
const PHRASES = [
  [/\bWild evolved form\b/g, 'forme évoluée sauvage'], [/\bEvolves? at Lv\.(\d+)/g, 'évolue au N.$1'], [/\bEvolves? via\b/g, 'évolue avec'], [/\bEvolves? by\b/g, 'évolue par'],
  [/\bEvolves? with\b/g, 'évolue avec'], [/\bEvolves? when\b/g, 'évolue quand'], [/\bEvolves?\b/g, 'évolue'], [/\bLv\.(\d+)/g, 'N.$1'], [/\bLevel (\d+)/g, 'niveau $1'],
  [/\bItem: /g, 'Objet : '], [/\bDaily rotation: /g, 'rotation du jour : '], [/\bDaily rotation\b/g, 'rotation du jour'],
  [/\(Day only\)/g, '(jour uniquement)'], [/\(Night only\)/g, '(nuit uniquement)'], [/\bDay only\b/g, 'jour uniquement'], [/\bNight only\b/g, 'nuit uniquement'],
  [/\bHidden Starter \(press Esc\)/g, 'Starter caché (touche Échap)'], [/\bpress Esc\b/g, 'touche Échap'], [/\bStory Gift\b/g, 'Cadeau du scénario'], [/\bPick 1 of (\d+)\b/g, '1 au choix parmi $1'],
  [/\bStarter\b/g, 'Starter'], [/\bGift\b/g, 'Cadeau'], [/\bTrade\b/g, 'Échange'], [/\bIn-game trade\b/gi, 'Échange en jeu'], [/\bShop\b/g, 'Boutique'], [/\bPrize\b/g, 'Lot'],
  [/\bFossil\b/g, 'Fossile'], [/\brevived\b/g, 'ressuscité'], [/\bEgg\b/g, 'Œuf'], [/\bHatching\b/g, 'Éclosion'], [/\bhatch\b/g, 'éclosion'],
  [/\bRare\b/g, 'Rare'], [/\bWild\b/g, 'sauvage'], [/\bwild\b/g, 'sauvage'], [/\bSurf(ing)?\b/g, 'Surf'], [/\bFishing\b/g, 'Pêche'], [/\bFish\b/g, 'Pêche'], [/\bOld Rod\b/g, 'Canne'], [/\bGood Rod\b/g, 'Super Canne'], [/\bSuper Rod\b/g, 'Méga Canne'],
  [/\bHeadbutt\b/g, 'Coup d’Boule'], [/\bRock Smash\b/g, 'Éclate-Roc'], [/\bHoney Tree\b/g, 'Arbre à Miel'], [/\bHorde\b/g, 'Horde'], [/\bSwarm\b/g, 'Essaim'],
  [/\bRoaming\b/g, 'errant'], [/\bboss\b/gi, 'boss'], [/\bRaid\b/g, 'Raid'], [/\bMega Raid\b/g, 'Méga-raid'], [/\bShiny\b/g, 'chromatique'], [/\bshiny\b/g, 'chromatique'],
  [/\bElite Four: /g, 'Conseil 4 : '], [/\bElite Four\b/g, 'Conseil 4'], [/\bLeague Champion\b/g, 'Maître de la Ligue'], [/\bChampion\b/g, 'Maître'], [/\bLeague\b/g, 'Ligue'],
  [/\bRival\b/g, 'Rival'], [/\bRematch\b/g, 'Revanche'], [/\bFinal\b/g, 'Finale'], [/\bBattle\b/g, 'Combat'], [/\bvs\.?\b/g, 'contre'],
  [/\bAngry\b/g, 'en colère'], [/\bTotem\b/g, 'Dominant'], [/\bTown\b/g, 'Ville'], [/\bCity\b/g, 'Ville'],
  [/\(Rain\)/g, '(pluie)'], [/\(Storm\)/g, '(orage)'], [/\(Snow\)/g, '(neige)'], [/\(Sun\)/g, '(soleil)'], [/\(Sunny\)/g, '(grand soleil)'], [/\(Fog\)/g, '(brouillard)'], [/\(Sandstorm\)/g, '(tempête de sable)'], [/\(Day\)/g, '(jour)'], [/\(Night\)/g, '(nuit)'],
  [/\bRain\b/g, 'pluie'], [/\bStorm\b/g, 'orage'], [/\bSnow\b/g, 'neige'], [/\bSunny\b/g, 'grand soleil'], [/\bFog\b/g, 'brouillard'], [/\bSandstorm\b/g, 'tempête de sable'], [/\bBlizzard\b/g, 'blizzard'], [/\bClear\b/g, 'clair'],
  [/\bDay\b/g, 'jour'], [/\bNight\b/g, 'nuit'], [/\bMorning\b/g, 'matin'], [/\bEvening\b/g, 'soir'],
  [/\(south\)/g, '(sud)'], [/\(north\)/g, '(nord)'], [/\(east\)/g, '(est)'], [/\(west\)/g, '(ouest)'], [/\bsouth\b/g, 'sud'], [/\bnorth\b/g, 'nord'], [/\beast\b/g, 'est'], [/\bwest\b/g, 'ouest'],
  [/\bFloor\b/g, 'Étage'], [/\bBasement\b/g, 'Sous-sol'], [/\bInside\b/g, 'Intérieur'], [/\bEntrance\b/g, 'Entrée'], [/\bSummit\b/g, 'Sommet'], [/\bRoof\b/g, 'Toit'], [/\bInterior\b/g, 'Intérieur'],
  [/\bBeat\b/g, 'Battre'], [/\bDefeat\b/g, 'Battre'], [/\bOwned\b/g, 'Possède'], [/\bOwn\b/g, 'possède'], 
  [/-type Pokémon\b/g, ' (type)'], [/\bPokémon\b/g, 'Pokémon'], [/\bRegion\b/g, 'régional'], [/\bin\b/g, 'dans'],
  [/\bof\b/g, 'de'],
  [/ or /g, ' ou '], [/ and /g, ' et '], [/ at /g, ' à '], [/ from /g, ' de '], [/ with /g, ' avec '], [/ only\)/g, ' uniquement)'], [/\bshop\b/g, 'boutique'],
  [/\bElite (I{1,3}|IV|V)\b/g, 'Élite $1'], [/\bEvolution\b/g, 'Évolution'], [/\bevolves? via\b/g, 'évolue avec'], [/\bRevive\b/g, 'Ranimer'], [/\bKanto starter\b/g, 'starter de Kanto'], [/\bstarter\b/g, 'starter'],
  [/\bGuaranteed\b/g, 'garanti'], [/\bdrops\b/g, 'lâche'], [/\bCatching Condition\b/g, 'condition de capture'], [/\bEvent Steps\b/g, 'étapes de l’événement'], [/\bGo there\b/g, 'aller à']
];
// "How to obtain" texts of legendaries are partly Chinese in the guide data
const ZH = [
  [/^Team (Aqua|Magma|Rocket|Galaxy|Plasma|Flare) (Admin|Grunt|Boss)$/g, (_, t, r) => ({ Admin: 'Admin', Grunt: 'Sbire', Boss: 'Chef' })[r] + ' de la Team ' + t],
  [/Day 携带 (.+?) Go there (Ch\.\d+) (.+?) 获取 (.+?) \((?:drops 率 )?(\d+)%\)/g, 'De jour, aller avec $1 à $2 $3 pour obtenir $4 ($5 %)'],
  [/收集达到 (\d+) 种/g, '$1 espèces enregistrées'], [/通关 (.+?) League/g, 'Terminer la Ligue de $1'], [/完成 (.+?) Region Pokédex \(全 Pokédex\)/g, 'Compléter le Pokédex de $1'],
  [/收集 (.+?) Pokédex All (.+?)-type Pokémon/g, 'Capturer tous les Pokémon $2 du Pokédex de $1'], [/收集 #(\d+)~#(\d+) All (.+?)-type Pokémon/g, 'Capturer tous les Pokémon $3 du n°$1 au n°$2'],
  [/\(每 15 分钟换章\)/g, '(change de chapitre toutes les 15 min)'], [/\(仅在 League 前室外路线章刷 New\)/g, '(n’apparaît que sur les routes extérieures avant la Ligue)'],
  [/解开对应 Legendary 谜题 \(见第 4 节\)/g, 'Résoudre l’énigme du légendaire'], [/在 Tower Shop 兑换 (.+?) 船票 \(需 40 F 解锁, 1,000 BP\)/g, 'Acheter le passe pour $1 à la Boutique de la Tour (débloquée au 40e étage, 1 000 PCo)'],
  [/在 (.+?) 击败 ([\d,]+) 名 Trainer/g, 'Battre $2 dresseurs à $1'], [/在 (Ch\.[^刷]+?) ?刷图 drops (.+?) \(drops 率 (\d+)%(?:, 需集齐三湖神)?\)/g, '$2 lâché en combattant dans $1 ($3 %)'],
  [/在 (Ch\.\d+ .+?) ?刷图 drops (.+?) \(drops 率 (\d+)%, 需 Own (.+?)\)/g, '$2 lâché en combattant dans $1 ($3 %, il faut posséder $4)'],
  [/\(drops 率 (\d+)%, 需 Own (.+?)\)/g, '($1 %, il faut posséder $2)'], [/暴风雨/g, 'Storm'], [/浓雾进化/g, 'Fog'], [/\(drops 率 (\d+)%\)/g, '($1 %)'], [/需集齐三湖神/g, 'il faut les trois gardiens des lacs'],
  [/击败 (Elite [IV]+) Rank (.+?) 获取 (.+?) \(通关 Guaranteed\)/g, 'Battre $2 en $1 pour obtenir $3 (garanti)'], [/击败 (Elite [IV]+) Rank (.+)$/g, 'Battre $2 en $1'],
  [/Hatching 50 cubes Egg/g, 'Faire éclore un Œuf à 50 cubes'], [/累计击败 ([\d,]+) Pokémon/g, 'Battre $1 Pokémon au total'], [/收集 (\d+) Zygarde Cell/g, 'Collecter $1 Cellules Zygarde'],
  [/\(世界 Boss\)/g, '(boss mondial)'], [/世界 Boss Event Steps 达成 Catching Condition/g, 'Remplir la condition de capture des étapes du boss mondial'], [/Owned /g, 'Posséder ']
];

const ARTICLES = [
  [/\bà (Grotte|Caverne|Tour|Forêt|Piste|Pension|Boutique|Salle|Planque|Centrale|Ruines|Route Victoire)\b/g, 'à la $1'], [/\bà (Pilier|Lac|Mont|Bois|Parc|Sommet|Labo|Casino|Manoir|Musée|Repaire|Désert|Pont|Sanctuaire|Temple|Paradis|Jardin|Monde|Château|Phare|Souterrain)\b/g, 'au $1'],
  [/\bà (Îles)\b/g, 'aux $1'], [/\bà (Île|Antre|Usine|Institut)\b/g, 'à l’$1'], [/\bde (Île|Antre|Usine|Institut)\b/g, 'de l’$1'], [/\bpour (Île|Antre)\b/g, 'pour l’$1'], [/\bde Îles\b/g, 'des Îles'], [/\bla Route Victoire\b/g, 'la Route Victoire']
];
const reEsc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function makeFr({ poke, moveFr }) {
  const names = new Map();
  const add = (en, fr, force) => { if (en && fr && en !== fr && (force || !names.has(en))) names.set(en, fr); else if (en && fr && !names.has(en)) names.set(en, fr); };
  for (const e of pairs('location_names')) add(e.en, e.fr);
  for (const [en, fr] of Object.entries(PLACES)) add(en, fr, true);
  for (const e of pairs('item_names')) add(e.en, e.fr);
  for (const [, [fr, en]] of Object.entries(poke)) add(en, fr, true);
  for (const [en, fr] of moveFr) add(en.replace(/\b\w/g, (c) => c.toUpperCase()), fr);
  for (const [en, fr] of Object.entries(PEOPLE)) add(en, fr, true);
  for (const [en, fr] of Object.entries(TYPES)) add(en, fr, true);
  for (const [en, fr] of Object.entries(TERMS)) add(en, fr, true);
  // common English words that are also item/place names must stay phrases, not names
  for (const w of ['Revive', 'Honey', 'Day', 'Night', 'Rain', 'Storm', 'Snow', 'Fog', 'Gift', 'Wild', 'Trade', 'Shop', 'Clear', 'All', 'Mail', 'Mine', 'Legend', 'Fossil', 'Egg']) names.delete(w);
  // longest names first; "Route 1" must not eat "Route 10"
  const keys = [...names.keys()].filter((k) => k.length >= 2).sort((a, b) => b.length - a.length);
  const big = new RegExp(`(?<![\\p{L}\\d])(?:${keys.map(reEsc).join('|')})(?![\\p{L}\\d])`, 'gu');
  const badge = /\b(\w+) Badge\b/g;

  const cache = new Map();
  function fr(s) {
    if (!s || typeof s !== 'string') return s;
    if (cache.has(s)) return cache.get(s);
    let t = s;
    for (const [re, to] of ZH) t = t.replace(re, to);
    t = t.replace(badge, (m, b) => (BADGES[b] ? `Badge ${BADGES[b]}` : m));
    // protect official names, rewrite the phrases around them, then put the French names back
    const kept = [];
    t = t.replace(big, (m) => { kept.push(names.get(m)); return `\u0001${kept.length - 1}\u0002`; });
    for (const [re, to] of SENTENCES) t = t.replace(re, to);
    for (const [re, to] of PHRASES) t = t.replace(re, to);
    t = t.replace(/\u0001(\d+)\u0002/g, (m, i) => kept[+i]);
    // French articles in front of place names
    for (const [re, to] of ARTICLES) t = t.replace(re, to);
    // "Forêt de Jade sauvage" reads better as "Forêt de Jade, sauvage"
    t = t.replace(/([\p{L}\d)]) sauvage\b/gu, '$1, sauvage').replace(/(\d),(\d{3})\b/g, '$1 $2').replace(/(\d),(\d{3})\b/g, '$1 $2');
    cache.set(s, t);
    return t;
  }
  // English side: only the Chinese leftovers need fixing
  function en(s) {
    if (!s || !/[一-鿿]/.test(s)) return s;
    return s.replace(/Day 携带 (.+?) Go there (Ch\.\d+) (.+?) 获取 (.+?) \((?:drops 率 )?(\d+)%\)/g, 'By day, bring $1 to $2 $3 to get $4 ($5%)').replace(/通关 (.+?) League/g, 'Clear the $1 League').replace(/完成 (.+?) Region Pokédex \(全 Pokédex\)/g, 'Complete the $1 Pokédex')
      .replace(/收集达到 (\d+) 种/g, 'reach $1 species').replace(/收集 /g, 'Collect ').replace(/\(每 15 分钟换章\)/g, '(changes chapter every 15 min)')
      .replace(/\(仅在 League 前室外路线章刷 New\)/g, '(only on outdoor routes before the League)').replace(/解开对应 Legendary 谜题 \(见第 4 节\)/g, 'Solve the legendary puzzle')
      .replace(/在 Tower Shop 兑换 (.+?) 船票 \(需 40 F 解锁, 1,000 BP\)/g, 'Buy the $1 ticket at the Tower Shop (unlocked at floor 40, 1,000 BP)')
      .replace(/在 (.+?) 击败 ([\d,]+) 名 Trainer/g, 'Defeat $2 trainers in $1').replace(/在 (Ch\.[^刷]+?) ?刷图 drops (.+?) \(drops 率 (\d+)%(?:, 需集齐三湖神)?\)/g, '$2 drops while battling in $1 ($3%)')
      .replace(/在 (Ch\.\d+ .+?) ?刷图 drops (.+?) \(drops 率 (\d+)%, 需 Own (.+?)\)/g, '$2 drops while battling in $1 ($3%, requires owning $4)').replace(/\(drops 率 (\d+)%, 需 Own (.+?)\)/g, '($1%, requires owning $2)').replace(/\(drops 率 (\d+)%\)/g, '($1%)')
      .replace(/击败 (Elite [IV]+) Rank (.+?) 获取 (.+?) \(通关 Guaranteed\)/g, 'Defeat $1 $2 to get $3 (guaranteed)').replace(/击败 (Elite [IV]+) Rank (.+)$/g, 'Defeat $1 $2')
      .replace(/Hatching 50 cubes Egg/g, 'Hatch a 50-cube Egg').replace(/累计击败 ([\d,]+) Pokémon/g, 'Defeat $1 Pokémon in total').replace(/收集 (\d+) Zygarde Cell/g, 'Collect $1 Zygarde Cells')
      .replace(/\(世界 Boss\)/g, '(world boss)').replace(/世界 Boss Event Steps 达成 Catching Condition/g, 'Meet the world boss event catching condition');
  }
  return { fr, en, names };
}
