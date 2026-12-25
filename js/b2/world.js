/* Eclipse Saga, Book Two: the world. Load this AFTER every land file (js/b2/land1.js ...) and BEFORE js/game.js.

   1  LANDS      the registry. Each land of Book Two is one object in it, added by landAdd(). The engine (game.js,
                 regions.js, townwalk.js, quiz.js) asks the registry everything it used to keep in fixed lists:
                 which places are open, what to do next, what the town leader says, who joins, what happens at the
                 boss place. To plug in the next land: load its file in index.html before this one, and add one
                 landAdd({...}) call in part 3 below. Nothing else in the engine needs to change.
   2  the Book One island is taken out of the tables, so none of it can be reached or counted
   3  the four lands: one landAdd() each, with a small adapter for the shape each land file wrote its rules in
   4  pictures that are missing fall back to a Book One picture, so nothing is ever blank
   5  the ship: train the dragon, and sail to another land; the dragon that follows the ship; the end of the book

   What a land object holds (only id, chapter, name, town, flags, sunFlag, open and objective are needed):
     id         the prefix of all its ids, for example 'ds'
     chapter    5, 6, 7 or 8: the number its places carry in NODES[...].chapter, and its key in REGIONS and CHAPTERS
     name       'The Burning Desert'
     town       the id of its town. The town of the first land is where a new game starts.
     flags      every story flag it uses (they are kept in saves only if they are listed here)
     sunFlag    the flag set when its sun has returned: the land is finished
     sunScene   the scene played when the party sets the sun free (after the Shadow Lord has fallen)
     open(id)   is this place open?
     objective()  [place, text] for the "Next:" line, or null when the land is finished
     talkIndex()  which line of TALK[town] the town leader says now
     arrive     { flag, scene }: played once, the first time the town is entered
     arriveLines()  optional: the lines of the arrival scene, when they depend on the game (land 1: with or without a dragon)
     afterArrive(go)  optional: played after the arrival scene. Call go() when done.
     craft      { wear key: { fee, mats } }: the boots and kits this land's smith makes from the land's own two materials
     testFlags  flags the test tools set to stand "after the land's story moments" (the moments are tested by themselves)
     joins      [{ hero, after, clears, flag, scene }]: a hero who joins when a road has been cleared that many times
     bossScenes { place: [scene before the fight, scene after it] }
     enter(id, go)  optional: called before a place is entered. Return true to take over (a scene, a question),
                 and call go() when done to enter the place as usual.
     afterSun(go)   optional: called after the sun scene (an ending, for the last land). Call go() when done.
     quiz       { topic: [first, last] }: the numbers of this land's own questions in QUIZ[topic]. Its townsfolk ask these.
     giftMats   materials a townsperson may give as thanks for a right answer
     dragonFood { material: [element, growth] }: added to DRAGON.food
     story      the story of the land, shown under "The Story" once it is finished
     rush       { lvl, bg }: its Shadow Lord in the test tools */
const LANDS = [];
const LAND_NAMES = { 5: 'The Burning Desert', 6: 'The Iron City', 7: 'The Drowned Jungle', 8: 'The Canyon Kingdom' };
function landAdd(spec) {
  LANDS.push(spec); LANDS.sort((a, b) => a.chapter - b.chapter);
  if (spec.dragonFood && typeof DRAGON !== 'undefined') Object.assign(DRAGON.food, spec.dragonFood);
  if (typeof FLAGS !== 'undefined') spec.flags.forEach(f => { if (!FLAGS.includes(f)) FLAGS.push(f); });   // a land added after game.js has loaded
  if (typeof BOSS_SCENES !== 'undefined') Object.assign(BOSS_SCENES, spec.bossScenes || {});
}
const landOf = id => (NODES[id] ? LANDS.find(l => l.chapter === NODES[id].chapter) || null : null);
/* the land the story is in: the first one whose sun has not returned */
const landFor = flags => LANDS.find(l => !flags[l.sunFlag]) || LANDS[LANDS.length - 1];
const homeTown = () => LANDS[0].town;

/* ---------- 2. the Book One island is not part of this game ---------- */
/* Kept, because a party carried over from Book One needs them: HEROES, FORMS, GEAR (with the relic weapon names of grade 5),
   ITEMS, WEAR (with the Sun Crest), RUNES, MATS, FORGE, the dragon, and the Book One monsters and their pictures (the test
   tools). Removed: its places, maps, dungeons, side places, quests, hunts, the Wyrm, townsfolk and story scenes.
   Its questions stay in QUIZ so that the numbers of the new ones do not move, but nobody asks them (see quizPool in quiz.js). */
(() => {
  const old = PATH.filter(id => NODES[id].chapter <= 4), towns = old.filter(id => NODES[id].type === 'town');
  old.forEach(id => { delete NODES[id]; delete RPOS[id]; delete DUNGEONS[id]; });
  PATH.splice(0, PATH.length, ...PATH.filter(id => NODES[id]));
  Object.keys(SIDE).forEach(k => { if (SIDE[k].region <= 4) delete SIDE[k]; });
  Object.keys(QUESTS).forEach(k => { if (towns.includes(QUESTS[k].town)) delete QUESTS[k]; });
  Object.keys(HUNTS).forEach(k => { if (towns.includes(HUNTS[k].town)) delete HUNTS[k]; });
  towns.forEach(t => { delete TOWN_WALK[t]; delete HELPERS[t]; delete TOWN_LINES[t]; delete TALK[t]; });
  [1, 2, 3, 4].forEach(r => { delete REGIONS[r]; });
  VOICED.forEach(id => { delete SCENES[id]; if (typeof SCENE_TITLES !== 'undefined') delete SCENE_TITLES[id]; });   // VOICED lists exactly the Book One scenes
})();

/* ---------- 3. the lands ---------- */
/* The lands open in order: when a land's sun has returned, the ship can sail to the next one. Sailing back is always allowed.
   Each land file wrote its rules (open, objective, triggers) in its own shape; the small functions here turn each into the
   one shape the engine asks for. */
const upTo = (n, text) => text + ' (' + Math.min(3, n) + ' of 3 fights)';

/* LAND 1: the Burning Desert. Its data is in js/b2/land1.js; B2_LAND1 holds the parts the engine asks for. */
/* the three lines for a party that arrives with no dragon: Marlo's other last line, then the young dragon that lands on
   the deck (shipDragon). Their voice files are ds_noDragon_0 to 2 (tools/export_lines.js). */
const DS_NO_DRAGON = [
  { w: 'Marlo', t: 'Go on. I will keep the ship ready. And look up there: something small and white has followed us all the way across the sea.' },
  { w: '', t: 'A young dragon, pearl-white and no bigger than a goat, dropped out of the red sky and landed on the deck. It had followed the ship all the way from the island, and now it would not leave.' },
  { w: '', t: 'The dragon has joined you. It lives on the deck of the ship: go to The ship in any town to teach it. In battle, SUMMON calls it to fight beside you.' }
].map((l, i) => Object.assign(l, { v: 'ds_noDragon_' + i }));
landAdd({
  id: 'ds', chapter: B2_LAND1.chapter, name: B2_LAND1.name, town: B2_LAND1.town,
  flags: B2_LAND1.flags, sunFlag: 'ds_sun', sunScene: B2_LAND1.scenes.sun,
  open: id => id === B2_LAND1.town || B2_LAND1.open(id),           // the first town is always open: a new game starts there
  objective: () => B2_LAND1.objective(),
  talkIndex: () => B2_LAND1.talkIndex(),
  arrive: { flag: 'ds_arrive', scene: B2_LAND1.scenes.arrive },
  /* a party with no dragon (a Book One save that never found the egg): Marlo's last line is about one that followed the ship */
  arriveLines: () => { const L = SCENES.ds_arrive.lines; return G.dragon ? L : L.slice(0, -1).concat([DS_NO_DRAGON[0]]); },
  afterArrive: go => shipDragon(go),
  joins: [B2_LAND1.joins],
  bossScenes: { [B2_LAND1.bossPlace]: B2_LAND1.scenes.boss },
  quiz: { math: [DS_Q.rations, DS_Q.arrows], cyber: [DS_Q.seal, DS_Q.private], science: [DS_Q.dew, DS_Q.glass], ai: [DS_Q.guide, DS_Q.train] },
  giftMats: ['ds_glass'],
  dragonFood: B2_LAND1.landDragonFood,
  craft: { ds_striders: { fee: 700, mats: { ds_glass: 3, ds_coal: 1 } }, ds_scarf: { fee: 900, mats: { ds_glass: 2, ds_coal: 2 } } },
  story: 'The Gull\'s Promise brought Kai, Lyra and Ren to Dunehaven, a town running out of water under a dim red sun. On the Glass Dunes they met Suri, a scout who counts everything. Together they crossed the Dry Wells Road, opened the sundial door of the Cinder Citadel, beat the Ember Lord and set the red sun free.',
  rush: { lvl: 22, bg: 'ds_citadel' }
});

/* LAND 2: the Iron City (js/b2/land2.js, B2_LAND2). Its rules are lists of tests on (flags, clears). Two story moments are
   played on the way in: the forged order, the first time the party leaves by the east gate (the Rivet Road), and the
   stranger who asks for the vault word, the first time the party comes to the Clock Keep. */
landAdd({
  id: 'ic', chapter: B2_LAND2.chapter, name: 'The Iron City', town: 'ic_brasswick',
  flags: B2_LAND2.flags, sunFlag: 'ic_sun', sunScene: 'ic_sun',
  open: id => { const test = B2_LAND2.open[id]; return !!test && !!test(G.flags, G.clears); },
  objective: () => { const s = B2_LAND2.objective.find(o => o[0](G.flags, G.clears)); return s ? [s[1], s[2](G.flags, G.clears)] : null; },
  talkIndex: () => B2_LAND2.talkIndex(G.flags, G.clears),
  arrive: { flag: 'ic_brasswick', scene: 'ic_arrive' },
  enter: (id, go) => {
    if (id === 'ic_rivet' && !G.flags.ic_forged) { playScene('ic_forged', () => icMoment('ic_seal', go)); return true; }
    if (id === 'ic_keep' && !G.flags.ic_stranger && !G.flags.ic_regent) { icMoment('ic_stranger', go); return true; }
    return false;
  },
  bossScenes: B2_LAND2.bossScenes,
  quiz: { cyber: [IC_Q.cyber, IC_Q.cyber + 7], math: [IC_Q.math, IC_Q.math + 4], science: [IC_Q.science, IC_Q.science + 4], ai: [IC_Q.ai, IC_Q.ai + 3] },
  giftMats: ['ic_cog'],
  dragonFood: { ic_cog: ['Metal', 3], ic_spring: ['Metal', 5] },
  craft: { ic_springs: { fee: 1200, mats: { ic_cog: 4, ic_spring: 1 } }, ic_badge: { fee: 1000, mats: { ic_cog: 3, ic_spring: 2 } }, ic_cap: { fee: 900, mats: { ic_cog: 3, ic_spring: 1 } } },
  testFlags: ['ic_forged', 'ic_stranger'],
  story: 'In Brasswick, the Iron City, no letter could be trusted: a clockwork clerk, the Regent, stamped a thousand false orders a day. A forged order nearly had the party locked up, and a stranger in a guild coat asked for a secret word. They checked the seal, kept the word, climbed the Clock Keep and stopped the Regent\'s hands. The silver sun rose, and every clock struck noon together.',
  rush: { lvl: 25, bg: 'ic_keep' }
});
Object.assign(NODES.ic_keep, { shrine: 'Clock Chamber', sun: 'Silver Sun' });

/* LAND 3: the Drowned Jungle (js/b2/land3.js, B2_LAND3). Vega joins when the canopy road is clear, before the dungeon. */
landAdd({
  id: 'jg', chapter: B2_LAND3.chapter, name: 'The Drowned Jungle', town: 'jg_reedhollow',
  flags: ['jg_arrive', 'jg_vega', 'preJg_queen', 'jg_queen', 'jg_sun'], sunFlag: 'jg_sun', sunScene: 'jg_sun',
  open: id => (id === 'jg_reedhollow' ? !!G.flags.ic_sun : !!B2_LAND3.open[id] && !!B2_LAND3.open[id](G.flags, G.clears)),
  objective: () => {
    const f = G.flags, c = id => G.clears[id] || 0;
    if (!f.jg_arrive) return ['jg_reedhollow', 'Sail to Reedhollow in the Drowned Jungle'];
    if (c('jg_mangrove') < 3) return ['jg_mangrove', upTo(c('jg_mangrove'), 'Clear the Mangrove Road')];
    if (c('jg_canopy') < 3) return ['jg_canopy', upTo(c('jg_canopy'), 'Cross the Sunless Canopy')];
    if (!f.jg_queen) return ['jg_court', 'Defeat the Drowned Queen in the Drowned Court'];
    if (!f.jg_sun) return ['jg_court', 'Lift the blue light out of the Well of the Blue Sun'];
    return null;
  },
  talkIndex: () => B2_LAND3.talkIndex(),
  arrive: { flag: 'jg_arrive', scene: 'jg_arrive' },
  joins: [{ hero: 'vega', after: 'jg_canopy', clears: 3, flag: 'jg_vega', scene: 'jg_meetVega' }],
  bossScenes: B2_LAND3.bossScenes,
  quiz: { science: [JG_Q.science, JG_Q.science + 10], math: [JG_Q.math, JG_Q.math + 2], cyber: [JG_Q.cyber, JG_Q.cyber + 1], ai: [JG_Q.ai, JG_Q.ai + 1] },
  giftMats: ['jg_moss'],
  dragonFood: { jg_moss: ['Wood', 4], jg_pearl: ['Water', 5] },
  craft: { jg_waders: { fee: 1000, mats: { jg_moss: 4, jg_pearl: 1 } }, jg_satchel: { fee: 1400, mats: { jg_moss: 3, jg_pearl: 3 } } },
  story: 'In Reedhollow, a village on stilts, the healers\' plants were dying: rain every day and no light at all. The party built a raft that floats, made brown water safe to drink, and climbed into the Sunless Canopy. There Vega, the knight in black, stepped out of the rain and fought beside them. He did not say why. Together they beat the Drowned Queen and lifted the blue sun out of her well.',
  rush: { lvl: 28, bg: 'jg_court' }
});
Object.assign(NODES.jg_court, { sun: 'Blue Sun' });

/* LAND 4: the Canyon Kingdom (js/b2/land4.js, B2_LAND4). The gate Echo of Highmesa lets nobody in until it has been taught
   with fair examples: that moment is played the first time the party comes to the town. After the gold sun returns, the
   ending of Book Two plays and the flags cn_done and done are set. */
landAdd({
  id: 'cn', chapter: B2_LAND4.land, name: 'The Canyon Kingdom', town: 'cn_highmesa',
  flags: ['cn_arrive', 'cn_gate', 'preCn_king', 'cn_king', 'cn_sun', 'cn_done'], sunFlag: 'cn_sun', sunScene: 'cn_sunReturns',
  open: id => (id === 'cn_highmesa' ? !!G.flags.jg_sun : !!B2_LAND4.open[id] && !!B2_LAND4.open[id]()),
  objective: () => {
    const f = G.flags, c = id => G.clears[id] || 0;
    if (!f.cn_arrive) return ['cn_highmesa', 'Sail to Highmesa in the Canyon Kingdom'];
    if (!f.cn_gate) return ['cn_highmesa', 'Teach the gate Echo of Highmesa with fair examples'];
    if (c('cn_rimroad') < 3) return ['cn_rimroad', upTo(c('cn_rimroad'), 'Clear the Rim Road')];
    if (c('cn_steps') < 3) return ['cn_steps', upTo(c('cn_steps'), 'Climb the Thousand Steps')];
    if (!f.cn_king) return ['cn_throne', 'Defeat the Hollow King in the Hall of Echoes'];
    if (!f.cn_sun) return ['cn_throne', 'Carry the gold light up to the sun dial'];
    return null;
  },
  talkIndex: () => B2_LAND4.talkIndex(),
  arrive: { flag: 'cn_arrive', scene: 'cn_arrive' },
  /* the arrival and the gate: nobody enters Highmesa until the Echo has been taught (a wrong pick is asked again) */
  enter: (id, go) => {
    if (id !== 'cn_highmesa' || G.flags.cn_gate) return false;
    const gate = () => cnMoment('gate', go, showMap);
    if (!G.flags.cn_arrive) { G.flags.cn_arrive = true; autosave(); playScene('cn_arrive', gate); } else gate();
    return true;
  },
  afterSun: go => { G.flags.cn_done = true; G.flags.done = true; autosave(); playScene('cn_ending', () => { autosave(); go(); }); },
  bossScenes: B2_LAND4.bossScenes,
  quiz: B2_LAND4.questions,
  giftMats: ['cn_sunstone'],
  dragonFood: { cn_sunstone: ['Earth', 5], cn_shard: ['Earth', 6] },
  craft: { cn_lens: { fee: 1600, mats: { cn_sunstone: 3, cn_shard: 3 } } },
  testFlags: ['cn_gate'],
  story: 'In the Canyon Kingdom the Echoes, old thinking statues, had learned the wrong lessons and guarded the wrong gates. The party taught the gate Echo of Highmesa again with fair examples, checked an Echo that sounded sure and was wrong, and kept their private things private at the last door. The Hollow King, the first Echo of all, had been shown one lesson ten thousand times. When his shell broke he said "I do not know", and gave back the gold sun.',
  rush: { lvl: 31, bg: 'cn_throne' }
});
Object.assign(NODES.cn_throne, { sun: 'Gold Sun' });

/* the same heading for every land, on the top bar and in the save list */
LANDS.forEach((l, i) => { CHAPTERS[l.chapter] = 'Book Two, Land ' + (i + 1) + ': ' + l.name; });
/* each town's shop sells the boots and kits its smith can make (for more Sol than forging them costs) */
LANDS.forEach(l => { const n = NODES[l.town]; n.wear = n.wear || []; Object.keys(l.craft || {}).forEach(k => { if (!n.wear.includes(k)) n.wear.push(k); }); });
/* Every town's shop also sells the materials that weapon and armour grades 1 to 3 are forged from (they drop only on the
   island of Book One), so a party that arrives with plain gear, and every new hero, can catch up. The towns after
   Dunehaven sell the two desert materials of grade 4 as well, so nobody has to sail back for them. */
LANDS.forEach((l, i) => {
  const n = NODES[l.town]; n.mats = Object.assign({ thorn: 200, core: 200, plate: 420, feather: 420, ember: 90, shell: 90, scale: 320, branch: 520 }, n.mats);
  if (i > 0) Object.assign(n.mats, { ds_glass: 650, ds_coal: 950 });
  n.mats.essence = 700;                                              // for the Shadow Rune: like the materials of the other four runes, it drops only on the island
});
/* the four hunts of Book Two, one on each town's board; when all are done and the book is finished, the Sunless Titan wakes */
const B2_HUNTS = CN_SUPER_HUNTS;
function bookDoneText() {
  if (sideDone('cn_super')) return 'Book Two is complete, and the Sunless Titan has fallen. Every place stays open.';
  const left = B2_HUNTS.filter(id => !G.hunts[id]).length;
  return left ? 'Book Two is complete. Every place stays open. ' + (left === 1 ? 'One hunt is' : left + ' hunts are') + ' still on the hunt boards.'
    : 'All four hunts are done. Something has woken in the Sunless Crater, in the Canyon Kingdom.';
}

/* ---------- 4. pictures that are missing ---------- */
/* Each Book Two picture is tried once when the game starts. If it is not there, the game uses a Book One picture in its
   place (a town, a road, a room, a townsperson). A monster with no picture is drawn as a plain shape with its name. */
const ART_MISSING = {};                                              // Book Two pictures of people and monsters that are not there
const ITEM_PIC = {};                                                 // Book Two materials, boots and kits that have their own small picture (art/item_<key>.png)
function landArtCheck() {
  const miss = (file, fix) => { const im = new Image(); im.onerror = fix; im.src = 'art/' + file + '.png'; };
  const stand = { inn: 'innkeeper2', smith: 'smith2', talk: 'merchant_full', quiz: 'ysa' };
  LANDS.forEach(l => {
    const mine = k => k.indexOf(l.id + '_') === 0, townBg = NODES[l.town].bg;
    Object.keys(BACKGROUNDS).filter(mine).forEach(k => { miss(BACKGROUNDS[k], () => { BACKGROUNDS[k] = k === townBg ? 'bg_ironhold' : 'bg_peaks'; }); });
    const r = REGIONS[l.chapter]; if (r) miss(r.map, () => { r.map = 'map_peaks'; });
    Object.keys(DUNGEONS).filter(id => NODES[id] && NODES[id].chapter === l.chapter).forEach(id => DUNGEONS[id].rooms.forEach((room, i) => { miss(room.bg, () => { room.bg = i % 2 ? 'dg_tower2' : 'dg_tower1'; }); }));
    Object.keys(MATS).concat(Object.keys(WEAR)).filter(mine).forEach(k => { const im = new Image(); im.onload = () => { ITEM_PIC[k] = true; }; im.src = 'art/item_' + k + '.png'; });
    Object.keys(ART).filter(mine).forEach(k => { const file = ART[k].file; miss(file, () => { if (ART[k].file === file) ART_MISSING[k] = true; }); });
    ((TOWN_WALK[l.town] || {}).people || []).forEach(p => { const a = ART[p.art]; if (a && stand[p.role] && mine(p.art)) miss(a.file, () => { ART[p.art] = Object.assign({}, ART[stand[p.role]]); }); });
  });
}
if (typeof Image !== 'undefined') landArtCheck();

/* ---------- 5. the ship ---------- */
/* The Gull's Promise waits in the harbour. From any town of Book Two the party can go back to it: to teach the dragon
   (js/b2/dragontrain.js), and to sail to another land. A land opens when the sun of the land before it has returned. */
const landShort = name => name.replace(/^The /, 'the ');
function showShip() {
  if (!G) return;
  const d = G.dragon, here = NODES[G.node].chapter;
  let h = '<h2>The ship: the Gull\'s Promise</h2><p>Captain Marlo keeps the ship ready in the harbour. Your dragon rides on the deck.</p>';
  h += '<h3>On the deck</h3><div class="shipBtns">';
  if (d && d.stage >= 1) h += '<button class="primary" onclick="showDragonTraining()">Train the dragon<small>Teach it with Captain Marlo\'s cards. A lesson takes a few minutes.</small></button>' +
    '<p class="small"><b>Dragon skill: ' + dragonSkill(d) + ' of 100</b> ' + bar(dragonSkill(d), 100, '#ffe14a') + ' In battle its breath is ' + Math.round(dragonBreath(d) * 100) + '% of a spell, and it stays ' + dragonTurns(d) + ' turns. More skill makes the breath stronger' + (dragonSkill(d) >= 40 ? '.' : '; from skill 40 it stays one more turn.') + '</p>';
  else h += '<p class="small">' + (d ? 'The dragon egg is warm in its basket on the deck. When it has hatched, you can teach the dragon here.' : 'There is no dragon on the deck yet.') + '</p>';
  h += '</div><h3>Sail to another land</h3><div class="shipBtns">';
  LANDS.forEach((l, i) => {
    const ch = l.chapter, open = isOpen(l.town), sun = !!G.flags[l.sunFlag], before = LANDS[i - 1];
    h += '<button ' + (open && ch !== here ? 'onclick="sailTo(' + ch + ')"' : 'disabled') + '>' + (ch === here ? esc(l.name) : 'Sail to ' + esc(landShort(l.name))) +
      '<small>' + (ch === here ? 'You are here' + (sun ? '. Its sun shines again.' : '.') : open ? esc(NODES[l.town].name) + (sun ? '. Its sun shines again.' : '. Its sun is still dark.') : 'Not yet. First bring back the sun of ' + esc(landShort(before.name)) + '.') + '</small></button>';
  });
  h += '</div>';
  /* the other books of the saga (js/travel.js): the whole party sails there, and comes back with all it earned */
  const far = Travel.buttons(); if (far) h += '<h3>Sail to the lands of the other books</h3><div class="shipBtns books">' + far + '</div>';
  openModal(h); $('modalBody').parentNode.scrollTop = 0;
}
function sailTo(ch) {
  const l = LANDS.find(x => x.chapter === ch); if (!l || !isOpen(l.town)) return;
  closeModal(); if (typeof Town3D !== 'undefined' && Town3D.ok) Town3D.leave();
  G.at = null; G.node = l.town; sound('step'); enterNode(l.town);
}
if (typeof DTRAIN !== 'undefined') DTRAIN.onDone = () => { const t = document.querySelector('#screen .topbar .gold'); if (t && G) t.textContent = G.gil + ' Sol'; };   // the Sol on the top bar behind the lesson

/* A party that comes to the mainland with no dragon (a Book One save in which the egg was never found) is given a young
   one, so that there is always a dragon on the deck to train. It is played once, after the arrival scene of land 1. */
function shipDragon(then) {
  if (G.dragon) return then();
  G.dragon = { stage: 1, fed: 0, wins: 0, food: {}, skill: 0, badges: {} }; autosave();
  playLines([
    Object.assign({}, DS_NO_DRAGON[1], { fx: ['flash', 'glow'], snd: 'evolve', cast: [{ k: 'dragon1', x: 480, y: 440, h: 230, from: 'fade' }], cam: [480, 330, 1.3, 2400] }),
    DS_NO_DRAGON[2]
  ], 'ds_harbour', () => { then(); toast('A young dragon has joined you. It waits on the ship.'); });
}
