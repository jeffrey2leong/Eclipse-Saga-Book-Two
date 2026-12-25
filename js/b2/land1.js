/* Eclipse Saga, Book Two: LAND 1, THE BURNING DESERT (Fire). Town: Dunehaven. Lord: the Ember Lord. Lead topic: maths.
   One classic script. It ADDS this land to the tables of the Book One engine; it changes nothing that is already there.
   Every id starts with ds_. Load it after js/relics.js. It works before or after js/game.js (see the end of the file).

   What is in here, in order:
     1  new questions (maths, keeping secrets safe, nature, thinking machines)
     2  the two materials of this land, and what the dragon gets from eating them
     3  monsters, the guardian, the boss and their pictures and status effects
     4  the map: region, places, roads, town
     5  the town of Dunehaven: six townsfolk, their lines, the shop
     6  the dungeon: the Cinder Citadel
     7  quests, side places, the hidden cache, the hunt
     8  story scenes
     9  B2_LAND1: this land's rules (open places, next step, talk line), read by js/b2/world.js

   This land is chapter (region) 5: Book One uses 1 to 4. */

/* ---------- 1. questions ---------- */
/* New questions go on the END of each list, so saved games keep their place. The number of each question is worked out
   here, when the file loads, so it stays right whatever was added before it. Keep the load order of the land files fixed. */
if (!QUIZ.ai) QUIZ.ai = [];
if (!TOPIC_NAMES.ai) TOPIC_NAMES.ai = 'Thinking machines';
const DS_Q = (() => {
  const at = {}, add = (topic, key, q, a, why) => { at[key] = QUIZ[topic].length; QUIZ[topic].push({ q, a, why }); };

  /* maths: the lead topic of this land. Water, distance and counting. */
  add('math', 'rations', 'A stranded caravan has 48 flasks of water. There are 6 people, and help is 4 days away. How many flasks can each person drink each day?',
    ['2 flasks', '8 flasks', '12 flasks', '4 flasks'], 'Six people for four days is 24 shares. 48 divided by 24 is 2.');
  add('math', 'sundial', 'The shadow on this sundial turns 15 degrees every hour. How far does it turn in 6 hours?',
    ['90 degrees', '60 degrees', '75 degrees', '21 degrees'], '15 times 6 is 90. That is a quarter of a full circle.');
  add('math', 'map', 'The map says: walk 30 paces east, then 40 paces north. How far is that spot from the start, in a straight line?',
    ['50 paces', '70 paces', '35 paces', '10 paces'], 'It is a right-angled triangle. 30 squared plus 40 squared is 900 plus 1600, which is 2500. The square root of 2500 is 50.');
  add('math', 'leagues', 'It is 36 leagues to the wells. A loaded camel walks 9 leagues a day. How many days is the journey?',
    ['4 days', '3 days', '5 days', '27 days'], '36 divided by 9 is 4.');
  add('math', 'buckets', 'One well gives 25 buckets of water a day. The town needs 150 buckets. How many days of filling is that?',
    ['6 days', '5 days', '7 days', '125 days'], '150 divided by 25 is 6.');
  add('math', 'families', 'There are 120 cups of water for 40 families. Shared equally, how many cups does each family get?',
    ['3 cups', '4 cups', '30 cups', '80 cups'], '120 divided by 40 is 3.');
  add('math', 'cistern', 'A cistern holds 800 litres when it is full. Today it is three quarters full. How much water is in it?',
    ['600 litres', '400 litres', '200 litres', '750 litres'], 'One quarter of 800 is 200. Three quarters is 3 times 200, which is 600.');
  add('math', 'camels', 'Each camel carries 2 barrels. Each barrel holds 60 litres. How much water do 5 camels carry?',
    ['600 litres of water', '120 litres of water', '300 litres of water', '67 litres of water'], '5 camels carry 10 barrels. 10 times 60 is 600.');
  add('math', 'percent', 'A well held 200 buckets of water. It has lost 25 per cent. How many buckets are left?',
    ['150 buckets', '175 buckets', '50 buckets', '125 buckets'], '25 per cent is one quarter. A quarter of 200 is 50, and 200 take away 50 is 150.');
  add('math', 'arrows', 'Suri has 5 quivers with 12 arrows in each. She has shot 14 arrows. How many are left?',
    ['46 arrows', '60 arrows', '74 arrows', '48 arrows'], '5 times 12 is 60. 60 take away 14 is 46.');

  /* keeping secrets safe: forged orders and private things */
  add('cyber', 'seal', 'A rider brings an order with the wellmaster\'s seal: "Open the water store at once." The seal looks a little wrong. What should the gate clerk do?',
    ['Check with the wellmaster himself before obeying', 'Obey quickly, because the order says at once', 'Ask the rider if the order is real', 'Open the store just a little'],
    'A message can be forged. When something looks wrong, check with the real sender in a way you already trust, never through the messenger.');
  add('cyber', 'lend', 'A friend asks to borrow your password, just for today. What is the best answer?',
    ['No. A password is for one person only', 'Yes, if they promise to forget it', 'Yes, but tell them only half', 'Yes, if they tell you theirs'],
    'Once a password is shared you cannot take it back. Keep each one to yourself.');
  add('cyber', 'private', 'In an online game, a stranger asks which town you live in and which school you go to. What should you do?',
    ['Do not tell them, and tell a grown-up you trust', 'Tell them, because they seem friendly', 'Tell them only the school', 'Tell them, but ask them to keep it secret'],
    'Where you live and where you go to school are private. A real friend does not need them from a chat window.');

  /* nature: making water in a dry land */
  add('science', 'dew', 'At night, water from the air gathers as drops on cold glass. What is this change called?',
    ['Condensation', 'Evaporation', 'Boiling', 'Rusting'], 'When water vapour cools it turns back into liquid drops. That is condensation, and it is how dew is made.');
  add('science', 'dry', 'A wet cloth dries in the hot desert wind. Where does the water go?',
    ['Into the air, as vapour you cannot see', 'Into the cloth, for ever', 'Into the sand under it', 'Nowhere: it is destroyed'], 'This is evaporation. The water is not gone. It has become a gas in the air.');
  add('science', 'shadow', 'On a sunny day, when is your shadow shortest?',
    ['Around midday, when the Sun is highest', 'At sunrise', 'At sunset', 'It is always the same length'], 'The higher the Sun, the shorter the shadow. A sundial tells the time this way.');
  add('science', 'glass', 'What is ordinary glass mostly made from?',
    ['Sand', 'Salt', 'Clay', 'Chalk'], 'Glass is made by melting sand at a very high heat and letting it cool.');

  /* thinking machines (AI) */
  add('ai', 'guide', 'A brass guide machine learned the desert roads from maps drawn fifty years ago. Today it sends travellers the wrong way. Why?',
    ['It only knows what it was taught, and the roads have changed', 'It is angry with the travellers', 'Machines always tell lies', 'It has run out of sand'],
    'A learning machine is only as good as the examples it learned from. Old or wrong examples give wrong answers.');
  add('ai', 'check', 'An AI helper gives you an answer for your homework, and it sounds very sure. What is the wise thing to do?',
    ['Check it against another source you trust', 'Believe it, because machines cannot be wrong', 'Copy it without reading it', 'Believe it, because it sounds sure'],
    'An AI helper can sound certain and still be wrong. Check the answers that matter.');
  add('ai', 'train', 'How does an AI learn to tell a camel from a horse in pictures?',
    ['By being shown many labelled pictures of each', 'By reading one rule and nothing else', 'By guessing once and never changing', 'By asking the camel'],
    'This is called training. From many examples the AI finds the patterns that tell the two apart.');
  return at;
})();

/* ---------- 2. the two materials of this land ---------- */
/* Their names are in MATS in js/data.js: that is what the game shows and keeps in a save. This file does not change MATS;
   DS_MATS repeats the two names.
       ds_glass: 'Desert Glass'      dropped by the monsters of the two roads      picture: art/item_ds_glass.png
       ds_coal:  'Red Sun Coal'      dropped by Cinder Husks, the Brazier Sentinel and the Ember Lord   art/item_ds_coal.png
   DS_DRAGON_FOOD is what the dragon gets from eating each one, as [element, growth]. js/b2/world.js adds it to
   DRAGON.food (js/dragon.js). */
const DS_MATS = { ds_glass: 'Desert Glass', ds_coal: 'Red Sun Coal' };
const DS_DRAGON_FOOD = { ds_glass: ['Earth', 3], ds_coal: ['Fire', 4] };

/* ---------- 3. monsters ---------- */
/* Ordinary monsters are about 1.15 times the Eclipse Shade of Book One (HP 9000, attack 400, 600 XP, 520 Sol). */
Object.assign(ENEMIES, {
  ds_scuttler: { name: 'Sand Scuttler', el: 'Earth', hp: 11500, atk: 450, spd: 9, xp: 680, gil: 590, drop: ['ds_glass', 0.75, 1], armoured: true },
  ds_kite: { name: 'Ember Kite', el: 'Fire', hp: 8200, atk: 430, spd: 16, xp: 640, gil: 560, drop: ['ds_glass', 0.75, 1], flying: true },
  ds_lizard: { name: 'Glassback Lizard', el: 'Fire', hp: 10400, atk: 470, spd: 11, xp: 700, gil: 600, drop: ['ds_glass', 0.75, 1] },
  ds_wisp: { name: 'Mirage Wisp', el: 'random', hp: 9000, atk: 455, spd: 13, xp: 690, gil: 610, drop: ['ds_glass', 0.75, 1], flying: true },
  ds_husk: { name: 'Cinder Husk', el: 'Metal', hp: 12500, atk: 480, spd: 8, xp: 740, gil: 640, drop: ['ds_coal', 0.6, 1], armoured: true },
  /* the guardian of the sealed door in the Citadel */
  ds_sentinel: { name: 'Brazier Sentinel', el: 'Fire', hp: 21000, atk: 510, spd: 9, xp: 1500, gil: 1300, drop: ['ds_coal', 1, 2], armoured: true,
    special: { name: 'Furnace Blast', power: 620, chance: 0.3, color: '#ff8a2a' } },
  /* the Shadow Lord of this land. He changes twice: phase2 at half HP, phase3 at one fifth (js/battle.js reads both). */
  ds_cinder: { name: 'Ember Lord', el: 'Fire', hp: 70000, atk: 600, spd: 11, xp: 3600, gil: 5500, drop: ['ds_coal', 1, 3], boss: true,
    special: { name: 'Falling Sun', power: 960, chance: 0.3, color: '#ff7a2a', turns: 2 },
    phase2: { at: 0.5, atk: 1.15, spd: 1.15, msg: 'The Ember Lord drinks the light of the red sun. His flames turn white!' },
    phase3: { at: 0.2, el: 'Earth', atk: 1.1, msg: 'His fire is going out. He is ash and stone now: Earth!' } }
});
/* pictures: file in art/, height in battle, where the face is (set from the finished paintings) */
Object.assign(ART, {
  ds_scuttler: { file: 'ds_scuttler_cut', h: 175, face: [0.31, 0.57, 0.22] },
  ds_kite: { file: 'ds_kite_cut', h: 215, face: [0.23, 0.56, 0.18], hover: true },
  ds_lizard: { file: 'ds_lizard_cut', h: 175, face: [0.19, 0.48, 0.3] },
  ds_wisp: { file: 'ds_wisp_cut', h: 220, face: [0.42, 0.22, 0.26], hover: true },
  ds_husk: { file: 'ds_husk_cut', h: 235, face: [0.47, 0.13, 0.2] },
  ds_sentinel: { file: 'ds_sentinel_cut', h: 285, face: [0.49, 0.23, 0.42] },
  ds_cinder: { file: 'ds_cinder_cut', h: 320, face: [0.44, 0.24, 0.2] },
  ds_odel: { file: 'ds_odel_cut', h: 195, face: [0.52, 0.095, 0.22] },
  ds_nessa: { file: 'ds_nessa_cut', h: 190, face: [0.43, 0.092, 0.24] },
  ds_jorun: { file: 'ds_jorun_cut', h: 195, face: [0.47, 0.088, 0.2] },
  ds_pim: { file: 'ds_pim_cut', h: 160, face: [0.42, 0.16, 0.4] },
  ds_sela: { file: 'ds_sela_cut', h: 200, face: [0.47, 0.105, 0.3] },
  ds_brakka: { file: 'ds_brakka_cut', h: 195, face: [0.57, 0.098, 0.19] }
});
/* what an ordinary hit can do to a hero: [status, chance, turns]; and what the boss puts on himself: [status, every n turns, turns] */
Object.assign(FIEND_STATUS, {
  ds_scuttler: ['poison', 0.25, 3],        // its sting
  ds_kite: ['silence', 0.2, 2],            // smoke in the throat
  ds_wisp: ['sleep', 0.15, 2],             // a mirage that lulls
  ds_husk: ['slow', 0.25, 3],              // hot ash that clings
  ds_sentinel: ['defDown', 0.2, 2],        // heat softens armour
  ds_cinder: ['defDown', 0.15, 2]
});
Object.assign(FIEND_BUFF, { ds_cinder: ['atkUp', 5, 2] });

/* ---------- 4. the map ---------- */
REGIONS[5] = { map: 'ds_map_desert', name: 'The Burning Desert' };
CHAPTERS[5] = 'Book Two, Land 1: The Burning Desert';
Object.assign(BACKGROUNDS, {
  ds_dunehaven: 'ds_bg_dunehaven', ds_harbour: 'ds_bg_harbour', ds_dunes: 'ds_bg_dunes', ds_wells: 'ds_bg_wells', ds_citadel: 'ds_bg_citadel',
  ds_caravan: 'ds_bg_caravan', ds_guide: 'ds_bg_guide', ds_cache: 'ds_bg_cache', ds_sunrise: 'ds_bg_sunrise'
});
/* x and y are the place on the whole-world map of Book Two (art/b2_worldmap.png). The land's marker is at its town. */
Object.assign(NODES, {
  ds_dunehaven: { name: 'Dunehaven', type: 'town', x: 336, y: 357, inn: 90,
    shop: ['potion', 'hipotion', 'megapotion', 'ether', 'hiether', 'elixir', 'antidote', 'remedy', 'revive', 'kicrystal', 'tent'],
    wear: ['travel', 'sandals', 'greaves', 'wind', 'band', 'ring', 'locket', 'charm', 'fury', 'ds_striders', 'ds_scarf'],
    chapter: 5, bg: 'ds_dunehaven', about: 'A port and caravan town at the edge of the desert. Its wells are running dry.', who: 'Wellmaster',
    mats: { thorn: 200, core: 200, plate: 420, feather: 420 } },
  ds_dunes: { name: 'The Glass Dunes', type: 'field', x: 260, y: 360, bg: 'ds_dunes', chapter: 5,
    about: 'Dunes of sand and shining glass. Scuttlers hide under them, and burning kites circle above.',
    fights: [['ds_scuttler', 'ds_kite'], ['ds_lizard', 'ds_kite'], ['ds_scuttler', 'ds_lizard', 'ds_kite']], hunt: ['ds_scuttler', 'ds_kite', 'ds_lizard'] },
  ds_wells: { name: 'Dry Wells Road', type: 'field', x: 370, y: 300, bg: 'ds_wells', chapter: 5,
    about: 'The old caravan road, past fourteen wells with no water in them. The burnt soldiers of the Ember Lord walk it.',
    fights: [['ds_wisp', 'ds_husk'], ['ds_husk', 'ds_lizard', 'ds_wisp'], ['ds_husk', 'ds_wisp', 'ds_husk']], hunt: ['ds_husk', 'ds_wisp', 'ds_lizard'] },
  ds_citadel: { name: 'The Cinder Citadel', type: 'boss', x: 470, y: 230, bg: 'ds_citadel', boss: 'ds_cinder', escort: [], chapter: 5,
    shrine: 'Sundial Court', sun: 'Red Sun', sunScene: 'ds_sunReturns' }
});
PATH.push('ds_dunehaven', 'ds_dunes', 'ds_wells', 'ds_citadel');
/* where each place is on the region map art/ds_map_desert.png (stage pixels, read off the painted map) */
Object.assign(RPOS, { ds_dunehaven: [300, 372], ds_dunes: [330, 250], ds_wells: [650, 262], ds_citadel: [736, 122] });

/* two things to wear, sold in Dunehaven and given as rewards */
Object.assign(WEAR, {
  ds_striders: { name: 'Sand Striders', slot: 'b', price: 1800, mods: { spd: 2, def: -0.05 } },
  ds_scarf: { name: 'Sunshade Scarf', slot: 'k', price: 2400, mods: { hp: 0.1, mp: 0.15 } }
});

/* ---------- 5. the town of Dunehaven ---------- */
/* Six townsfolk and the hunt board, placed on the painted town square. */
TOWN_WALK.ds_dunehaven = {
  pre: 'ds_', start: [560, 518],
  walk: { farY: 400, nearY: 526, farH: 135, nearH: 250, farX: [110, 850], nearX: [60, 900] },
  people: [
    { id: 'ds_sela', role: 'inn', speaker: 'Sela', name: 'Sela, keeper of the Camel\'s Rest', art: 'ds_sela', x: 160, y: 452, rel: 1.0 },            // left, at the inn door
    { id: 'ds_nessa', role: 'quiz', topic: 'math', speaker: 'Nessa', name: 'Nessa, the water keeper', art: 'ds_nessa', x: 392, y: 420, rel: 0.93 }, // by the town cistern
    { id: 'ds_odel', role: 'talk', speaker: 'Odel', name: 'Wellmaster Odel', art: 'ds_odel', x: 500, y: 428, rel: 0.95 },                           // centre, at the great well
    { id: 'ds_jorun', role: 'quiz', topic: 'cyber', speaker: 'Jorun', name: 'Jorun, the gate clerk', art: 'ds_jorun', x: 628, y: 412, rel: 0.95, flip: true },   // at the caravan gate
    { id: 'ds_pim', role: 'quiz', topic: 'science', speaker: 'Pim', name: 'Pim, the dew catcher', art: 'ds_pim', x: 742, y: 498, rel: 0.78 },       // beside her glass dew stills
    { id: 'ds_brakka', role: 'smith', speaker: 'Brakka', name: 'Brakka, the blacksmith', art: 'ds_brakka', x: 866, y: 508, rel: 1.0 },              // right, at the forge
    { id: 'board', role: 'hunts', speaker: '', name: 'Hunt board', art: 'board', x: 285, y: 500, rel: 0.7 }
  ]
};
/* who asks questions, and WHY: each has a reason in the story. A right answer pays Sol (quiz.js), and each has a quest. */
HELPERS.ds_dunehaven = {
  cyber: { name: 'Jorun, the gate clerk', about: 'Checks every water token and every order that comes through the caravan gate.',
    ask: 'Somebody is sending false orders with a copied seal, to get at our water. Help me think like a careful clerk.' },
  math: { name: 'Nessa, the water keeper', about: 'Measures out the town\'s water, cup by cup.',
    ask: 'Every cup must be counted now, or someone goes thirsty. Check my numbers with me, will you?' },
  science: { name: 'Pim, the dew catcher', about: 'Twelve years old. Builds glass stills that catch water from the air.',
    ask: 'I am making water out of air! Well, nearly. I need to be sure how it works. Can you help?' }
};
TOWN_LINES.ds_dunehaven = {
  right: { cyber: 'Yes. That is how a careful clerk thinks. The gate stays shut to liars.', math: 'That is it! Nobody goes short today.', science: 'I knew it! I am writing that on my still.' },
  wrong: { cyber: 'No. That is how the false orders get through. Listen.', math: 'Oh dear, no. That would leave someone thirsty. Here is how it goes.', science: 'Hmm, no. I tried that and it did not work. Here is what happens.' },
  more: { cyber: 'Another order has come in. Will you look at it with me?', math: 'One more count, if you have time?', science: 'I have another one! Please?' },
  inn: ['Come in out of the wind, friends! The beds are cool and the walls are thick. Will you stay the night?', 'Sleep well. I will keep the shutters closed against the sand.', 'Come back when your feet are tired. They will be.'],
  smith: ['Desert glass, red coal, good iron. Bring me what the monsters drop and I will hammer it into something that lasts.', 'The fire is always hot here. Too hot. Come back soon.']
};
/* what the Wellmaster says, by how far the story has gone: 0 on arrival, 1 Suri has joined, 2 the wells road is clear,
   3 the Ember Lord has fallen, 4 the red sun is back (B2_LAND1.talkIndex picks the line) */
TALK.ds_dunehaven = [
  'Odel: The Citadel lies past the Glass Dunes. Scuttlers have hard shells: use magic, or the lancer\'s spear. Kites fly: do not waste a sword on them.',
  'Odel: You found Suri! That girl can count the stars and tell you which one is missing. Trust her on the wells road.',
  'Odel: The road is clear, and the Citadel is before you. The Ember Lord is Fire. Water puts out Fire. Take all the potions you can carry.',
  'Odel: They say the Lord has fallen. But the sky is still dim. Go back to the Citadel. The sun is waiting for someone to let it go.',
  'Odel: Look at the wells! Full to the brim, and the sun red and warm. Dunehaven will sing about you for a hundred years.'
];
Object.assign(PORTRAITS, { Odel: 'ds_odel', Nessa: 'ds_nessa', Jorun: 'ds_jorun', Pim: 'ds_pim', Sela: 'ds_sela', Brakka: 'ds_brakka', 'Ember Lord': 'ds_cinder' });

/* ---------- 6. the dungeon: the Cinder Citadel ---------- */
/* Four rooms. Room 2 has the camp. Room 4 has the guardian (the Brazier Sentinel) and the sealed door.
   The door opens to a maths answer: the hall is a giant sundial, and the door opens when its shadow is set right. */
DUNGEONS.ds_citadel = { name: 'The Cinder Citadel', rooms: [
  { bg: 'ds_dg_citadel1', start: [240, 508], things: [
    { id: 'f1', kind: 'fiends', name: 'Cinder Husks', art: 'ds_husk', foes: ['ds_husk', 'ds_kite'], x: 500, y: 446 },
    { id: 'c1', kind: 'chest', reward: { gil: 1200, items: { hipotion: 2 } }, x: 270, y: 440 },
    { id: 'gate', kind: 'gate', x: 790, y: 428 }] },
  { bg: 'ds_dg_citadel2', start: [400, 514], things: [
    { id: 'camp', kind: 'camp', x: 150, y: 470 },
    { id: 'f2', kind: 'fiends', name: 'Mirage Wisps', art: 'ds_wisp', foes: ['ds_wisp', 'ds_lizard', 'ds_wisp'], x: 520, y: 446 },
    { id: 'gate', kind: 'gate', x: 800, y: 430 }] },
  { bg: 'ds_dg_citadel3', start: [240, 508], things: [
    { id: 'f3', kind: 'fiends', name: 'The Ash Guard', art: 'ds_husk', foes: ['ds_husk', 'ds_husk', 'ds_kite'], x: 500, y: 446 },
    { id: 'c2', kind: 'chest', reward: { mats: { ds_glass: 3, ds_coal: 1 }, items: { hiether: 1 } }, x: 700, y: 488 },
    { id: 'gate', kind: 'gate', x: 790, y: 428 }] },
  { bg: 'ds_dg_citadel4', start: [400, 514], things: [
    { id: 'c3', kind: 'chest', reward: { gil: 1500, items: { megapotion: 1, elixir: 1 } }, x: 760, y: 486 },
    { id: 'mid', kind: 'fiends', mid: true, name: 'The Brazier Sentinel', art: 'ds_sentinel', foes: ['ds_sentinel', 'ds_husk'], x: 480, y: 452 },
    { id: 'door', kind: 'door', topic: 'math', q: DS_Q.sundial, x: 480, y: 368 }] }],
  camp: [
    { w: 'Suri', t: 'Fourteen wells on that road, and every one dry. I counted them twice, in case I was wrong. I was not wrong.' },
    { w: 'Lyra', t: 'This heat is not like my fire. My fire gives. His only takes.' },
    { w: 'Ren', t: 'The walls are warm, but the sun outside is dim. He is keeping its light in here, like water in a jar.' },
    { w: 'Kai', t: 'Then we break the jar. Sleep, all of you. I will wake Suri for the second watch.' },
    { w: 'Suri', t: 'Wake me in four hours exactly. I will know if you cheat.' }],
  door: ['The floor of the last hall was a great sundial, and its bronze pointer threw a red shadow on the sealed door. Words were cut in the stone.',
    'Suri pushed the pointer a quarter of the way round. The shadow touched the lock, and the door of the Sundial Court swung open.',
    'The shadow fell on the wrong mark. The braziers along the wall roared, and something heavy stepped down from its stand.'] };

/* ---------- 7. quests, side places, the hidden cache, the hunt ---------- */
Object.assign(QUESTS, {
  /* pic names a picture for the quest log. The engine does not read it. */
  ds_stills: { name: 'Glass for the Dew Stills', town: 'ds_dunehaven', giver: 'ds_pim', needs: { mats: { ds_glass: 4 } }, reward: { gil: 900, items: { hiether: 1 }, wear: 'ds_scarf' }, pic: 'ds_quest_stills',
    want: 'Bring Pim 4 Desert Glass. The monsters of the Glass Dunes drop it.',
    offer: 'My dew stills catch water from the night air. Every still is one more cup for the town! But I am out of glass. Could you bring me four pieces of desert glass?',
    wait: 'Four pieces of desert glass. The scuttlers and the kites on the dunes carry it. Please be careful!',
    done: 'Four! That is four new stills, and four more cups every morning. Take this scarf. I made it for the sun, back when we had one.' },
  ds_lostwater: { name: 'The Lost Water Caravan', town: 'ds_dunehaven', giver: 'ds_nessa', needs: { side: 'ds_caravan' }, reward: { gil: 1200, items: { elixir: 1 }, wear: 'ds_striders' }, pic: 'ds_quest_caravan',
    want: 'Find the stranded water caravan out on the Glass Dunes, and help its people.',
    offer: 'A caravan left for the far wells nine days ago, with barrels for the whole town. It should have been back in six. Something is wrong. Will you look for it on the dunes?',
    wait: 'The caravan went north across the Glass Dunes. Look for the red flags on its carts.',
    done: 'They are alive, and they shared their water fairly until help came? Oh, thank you. These were my mother\'s, from her caravan days. Walk far in them.' }
});

Object.assign(SIDE, {
  /* maths inside the action, 1: sharing the water */
  ds_caravan: { region: 5, name: 'Stranded Caravan', pos: [245, 137], kind: 'quiz', needs: 'ds_dunes', bg: 'ds_caravan', who: 'Caravan Master', topic: 'math', q: DS_Q.rations,
    intro: ['North of the road, three carts stood in a ring with red flags on their poles. One had a broken wheel.', 'Six tired people sat in the shade of the carts, looking at their last flasks of water.'],
    ask: 'The wheel will take four days to mend. We have water, but only if we share it right. Help me work it out, so that nobody is cheated.',
    right: 'Two each, every day. Then it lasts, and it is fair. You have saved six lives with one sum. Take these, with our thanks.', wrong: 'No. If we drink like that, the flasks are empty before the wheel is mended. Think again, please.',
    reward: { gil: 700, mats: { ds_glass: 2 }, items: { hipotion: 2 } } },
  /* a question about thinking machines, with a reason in the story */
  ds_guide: { region: 5, name: 'The Brass Guide', pos: [752, 392], kind: 'quiz', needs: 'ds_wells', bg: 'ds_guide', who: 'Waykeeper', topic: 'ai', q: DS_Q.guide,
    intro: ['At an old waystation stood a brass figure with one arm held out, pointing into the empty desert.', 'An old woman was polishing it with a rag, and frowning at it.'],
    ask: 'This guide pointed caravans to the wells for fifty years. Now it points them into the deep dunes. I cannot mend it until I know why.',
    right: 'Of course. It needs new maps, not a new heart. I will teach it the roads as they are today. Here, for your help.', wrong: 'No, that cannot be it. It is a machine. It only does what it has learned. Think again.',
    reward: { gil: 600, items: { hiether: 1, remedy: 2 } } },
  /* the hidden cache: shown after the Ember Lord has fallen. Maths inside the action, 3: finding the spot. */
  ds_cache: { region: 5, name: 'Grandmother\'s Cache', pos: [550, 452], kind: 'quiz', needs: 'ds_dunes', bg: 'ds_cache', who: 'Suri', topic: 'math', q: DS_Q.map,
    when: () => !!G.flags.ds_cinder,
    intro: ['With the red sun back in the sky, the old caravan markers threw clear shadows again.', 'At a split rock south of the road, Suri unrolled a map that her grandmother had drawn.'],
    ask: 'Grandmother buried a box for a bad year. The map starts at this rock. Help me find the spot, and we dig only once.',
    right: 'Fifty paces. Here! I can feel the lid. She always said the sun would show the way.', wrong: 'We dug, and found only sand. Let us read the map again.',
    reward: { gil: 1500, items: { elixir: 1, kicrystal: 1 }, mats: { ds_coal: 2 } } }
});

/* the hunt, on the board in Dunehaven. It is posted once Suri has joined. */
HUNTS.ds_glasstail = { town: 'ds_dunehaven', base: 'ds_scuttler', name: 'Glasstail', bg: 'ds_dunes', scale: 1.5, tint: '#ffd23a', hp: 42000, atk: 560, xp: 4200, gil: 0, status: ['poison', 0.45, 3], when: 'ds_suri',
  post: 'Glasstail. A scuttler as long as a cart, with a sting of sharp glass. It breaks the water barrels of every caravan it finds.',
  bounty: { gil: 6500, mats: { ds_glass: 4, ds_coal: 1 }, items: { kicrystal: 1 } } };
/* js/hunts.js made its monsters when it loaded, so this one is made here, the same way */
(() => {
  const id = 'ds_glasstail', h = HUNTS[id], b = ENEMIES[h.base];
  ENEMIES[id] = Object.assign({}, b, { name: h.name, hp: h.hp, atk: h.atk, xp: h.xp, gil: h.gil, drop: null, tint: h.tint, boss: true, hunt: true });
  ART[id] = Object.assign({}, ART[h.base], { h: Math.round(ART[h.base].h * h.scale) });
  FIEND_STATUS[id] = h.status;
})();

/* ---------- 8. story scenes ---------- */
/* w = who speaks ('' = the storyteller). Suri's face picture is set in PORTRAITS in js/data.js; Marlo has none. */
Object.assign(SCENES, {
  /* the ship arrives at Dunehaven */
  ds_arrive: { bg: 'ds_harbour', lines: [
    { w: '', t: 'The Gull\'s Promise came in to Dunehaven at noon. But the noon sky was dim and red, like the last coal in a fire.', clip: 'arrive_dunehaven', cam: [640, 170, 1.4, 4800], fx: 'dim' },
    { w: 'Marlo', t: 'There is your desert. I have sailed here for twenty years, and I never saw the sun so small.', fx: 'day' },
    { w: 'Lyra', t: 'It is a Fire sun, and someone has taken its light. I can feel it, like a candle behind a wall.' },
    { w: '', t: 'On the dock stood a row of empty barrels, and a long line of people, each holding one cup.' },
    { w: 'Odel', t: 'Travellers! I am Odel, the wellmaster. Welcome to Dunehaven. I wish I could offer you a drink.' },
    { w: 'Kai', t: 'What happened to your water?' },
    { w: 'Odel', t: 'The Ember Lord happened. He keeps the light of our sun for himself, and breathes its heat out over us. Every week the wells sink lower.' },
    { w: 'Odel', t: 'He sits in the Cinder Citadel, past the Glass Dunes. Our best scout went to find a safe road to him. She has not come back.' },
    { w: 'Kai', t: 'Then we will look for her on the way.' },
    { w: 'Marlo', t: 'Go on. Your dragon can stay on my deck. He has eaten all my fish anyway.' }
  ] },
  /* Suri joins, after the first road is cleared */
  ds_meetSuri: { bg: 'ds_dunes', lines: [
    { w: '', t: 'As the last monster fell, a voice called down from the top of a dune.' },
    { w: 'Suri', t: 'Seven, eight, nine! That was the last one. There were nine on this road at sunrise, and you have left me none.' },
    { w: 'Suri', t: 'Hello! I am Suri, scout of the Dunehaven caravans. I count things. It keeps people alive out here.' },
    { w: 'Ren', t: 'You are the scout who did not come back.' },
    { w: 'Suri', t: 'I could not. The road to the Citadel is full of Cinder Husks, and I have only one bow.' },
    { w: 'Suri', t: 'It is thirty-six leagues to the far wells. A camel walks nine leagues a day. That is four days, and nobody out here has water for four days.' },
    { w: 'Kai', t: 'Then we clear the road, and nobody has to count the days.' },
    { w: 'Suri', t: 'I like you. I know every dune from here to the Citadel. May I walk with you?' },
    { w: 'Lyra', t: 'A Fire lord, and your element is Earth?' },
    { w: 'Suri', t: 'Earth does not fear Fire. And somebody has to show you three where the water is.' },
    { w: '', t: 'Suri joined the party. She fights with a bow, and her element is Earth. Earth swallows Water.', clip: 'suri_joins', cam: [480, 250, 1.16, 7000], cast: [{ k: 'suri', x: 480, y: 523, h: 454, from: 'fade' }] }
  ] },
  /* before the boss */
  ds_preCinder: { bg: 'ds_citadel', lines: [
    { w: '', t: 'Behind the sealed door was a court with no roof. Above it hung the red sun, small and dark, held in a ring of black iron.', cam: [480, 150, 1.4, 5200], fx: 'dim', snd: 'storm' },
    { w: '', t: 'Under it sat a giant in armour of cooled lava. Fire glowed in every crack.', clip: 'boss_cinder', cam: [520, 260, 1.14, 6000], fx: 'shake', cast: [{ k: 'ds_cinder', x: 528, y: 523, h: 500, from: 'fade' }] },
    { w: 'Ember Lord', t: 'Small heroes. You broke one shadow on your little island. Did you think the sea would stop the rest of us?' },
    { w: 'Kai', t: 'Give the desert back its sun.' },
    { w: 'Ember Lord', t: 'Why? I burn, and a fire must be fed. Their sun feeds me. Their wells will feed me next.' },
    { w: 'Suri', t: 'You dried fourteen wells. I counted every one. I am going to count them full again.' },
    { w: 'Lyra', t: 'He is Fire. Kai, your Water is our best weapon. When he lifts the sun over his head, GUARD.' },
    { w: 'Ren', t: 'And watch his flames. If they change colour, he has changed too.' }
  ] },
  /* after the boss */
  ds_postCinder: { bg: 'ds_citadel', lines: [
    { w: '', t: 'The Ember Lord fell to his knees. The fire in his armour went out, crack by crack.', cast: [{ k: 'ds_cinder', x: 528, y: 523, h: 440, from: 'fade', dark: true }] },
    { w: 'Ember Lord', t: 'Cold. So this is cold. The other three will not be so easy, little ones. The Regent has watched you since the harbour.' },
    { w: '', t: 'He crumbled into grey ash, and the wind carried it away.', cast: [] },
    { w: 'Ren', t: 'The Regent. So the next one already knows our names.' },
    { w: '', t: 'Above them the iron ring cracked. The red sun slipped out of it and hung in the air, waiting.', cam: [480, 150, 1.4, 3000], fx: 'shake' },
    { w: 'Suri', t: 'It is so small. I could hold it in two hands.' },
    { w: 'Lyra', t: 'Do not. It is not ours to keep. Step into the court, Kai, and let it go.' }
  ] },
  /* the red sun returns */
  ds_sunReturns: { bg: 'ds_sunrise', lines: [
    { w: '', t: 'The little sun rose out of the Citadel like a lantern on a string. Higher, and higher. Then it opened.', clip: 'sun_red', cam: [480, 150, 1.35, 5000], fx: ['flash', 'glow'], snd: 'evolve' },
    { w: '', t: 'Red-gold light poured over the desert. The glass dunes shone like a sea.', fx: 'day' },
    { w: 'Suri', t: 'One, two, three... no. I cannot count the colours. I have never said that before.' },
    { w: '', t: 'Far away in Dunehaven, water rose in the wells. People ran out with buckets, laughing.' },
    { w: 'Ren', t: 'One sun mended. Three still dark.' },
    { w: 'Lyra', t: 'Look, past the hills. Grey smoke, and a grey sun over it. That must be the Iron City.' },
    { w: 'Suri', t: 'Brasswick. The caravans stopped going there. They say the orders from the city are not written by its own people any more.' },
    { w: 'Kai', t: 'Then that is our road. Suri, your town has its sun back. You do not have to come.' },
    { w: 'Suri', t: 'There are three suns left, and you three cannot count. I am coming.' },
    { w: '', t: 'The first of the four suns shines again. The ship can now sail to the Iron City.' }
  ] }
});
if (typeof SCENE_TITLES !== 'undefined') Object.assign(SCENE_TITLES, { ds_arrive: 'Dunehaven', ds_meetSuri: 'Suri', ds_preCinder: 'Before the Ember Lord', ds_postCinder: 'The Ember Lord falls', ds_sunReturns: 'The red sun returns' });

/* ---------- 9. B2_LAND1: this land's rules ---------- */
/* The engine asks the LANDS registry (js/b2/world.js) which places are open, what to do next, which talk line is said,
   who joins and when, and which scenes play at the boss place. B2_LAND1 holds this land's part of each; world.js
   passes it on in its landAdd() call for land 1. */
const B2_LAND1 = {
  id: 'ds', chapter: 5, name: 'The Burning Desert', element: 'Fire', topic: 'math',
  town: 'ds_dunehaven', roads: ['ds_dunes', 'ds_wells'], bossPlace: 'ds_citadel', boss: 'ds_cinder', guardian: 'ds_sentinel',
  /* story flags of this land (js/game.js copies them into FLAGS, the flags kept in a save). preDs_cinder is the name bossFight() makes by itself. */
  flags: ['ds_arrive', 'ds_suri', 'ds_cinder', 'preDs_cinder', 'ds_sun'],
  /* scenes: [before the boss, after the boss] goes into BOSS_SCENES */
  scenes: { arrive: 'ds_arrive', join: 'ds_meetSuri', boss: ['ds_preCinder', 'ds_postCinder'], sun: 'ds_sunReturns' },
  joins: { hero: 'suri', after: 'ds_dunes', clears: 3, flag: 'ds_suri', scene: 'ds_meetSuri' },
  questions: DS_Q,
  landMats: DS_MATS, landDragonFood: DS_DRAGON_FOOD,
  /* is this place open?  (for isOpen) */
  open(id) {
    const f = G.flags, c = G.clears;
    if (id === 'ds_dunehaven') return !!f.ds_arrive;
    if (id === 'ds_dunes') return !!f.ds_arrive;
    if (id === 'ds_wells') return (c.ds_dunes || 0) >= 3 && !!f.ds_suri;
    if (id === 'ds_citadel') return (c.ds_wells || 0) >= 3;
    return false;
  },
  /* what to do next in this land, or null when the land is finished  (for objective) */
  objective() {
    const f = G.flags, c = id => G.clears[id] || 0;
    if (!f.ds_arrive) return ['ds_dunehaven', 'Sail to Dunehaven, at the edge of the Burning Desert'];
    if (c('ds_dunes') < 3) return ['ds_dunes', 'Cross the Glass Dunes (' + c('ds_dunes') + ' of 3 fights)'];
    if (c('ds_wells') < 3) return ['ds_wells', 'Clear the Dry Wells Road (' + c('ds_wells') + ' of 3 fights)'];
    if (!f.ds_cinder) return ['ds_citadel', 'Defeat the Ember Lord in the Cinder Citadel'];
    if (!f.ds_sun) return ['ds_citadel', 'Step into the Sundial Court and set the red sun free'];
    return null;
  },
  /* which line of TALK.ds_dunehaven the Wellmaster says  (for the talk picker) */
  talkIndex() {
    const f = G.flags;
    return f.ds_sun ? 4 : f.ds_cinder ? 3 : (G.clears.ds_wells || 0) >= 3 ? 2 : f.ds_suri ? 1 : 0;
  },
  /* the three moments where maths decides something in the story, and the other topics, with where each is asked */
  learning: [
    { topic: 'math', q: DS_Q.rations, where: 'side place ds_caravan', why: 'sharing 48 flasks of water between 6 people for 4 days' },
    { topic: 'math', q: DS_Q.sundial, where: 'the sealed door of dungeon ds_citadel', why: 'turning the sundial pointer to open the door' },
    { topic: 'math', q: DS_Q.map, where: 'hidden cache ds_cache', why: 'finding the buried box from the paces on a map' },
    { topic: 'math', q: DS_Q.leagues, where: 'scene ds_meetSuri (Suri says the sum aloud) and Nessa in town', why: 'caravan distance and days of water' },
    { topic: 'ai', q: DS_Q.guide, where: 'side place ds_guide', why: 'a guide machine taught from old maps gives wrong directions' },
    { topic: 'cyber', q: DS_Q.seal, where: 'Jorun in town', why: 'a forged order for the water store' },
    { topic: 'science', q: DS_Q.dew, where: 'Pim in town', why: 'how her dew stills catch water from the air' }
  ]
};

/* If this file is loaded AFTER js/game.js, the two lists there are filled in from here. Loaded before it (as in index.html),
   this does nothing: game.js then builds FLAGS and BOSS_SCENES itself, from the LANDS registry and the SIDE table. */
if (typeof FLAGS !== 'undefined') ['ds_caravan', 'ds_guide', 'ds_cache'].map(k => 'side_' + k).concat(B2_LAND1.flags).forEach(f => { if (!FLAGS.includes(f)) FLAGS.push(f); });
if (typeof BOSS_SCENES !== 'undefined') BOSS_SCENES.ds_citadel = B2_LAND1.scenes.boss;
