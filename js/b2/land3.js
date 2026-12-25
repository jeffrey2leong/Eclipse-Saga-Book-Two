/* Eclipse Saga, Book Two: LAND 3, the Drowned Jungle (Water). Town: Reedhollow. Lord: the Drowned Queen. Lead topic: science.
   One classic script. It ADDS this land to the tables of the Book One engine; it changes nothing that is already there.
   Every id starts with jg_. Load it AFTER js/relics.js (it needs ENEMIES, ART, NODES, SCENES, QUIZ, TOWN_WALK, SIDE,
   DUNGEONS, QUESTS, HUNTS, WEAR, FIEND_STATUS). It may load before or after js/game.js.
   The engine's own rules (which places are open, the talk line picker, the scenes at the boss place) ask the LANDS
   registry: this land's part is in the constant B2_LAND3 at the end of this file, and js/b2/world.js passes it on. */

/* the region number of this land on the map (NODES.chapter, REGIONS, SIDE.region, CHAPTERS).
   Book One uses 1 to 4, so the four lands of Book Two are 5 to 8. */
const JG_CH = 7;

/* ---------- pictures ---------- */
/* h = height on the battle screen; face = where the face is (x, y, width), read off the finished paintings. */
Object.assign(ART, {
  jg_orla: { file: 'jg_orla_cut', h: 195, face: [0.47, 0.115, 0.3] },
  jg_kito: { file: 'jg_kito_cut', h: 165, face: [0.5, 0.165, 0.28] },
  jg_tolo: { file: 'jg_tolo_cut', h: 200, face: [0.42, 0.105, 0.17] },
  jg_nanu: { file: 'jg_nanu_cut', h: 180, face: [0.49, 0.15, 0.19] },
  jg_mosi: { file: 'jg_mosi_cut', h: 200, face: [0.52, 0.125, 0.21] },
  jg_beka: { file: 'jg_beka_cut', h: 195, face: [0.5, 0.11, 0.17] },
  jg_frog: { file: 'jg_frog_cut', h: 160, face: [0.27, 0.27, 0.4] },
  jg_snapper: { file: 'jg_snapper_cut', h: 190, face: [0.15, 0.42, 0.3] },
  jg_eel: { file: 'jg_eel_cut', h: 200, face: [0.26, 0.22, 0.38] },
  jg_vine: { file: 'jg_vine_cut', h: 230, face: [0.47, 0.26, 0.2] },
  jg_moth: { file: 'jg_moth_cut', h: 200, face: [0.37, 0.49, 0.1], hover: true },
  jg_heron: { file: 'jg_heron_cut', h: 230, face: [0.32, 0.34, 0.09], hover: true },
  jg_queen: { file: 'jg_queen_cut', h: 310, face: [0.47, 0.19, 0.1], hover: true }
});
Object.assign(PORTRAITS, { Orla: 'jg_orla', Kito: 'jg_kito', Tolo: 'jg_tolo', Nanu: 'jg_nanu', Mosi: 'jg_mosi', Beka: 'jg_beka', 'Drowned Queen': 'jg_queen' });
Object.assign(BACKGROUNDS, {
  jg_reedhollow: 'jg_bg_reedhollow', jg_mangrove: 'jg_bg_mangrove', jg_canopy: 'jg_bg_canopy', jg_court: 'jg_bg_court',
  jg_ford: 'jg_bg_ford', jg_still: 'jg_bg_still', jg_store: 'jg_bg_store', jg_garden: 'jg_bg_garden'
});

/* ---------- monsters ---------- */
/* Strength: Book One chapter 4 (Eclipse Shade: HP 9000, attack 400, XP 600, Sol 520) x 1.15 x 1.35 x 1.35 gives about HP 18900, XP 1260, Sol 1090.
   HP, XP and Sol follow that. Attack is kept under the Drowned Queen's 820 (the same step on attack would give 838). */
Object.assign(ENEMIES, {
  jg_frog: { name: 'Venom Hopper', el: 'Water', hp: 16500, atk: 590, spd: 15, xp: 830, gil: 720, drop: ['jg_moss', 0.75, 1] },
  jg_snapper: { name: 'Bog Snapper', el: 'Water', hp: 26500, atk: 600, spd: 6, xp: 1040, gil: 900, drop: ['jg_pearl', 0.6, 1], armoured: true },
  jg_eel: { name: 'Spark Eel', el: 'Water', hp: 19500, atk: 640, spd: 13, xp: 940, gil: 790, drop: ['jg_pearl', 0.6, 1] },
  jg_vine: { name: 'Strangler Vine', el: 'Wood', hp: 21500, atk: 610, spd: 9, xp: 940, gil: 790, drop: ['jg_moss', 0.75, 1] },
  jg_moth: { name: 'Lantern Moth', el: 'Wood', hp: 15000, atk: 570, spd: 16, xp: 830, gil: 720, drop: ['jg_moss', 0.75, 1], flying: true },
  jg_heron: { name: 'Gloom Heron', el: 'Water', hp: 18000, atk: 590, spd: 14, xp: 900, gil: 790, drop: ['jg_pearl', 0.6, 1], flying: true },
  jg_queen: { name: 'The Drowned Queen', el: 'Water', hp: 125000, atk: 820, spd: 13, xp: 9000, gil: 10500, drop: ['jg_pearl', 1, 3], boss: true,
    special: { name: 'Black Tide', power: 1700, chance: 0.33, color: '#2a6cff', turns: 2 },
    phase2: { at: 0.5, atk: 1.25, spd: 1.15, msg: 'The water climbs to her crown. The Drowned Queen strikes harder and faster!' } }
});
/* what they do with an ordinary attack: [status, chance, turns] */
Object.assign(FIEND_STATUS, {
  jg_frog: ['poison', 0.3, 3], jg_eel: ['slow', 0.25, 2], jg_moth: ['sleep', 0.15, 2], jg_heron: ['silence', 0.22, 2], jg_queen: ['slow', 0.15, 2]
});
/* the Queen lifts a wall of water every 5 turns: weapon hits are halved for 2 turns, so magic is the answer */
Object.assign(FIEND_BUFF, { jg_queen: ['protect', 5, 2] });

/* ---------- boots and kits found in this land ---------- */
Object.assign(WEAR, {
  jg_waders: { name: 'Reed Waders', slot: 'b', price: 2600, mods: { spd: 2, def: 0.05 } },
  jg_satchel: { name: "Healer's Satchel", slot: 'k', price: 3600, mods: { hp: 0.2, mp: 0.15 } }
});

/* ---------- places ---------- */
/* x and y are the place on the whole-world map of Book Two (art/b2_worldmap.png). */
PATH.push('jg_reedhollow', 'jg_mangrove', 'jg_canopy', 'jg_court');
Object.assign(NODES, {
  jg_reedhollow: { name: 'Reedhollow', type: 'town', x: 179, y: 157, inn: 180, chapter: JG_CH, bg: 'jg_reedhollow', who: 'Nanu',
    shop: ['potion', 'hipotion', 'megapotion', 'ether', 'hiether', 'elixir', 'antidote', 'remedy', 'revive', 'kicrystal', 'tent'],
    wear: ['travel', 'sandals', 'greaves', 'wind', 'band', 'ring', 'locket', 'charm', 'fury', 'jg_waders'],
    about: 'A village on stilts above the brown river. The healers here grow medicine plants, and the plants are dying.' },
  jg_mangrove: { name: 'Mangrove Road', type: 'field', x: 350, y: 150, bg: 'jg_mangrove', chapter: JG_CH,
    about: 'A road of planks between the mangrove roots. Things with teeth wait in the brown water under it.',
    fights: [['jg_frog', 'jg_snapper'], ['jg_eel', 'jg_frog', 'jg_frog'], ['jg_snapper', 'jg_eel', 'jg_snapper']], hunt: ['jg_frog', 'jg_snapper', 'jg_eel'] },
  jg_canopy: { name: 'The Sunless Canopy', type: 'field', x: 400, y: 115, bg: 'jg_canopy', chapter: JG_CH,
    about: 'Rope bridges high in the trees. No light comes through the leaves, and the vines have learned to hunt.',
    fights: [['jg_vine', 'jg_moth'], ['jg_heron', 'jg_moth', 'jg_heron'], ['jg_vine', 'jg_heron', 'jg_vine']], hunt: ['jg_vine', 'jg_moth', 'jg_heron'] },
  jg_court: { name: 'The Drowned Court', type: 'boss', x: 450, y: 80, bg: 'jg_court', boss: 'jg_queen', escort: [], chapter: JG_CH, shrine: 'Well of the Blue Sun' }
});
if (!CHAPTERS[JG_CH]) CHAPTERS[JG_CH] = 'Land 3: The Drowned Jungle';
REGIONS[JG_CH] = { map: 'jg_map', name: 'The Drowned Jungle' };
/* where each place is on the region map art/jg_map.png (stage pixels, read off the painted map) */
Object.assign(RPOS, { jg_reedhollow: [200, 385], jg_mangrove: [400, 320], jg_canopy: [490, 170], jg_court: [765, 115] });

/* ---------- questions ---------- */
/* New questions go on the END of each list, so saved games keep their place. Other lands add to the same lists,
   so the number of each question is worked out here, when this file loads: JG_Q.<topic> + n.
   Keep the land files in the same order in index.html for ever, or saved answers will point at the wrong questions.
   'ai' is a new subject. It is made here only if no other file has made it yet. */
if (!QUIZ.ai) QUIZ.ai = [];
if (!TOPIC_NAMES.ai) TOPIC_NAMES.ai = 'Thinking machines';
const JG_Q = { science: QUIZ.science.length, math: QUIZ.math.length, cyber: QUIZ.cyber.length, ai: QUIZ.ai.length };
QUIZ.science.push(
  /* JG_Q.science + 0: the sealed door of the Drowned Court */
  { q: 'A green plant makes its own food. What must it have to do that?', a: ['Light, water and air', 'Water and darkness', 'Soil and nothing else', 'Salt and sand'],
    why: 'Green leaves use light to turn water and a gas from the air (carbon dioxide) into food. With no light, a plant cannot feed itself.' },
  /* + 1: the raft at the Broken Ford */
  { q: 'You are building a raft. Which of these will hold it up best on the water?', a: ['Sealed empty barrels', 'Blocks of iron', 'Bags of wet sand', 'Flat slabs of stone'],
    why: 'A thing floats when it is lighter than the same amount of water. A sealed barrel is mostly air, so it is very light for its size.' },
  /* + 2: the brown water at Mudwater Camp */
  { q: 'The only water you have is brown and muddy. What makes it safe to drink?', a: ['Filter it through cloth and sand, then boil it', 'Stir it until it looks clear', 'Let it stand in a cup for one minute', 'Add a pinch of salt'],
    why: 'Filtering takes out the mud. Boiling kills the tiny germs you cannot see. Water that looks clear is not always clean.' },
  { q: 'The Sun warms a river and some of the water rises into the air. What is that called?', a: ['Evaporation', 'Condensation', 'Freezing', 'Melting'],
    why: 'Warm water turns into a gas called water vapour and rises. That is evaporation, the first step of the water cycle.' },
  { q: 'High in the sky, water vapour cools and turns back into tiny drops. What do those drops make?', a: ['Clouds', 'Wind', 'Stars', 'Thunder'],
    why: 'Vapour cooling into drops is called condensation. Many tiny drops together make a cloud, and when they grow heavy they fall as rain.' },
  { q: 'Moths eat leaves. Frogs eat moths. Herons eat frogs. If all the leaves die, what happens?', a: ['The moths go hungry, then the frogs, then the herons', 'Only the moths are harmed', 'The herons have more to eat', 'Nothing changes'],
    why: 'This is a food chain. It starts with plants. Take away the plants and every animal along the chain loses its food.' },
  { q: 'In a food chain, which living things make their own food from sunlight?', a: ['Green plants', 'Frogs', 'Herons', 'Mushrooms'],
    why: 'Plants are called producers because they make food from light. Animals must eat plants, or eat other animals.' },
  { q: 'You scrape your knee in the swamp. What should you do first?', a: ['Wash it with clean water', 'Rub mud on it', 'Cover it at once without cleaning it', 'Leave it and keep wading'],
    why: 'Clean water washes out the dirt and germs. After that, cover the scrape with a clean bandage.' },
  { q: 'A healer measures a dose of medicine very carefully. Why?', a: ['Too little may not help, and too much can harm', 'More medicine always works faster', 'Measuring makes it taste better', 'Medicine only works from a spoon'],
    why: 'Medicine helps at the right amount. Always take the dose a healer or doctor gives, no more and no less.' },
  { q: 'A big wooden log floats, but a small pebble sinks. Why?', a: ['The log is lighter than the same amount of water, and the pebble is heavier', 'Big things always float', 'Small things always sink', 'Water only pushes up on wood'],
    why: 'It is not about size. It is about how heavy a thing is for its size. Wood is lighter than water, and stone is heavier.' },
  { q: 'A plant is kept in a dark cupboard for many days. It turns pale and thin. Why?', a: ['Without light it cannot make food', 'It has had too much air', 'Darkness makes its water go bad', 'It is resting and will wake up stronger'],
    why: 'A plant needs light to make its food. In the dark it uses up what it has stored, and then it starves.' }
);
QUIZ.math.push(
  { q: 'A raft needs 4 float barrels for every 3 people. How many barrels are needed for 12 people?', a: ['16', '12', '9', '15'],
    why: '12 people is 4 groups of 3. Each group needs 4 barrels, and 4 times 4 is 16.' },
  { q: 'A healer has 96 seedlings and 8 planting beds. She shares them out equally. How many go in each bed?', a: ['12', '8', '14', '11'],
    why: '96 divided by 8 is 12. Check it: 8 times 12 is 96.' },
  { q: 'The river rises 15 centimetres every hour. A walkway is 90 centimetres above the water. After how many hours does the water reach it?', a: ['6', '5', '7', '75'],
    why: '90 divided by 15 is 6. Six hours of 15 centimetres each makes 90.' }
);
QUIZ.cyber.push(
  { q: 'A voice you do not know calls across the river: "I am the healer\'s cousin. Lower the bridge!" What should the bridge keeper do?', a: ['Ask the healer first, before lowering it', 'Lower it, because the voice sounds friendly', 'Lower it halfway to be fair', 'Shout the secret bridge word back to test them'],
    why: 'Anyone can say they are a friend. Check with someone you already trust before you let them in. It is the same with messages and calls.' },
  { q: 'A gate keeper writes the secret gate word on a board beside the gate, so he will not forget it. Why is that a bad idea?', a: ['Anyone who walks past can read it and use it', 'The rain may wash the board clean', 'Writing a word makes it harder to remember', 'Boards are only for notices about monsters'],
    why: 'A secret that everyone can see is not a secret. Keep passwords where only you can find them, never on a note beside the lock.' }
);
QUIZ.ai.push(
  /* JG_Q.ai + 0: the Sorter at the Healers' Store */
  { q: 'A sorting machine learned what a healthy leaf looks like only from leaves seen in bright sun. In dim light it calls every leaf sick. What went wrong?', a: ['It learned from only one kind of example', 'It is being lazy on purpose', 'It needs a bigger body', 'It has learned to tell lies'],
    why: 'A thinking machine only knows what its examples showed it. Teach it with many kinds of examples (sun, shade and rain) and it will judge better.' },
  { q: 'A helper machine gives you an answer and sounds very sure. The answer matters a lot. What is the wise thing to do?', a: ['Check it against another source you trust', 'Believe it, because machines are never wrong', 'Believe it only if the answer is long', 'Never listen to a machine again'],
    why: 'A thinking machine can sound sure and still be wrong. For anything important, check the answer.' }
);

/* ---------- the town of Reedhollow ---------- */
/* six named people and the hunt board. Orla, Kito and Tolo ask questions (science, maths, keeping secrets safe). */
/* The painted village deck is small: its front edge is at about y 440, with the river below it. The standing spots and the
   walk box are read off the picture (the planting bed in the middle takes x 296 to 614 down to y 418). */
TOWN_WALK.jg_reedhollow = {
  pre: 'jg_', start: [205, 436],
  walk: { farY: 345, nearY: 438, farH: 85, nearH: 165, farX: [200, 740], nearX: [120, 850] },
  people: [
    { id: 'jg_mosi', role: 'inn', speaker: 'Mosi', name: 'Mosi, the innkeeper of the Lily Rest', art: 'jg_mosi', x: 225, y: 365, rel: 0.98 },
    { id: 'jg_orla', role: 'quiz', topic: 'science', speaker: 'Orla', name: 'Orla, the head healer', art: 'jg_orla', x: 372, y: 438, rel: 0.94 },
    { id: 'jg_nanu', role: 'talk', speaker: 'Nanu', name: 'Old Nanu, the rain reader', art: 'jg_nanu', x: 468, y: 440, rel: 0.86 },
    { id: 'jg_kito', role: 'quiz', topic: 'math', speaker: 'Kito', name: 'Kito, the raft builder', art: 'jg_kito', x: 562, y: 440, rel: 0.8 },
    { id: 'jg_tolo', role: 'quiz', topic: 'cyber', speaker: 'Tolo', name: 'Tolo, the bridge keeper', art: 'jg_tolo', x: 650, y: 352, rel: 0.98 },
    { id: 'jg_beka', role: 'smith', speaker: 'Beka', name: 'Beka, the boat smith', art: 'jg_beka', x: 805, y: 405, rel: 1.0 },
    { id: 'board', role: 'hunts', speaker: '', name: 'Hunt board', art: 'board', x: 700, y: 436, rel: 0.7 }
  ]
};
/* why each of the three asks: the story reason for the question */
HELPERS.jg_reedhollow = {
  science: { name: 'Orla, the head healer', about: 'Her medicine plants are dying under the dark sun, and she wants to know why.',
    ask: 'My plants are dying and my patients are waiting. I must be sure I understand how living things work. Think this through with me.' },
  math: { name: 'Kito, the raft builder', about: 'Builds the rafts that carry the village when the river rises.',
    ask: 'The river is coming up fast and I have rafts to finish. If I count wrong, somebody gets wet. Can you check this one for me?' },
  cyber: { name: 'Tolo, the bridge keeper', about: 'Raises and lowers the rope bridge. Decides who comes in.',
    ask: 'Strangers call to me from the far bank all day. Some of them are not who they say. Help me think like a good keeper.' }
};
TOWN_LINES.jg_reedhollow = {
  right: { cyber: 'That is right. The bridge is safer with you about.', math: 'Yes! That is the number. I knew you could count.', science: 'Yes. That is how a healer thinks. Thank you.' },
  wrong: { cyber: 'No. That is how the wrong people get across. Listen.', math: 'No, that would sink my raft. Here is how it goes.', science: 'Not quite. This one matters for my plants, so let me explain.' },
  more: { cyber: 'There is another one calling from the bank. Will you help?', math: 'One more raft to work out. Have you got a minute?', science: 'May I ask you one more?' },
  inn: ['Come in out of the rain! Dry beds, hot soup, and the roof only drips a little. Will you stay the night?', 'Sleep well. The frogs will sing you to sleep.', 'Mind the step. It is always wet.'],
  smith: ['I build boats, but I can forge too. Bring me glowmoss and rain pearls and I will make your gear fit for the deep jungle.', 'Come back when your pack is fuller.']
};
/* what Old Nanu says, by how far the story has gone (see B2_LAND3.talkIndex) */
TALK.jg_reedhollow = [
  'Nanu: I have read the rain for sixty years. Rain is good. Rain with no sun is not. Take the Mangrove Road, and watch the brown water.',
  'Nanu: Hoppers are Water and their spit is poison. Snappers wear armour. A spear or magic for those. Earth swallows Water, remember.',
  'Nanu: The vines up in the canopy are Wood. Metal cuts Wood. And do not swing a sword at a moth or a heron. They fly.',
  'Nanu: A knight in black walks with you now. The rain did not touch him when he came. I do not know what that means.',
  'Nanu: Look! Mist rising off the river into a blue sky. Up goes the water, down comes the rain. That is how it should be.'
];

/* ---------- side places and the hidden cache ---------- */
Object.assign(SIDE, {
  /* learning inside the action 1: what floats a raft */
  jg_ford: { region: JG_CH, name: 'The Broken Ford', pos: [190, 185], kind: 'quiz', needs: 'jg_mangrove', bg: 'jg_ford', who: 'Ferryman', topic: 'science', q: JG_Q.science + 1,
    intro: ['The bridge over the side river was gone. An old ferryman sat on the bank beside a heap of things the flood had washed up: barrels, iron, sand bags and stones.',
      'On the far bank, half in the reeds, stood a chest that nobody could reach.'],
    ask: 'I have planks and rope for a raft, but my eyes are bad now. Tell me what to tie under it, and whatever is in that chest is yours.',
    right: 'Barrels it is. There, she floats like a duck! Off you go, and keep what you find.', wrong: 'Hm. I tied those on and she sank like a stone. Come back when you have thought again.',
    reward: { gil: 2200, items: { megapotion: 1 }, mats: { jg_pearl: 2 } } },
  /* learning inside the action 2: how to make muddy water safe */
  jg_still: { region: JG_CH, name: 'Mudwater Camp', pos: [515, 385], kind: 'quiz', needs: 'jg_mangrove', bg: 'jg_still', who: 'Young healer', topic: 'science', q: JG_Q.science + 2,
    intro: ['On a mud bank a young healer had made a camp for the sick. She had cloth, clean sand, a cooking pot and a fire. But every water jar was full of brown river water.'],
    ask: 'They are ill because they drank from the river. This is the only water I have. Please, help me make it safe.',
    right: 'Cloth, then sand, then the fire. Of course! Look how clear it runs. Take these. I made them myself.', wrong: 'No. That would only make them sicker. Please think again and come back.',
    reward: { gil: 1500, items: { remedy: 2, hipotion: 2 } } },
  /* the hidden cache: it shows after the Drowned Queen has fallen. It opens to a question about thinking machines. */
  jg_sorter: { region: JG_CH, name: "The Healers' Store", pos: [703, 270], kind: 'quiz', needs: 'jg_mangrove', bg: 'jg_store', who: 'Sorter', topic: 'ai', q: JG_Q.ai, when: () => !!G.flags.jg_queen,
    intro: ['When the Queen fell the water went down, and an old store house of the healers stood dry again.',
      'At its door sat a small brass helper, a Sorter. Long ago the healers had taught it to tell good leaves from sick ones. Now it was throwing every leaf away.'],
    ask: 'Sick. Sick. Sick. Every leaf is sick. Sorter guards the store until Sorter knows why. Tell Sorter why.',
    right: 'Sorter understands. Sorter needs new lessons, in sun and shade and rain. The store is open. Take.', wrong: 'That does not fit. Sorter still does not know. Come again.',
    reward: { gil: 2500, items: { elixir: 1, kicrystal: 1 }, mats: { jg_pearl: 2, jg_moss: 2 } } }
});

/* ---------- the dungeon: four rooms, then the Queen ---------- */
/* learning inside the action 3: the sealed door asks which things a plant needs (JG_Q.science + 0) */
DUNGEONS.jg_court = { name: 'The Drowned Court', rooms: [
  { bg: 'jg_dg_1', start: [240, 508], things: [
    { id: 'f1', kind: 'fiends', name: 'Venom Hoppers', art: 'jg_frog', foes: ['jg_frog', 'jg_eel'], x: 500, y: 446 },
    { id: 'c1', kind: 'chest', reward: { gil: 2000, items: { hipotion: 2 } }, x: 270, y: 440 },
    { id: 'gate', kind: 'gate', x: 790, y: 428 }] },
  { bg: 'jg_dg_2', start: [240, 508], things: [
    { id: 'f1', kind: 'fiends', name: 'Lantern Moths', art: 'jg_moth', foes: ['jg_moth', 'jg_vine', 'jg_moth'], x: 500, y: 446 },
    { id: 'c1', kind: 'chest', reward: { mats: { jg_moss: 3 }, items: { hiether: 1 } }, x: 270, y: 440 },
    { id: 'gate', kind: 'gate', x: 790, y: 428 }] },
  { bg: 'jg_dg_3', start: [400, 514], things: [
    { id: 'camp', kind: 'camp', x: 150, y: 470 },
    { id: 'f1', kind: 'fiends', name: 'Bog Snapper', art: 'jg_snapper', foes: ['jg_snapper', 'jg_heron'], x: 520, y: 450 },
    { id: 'gate', kind: 'gate', x: 790, y: 428 }] },
  { bg: 'jg_dg_4', start: [400, 514], things: [
    { id: 'c2', kind: 'chest', reward: { mats: { jg_pearl: 2 }, items: { megapotion: 1, remedy: 1 } }, x: 760, y: 486 },
    { id: 'mid', kind: 'fiends', mid: true, name: "The Queen's Tide Guard", art: 'jg_snapper', foes: ['jg_snapper', 'jg_eel', 'jg_heron'], x: 480, y: 452 },
    { id: 'door', kind: 'door', topic: 'science', q: JG_Q.science, x: 480, y: 368 }] }],
  camp: [
    { w: 'Suri', t: 'I counted the steps down. Two hundred and six. The river is over our heads now.' },
    { w: 'Lyra', t: 'Thank you, Suri. I was happier before I knew that.' },
    { w: 'Ren', t: 'Vega. You keep the watch with me. I want you where I can see you.' },
    { w: 'Vega', t: 'As you like.' },
    { w: 'Kai', t: 'He has had every chance to turn on us, and he has not. Rest, everyone.' },
    { w: 'Suri', t: 'Vega, do you want a dried fig? You do not have to say why you are here to have a fig.' },
    { w: 'Vega', t: 'Thank you.' }],
  door: ['The last door was made of living vines, pale and thin from the long dark. Four stone bowls stood in front of it, and words were cut above them.',
    'Kai filled the right bowls. The pale vines turned green, drew apart, and let the party through.',
    'The vines pulled tight. In the dark water behind the party, something splashed.'] };

/* ---------- story scenes ---------- */
Object.assign(SCENES, {
  /* arriving at Reedhollow by river boat */
  jg_arrive: { bg: 'jg_reedhollow', lines: [
    { w: '', t: 'The Gull\'s Promise was too big for the brown river. So the heroes went on in a flat river boat, and the dragon flew low above them.', fx: 'eclipse', snd: 'storm' },
    { w: '', t: 'A dark blue sun hung over the trees. Rain fell and did not stop, and the river had climbed halfway up the trunks.' },
    { w: '', t: 'Then they saw Reedhollow: a village on tall stilts, with rope bridges from house to house.', cam: [520, 250, 1.14, 4200] },
    { w: 'Suri', t: 'Forty-two houses, and every one of them on legs. I like it already.' },
    { w: 'Orla', t: 'Travellers! Tie up here. I am Orla, the head healer. Mind the step, it is slippery.' },
    { w: 'Lyra', t: 'Your garden beds are all yellow. What happened to them?' },
    { w: 'Orla', t: 'Those are our medicine plants. Since the sun went dark they get rain every day and no light at all. A plant cannot live on water alone.' },
    { w: 'Orla', t: 'The Drowned Queen took the light. She sits in her court up the river and lets the water rise.' },
    { w: 'Ren', t: 'No plants means no medicine. Then no healers.' },
    { w: 'Kai', t: 'Then we go up the river. Show us the way.' }
  ] },
  /* Vega steps out of the rain and joins, before the dungeon */
  jg_meetVega: { bg: 'jg_canopy', lines: [
    { w: '', t: 'At the end of the canopy road the rain fell like a grey wall. A man stepped out of it. Black armour. Silver hair.', clip: 'vega_joins', snd: 'storm', cast: [{ k: 'vega', x: 640, y: 500, h: 260, from: 'fade' }] },
    { w: 'Ren', t: 'Vega! Stay behind me, all of you.' },
    { w: 'Vega', t: 'Put the spear down, lancer. If I had come to fight, you would not have seen me first.' },
    { w: 'Lyra', t: 'You served the Eclipse Lord. You fired a beam at my head. Why should we trust you?' },
    { w: 'Vega', t: 'You should not. Not yet.' },
    { w: 'Suri', t: 'I have never met you, so I will just ask. Are you going to hurt my friends?' },
    { w: 'Vega', t: 'No.' },
    { w: 'Suri', t: 'Good. Then why are you helping us?' },
    { w: 'Vega', t: 'The Queen\'s court is that way. You will need one more blade.' },
    { w: 'Kai', t: 'That is not an answer. But five is better than four. Walk in front, where I can see you.' },
    { w: '', t: 'Vega joined the party. His element is Wood. Wood breaks Earth, and Metal cuts Wood.' },
    { w: 'Suri', t: 'He did not say why. I am counting that. One question still open.' }
  ] },
  /* before the boss */
  jg_preQueen: { bg: 'jg_court', lines: [
    { w: '', t: 'Behind the door, the court was a lake. In the middle, on a throne of black coral, sat the Drowned Queen.', clip: 'boss_queen', cam: [520, 260, 1.14, 6000], snd: 'storm', cast: [{ k: 'jg_queen', x: 540, y: 523, h: 500, from: 'fade' }] },
    { w: 'Drowned Queen', t: 'Little dry things. You have walked a long way just to get wet.' },
    { w: 'Kai', t: 'Give back the light. The plants are dying, and the people will be next.' },
    { w: 'Drowned Queen', t: 'Light makes water rise into the sky and leave me. In the dark it stays. Every drop of it is mine.' },
    { w: 'Lyra', t: 'She is Water, so my fire will do little. Suri, Earth swallows Water. This one is yours.' },
    { w: 'Suri', t: 'One queen and five of us. I like those numbers.' },
    { w: 'Ren', t: 'Watch her feet. When the water pulls back from them, a great wave is coming. GUARD.' },
    { w: 'Vega', t: 'When she lifts a wall of water, swords do little. Use magic until it falls.' }
  ] },
  /* after the boss */
  jg_postQueen: { bg: 'jg_court', lines: [
    { w: '', t: 'The Queen\'s crown cracked. The lake ran out through the walls, and she sank away with it.', fx: 'shake' },
    { w: 'Drowned Queen', t: 'You cannot keep water. It always goes back up. I only wanted it to stay.' },
    { w: '', t: 'Where her throne had stood there was a round well. Deep in it shone a ball of blue light, like a small sun under the water.' },
    { w: 'Suri', t: 'Is that it? The light she stole?' },
    { w: 'Vega', t: 'One of four. Lift it out.' },
    { w: 'Lyra', t: 'You knew it would be here.' },
    { w: 'Vega', t: 'Yes.' },
    { w: 'Ren', t: 'And once again, that is all he says.' }
  ] },
  /* the blue sun returns (the step that Book One calls the shrine) */
  jg_sun: { bg: 'jg_court', lines: [
    { w: '', t: 'Kai lifted the blue light out of the well. It rose through the broken roof, higher and higher.', fx: ['flash', 'glow'], snd: 'evolve' },
    { w: '', t: 'Over the jungle the dark sun turned bright blue. The rain stopped, for the first time in a year.', fx: 'day', snd: 'awaken' },
    { w: '', t: 'Warm light fell on the river. Mist rose from the water and climbed into the sky.' },
    { w: 'Lyra', t: 'Look. The water is going up to make clouds again. That is what the Queen could not bear.' },
    { w: '', t: 'In Reedhollow, the yellow leaves in the healers\' beds turned their faces to the light.', bg: 'jg_garden', clip: 'sun_blue' },
    { w: 'Orla', t: 'Give them a week of sun and they will be green. Then I can make medicine again. Thank you, all five of you.' },
    { w: 'Suri', t: 'Three suns back. One still dark. I am counting.' },
    { w: 'Kai', t: 'Vega. You fought well beside us. Will you tell us why, now?' },
    { w: 'Vega', t: 'Not yet. The last lord is in the canyons. Ask me there.' },
    { w: '', t: 'The blue sun shines again. The way is open to the Canyon Kingdom, where the last dark sun hangs.' }
  ] }
});
/* which scenes play before and after the boss. game.js makes BOSS_SCENES; if this file loads first, game.js takes them from B2_LAND3.bossScenes (through the LANDS registry). */
if (typeof BOSS_SCENES !== 'undefined') BOSS_SCENES.jg_court = ['jg_preQueen', 'jg_postQueen'];
if (typeof SCENE_TITLES !== 'undefined') Object.assign(SCENE_TITLES, { jg_arrive: 'Reedhollow', jg_meetVega: 'Out of the rain', jg_preQueen: 'Before the Drowned Queen', jg_postQueen: 'The well under the throne', jg_sun: 'The blue sun returns' });

/* ---------- quests ---------- */
Object.assign(QUESTS, {
  /* plants need light: glowmoss gives the seedlings light while the sun is dark */
  jg_moonleaf: { name: 'Light for the Moonleaf', town: 'jg_reedhollow', giver: 'jg_orla', needs: { mats: { jg_moss: 4 } }, reward: { gil: 2500, items: { elixir: 1, remedy: 2 } },
    want: 'Bring Orla 4 Glowmoss. Venom Hoppers, Strangler Vines and Lantern Moths drop it.',
    offer: 'My moonleaf has water and good soil, and still it dies. It has no light. Glowmoss shines by itself. Bring me four pieces to hang over the seed beds, and the little ones may live until the sun comes back.',
    wait: 'Four pieces of glowmoss. The hoppers, the vines and the moths carry it. My seedlings cannot wait long.',
    done: 'Look at that glow! See, the leaves are turning towards it already. A plant will always reach for light. Take these, with my thanks.' },
  /* clean water: the inn's guests are ill from river water */
  jg_cleanwater: { name: 'Clean Water for the Lily Rest', town: 'jg_reedhollow', giver: 'jg_mosi', needs: { side: 'jg_still' }, reward: { gil: 1800, wear: 'jg_waders' },
    want: 'Find Mudwater Camp in the Drowned Jungle and learn how the young healer makes river water safe.',
    offer: 'Three of my guests have bad stomachs, and I think it is my water. It comes from the river, and the river is brown. They say a young healer at Mudwater Camp knows how to make it safe. Would you go and learn how?',
    wait: 'Mudwater Camp, on the mud bank past the Mangrove Road. Learn how she cleans the water, and tell me.',
    done: 'Cloth, sand, and then boil it? That is all? I will do it for every pot from today. Here, and take my old waders. You will need dry feet.' }
});

/* ---------- the hunt ---------- */
HUNTS.jg_mudjaw = { town: 'jg_reedhollow', base: 'jg_snapper', name: 'Grandfather Mudjaw', bg: 'jg_mangrove', scale: 1.5, tint: '#7a5cff', hp: 62000, atk: 700, xp: 6500, gil: 0, status: ['slow', 0.4, 2], when: 'jg_vega',
  post: 'Grandfather Mudjaw. A bog snapper as old as the village, with a shell like a boat turned over. It has bitten three rafts in half.',
  bounty: { gil: 9000, mats: { jg_pearl: 3 }, wear: 'jg_satchel' } };
/* js/hunts.js makes its hunt monsters when it loads, which is before this file. So this one is made here, the same way. */
ENEMIES.jg_mudjaw = Object.assign({}, ENEMIES.jg_snapper, { name: HUNTS.jg_mudjaw.name, hp: HUNTS.jg_mudjaw.hp, atk: HUNTS.jg_mudjaw.atk, xp: HUNTS.jg_mudjaw.xp, gil: HUNTS.jg_mudjaw.gil, drop: null, tint: HUNTS.jg_mudjaw.tint, boss: true, hunt: true });
ART.jg_mudjaw = Object.assign({}, ART.jg_snapper, { h: Math.round(ART.jg_snapper.h * HUNTS.jg_mudjaw.scale) });
FIEND_STATUS.jg_mudjaw = HUNTS.jg_mudjaw.status;

/* =====================================================================================================================
   B2_LAND3: this land's rules and reference data. js/b2/world.js reads chapter, open, talkIndex and bossScenes
   in its landAdd() call for land 3. The other fields are for reference.
   ===================================================================================================================== */
const B2_LAND3 = {
  chapter: JG_CH,
  quizBase: JG_Q,

  /* the two materials of this land. Their names are also in MATS in js/data.js: that is what the game shows and saves. */
  mats: { jg_moss: 'Glowmoss', jg_pearl: 'Rain Pearl' },
  /* a forge step made from these two materials, in the FORGE shape. FORGE in js/data.js does not hold it: this is not read. */
  forge: { fee: 9000, w: { jg_moss: 4, jg_pearl: 1 }, a: { jg_pearl: 4 } },
  /* a shop price for Glowmoss. The Reedhollow shop (NODES.jg_reedhollow.mats) does not sell it: this is not read. */
  shopMats: { jg_moss: 900 },

  /* ----- when each place opens. f = G.flags, c = G.clears ----- */
  open: {
    jg_reedhollow: null,                                             // no rule here: js/b2/world.js opens it when the flag ic_sun is set (the sun of land 2 is back)
    jg_mangrove: f => !!f.jg_arrive,
    jg_canopy: (f, c) => (c.jg_mangrove || 0) >= 3,
    jg_court: (f, c) => (c.jg_canopy || 0) >= 3 && !!f.jg_vega
  },
  /* ----- the steps of this land, in order. js/b2/world.js holds the list that the "Next:" line shows. ----- */
  objective: [
    { until: 'flag jg_arrive', node: 'jg_reedhollow', text: 'Take the river boat to Reedhollow in the Drowned Jungle' },
    { until: 'clears jg_mangrove 3', node: 'jg_mangrove', text: 'Clear the Mangrove Road (n of 3 fights)' },
    { until: 'clears jg_canopy 3', node: 'jg_canopy', text: 'Cross the Sunless Canopy (n of 3 fights)' },
    { until: 'flag jg_queen', node: 'jg_court', text: 'Defeat the Drowned Queen in the Drowned Court' },
    { until: 'flag jg_sun', node: 'jg_court', text: 'Lift the blue light out of the Well of the Blue Sun' }
  ],
  bossScenes: { jg_court: ['jg_preQueen', 'jg_postQueen'] },
  /* ----- which line of TALK.jg_reedhollow Old Nanu says ----- */
  talkIndex: () => { const f = G.flags, c = G.clears; return f.jg_sun ? 4 : f.jg_vega ? 3 : (c.jg_canopy || 0) >= 1 ? 2 : (c.jg_mangrove || 0) >= 1 ? 1 : 0; },

  /* ----- the three moments where science decides something in the story, and where each one is ----- */
  moments: [
    { what: 'Which things a plant needs: the vine door of the Drowned Court', where: 'DUNGEONS.jg_court, the door', topic: 'science', q: JG_Q.science },
    { what: 'What floats a raft: the Broken Ford', where: 'SIDE.jg_ford', topic: 'science', q: JG_Q.science + 1 },
    { what: 'How to make muddy water safe: Mudwater Camp', where: 'SIDE.jg_still', topic: 'science', q: JG_Q.science + 2 }
  ]
};
