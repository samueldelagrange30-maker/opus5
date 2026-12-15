// Shiny du jour : les 6 raids chromatiques du jour de PokeCatch Online (1 par région), lus dans le guide communautaire.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o = {}) => Button({ action, args }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o })),
    quiet: (label, action, args, o = {}) => Button({ action, args }, pill(label, ink, { height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.2 }, width: 1 }, ...o })),
    round: (icon, label, action, args, o = {}) => Button({ action, args }, Icon(icon, { label, font: 17, color: gray, width: 32, height: 32, ...o })),
    tile: (name, o = {}) => Icon(name, { font: 20, color: accent, width: 36, height: 36, background: well, cornerRadius: 12, ...o }),
    hero: (label, value, font = 34, o = {}) => VStack({ align: "leading", spacing: 2 }, t(label, 15, "regular", { color: gray }), t(value, font, "bold", { contentTransition: "numericText", accentable: true, ...o })),
    pair: (title, line, font = 15, o = {}) => VStack({ align: "leading", spacing: font > 13 ? 6 : 4, maxWidth: "infinity", frameAlign: "leading" }, t(title, font, "semibold", o), line ? t(line, font, "regular", { color: gray, ...o }) : null),
    chip: (value, font = 15, o = {}) => t(value, font, "bold", { color: ground, background: accent, cornerRadius: 10, height: 36, padding: { horizontal: 8 }, ...o }),
    box: (o, ...kids) => VStack({ align: "leading", spacing: 6, padding: 12, background: well, cornerRadius: 16, ...o }, kids),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };

const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const dayOf = (when, zone) => {
  if (typeof when === "string" && /^\d{4}-\d{2}-\d{2}([T ][\d:.]+)?$/.test(when)) return dayAt(+when.slice(0, 4), +when.slice(5, 7), +when.slice(8, 10));
  if (typeof when === "number" && Math.abs(when) < 1e7) return when;
  const date = new Date(typeof when === "number" && when >= 1e9 && when < 4e9 ? when * 1000 : when ?? NaN), p = {};
  if (isNaN(date)) return NaN;
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) p[type] = +value;
  return dayAt(p.year, p.month, p.day);
};
const partsOf = day => { const d = new Date(day * DAY); return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, n: d.getUTCDate(), weekday: d.getUTCDay() }; };
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));

const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const { t, second, round, chip, root, well, ink, muted } = system({ ground: P("#BEE3FF", "#0B3050"), well: P("#A8D7FA", "#0F4170"), ink: P("#06243D", "#EAF6FF"), gray: P("#06243DB3", "#EAF6FFB3"), accent: P("#0A4FB5", "#7CC8FF"), muted: P("#06243DB0", "#EAF6FF9E") });
const GOLD = P("#E8B000", "#FFD166");   // the shine of the sparkle
const RAIDS = "https://raw.githubusercontent.com/eeeeeeeedison/pokecatch-online-guide/main/docs/public/data/daily-raids.json";
const GAME = "https://pokecatch-online.app/";
const ZONE = "Europe/Paris";   // the game changes day on Paris time
const REGIONS = [["kanto", "Kanto"], ["johto", "Johto"], ["hoenn", "Hoenn"], ["sinnoh", "Sinnoh"], ["unova", "Unys"], ["kalos", "Kalos"]];
const NAMES = "Bulbizarre|Herbizarre|Florizarre|Salamèche|Reptincel|Dracaufeu|Carapuce|Carabaffe|Tortank|Chenipan|Chrysacier|Papilusion|Aspicot|Coconfort|Dardargnan|Roucool|Roucoups|Roucarnage|Rattata|Rattatac|Piafabec|Rapasdepic|Abo|Arbok|Pikachu|Raichu|Sabelette|Sablaireau|Nidoran♀|Nidorina|Nidoqueen|Nidoran♂|Nidorino|Nidoking|Mélofée|Mélodelfe|Goupix|Feunard|Rondoudou|Grodoudou|Nosferapti|Nosferalto|Mystherbe|Ortide|Rafflesia|Paras|Parasect|Mimitoss|Aéromite|Taupiqueur|Triopikeur|Miaouss|Persian|Psykokwak|Akwakwak|Férosinge|Colossinge|Caninos|Arcanin|Ptitard|Têtarte|Tartard|Abra|Kadabra|Alakazam|Machoc|Machopeur|Mackogneur|Chétiflor|Boustiflor|Empiflor|Tentacool|Tentacruel|Racaillou|Gravalanch|Grolem|Ponyta|Galopa|Ramoloss|Flagadoss|Magnéti|Magnéton|Canarticho|Doduo|Dodrio|Otaria|Lamantine|Tadmorv|Grotadmorv|Kokiyas|Crustabri|Fantominus|Spectrum|Ectoplasma|Onix|Soporifik|Hypnomade|Krabby|Krabboss|Voltorbe|Électrode|Noeunoeuf|Noadkoko|Osselait|Ossatueur|Kicklee|Tygnon|Excelangue|Smogo|Smogogo|Rhinocorne|Rhinoféros|Leveinard|Saquedeneu|Kangourex|Hypotrempe|Hypocéan|Poissirène|Poissoroy|Stari|Staross|M. Mime|Insécateur|Lippoutou|Élektek|Magmar|Scarabrute|Tauros|Magicarpe|Léviator|Lokhlass|Métamorph|Évoli|Aquali|Voltali|Pyroli|Porygon|Amonita|Amonistar|Kabuto|Kabutops|Ptéra|Ronflex|Artikodin|Électhor|Sulfura|Minidraco|Draco|Dracolosse|Mewtwo|Mew|Germignon|Macronium|Méganium|Héricendre|Feurisson|Typhlosion|Kaiminus|Crocrodil|Aligatueur|Fouinette|Fouinar|Hoothoot|Noarfang|Coxy|Coxyclaque|Mimigal|Migalos|Nostenfer|Loupio|Lanturn|Pichu|Mélo|Toudoudou|Togepi|Togetic|Natu|Xatu|Wattouat|Lainergie|Pharamp|Joliflor|Marill|Azumarill|Simularbre|Tarpaud|Granivol|Floravol|Cotovol|Capumain|Tournegrin|Héliatronc|Yanma|Axoloto|Maraiste|Mentali|Noctali|Cornèbre|Roigada|Feuforêve|Zarbi|Qulbutoké|Girafarig|Pomdepik|Foretress|Insolourdo|Scorplane|Steelix|Snubbull|Granbull|Qwilfish|Cizayox|Caratroc|Scarhino|Farfuret|Teddiursa|Ursaring|Limagma|Volcaropod|Marcacrin|Cochignon|Corayon|Rémoraid|Octillery|Cadoizo|Démanta|Airmure|Malosse|Démolosse|Hyporoi|Phanpy|Donphan|Porygon2|Cerfrousse|Queulorior|Debugant|Kapoera|Lippouti|Élekid|Magby|Écrémeuh|Leuphorie|Raikou|Entei|Suicune|Embrylex|Ymphect|Tyranocif|Lugia|Ho-Oh|Celebi|Arcko|Massko|Jungko|Poussifeu|Galifeu|Braségali|Gobou|Flobio|Laggron|Medhyèna|Grahyèna|Zigzaton|Linéon|Chenipotte|Armulys|Charmillon|Blindalys|Papinox|Nénupiot|Lombre|Ludicolo|Grainipiot|Pifeuil|Tengalice|Nirondelle|Hélédelle|Goélise|Bekipan|Tarsal|Kirlia|Gardevoir|Arakdo|Maskadra|Balignon|Chapignon|Parecool|Vigoroth|Monaflèmit|Ningale|Ninjask|Munja|Chuchmur|Ramboum|Brouhabam|Makuhita|Hariyama|Azurill|Tarinor|Skitty|Delcatty|Ténéfix|Mysdibule|Galekid|Galegon|Galeking|Méditikka|Charmina|Dynavolt|Élecsprint|Posipi|Négapi|Muciole|Lumivole|Rosélia|Gloupti|Avaltout|Carvanha|Sharpedo|Wailmer|Wailord|Chamallot|Camérupt|Chartor|Spoink|Groret|Spinda|Kraknoix|Vibraninf|Libégon|Cacnea|Cacturne|Tylton|Altaria|Mangriff|Séviper|Séléroc|Solaroc|Barloche|Barbicha|Écrapince|Colhomard|Balbuto|Kaorine|Lilia|Vacilys|Anorith|Armaldo|Barpau|Milobellus|Morphéo|Kecleon|Polichombr|Branette|Skelénox|Téraclope|Tropius|Éoko|Absol|Okéoké|Stalgamin|Oniglali|Obalie|Phogleur|Kaimorse|Coquiperl|Serpang|Rosabyss|Relicanth|Lovdisc|Draby|Drackhaus|Drattak|Terhal|Métang|Métalosse|Regirock|Regice|Registeel|Latias|Latios|Kyogre|Groudon|Rayquaza|Jirachi|Deoxys|Tortipouss|Boskara|Torterra|Ouisticram|Chimpenfeu|Simiabraz|Tiplouf|Prinplouf|Pingoléon|Étourmi|Étourvol|Étouraptor|Keunotor|Castorno|Crikzik|Mélokrik|Lixy|Luxio|Luxray|Rozbouton|Roserade|Kranidos|Charkos|Dinoclier|Bastiodon|Cheniti|Cheniselle|Papilord|Apitrini|Apireine|Pachirisu|Mustébouée|Mustéflott|Ceribou|Ceriflor|Sancoki|Tritosor|Capidextre|Baudrive|Grodrive|Laporeille|Lockpin|Magirêve|Corboss|Chaglam|Chaffreux|Korillon|Moufouette|Moufflair|Archéomire|Archéodong|Manzaï|Mime Jr.|Ptiravi|Pijako|Spiritomb|Griknot|Carmache|Carchacrok|Goinfrex|Riolu|Lucario|Hippopotas|Hippodocus|Rapion|Drascore|Cradopaud|Coatox|Vortente|Écayon|Luminéon|Babimanta|Blizzi|Blizzaroi|Dimoret|Magnézone|Coudlangue|Rhinastoc|Bouldeneu|Élekable|Maganon|Togekiss|Yanmega|Phyllali|Givrali|Scorvol|Mammochon|Porygon-Z|Gallame|Tarinorme|Noctunoir|Momartik|Motisma|Créhelf|Créfollet|Créfadet|Dialga|Palkia|Heatran|Regigigas|Giratina|Cresselia|Phione|Manaphy|Darkrai|Shaymin|Arceus|Victini|Vipélierre|Lianaja|Majaspic|Gruikui|Grotichon|Roitiflam|Moustillon|Mateloutre|Clamiral|Ratentif|Miradar|Ponchiot|Ponchien|Mastouffe|Chacripan|Léopardus|Feuillajou|Feuiloutan|Flamajou|Flamoutan|Flotajou|Flotoutan|Munna|Mushana|Poichigeon|Colombeau|Déflaisan|Zébibron|Zéblitz|Nodulithe|Géolithe|Gigalithe|Chovsourir|Rhinolove|Rototaupe|Minotaupe|Nanméouïe|Charpenti|Ouvrifier|Bétochef|Tritonde|Batracné|Crapustule|Judokrak|Karaclée|Larveyette|Couverdure|Manternel|Venipatte|Scobolide|Brutapode|Doudouvet|Farfaduvet|Chlorobule|Fragilady|Bargantua|Mascaïman|Escroco|Crocorible|Darumarond|Darumacho|Maracachi|Crabicoque|Crabaraque|Baggiguane|Baggaïd|Cryptéro|Tutafeh|Tutankafer|Carapagos|Mégapagos|Arkéapti|Aéroptéryx|Miamiasme|Miasmax|Zorua|Zoroark|Chinchidou|Pashmilla|Scrutella|Mesmérella|Sidérella|Nucléos|Méios|Symbios|Couaneton|Lakmécygne|Sorbébé|Sorboul|Sorbouboul|Vivaldaim|Haydaim|Emolga|Carabing|Lançargot|Trompignon|Gaulet|Viskuse|Moyade|Mamanbo|Statitik|Mygavolt|Grindur|Noacier|Tic|Clic|Cliticlic|Anchwatt|Lampéroie|Ohmassacre|Lewsor|Neitram|Funécire|Mélancolux|Lugulabre|Coupenotte|Incisache|Tranchodon|Polarhume|Polagriffe|Hexagel|Escargaume|Limaspeed|Limonde|Kungfouine|Shaofouine|Drakkarmin|Gringolem|Golemastoc|Scalpion|Scalproie|Frison|Furaiglon|Gueriaigle|Vostourno|Vaututrice|Aflamanoir|Fermite|Solochi|Diamat|Trioxhydre|Pyronille|Pyrax|Cobaltium|Terrakium|Viridium|Boréas|Fulguris|Reshiram|Zekrom|Démétéros|Kyurem|Keldeo|Meloetta|Genesect|Marisson|Boguérisse|Blindépique|Feunnec|Roussil|Goupelin|Grenousse|Croâporal|Amphinobi|Sapereau|Excavarenne|Passerouge|Braisillon|Flambusard|Lépidonille|Pérégrain|Prismillon|Hélionceau|Némélios|Flabébé|Floette|Florges|Cabriolaine|Chevroum|Pandespiègle|Pandarbare|Couafarel|Psystigri|Mistigrix|Monorpale|Dimoclès|Exagide|Fluvetin|Cocotine|Sucroquin|Cupcanaille|Sepiatop|Sepiatroce|Opermine|Golgopathe|Venalgue|Kravarech|Flingouste|Gamblast|Galvaran|Iguolta|Ptyranidur|Rexillius|Amagara|Dragmara|Nymphali|Brutalibré|Dedenne|Strassie|Mucuscule|Colimucus|Muplodocus|Trousselin|Brocélôme|Desséliande|Pitrouille|Banshitrouye|Grelaçon|Séracrawl|Sonistrelle|Bruyverne|Xerneas|Yveltal|Zygarde|Diancie|Hoopa|Volcanion".split("|");
// 2 letters a Pokémon (a = Normal ... r = Fée, - = none), in the order of NAMES
const TY = "dhdhdhb-b-bjc-c-c-l-l-ljlhlhlhajajaja-a-ajajh-h-e-e-i-i-h-h-hih-h-hir-r-b-b-ararhjhjdhdhdhldldlhlhi-i-a-a-c-c-g-g-b-b-c-c-cgk-k-k-g-g-g-dhdhdhchchmimimib-b-ckckeqeqajajajc-cfh-h-c-cfnhnhnhmik-k-c-c-e-e-dkdki-i-g-g-a-h-h-imima-d-a-c-c-c-c-c-ckkrljfke-b-l-a-c-cjcfa-a-c-e-b-a-mcmcmcmcmja-fjejbjo-o-ojk-k-d-d-d-b-b-b-c-c-c-a-a-ajajljljlhlhhjcecee-r-arr-rjkjkje-e-e-d-crcrm-c-djdjdja-d-d-ljcicik-p-pjckn-k-k-akl-lqa-ijqir-r-chlqlmlgpfa-a-b-bmfificmc-c-fjcjqjpbpbcoi-i-a-a-a-g-g-fke-b-a-a-e-b-c-mimimpkjbjkdd-d-d-b-bgbgc-cicip-p-a-a-l-l-ljl-lhcdcdcdd-dpdpajajcjcjkrkrkrlcljd-dga-a-a-liljlna-a-a-g-g-arm-a-a-pnqrqmqmqmgkgke-e-e-e-l-l-dhh-h-cpcpc-c-bibib-k-k-a-i-ioiod-dpajoja-h-mkmkcicic-cpikikmdmdmlmlc-c-a-a-n-n-n-n-djk-p-k-f-f-fcfcfcc-c-c-cmc-o-o-ojqkqkqkm-f-q-okokc-i-ojqkk-d-d-dib-bgbgc-c-cqajajaja-acl-l-e-e-e-dhdhm-m-mqmql-ldljljlje-c-c-d-d-c-cia-njnja-a-n-pja-a-k-hphpqkqkm-kra-ajnpoioioia-g-gqi-i-hlhphghgd-c-c-cjdfdfpfeqa-imd-e-b-rjljd-f-ijfia-kgmqn-fnenk-k-k-qocobqa-nok-c-c-p-d-a-kbd-d-d-b-bgbgc-c-c-a-a-a-a-a-p-p-d-d-b-b-c-c-k-k-ajajaje-e-m-m-m-kjkji-iqa-g-g-g-c-cicig-g-ldldldlhlhlhdrdrd-d-c-ipipipb-b-d-lmlmpgpgkjn-n-cmcmmjmjh-h-p-p-a-a-k-k-k-k-k-k-cjcjf-f-f-adadejl-lqdhdhcncnc-leledqdqq-q-q-e-e-e-k-k-nbnbnbo-o-o-f-f-f-l-l-ieg-g-o-ininpqpqa-ajajpjpjb-lqpopopolblbqgmgdgj-ejoboeijofcgaklqd-d-dgb-b-bkc-c-cpa-aiajbjbjl-l-ljbabar-r-r-d-d-g-gpa-k-k-qnqnqnr-r-r-r-pkpkmcmchchoc-c-eaeamomomfmfr-gjermro-o-o-qrndndndndf-f-jojor-pjoimrknbc";
const TYPES = ["Normal", "Feu", "Eau", "Plante", "Électrik", "Glace", "Combat", "Poison", "Sol", "Vol", "Psy", "Insecte", "Roche", "Spectre", "Dragon", "Ténèbres", "Acier", "Fée"];
const nameOf = id => NAMES[id - 1] || "n° " + id;
const typesOf = id => [...TY.slice(2 * (id - 1), 2 * id)].filter(c => c >= "a" && c <= "r").map(c => TYPES[c.charCodeAt(0) - 97]).join(" · ");
const raidsOf = day => (day ? REGIONS.filter(([k]) => day[k]).map(([k, region]) => ({ region, id: day[k], name: nameOf(day[k]) })) : []);

// the latest published day, and how many days ago it is on Paris time
function pick(ctx) {
  const days = ctx.state.days || {}, keys = Object.keys(days).sort();
  if (!keys.length) return null;
  const key = keys[keys.length - 1], day = dayOf(key), ago = Math.max(0, dayOf(ctx.now, ZONE) - day);
  const when = ago === 0 ? "aujourd'hui" : ago === 1 ? "hier" : sayDay(day, "fr-FR", { day: "numeric", month: "short" });
  return { day, ago, when, list: raidsOf(days[key]), before: keys.slice(0, -1).reverse().slice(0, 4).map(k => ({ day: dayOf(k), list: raidsOf(days[k]) })) };
}

const spark = (font, o = {}) => Icon("sparkle", { font, style: "duotone", color: ink, fill: GOLD, label: "Shiny", ...o });
const refresh = o => round("arrow-clockwise", "Actualiser", "refresh", undefined, o);
const titleOf = p => (p.ago === 0 ? "Shiny du jour" : "Shiny du " + sayDay(p.day, "fr-FR", { day: "numeric", month: "short" }));
// medium: 3 columns x 2 rows, the name over its region
const cell = r => VStack({ align: "leading", spacing: 6, ...LEFT, hidden: !r }, t(r ? r.name : "—", 15, "semibold", { minScale: 0.85 }), second(r ? r.region : "—", 13));
const grid3 = list => VStack({ align: "leading", spacing: 6, ...LEFT }, [0, 3].map(i => HStack({ spacing: 8, align: "top" }, cell(list[i]), cell(list[i + 1]), cell(list[i + 2]))));
// large: 2 columns x 3 rows, the region on its sign, the name, its types
// (the types only in extraLarge, where there is room)
const card = r => VStack({ align: "leading", spacing: 6, ...LEFT, hidden: !r },
  chip(r ? r.region : "—", 13, { height: 24 }), t(r ? r.name : "—", 15, "semibold"), second(r ? typesOf(r.id) : "—", 13));
const grid2 = list => VStack({ align: "leading", spacing: 12, ...LEFT }, [0, 2, 4].map(i => HStack({ spacing: 12, align: "top" }, card(list[i]), card(list[i + 1]))));
const empty = ctx => VStack({ ...root, spacing: 8, align: "leading" },
  HStack({ spacing: 8, maxWidth: "infinity" }, spark(28), Spacer(), ctx.family === "small" ? null : refresh({ frameAlign: "trailing" })),
  t("Shiny du jour", ctx.family === "small" ? 15 : 17, "semibold"),
  second(ctx.family === "small" ? "Bientôt ici" : "Les raids du jour arrivent bientôt", 13, { lineLimit: 2 }), Spacer());

function head(ctx, p) {
  const date = sayDay(p.day, "fr-FR", { weekday: "long", day: "numeric", month: "long" });
  return HStack({ spacing: 12, align: "top", maxWidth: "infinity" },
    spark(34, { padding: { top: 4 } }),
    VStack({ align: "leading", spacing: 2, ...LEFT }, second(date, 15), t(titleOf(p), 28, "bold", { accentable: true })),
    refresh({ frameAlign: "topTrailing" }));
}

widget = {
  layout: 2,
  initialState: { days: null, at: 0 },
  refreshMinutes: 60,
  async load(ctx) {
    const r = await fetch(RAIDS);
    if (!r.ok) throw new Error("HTTP " + r.status + " for daily raids: " + (await r.text()).slice(0, 200));
    const j = await r.json();
    if (!j || typeof j.days !== "object" || !Object.keys(j.days).length) throw new Error("daily raids: no days");
    ctx.state.days = Object.fromEntries(Object.keys(j.days).sort().slice(-5).map(k => [k, j.days[k]]));
    ctx.state.at = ctx.now;
  },
  actions: { async refresh(ctx) { await widget.load(ctx); } },
  leftOut: { small: ["refresh"] },
  render(ctx) {
    const f = ctx.family, p = pick(ctx);
    if (!p) return empty(ctx);
    if (f === "small") {
      const h = Math.floor((ctx.height - 40 - 32) / 2);
      return VStack({ ...root, spacing: 0 }, List({ id: "raids", spacing: 0 },
        Header({ height: 32 }, t(p.ago === 0 ? "Shiny" : p.ago === 1 ? "Hier" : p.when, 17, "semibold", { ...LEFT })),
        p.list.map(r => VStack({ align: "leading", spacing: 4, height: h, ...LEFT }, t(r.name, 15, "semibold"), second(r.region, 13)))));
    }
    if (f === "medium") {
      return VStack({ ...root, spacing: 2, align: "leading" },
        HStack({ spacing: 8, height: 34, maxWidth: "infinity" }, spark(28), t(titleOf(p), 20, "bold", { accentable: true, ...LEFT }), refresh({ frameAlign: "trailing" })),
        Link(GAME, grid3(p.list)), Spacer({ minLength: 0 }));
    }
    const before = f === "extraLarge" ? VStack({ align: "leading", spacing: 8, ...LEFT },
      t("Jours précédents", 15, "semibold"),
      p.before.map(d => HStack({ spacing: 8, align: "top", ...LEFT },
        t(sayDay(d.day, "fr-FR", { day: "numeric", month: "short" }), 13, "semibold", { width: 56, color: muted }),
        second(d.list.map(r => r.name).join(", "), 13, { lineLimit: 3, ...LEFT })))) : null;
    return VStack({ ...root, spacing: 14, align: "leading" }, head(ctx, p), Link(GAME, grid2(p.list)), before, Spacer({ minLength: 0 }));
  },
  lockScreen: {
    circular: ctx => { const p = pick(ctx); return VStack({ spacing: 0 }, Icon("sparkle", { font: 20, style: "fill", label: "Shiny" }), Text(p && p.list[0] ? p.list[0].name : "Shiny", { font: 13, weight: "semibold", lineLimit: 1, minScale: 0.6 })); },
    rectangular: ctx => {
      const p = pick(ctx), names = p ? p.list.map(r => r.name) : [];
      return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
        Text(p ? (p.ago === 0 ? "Shiny du jour" : "Shiny d'" + p.when) : "Shiny du jour", { font: 15, weight: "semibold", lineLimit: 1 }),
        Text(p ? names.slice(0, 3).join(", ") : "Raids à venir", { font: 15, lineLimit: 1, minScale: 0.6 }),
        Text(p ? names.slice(3).join(", ") : "", { font: 15, lineLimit: 1, minScale: 0.6 }));
    },
    inline: ctx => { const p = pick(ctx); return Text(p && p.list[0] ? "Shiny : " + p.list[0].name + " +" + (p.list.length - 1) : "Shiny du jour"); },
  },
};
