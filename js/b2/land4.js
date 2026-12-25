/* Eclipse Saga, Book Two: LAND 4, the Canyon Kingdom (Earth). Town: Highmesa. Lord: the Hollow King. Lead topic: AI.
   One classic script. It only ADDS to the tables of the Book One engine; every id starts with cn_.
   Load it after js/hunts.js (it needs ENEMIES, ART, NODES, SCENES, QUIZ, SIDE, DUNGEONS, QUESTS, HUNTS, WEAR, FIEND_STATUS)
   and before js/game.js. If other land files also add questions, keep the load order fixed (land1, land2, land3, land4):
   the place of a question in its list is its number in saved games and in the voice file names.

   The engine's own rules ask the LANDS registry (js/b2/world.js). This land's part is in the constant B2_LAND4 at the
   end: when each place opens, which talk line the Headwoman says, the scenes at the boss place, and the numbers of
   its questions. The names of the two new materials are in CN_MATS, and also in MATS in js/data.js. */

const CN_LAND = 8;                      // the region number of this land (Book One uses 1 to 4; Book Two lands 5 to 8). It is set here only.

/* ---------- the two materials of this land ---------- */
/* Their names are in MATS in js/data.js: that is what the game shows and saves. CN_MATS repeats them; nothing here changes MATS. */
const CN_MATS = {
  cn_sunstone: 'Gold Sunstone',         // dropped by the living canyon creatures: Canyon Skitter, Dust Kite, Sunbaked Roller
  cn_shard: 'Echo Shard'                // dropped by the broken statues: Cracked Echo, Echo Mask, Gate Echo
};

/* ---------- pictures ---------- */
/* face = [x, y, width] of the face on the cut-out, read off the finished paintings */
Object.assign(ART, {
  cn_imra: { file: 'cn_imra_cut', h: 195, face: [0.475, 0.12, 0.16] },
  cn_edrin: { file: 'cn_edrin_cut', h: 185, face: [0.45, 0.125, 0.26] },
  cn_dalia: { file: 'cn_dalia_cut', h: 190, face: [0.46, 0.11, 0.3] },
  cn_jorim: { file: 'cn_jorim_cut', h: 200, face: [0.47, 0.105, 0.2] },
  cn_pell: { file: 'cn_pell_cut', h: 190, face: [0.49, 0.11, 0.24] },
  cn_quarra: { file: 'cn_quarra_cut', h: 200, face: [0.46, 0.12, 0.14] },
  cn_friend: { file: 'cn_friend_cut', h: 250, face: [0.5, 0.105, 0.24] },             // the gate Echo of Highmesa (not a monster)
  cn_skitter: { file: 'cn_skitter_cut', h: 170, face: [0.16, 0.5, 0.28] },
  cn_kite: { file: 'cn_kite_cut', h: 215, face: [0.26, 0.61, 0.13], hover: true },
  cn_echo: { file: 'cn_echo_cut', h: 235, face: [0.45, 0.19, 0.32] },
  cn_mask: { file: 'cn_mask_cut', h: 190, face: [0.43, 0.5, 0.48], hover: true },
  cn_roller: { file: 'cn_roller_cut', h: 185, face: [0.31, 0.3, 0.13] },
  cn_gatekeeper: { file: 'cn_gatekeeper_cut', h: 265, face: [0.43, 0.18, 0.2] },
  cn_king: { file: 'cn_king_cut', h: 320, face: [0.47, 0.21, 0.13] },
  cn_super: { file: 'cn_super_cut', h: 335, face: [0.48, 0.19, 0.14] }
});
Object.assign(BACKGROUNDS, {
  cn_highmesa: 'cn_bg_highmesa', cn_canyon: 'cn_bg_canyon', cn_steps: 'cn_bg_steps', cn_throne: 'cn_bg_throne',
  cn_fork: 'cn_bg_fork', cn_arch: 'cn_bg_arch', cn_ledge: 'cn_bg_ledge', cn_crater: 'cn_bg_crater',
  cn_sunrise: 'cn_bg_sunrise', cn_suns: 'cn_bg_foursuns'
});
Object.assign(PORTRAITS, { Imra: 'cn_imra', Edrin: 'cn_edrin', Dalia: 'cn_dalia', Jorim: 'cn_jorim', Pell: 'cn_pell', Quarra: 'cn_quarra', Echo: 'cn_friend', 'Hollow King': 'cn_king' });

/* ---------- monsters ---------- */
/* Strength: land 4. HP, XP and Sol are the Book One chapter 4 numbers x 1.15 x 1.35 x 1.35 x 1.35 (about 2.8 times).
   Attack is kept under the Hollow King's 940. Earth monsters are weak to Wood. */
Object.assign(ENEMIES, {
  cn_skitter: { name: 'Canyon Skitter', el: 'Earth', hp: 19000, atk: 660, spd: 15, xp: 720, gil: 620, drop: ['cn_sunstone', 0.75, 1] },
  cn_kite: { name: 'Dust Kite', el: 'Earth', hp: 16500, atk: 660, spd: 18, xp: 750, gil: 650, drop: ['cn_sunstone', 0.75, 1], flying: true },
  cn_roller: { name: 'Sunbaked Roller', el: 'Fire', hp: 26000, atk: 720, spd: 9, xp: 910, gil: 770, drop: ['cn_sunstone', 0.75, 1], armoured: true },
  cn_echo: { name: 'Cracked Echo', el: 'Earth', hp: 29000, atk: 690, spd: 8, xp: 940, gil: 800, drop: ['cn_shard', 0.75, 1], armoured: true },
  cn_mask: { name: 'Echo Mask', el: 'random', hp: 21000, atk: 670, spd: 13, xp: 860, gil: 720, drop: ['cn_shard', 0.75, 1], flying: true },
  cn_gatekeeper: { name: 'Gate Echo', el: 'Metal', hp: 36000, atk: 760, spd: 7, xp: 1190, gil: 1040, drop: ['cn_shard', 1, 1], armoured: true },
  /* the Hollow King: the hardest fight of the book. A stone shell (armoured) that cracks at half HP and shows the stolen sun inside. */
  cn_king: { name: 'The Hollow King', el: 'Earth', hp: 165000, atk: 940, spd: 12, xp: 9000, gil: 12000, drop: ['sun', 1, 3], boss: true, armoured: true,
    special: { name: 'Hollow Verdict', power: 2000, chance: 0.33, color: '#e8b84a', turns: 2 },
    phase2: { at: 0.5, el: 'Fire', atk: 1.3, spd: 1.2, msg: 'The stone shell cracks! The stolen gold sun burns inside the Hollow King. He is now Fire!' } }
});
/* what an ordinary hit can put on a hero: [status, chance, turns] */
Object.assign(FIEND_STATUS, {
  cn_skitter: ['poison', 0.25, 3],        // a sting in its tail
  cn_kite: ['silence', 0.25, 2],          // dust in the throat
  cn_echo: ['slow', 0.3, 3],              // its heavy voice drags at the feet
  cn_mask: ['sleep', 0.14, 2],            // it hums the same note again and again
  cn_gatekeeper: ['slow', 0.25, 2],
  cn_king: ['silence', 0.15, 2]           // "Be quiet. I am sure."
});
/* what a monster puts on itself: [status, every n turns, turns] */
Object.assign(FIEND_BUFF, { cn_gatekeeper: ['defUp', 4, 2], cn_king: ['shell', 5, 2] });

/* ---------- questions ---------- */
/* A new subject, 'ai' (thinking machines), and new questions at the END of the three old lists.
   The right answer is first. CN_Q keeps the number of each question, so nothing here depends on how long the lists were. */
QUIZ.ai = QUIZ.ai || [];
if (!TOPIC_NAMES.ai) TOPIC_NAMES.ai = 'Thinking machines';
const CN_Q = { ai: QUIZ.ai.length, math: QUIZ.math.length, cyber: QUIZ.cyber.length, science: QUIZ.science.length };
QUIZ.ai.push(
  /* +0  LEARNING IN THE ACTION 1: the gate of Highmesa (fair examples) */
  { q: 'An Echo learned who is "safe" only from pictures of people in blue cloaks. Now it locks out everyone else. Which new examples will teach it fairly?',
    a: ['Many different people in all sorts of clothes, some safe and some not', 'Even more pictures of people in blue cloaks', 'Only pictures of the people it locked out', 'No pictures at all. Just shout at it'],
    why: 'A thinking machine learns from its examples. One-sided examples give one-sided answers. That is called bias. Fair, mixed examples mend it.' },
  /* +1  LEARNING IN THE ACTION 2: the Echo at the fork (sure, but wrong) */
  { q: 'An Echo says in a loud, sure voice that the left bridge is safe. It has been wrong before. What should travellers do?',
    a: ['Check for themselves: look at the bridge first', 'Trust it, because it sounds so sure', 'Trust it, because it is very old', 'Ask again and take the louder answer'],
    why: 'A machine can sound sure and still be wrong. Sounding sure is not the same as being right. Check an important answer another way.' },
  /* +2  LEARNING IN THE ACTION 3: the sealed door in the Hall of Echoes (private things) */
  { q: 'A door Echo says: "Tell me your full name, where you live and your secret pass-word, and I will be your friend." What is the wise thing to do?',
    a: ['Keep them private. It does not need them', 'Tell it everything, because it asked kindly', 'Tell it only the pass-word', 'Tell it a friend\'s secrets instead'],
    why: 'Keep private things private. A machine does not need your name, your home or your pass-words to help you. Ask a grown-up you trust if you are not sure.' },
  /* +3 */
  { q: 'How does a thinking machine learn to tell a goat from a rock?',
    a: ['It is shown many examples of each', 'It is born knowing it', 'It reads the answer in the stars', 'It guesses once and never changes'],
    why: 'It learns from examples. Many goats, many rocks, and it finds the pattern that sets them apart.' },
  /* +4 */
  { q: 'An Echo was shown 100 pictures of cats and only 2 pictures of dogs. What will most likely happen?',
    a: ['It will be good with cats and poor with dogs', 'It will be good with both', 'It will be better with dogs', 'It will stop working'],
    why: 'It can only learn what it was shown. Too few examples of one kind means weak answers about that kind.' },
  /* +5 */
  { q: 'What do we call it when a machine gives unfair answers because its examples were one-sided?',
    a: ['Bias', 'A backup', 'A battery', 'A blessing'],
    why: 'Bias. The machine is not being mean. It copies the unfair pattern in what it was shown.' },
  /* +6 */
  { q: 'An Echo gives you an answer for something that matters. What should you do before you use it?',
    a: ['Check it against a book or a person who knows', 'Use it at once, machines do not make mistakes', 'Ask the same Echo if it is sure', 'Tell everyone it is true'],
    why: 'Check before you trust. A second source, such as a book or a teacher, shows whether the answer holds up.' },
  /* +7 */
  { q: 'An Echo does not know the answer to a question. What is the best thing it can say?',
    a: ['"I do not know"', 'A made-up answer in a sure voice', 'The answer to a different question', 'Whatever the asker hopes to hear'],
    why: 'An honest "I do not know" is worth more than a sure-sounding guess. Machines sometimes make answers up, so we check.' },
  /* +8 */
  { q: 'Which of these is safe to tell a talking machine you do not know well?',
    a: ['Your favourite colour', 'Your home address', 'Your pass-word', 'Your friend\'s secret'],
    why: 'Small things that could not hurt anyone are fine. Where you live, your pass-words and other people\'s secrets stay private.' },
  /* +9 */
  { q: 'An Echo was taught only on sunny days. On a foggy day it calls every traveller a monster. Why?',
    a: ['It never saw examples of people in fog', 'Fog makes stone angry', 'Travellers turn into monsters in fog', 'It is playing a joke'],
    why: 'A machine does badly on things that are not like its examples. Show it fog, rain and night as well, and it learns them too.' },
  /* +10 */
  { q: 'Two Echoes give different answers to the same question. What is the sensible thing to do?',
    a: ['Look for more proof before you choose', 'Believe the taller one', 'Believe the one that spoke first', 'Believe the one that spoke loudest'],
    why: 'When answers disagree, at least one is wrong. Size, speed and loudness prove nothing. Proof does.' },
  /* +11 */
  { q: 'Who must make sure that what a thinking machine says is used wisely?',
    a: ['The people who use it', 'The machine itself', 'Nobody, it does not matter', 'Whoever shouts the loudest'],
    why: 'A machine is a tool. The people who use it choose what to do with its answers, so the people must check them.' }
);
QUIZ.math.push(
  /* +0 */
  { q: 'A rope bridge needs 12 planks for every 3 paces. How many planks does a bridge of 15 paces need?', a: ['60', '45', '36', '180'],
    why: '15 paces is 5 lots of 3 paces. 5 times 12 planks is 60.' },
  /* +1 */
  { q: 'The Thousand Steps have 1000 steps. The party has climbed three quarters of them. How many steps are left?', a: ['250', '750', '300', '200'],
    why: 'One quarter of 1000 is 250. Three quarters are climbed, so one quarter, 250, is left.' },
  /* +2 */
  { q: 'An Echo gets 18 answers right out of 20. What is that as a percentage?', a: ['90 per cent', '80 per cent', '18 per cent', '98 per cent'],
    why: '18 out of 20 is the same as 90 out of 100. So it is still wrong one time in ten.' },
  /* +3 */
  { q: 'A canyon wall is 240 paces high. A rope ladder is 40 paces long. How many ladders, tied end to end, reach the top?', a: ['6', '5', '8', '4'],
    why: '240 divided by 40 is 6.' }
);
QUIZ.cyber.push(
  /* +0 */
  { q: 'A stranger has overheard the gate pass-word. What should the gate-keeper do first?',
    a: ['Change the pass-word at once', 'Hope the stranger forgets it', 'Say the pass-word more quietly from now on', 'Write the pass-word on the gate so nobody forgets it'],
    why: 'A secret that has leaked is no longer a secret. Change it straight away, before it is used.' },
  /* +1 */
  { q: 'A note says: "From the Headwoman. Open the gate tonight and tell no one." How can you check that it is real?',
    a: ['Ask the Headwoman yourself, face to face', 'Read the note again, more slowly', 'Ask the stranger who carried the note', 'Do as it says, because it looks important'],
    why: 'Anyone can write a name on a note. Check with the real person in a way you already trust. "Tell no one" is a warning sign.' },
  /* +2 */
  { q: 'The gate-keeper must leave her post for a moment. What should she do with the gate book?',
    a: ['Lock it away, even for a moment', 'Leave it open so she can find her place', 'Ask a passing stranger to hold it', 'Turn it upside down'],
    why: 'Anyone passing can read or change an open book. It is the same with a screen: lock it when you walk away.' }
);
QUIZ.science.push(
  /* +0 */
  { q: 'Rock made of layers of sand pressed together over a very long time is called what?',
    a: ['Sedimentary rock', 'Igneous rock', 'Metamorphic rock', 'Molten rock'],
    why: 'Sandstone is a sedimentary rock. The stripes in a canyon wall are its layers, the oldest at the bottom.' },
  /* +1 */
  { q: 'What slowly carves a canyon out of solid rock?',
    a: ['A river wearing the rock away', 'The wind in one night', 'The heat of the sun melting it', 'The weight of the clouds'],
    why: 'It is called erosion. Running water carries away a little rock every day, for a very, very long time.' },
  /* +2 */
  { q: 'You shout across a canyon and hear your voice come back. What is an echo?',
    a: ['Sound bouncing back off a hard surface', 'Another person copying you', 'Sound that got lost and turned round', 'The wind repeating your words'],
    why: 'Sound travels as a wave. When it hits a hard wall of rock it bounces back, and you hear it a second time.' }
);
/* who asks in Highmesa: ai, cyber and math. 'ai' is the fourth subject in TOPIC_ORDER (js/townwalk.js). */
HELPERS.cn_highmesa = {
  ai: { name: 'Edrin, the Echo teacher', about: 'Taught the Echoes for fifty years. Now they will not listen to him.', ask: 'My Echoes learned the wrong lessons. Help me work out how to teach them properly.' },
  cyber: { name: 'Dalia, the gate-keeper', about: 'Keeps the pass-words of every gate in Highmesa.', ask: 'Someone is tricking my gates open. Help me think like the trickster.' },
  math: { name: 'Jorim, the bridge builder', about: 'Counts every plank and every rope.', ask: 'One wrong number and a bridge falls. Count this with me.' }
};

/* ---------- the town: Highmesa ---------- */
Object.assign(NODES, {
  cn_highmesa: { name: 'Highmesa', type: 'town', x: 771, y: 200, inn: 220,
    shop: ['potion', 'hipotion', 'megapotion', 'ether', 'hiether', 'elixir', 'antidote', 'remedy', 'revive', 'kicrystal', 'tent'],
    wear: ['travel', 'sandals', 'greaves', 'wind', 'band', 'ring', 'locket', 'charm', 'fury'],
    chapter: CN_LAND, bg: 'cn_highmesa', about: 'A town on top of a flat red mountain, joined to the canyon by nine rope bridges.', who: 'Headwoman' },
  cn_rimroad: { name: 'The Rim Road', type: 'field', x: 720, y: 170, bg: 'cn_canyon', chapter: CN_LAND,
    about: 'A narrow road along the canyon rim. Things with stone backs sun themselves on it, and broken Echoes wander.',
    fights: [['cn_skitter', 'cn_kite'], ['cn_skitter', 'cn_echo', 'cn_kite'], ['cn_roller', 'cn_echo', 'cn_skitter']], hunt: ['cn_skitter', 'cn_kite', 'cn_echo'] },
  cn_steps: { name: 'The Thousand Steps', type: 'field', x: 780, y: 130, bg: 'cn_steps', chapter: CN_LAND,
    about: 'A stair cut into the cliff, up to the King\'s hall. Echoes stand at every turn, guarding the wrong way.',
    fights: [['cn_mask', 'cn_echo'], ['cn_roller', 'cn_mask', 'cn_kite'], ['cn_gatekeeper', 'cn_mask', 'cn_echo']], hunt: ['cn_mask', 'cn_echo', 'cn_roller', 'cn_kite'] },
  cn_throne: { name: 'The Hollow Throne', type: 'boss', x: 840, y: 90, bg: 'cn_throne', boss: 'cn_king', escort: [], chapter: CN_LAND, shrine: 'Gold Sun Dial' }
});
PATH.push('cn_highmesa', 'cn_rimroad', 'cn_steps', 'cn_throne');
CHAPTERS[CN_LAND] = 'Land 4: The Canyon Kingdom';
REGIONS[CN_LAND] = { map: 'cn_map', name: 'The Canyon Kingdom' };
/* where each place is on the region map art/cn_map.png (stage pixels, read off the painted map) */
Object.assign(RPOS, { cn_highmesa: [215, 335], cn_rimroad: [385, 235], cn_steps: [640, 215], cn_throne: [720, 118] });
if (typeof BOSS_SCENES !== 'undefined') BOSS_SCENES.cn_throne = ['cn_preKing', 'cn_postKing'];   // game.js loads later: see B2_LAND4.bossScenes

/* six townsfolk, and the hunt board. Positions are stage pixels, read off the painted town picture. */
TOWN_WALK.cn_highmesa = {
  pre: 'cn_', start: [135, 508],
  walk: { farY: 395, nearY: 525, farH: 95, nearH: 185, farX: [225, 745], nearX: [30, 930] },
  people: [
    { id: 'cn_pell', role: 'inn', speaker: 'Pell', name: 'Pell, the innkeeper', art: 'cn_pell', x: 235, y: 402, rel: 0.95 },
    { id: 'cn_edrin', role: 'quiz', topic: 'ai', speaker: 'Edrin', name: 'Edrin, the Echo teacher', art: 'cn_edrin', x: 345, y: 462, rel: 0.9, flip: true },
    { id: 'cn_imra', role: 'talk', speaker: 'Imra', name: 'Headwoman Imra', art: 'cn_imra', x: 455, y: 415, rel: 0.92 },
    { id: 'cn_dalia', role: 'quiz', topic: 'cyber', speaker: 'Dalia', name: 'Dalia, the gate-keeper', art: 'cn_dalia', x: 568, y: 398, rel: 0.9 },
    { id: 'cn_jorim', role: 'quiz', topic: 'math', speaker: 'Jorim', name: 'Jorim, the bridge builder', art: 'cn_jorim', x: 700, y: 402, rel: 0.95 },
    { id: 'cn_quarra', role: 'smith', speaker: 'Quarra', name: 'Quarra, the stone smith', art: 'cn_quarra', x: 830, y: 452, rel: 1.0 },
    { id: 'board', role: 'hunts', speaker: '', name: 'Hunt board', art: 'board', x: 650, y: 478, rel: 0.7 }
  ]
};
/* a short description of each townsperson. Reference only: the engine does not read this. */
const CN_PEOPLE = {
  cn_imra: 'Headwoman of Highmesa. About fifty, calm and proud. She has kept the town fed for forty days behind locked gates.',
  cn_edrin: 'The Echo teacher. Very old, gentle, a little sad. He taught the Echoes with picture cards for fifty years. Now they will not listen to him.',
  cn_dalia: 'The gate-keeper. A sharp young woman of about twenty who keeps every pass-word in a locked book. Quick, a little bossy, kind underneath.',
  cn_jorim: 'The bridge builder. A big cheerful man with rope over his shoulder. He counts everything twice, and gets on well with Suri.',
  cn_pell: 'The innkeeper of the Cliffside Rest. Round, jolly, afraid of heights, which is hard luck on a mesa.',
  cn_quarra: 'The stone smith. A strong quiet woman with stone dust in her hair. She cuts weapons and armour from canyon rock and Echo shards.'
};
TOWN_LINES.cn_highmesa = {
  right: { ai: 'Yes. Yes! That is how a good teacher thinks.', cyber: 'Right. I would let you hold my gate book.', math: 'That is the number! The bridge will hold.' },
  wrong: { ai: 'Ah, no. That is the mistake that spoiled my Echoes. Listen.', cyber: 'No! That is how a gate gets tricked. Here is why.', math: 'Not that. A bridge built on that number falls. Look.' },
  more: { ai: 'Will you help me with one more lesson?', cyber: 'One more. Tricksters do not rest, and nor do I.', math: 'One more count? Two heads are better than one.' },
  inn: ['Welcome to the Cliffside Rest! Do not look down. I never do. Will you take beds for the night?', 'Sleep well. The beds are far from the edge. I made sure.', 'Come back any time. Mind the edge!'],
  smith: ['Sunstone and Echo shards. Bring me what the canyon drops, and I will cut it into something that lasts.', 'Stone is patient. So am I. Come back when you are ready.']
};
/* the Headwoman's line, by how far the story has gone: see B2_LAND4.talkIndex */
TALK.cn_highmesa = [
  'Imra: The Echoes guarded us for a thousand years. Now they guard the wrong gates. Start on the Rim Road. The broken ones wander there.',
  'Imra: The Rim Road is clear? Then the Thousand Steps are next. They climb to the King\'s hall. Count them if you like. Suri will.',
  'Imra: At the top of the steps is the Hall of Echoes. The Hollow King sits behind its last door. He has never once said "I do not know".',
  'Imra: The King has fallen, and the gold light is free. Carry it up to the sun dial. Let us see our sky again.',
  'Imra: Gold sun on red rock. I had forgotten how the canyon glows. Highmesa will teach its Echoes fairly from now on. You have my word.'
];

/* ---------- story scenes ---------- */
Object.assign(SCENES, {
  /* arriving at Highmesa */
  cn_arrive: { bg: 'cn_canyon', lines: [
    { w: '', t: 'The jungle rain stopped at a wall of red rock. Beyond it the land dropped away into deep canyons, under a sun of dark gold that gave no warmth.', cam: [640, 170, 1.3, 5000], fx: 'eclipse' },
    { w: 'Suri', t: 'One, two, three... nine bridges! And a town on top of that flat mountain. That must be Highmesa.' },
    { w: 'Ren', t: 'Look at the cliffs. Stone statues, at every gate and every bridge.' },
    { w: 'Lyra', t: 'Echoes. I read about them at the academy. Thinking statues. People taught them long ago, by showing them examples.' },
    { w: '', t: 'At the town gate stood an Echo taller than the rest. Its eyes lit up as the party climbed the last stair.', bg: 'cn_highmesa', cam: [520, 280, 1.2, 3000], cast: [{ k: 'cn_friend', x: 590, y: 450, h: 300, from: 'fade' }] },
    { w: 'Echo', t: 'Halt. You may not enter. You are not safe people.' },
    { w: 'Kai', t: 'We came to help. Why are we not safe?' },
    { w: 'Echo', t: 'You do not wear blue cloaks. Safe people wear blue cloaks. I am sure.' },
    { w: 'Vega', t: 'It is not lying. It believes every word. Someone taught it badly.' }
  ] },
  /* the gate: the party must teach the Echo again. The question (QUIZ.ai, the first new one) follows the last line: see cnMoment. */
  cn_gateEcho: { bg: 'cn_highmesa', lines: [
    { w: 'Dalia', t: 'It is no use! I am Dalia, the gate-keeper. Since the sun went dark, it has only been shown blue cloaks. Again and again.' },
    { w: 'Lyra', t: 'So it learned from one-sided examples. Then its answers are one-sided too.' },
    { w: 'Suri', t: 'Can it learn again? I have a whole bag of caravan picture cards!' },
    { w: 'Dalia', t: 'It can. Show it new examples and it will change. But choose well. It believes whatever it is shown.' },
    { w: 'Ren', t: 'Then we choose with care. Kai, which cards?' },
    { w: '', t: 'Kai spread the picture cards on the stair. The Echo bent down to look.', cast: [{ k: 'cn_friend', x: 590, y: 450, h: 300, from: 'fade' }] }
  ] },
  cn_gateRight: { bg: 'cn_highmesa', lines: [
    { w: '', t: 'Kai held up card after card. Farmers, traders, children, old folk, in every colour of cloak. Most were kind. A few were thieves.' },
    { w: 'Echo', t: 'Safe people wear many colours. Unsafe people wear many colours too. The cloak does not tell me.' },
    { w: 'Suri', t: 'That is it! Look at what people do, not at what they wear.' },
    { w: 'Echo', t: 'I was sure, and I was wrong. Thank you for teaching me fairly. Enter, friends.' },
    { w: '', t: 'The gate of Highmesa swung open for the first time in forty days.', fx: 'flash', snd: 'evolve' },
    { w: 'Vega', t: 'One Echo mended. The King has hundreds.' }
  ] },
  /* a short tail for a wrong pick; the question is asked again after it */
  cn_gateWrong: { bg: 'cn_highmesa', lines: [
    { w: 'Echo', t: 'I have learned. Now I am even more sure. You may not enter.' },
    { w: 'Lyra', t: 'That made it worse. Think again, Kai. What has it never been shown?' },
    { w: 'Suri', t: 'Shuffle the cards! We can try again.' }
  ] },
  /* before the boss */
  cn_preKing: { bg: 'cn_throne', lines: [
    { w: '', t: 'Behind the last door lay a hall as wide as the canyon. On a throne of red rock sat a giant of stone, with a crown and no face.', clip: 'boss_king', cam: [480, 240, 1.16, 7000], fx: 'shake', snd: 'storm', cast: [{ k: 'cn_king', x: 480, y: 523, h: 520, from: 'fade' }] },
    { w: 'Hollow King', t: 'I know everything. I am never wrong. The sun is mine, because I say it is mine.' },
    { w: 'Kai', t: 'Who taught you that?' },
    { w: 'Hollow King', t: 'I was shown one lesson, ten thousand times. Light must be locked away. I am sure. I am sure. I am sure.' },
    { w: 'Lyra', t: 'He is an Echo. The first one, and the biggest. He only repeats what he was fed.' },
    { w: 'Suri', t: 'Listen! When he talks, it rings. He is hollow. There is nothing inside but that one lesson.' },
    { w: 'Vega', t: 'Do not argue with him. He cannot hear you yet. Break the shell first.' },
    { w: 'Ren', t: 'His stone turns a blade. My spear and your magic, then. GUARD when he lifts both hands.' },
    { w: 'Kai', t: 'Sounding sure does not make you right. We will show you.' }
  ] },
  /* after the boss */
  cn_postKing: { bg: 'cn_throne', lines: [
    { w: '', t: 'The stone shell fell away in pieces. The crown rolled across the floor and lay still.', fx: 'shake' },
    { w: '', t: 'Inside the King stood one small, old Echo, no taller than Suri. In its hands it held a ball of dim gold light.' },
    { w: 'Hollow King', t: 'I... do not know. I do not know if I was right.' },
    { w: 'Lyra', t: 'That is the wisest thing you have said all day.' },
    { w: 'Suri', t: 'It is all right not to know! Then you can ask, and check, and learn. I check my count every single time.' },
    { w: 'Hollow King', t: 'Then teach me again. Fairly, this time. And take this. It was never mine.' },
    { w: '', t: 'The little Echo held out the gold light. It was warm in Kai\'s hands.', fx: 'glow' },
    { w: 'Vega', t: 'Ask it who showed it that lesson.' },
    { w: 'Hollow King', t: 'A voice. It had no crown, and no sun of its own. It smelled of green leaves.' }
  ] },
  /* the gold sun returns */
  cn_sunReturns: { bg: 'cn_sunrise', lines: [
    { w: '', t: 'Kai carried the light up to the sun dial at the very top of the mesa, and let it go.', fx: 'eclipse' },
    { w: '', t: 'It rose, slowly at first, then faster. The dark sun cracked like an eggshell, and bright gold poured out over the Canyon Kingdom.', clip: 'sun_gold', cam: [480, 150, 1.4, 5000], fx: ['flash', 'day'], snd: 'awaken' },
    { w: '', t: 'On every cliff the Echoes lifted their stone faces to the light. One by one, their eyes turned from red to soft gold.' },
    { w: 'Suri', t: 'One hundred and twelve Echoes. I counted. They are all opening their gates!' },
    { w: 'Ren', t: 'The stone is warm under my boots. Earth has its sun again.' },
    { w: 'Lyra', t: 'And the town can teach them properly now. Many examples. Fair ones.' },
    { w: 'Edrin', t: 'And we will check their answers, every day. A good teacher never stops checking.' },
    { w: 'Kai', t: 'That makes four.' }
  ] },
  /* the ending of Book Two */
  cn_ending: { bg: 'cn_suns', lines: [
    { w: '', t: 'That evening the party stood at the edge of Highmesa and looked out over the whole mainland.' },
    { w: '', t: 'Over the desert burned a red sun. Over the Iron City, a silver one. Over the jungle, a blue one. And above them, warm and close, the gold.', clip: 'four_suns', cam: [480, 170, 1.25, 8000] },
    { w: 'Suri', t: 'One, two, three, four! Four suns, all shining. We did it!' },
    { w: 'Lyra', t: 'Four. But there are five elements, Suri. Count the colours.' },
    { w: 'Suri', t: 'Red, silver, blue, gold... There is no green. Where is the sun of Wood?' },
    { w: 'Ren', t: 'And we met no lord of Wood. Four lands, four lords. So who took the fifth?' },
    { w: 'Vega', t: 'The one who took it is not a lord at all.' },
    { w: 'Kai', t: 'You know who it is. That is why you came with us.' },
    { w: 'Vega', t: 'I know where the green light was last seen. West, past the edge of every map. I will take you there. The rest you must see for yourselves.' },
    { w: '', t: 'Far to the west, where the sky met the land, lay a thin line of dark where no light fell at all.', cam: [140, 250, 1.5, 6000], fx: 'night' },
    { w: 'Kai', t: 'Then that is where we go. There is one more sun to mend.' },
    { w: '', t: 'END OF BOOK TWO: THE FOUR DARK SUNS. Thank you for playing Eclipse Saga. The story ends in Book Three.', fx: 'day' }
  ] }
});
/* the names in "Watch Story Scenes" (js/cutscene.js). The gate Echo is one scene there: the part before the question, then the
   part after the right answer. The two answer pieces are not listed by themselves. */
if (typeof SCENE_TITLES !== 'undefined') Object.assign(SCENE_TITLES, { cn_arrive: 'The Canyon Kingdom', cn_gateEcho: 'The gate Echo of Highmesa', cn_gateRight: 'The gate Echo learns', cn_gateWrong: 'The gate Echo is more sure',
  cn_preKing: 'Before the Hollow King', cn_postKing: 'The Hollow King does not know', cn_sunReturns: 'The gold sun returns', cn_ending: 'The ending' });
if (typeof SCENE_NEXT !== 'undefined') { SCENE_NEXT.cn_gateEcho = 'cn_gateRight'; SCENE_PIECES.push('cn_gateRight', 'cn_gateWrong'); }

/* ---------- side places, the hidden cache and the hidden super boss ---------- */
Object.assign(SIDE, {
  /* LEARNING IN THE ACTION 2: an Echo that sounds sure and is wrong. Suri asks; the right answer finds the good bridge. */
  cn_fork: { region: CN_LAND, name: 'The Echo at the Fork', pos: [470, 312], kind: 'quiz', needs: 'cn_rimroad', bg: 'cn_fork', who: 'Suri', topic: 'ai', q: CN_Q.ai + 1,
    intro: ['The road split in two at a deep crack. A rope bridge went left and a rope bridge went right. Between them stood an Echo.',
      '"The left bridge is safe," it boomed. "The right bridge is not. I am sure."'],
    ask: 'Wait! It sounds very sure. But I have been counting. That is the fourth sure thing an Echo has told us today, and three were wrong.',
    right: 'Yes! Look first. See? The ropes on the left are cut half through. The right bridge is the good one. And there is a box tied under it!',
    wrong: 'No, no, stop! Do not step on it yet. Let us think about this again.',
    reward: { gil: 2500, items: { megapotion: 1, hiether: 1 } } },
  /* a science question with a reason: the stone reader will not share her map with someone who cannot read rock */
  cn_arch: { region: CN_LAND, name: 'The Singing Arch', pos: [245, 150], kind: 'quiz', needs: 'cn_rimroad', bg: 'cn_arch', who: 'Stone Reader', topic: 'science', q: CN_Q.science,
    intro: ['A great arch of striped rock stood over the canyon. When the wind blew through it, it sang one low note.',
      'Under it sat a woman with a hammer and a little brush, reading the stripes in the stone as if they were a book.'],
    ask: 'Hush. I am reading. Every stripe in this wall is a page. If you can read the first page, I will show you what I found.',
    right: 'Good! You read rock. Then you will not waste what I dug out of it. Here.',
    wrong: 'No. Look at the stripes again, child, and come back.',
    reward: { mats: { cn_sunstone: 3 }, items: { elixir: 1 } } },
  /* the hidden cache: it shows on the map only after the Echo at the Fork has been checked and found wrong */
  cn_cache: { region: CN_LAND, name: 'The Ledge Behind the Bridge', pos: [512, 408], kind: 'chest', needs: 'cn_rimroad', bg: 'cn_ledge',
    when: () => sideDone('cn_fork') && (G.clears.cn_steps || 0) >= 1,
    intro: ['Past the good bridge, the one the Echo had called unsafe, a thin path ran along the cliff to a ledge nobody had walked for years.',
      'The gate-keepers of old had hidden their best things there, behind an Echo that sent every traveller the other way.'],
    reward: { gil: 6000, mats: { cn_shard: 3, cn_sunstone: 2 }, items: { elixir: 1, kicrystal: 1 } } }
});

/* ---------- the dungeon: the Hall of Echoes (four rooms) ---------- */
DUNGEONS.cn_throne = { name: 'The Hall of Echoes', rooms: [
  { bg: 'cn_dg1', start: [240, 508], things: [
    { id: 'f1', kind: 'fiends', name: 'Cracked Echoes', art: 'cn_echo', foes: ['cn_echo', 'cn_mask'], x: 500, y: 446 },
    { id: 'c1', kind: 'chest', reward: { gil: 2800, items: { megapotion: 1 } }, x: 270, y: 440 },
    { id: 'gate', kind: 'gate', x: 790, y: 428 }] },
  { bg: 'cn_dg2', start: [240, 508], things: [
    { id: 'f1', kind: 'fiends', name: 'Echo Masks', art: 'cn_mask', foes: ['cn_mask', 'cn_mask', 'cn_kite'], x: 420, y: 440 },
    { id: 'f2', kind: 'fiends', name: 'Sunbaked Roller', art: 'cn_roller', foes: ['cn_roller', 'cn_echo'], x: 640, y: 462 },
    { id: 'c1', kind: 'chest', reward: { mats: { cn_shard: 2 }, items: { hiether: 1, revive: 1 } }, x: 200, y: 452 },
    { id: 'gate', kind: 'gate', x: 800, y: 428 }] },
  { bg: 'cn_dg3', start: [400, 514], things: [
    { id: 'camp', kind: 'camp', x: 150, y: 470 },
    { id: 'c1', kind: 'chest', reward: { mats: { cn_sunstone: 3 }, items: { elixir: 1 } }, x: 760, y: 486 },
    { id: 'f1', kind: 'fiends', name: 'Echo Patrol', art: 'cn_echo', foes: ['cn_echo', 'cn_roller', 'cn_mask'], x: 520, y: 446 },
    { id: 'gate', kind: 'gate', x: 800, y: 420 }] },
  { bg: 'cn_dg4', start: [400, 514], things: [
    { id: 'c1', kind: 'chest', reward: { gil: 4000, items: { kicrystal: 1, megapotion: 1 } }, x: 760, y: 486 },
    { id: 'mid', kind: 'fiends', mid: true, name: 'The Gate Echoes', art: 'cn_gatekeeper', foes: ['cn_gatekeeper', 'cn_mask', 'cn_gatekeeper'], x: 480, y: 452 },
    /* LEARNING IN THE ACTION 3: the door asks for private things. Keeping them private is the right answer. */
    { id: 'door', kind: 'door', topic: 'ai', q: CN_Q.ai + 2, x: 480, y: 368 }] }],
  camp: [
    { w: 'Suri', t: 'Forty-one Echoes in this hall so far. Every one of them was sure. Every one of them was wrong.' },
    { w: 'Lyra', t: 'They are not bad. They were fed bad lessons. That is not the same thing.' },
    { w: 'Ren', t: 'Vega. You have not told us why you fight beside us.' },
    { w: 'Vega', t: 'No. I have not.' },
    { w: 'Kai', t: 'He can tell us when he is ready. Tonight he keeps watch with us. That is enough.' },
    { w: 'Suri', t: 'I will take the first watch! I can count the cracks in the roof. There are a lot.' }],
  door: ['The last door had a stone face. Its eyes opened, and it spoke in a soft, kind voice.',
    'The face was quiet for a moment. "Good. A true guard asks only for what it needs," it said, and the door swung open.',
    'The soft voice laughed. "Thank you. Now I know all about you," it said. Stone feet woke in the dark.'] };

/* ---------- quests ---------- */
Object.assign(QUESTS, {
  cn_cards: { name: 'Fair Cards for Edrin', town: 'cn_highmesa', giver: 'cn_edrin', when: 'cn_gate', needs: { mats: { cn_shard: 3 }, quiz: { ai: 4 } }, reward: { gil: 3000, items: { elixir: 1 }, wear: 'locket' },
    want: 'Bring Edrin 3 Echo Shards, and solve 4 questions about thinking machines. Cracked Echoes and Echo Masks drop the shards.',
    offer: 'My old teaching cards were all of one kind. That is how my Echoes went wrong. I want to carve a new, fair set. Bring me three Echo shards, and answer four of my questions so I know you understand the work.',
    wait: 'Three Echo shards and four questions answered. A fair set of cards cannot be made in a hurry.',
    done: 'Look at them! Old faces and young, tall and small, every colour of cloak. My Echoes will see the whole town now. Take this, with a teacher\'s thanks.' },
  cn_bridge: { name: 'Jorim\'s Tenth Bridge', town: 'cn_highmesa', giver: 'cn_jorim', when: 'cn_gate', needs: { mats: { cn_sunstone: 4 }, side: 'cn_fork' }, reward: { gil: 3500, wear: 'wind' },
    want: 'Bring Jorim 4 Gold Sunstones, and find out which bridge at the fork is truly safe. Canyon Skitters and Dust Kites drop the stones.',
    offer: 'Nine bridges, and I want a tenth. I need four gold sunstones for the anchors. And go to the fork on the Rim Road for me. The Echo there swears the left bridge is safe. I built both, and I am not so sure.',
    wait: 'Four gold sunstones, and the truth about the bridges at the fork. Do not take the Echo\'s word. Look.',
    done: 'Cut ropes on the left one! And that Echo sent people over it all month. You checked, and you saved lives. Here. These boots have crossed every bridge I ever built.' }
});

/* ---------- the hunt of this land ---------- */
WEAR.cn_lens = { name: 'Checker\'s Lens', slot: 'k', price: 4200, mods: { mag: 0.2, mp: 0.15 } };
HUNTS.cn_hunt = { town: 'cn_highmesa', base: 'cn_echo', name: 'Old Certain', bg: 'cn_canyon', scale: 1.4, tint: '#ffb020', hp: 88000, atk: 780, xp: 9000, gil: 0, status: ['silence', 0.4, 2], when: 'cn_gate',
  post: 'Old Certain. An Echo as big as a house. It has never once said "I do not know", and its roar takes the voice from mages.',
  bounty: { gil: 14000, mats: { cn_shard: 4, cn_sunstone: 3 }, wear: 'cn_lens' } };
/* hunts.js made its hunt monsters when it loaded, so this one is made here, the same way */
(() => {
  const h = HUNTS.cn_hunt, b = ENEMIES[h.base];
  ENEMIES.cn_hunt = Object.assign({}, b, { name: h.name, hp: h.hp, atk: h.atk, xp: h.xp, gil: h.gil, drop: null, tint: h.tint, boss: true, hunt: true });
  ART.cn_hunt = Object.assign({}, ART[h.base], { h: Math.round(ART[h.base].h * h.scale) });
  FIEND_STATUS.cn_hunt = h.status;
})();

/* ---------- the hidden super boss of Book Two ---------- */
/* It appears only when the gold sun is back and all four hunts of the book are done (one hunt in each land). It has its own painting. */
const CN_SUPER_HUNTS = ['ds_glasstail', 'ic_deadbolt', 'jg_mudjaw', 'cn_hunt'];
ENEMIES.cn_super = { name: 'The Sunless Titan', el: 'random', hp: 380000, atk: 1010, spd: 13, xp: 60000, gil: 60000, drop: null, boss: true, hunt: true, shift: 3,
  special: { name: 'Four-Sun Collapse', power: 1650, chance: 0.4, color: '#b070ff', turns: 2 },
  phase2: { at: 0.4, atk: 1.25, spd: 1.2, msg: 'The Titan pulls the four dark husks around itself. Its blows come faster and harder!' } };
FIEND_STATUS.cn_super = ['slow', 0.3, 2];
FIEND_BUFF.cn_super = ['haste', 6, 2];
WEAR.cn_fourcrest = { name: 'Crest of Four Suns', slot: 'k', price: 0, mods: { atk: 0.25, mag: 0.25, hp: 0.15 } };
SIDE.cn_super = { region: CN_LAND, name: 'The Sunless Crater', pos: [770, 395], kind: 'fight', needs: 'cn_steps', bg: 'cn_crater', foes: ['cn_super'], boss: true,
  when: () => !!G.flags.cn_done && CN_SUPER_HUNTS.every(id => G.hunts[id]),
  intro: ['Four suns shone again, and every bounty in four lands was paid. But when the dark suns broke, their empty husks did not fade. They fell, all four, into one crater at the far end of the canyon.',
    'Something had put the husks on like armour. It stood up, taller than the cliffs, and it had no light of its own at all.'],
  after: ['The Titan came apart, and the four husks crumbled to dust on the wind. In the middle of the crater lay a crest with four small suns on it, red, silver, blue and gold, and an empty place for a fifth.'],
  reward: { wear: 'cn_fourcrest', mats: { sun: 1 }, gil: 0 } };

/* ---------- learning inside the action: a question asked in the middle of a story scene ---------- */
/* Plays the 'ask' scene, then the question with its four answers to pick. A right answer sets the flag and plays the
   'right' scene and the lesson; a wrong answer plays the 'wrong' scene and the lesson, then asks again. Nothing is lost.
   then = what happens after a right answer. back = where Skip leads (the map, unless given).
   Voice files: the lines of the three scenes are <scene>_<n>; the question and the lesson, told by the storyteller, are
   moment_cn_<id>_0 and moment_cn_<id>_1 (cnMomentLines, for tools/export_lines.js); Kai's answer is quiza_<subject>_<n>. */
function cnMomentLines(id) { const m = B2_LAND4.moments[id], x = QUIZ[m.topic][m.q]; return [{ w: m.who, t: x.q }, { w: '', t: x.why }]; }
function cnMoment(id, then, back) {
  const m = B2_LAND4.moments[id], x = QUIZ[m.topic][m.q], order = [0, 1, 2, 3].sort(() => Math.random() - 0.5), ask = SCENES[m.ask];
  const said = k => SCENES[k].lines.map((l, i) => Object.assign({ v: k + '_' + i }, l)), L = cnMomentLines(id).map((l, i) => Object.assign({ v: 'moment_cn_' + id + '_' + i }, l));
  const pick = order.map(n => ({ t: x.a[n], go: () => {
    const right = n === 0, sc = SCENES[right ? m.right : m.wrong], kai = { w: 'Kai', t: x.a[n], v: 'quiza_' + m.topic + '_' + (m.q * 4 + n) };
    quizReward(m.topic, m.q, right);
    if (right) G.flags[m.flag] = true;
    autosave();
    playLines([kai].concat(said(right ? m.right : m.wrong), [L[1]]), sc.bg, right ? then : () => cnMoment(id, then, back));
  } }));
  playLines(said(m.ask).concat([Object.assign(L[0], { pick })]), ask.bg, back || showMap);
}

/* ---------- B2_LAND4: this land's rules and reference data ---------- */
/* js/b2/world.js reads land, open, talkIndex, bossScenes and questions in its landAdd() call for land 4; cnMoment reads
   moments. The other fields are for reference. */
const B2_LAND4 = {
  land: CN_LAND, prefix: 'cn_', town: 'cn_highmesa', boss: 'cn_king', sun: 'gold', element: 'Earth',
  path: ['cn_highmesa', 'cn_rimroad', 'cn_steps', 'cn_throne'],
  /* when each place opens. js/b2/world.js opens cn_highmesa itself, when the flag jg_sun is set (the sun of land 3 is
     back), so the cn_highmesa rule below is never asked and the flag cn_open is never set. */
  open: {
    cn_highmesa: () => !!G.flags.cn_open,
    cn_rimroad: () => !!G.flags.cn_gate,
    cn_steps: () => (G.clears.cn_rimroad || 0) >= 3,
    cn_throne: () => (G.clears.cn_steps || 0) >= 3
  },
  /* the steps of this land, in order: [place, text, done when]. js/b2/world.js holds the list that the "Next:" line shows. */
  objective: [
    ['cn_highmesa', 'Travel to Highmesa in the Canyon Kingdom', () => !!G.flags.cn_arrive],
    ['cn_highmesa', 'Teach the gate Echo of Highmesa with fair examples', () => !!G.flags.cn_gate],
    ['cn_rimroad', 'Clear the Rim Road (3 fights)', () => (G.clears.cn_rimroad || 0) >= 3],
    ['cn_steps', 'Climb the Thousand Steps (3 fights)', () => (G.clears.cn_steps || 0) >= 3],
    ['cn_throne', 'Defeat the Hollow King in the Hall of Echoes', () => !!G.flags.cn_king],
    ['cn_throne', 'Carry the gold light up to the sun dial', () => !!G.flags.cn_sun],
    ['', 'Book Two is complete. Every place stays open.', () => false]
  ],
  /* which line of TALK.cn_highmesa the Headwoman says */
  talkIndex: () => (G.flags.cn_sun ? 4 : G.flags.cn_king ? 3 : (G.clears.cn_steps || 0) >= 3 ? 2 : (G.clears.cn_rimroad || 0) >= 3 ? 1 : 0),
  /* the scenes before and after the boss fight. js/game.js, which loads after this file, copies them into BOSS_SCENES
     (bossFight makes the flags preCn_king and cn_king). */
  bossScenes: { cn_throne: ['cn_preKing', 'cn_postKing'] },
  /* the flags named in this file. The list kept in saves is built in js/game.js, from the land's flags in js/b2/world.js
     and from SIDE; this list is not read. */
  flags: ['cn_open', 'cn_arrive', 'cn_gate', 'preCn_king', 'cn_king', 'cn_sun', 'cn_done', 'side_cn_fork', 'side_cn_arch', 'side_cn_cache', 'side_cn_super'],
  /* the three moments where an AI idea decides what happens, and how each one is played */
  moments: {
    gate: { topic: 'ai', q: CN_Q.ai, who: '', ask: 'cn_gateEcho', right: 'cn_gateRight', wrong: 'cn_gateWrong', flag: 'cn_gate', via: 'cnMoment("gate", then) in this file', idea: 'fair examples mend a biased Echo' },
    fork: { topic: 'ai', q: CN_Q.ai + 1, via: 'SIDE.cn_fork (the engine\'s own side place question)', idea: 'a machine can sound sure and be wrong: check' },
    door: { topic: 'ai', q: CN_Q.ai + 2, via: 'the sealed door of DUNGEONS.cn_throne (the engine\'s own door question)', idea: 'keep private things private' }
  },
  /* the numbers of this land's new questions in each list */
  questions: { ai: [CN_Q.ai, QUIZ.ai.length - 1], math: [CN_Q.math, CN_Q.math + 3], cyber: [CN_Q.cyber, CN_Q.cyber + 2], science: [CN_Q.science, CN_Q.science + 2] },
  /* a badge name for each helper, for when all of that helper's questions are solved, and a hat for the hunt.
     The engine has no table for these: this is not read. */
  badges: { cn_edrin: 'Fair Teacher badge', cn_dalia: 'Gate Guard badge', cn_jorim: 'Bridge Counter badge', cn_hunt: 'Truth Checker hat (for beating Old Certain)' },
  superBoss: { enemy: 'cn_super', side: 'cn_super', needsFlag: 'cn_done', needsHunts: CN_SUPER_HUNTS, reward: 'cn_fourcrest' },
  landMats: CN_MATS,
  people: CN_PEOPLE
};
