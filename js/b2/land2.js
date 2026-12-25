/* Eclipse Saga Book Two - LAND 2: THE IRON CITY (Metal). Town: Brasswick. Shadow Lord: the Clockwork Regent.
   Lead topic: keeping secrets safe (cybersecurity). Every id in this file starts with ic_.
   A classic script. Load it AFTER js/hunts.js (it needs ENEMIES, ART, NODES, SIDE, QUIZ, DUNGEONS, QUESTS, HUNTS,
   FIEND_STATUS). It works before or after js/game.js. It only ADDS to the Book One tables; it changes nothing in them.
   The engine's own rules (which places are open, the next step, the talk line picker, the scenes at the boss place)
   ask the LANDS registry: this land's part is in B2_LAND2 at the end of this file, and js/b2/world.js passes it on. */

/* the chapter number of this land. Book One uses 1 to 4, so land 1 is 5 and this land is 6. */
const IC_CH = 6;

/* ---------- questions: added at the END of each list, so saved games keep their place ---------- */
if (!QUIZ.ai) QUIZ.ai = [];                                            // the AI subject may already have been made by another land
if (!TOPIC_NAMES.ai) TOPIC_NAMES.ai = 'Thinking machines';
if (!TOPIC_ORDER.includes('ai')) TOPIC_ORDER.push('ai');
/* where this land's questions start in each list: question n of this land is IC_Q.<topic> + n */
const IC_Q = { cyber: QUIZ.cyber.length, math: QUIZ.math.length, science: QUIZ.science.length, ai: QUIZ.ai.length };
QUIZ.cyber.push(
  /* 0 */ { q: 'A messenger brings an order that says "Do this at once and do not ask questions." What should you do first?', a: ['Check with the real sender in a way you already trust', 'Obey quickly, because it says to hurry', 'Ask the messenger if the order is real', 'Pass it on to everyone you know'], why: 'A false message loves hurry. Slow down and check with the real sender yourself, never through the one who brought it.' },
  /* 1 */ { q: 'Which of these is the strongest pass phrase for a gate?', a: ['copper otter moon ladder seven', 'brasswick', '12345678', 'password1'], why: 'A long phrase of words that do not belong together is very hard to guess. Short words, rows of numbers and the name of the town are the first things a thief tries.' },
  /* 2 */ { q: 'A stranger in a guild coat asks for your secret word so that he can "help" you. What do you do?', a: ['Refuse. Nobody honest needs your secret word', 'Tell him, because the coat looks real', 'Tell him half of it', 'Whisper it so that nobody else hears'], why: 'A coat or a badge is easy to copy. A secret word is for you alone. Real helpers never ask for it.' },
  /* 3 */ { q: 'The post office keeps a second copy of its ledger in another building. Why is that wise?', a: ['If one copy is lost or burned, the other is still safe', 'Two copies make the ledger twice as true', 'It stops anyone from reading the ledger', 'It makes the ledger lighter to carry'], why: 'That second copy is a backup. Keep it in a different place, so that one fire or one thief cannot take both.' },
  /* 4 */ { q: 'A letter looks like it is from your friend, but the name is spelled a little wrong and it asks for money. What is most likely?', a: ['It is a fake made to look like your friend', 'Your friend forgot how to spell', 'The post office changed the name', 'It is a prize you have won'], why: 'Fakes copy a name you trust, but they often get small things wrong. Look closely at who really sent it, and ask your friend another way.' },
  /* 5 */ { q: 'One key opens your house, your shop and your strongbox. Why is that a risk?', a: ['Whoever steals that one key can open everything', 'The key will wear out three times faster', 'The key is too heavy to carry', 'Locks do not like to share keys'], why: 'One key for everything means one theft opens everything. Use a different key, or a different password, for each lock.' },
  /* 6 */ { q: 'Who is it safe to share your password with?', a: ['Only a parent or carer you trust', 'Your best friend', 'Anyone who asks nicely', 'Everyone in your class'], why: 'A password is like the key to your home. Keep it secret, even from friends. A parent or carer may need it to help keep you safe.' },
  /* 7 */ { q: 'A gate guard checks two things: the pass word you know and the badge you carry. Why two?', a: ['A thief who steals one still cannot get in', 'It makes the queue move faster', 'Guards like to count to two', 'The badge is only there to look smart'], why: 'Something you know and something you have. A thief must steal both, and that is much harder than stealing one.' }
);
QUIZ.math.push(
  /* 0 */ { q: 'A big gear has 48 teeth and a small gear has 12. When the big gear turns once, how many times does the small gear turn?', a: ['4', '36', '60', '2'], why: '48 divided by 12 is 4. The small gear must go round four times to keep up with the big one.' },
  /* 1 */ { q: 'The clock tower chimes once at 1 o\'clock, twice at 2 o\'clock, and so on. How many chimes is that from 1 o\'clock to 4 o\'clock in all?', a: ['10', '4', '8', '16'], why: '1 plus 2 plus 3 plus 4 is 10.' },
  /* 2 */ { q: 'A lock has 3 dials. Each dial shows one digit from 0 to 9. How many different codes can the lock have?', a: ['1000', '30', '300', '999'], why: '10 choices, times 10, times 10, is 1000. Every extra dial makes the lock ten times harder to guess.' },
  /* 3 */ { q: 'A courier walks 6 kilometres every hour. How far does she walk in 2 and a half hours?', a: ['15 kilometres', '12 kilometres', '18 kilometres', '8 and a half kilometres'], why: 'Two hours is 12 kilometres and half an hour is 3 more. Together: 15.' },
  /* 4 */ { q: 'The minute hand goes right round the clock in one hour. How many degrees does it turn in 15 minutes?', a: ['90 degrees', '15 degrees', '45 degrees', '180 degrees'], why: 'A full turn is 360 degrees. 15 minutes is a quarter of an hour, and a quarter of 360 is 90.' }
);
QUIZ.science.push(
  /* 0 */ { q: 'Iron left out in the rain turns red-brown and flaky. What is this called?', a: ['Rusting', 'Melting', 'Freezing', 'Polishing'], why: 'Iron joins with oxygen from the air when water is about, and makes rust. Paint or oil keeps the water and air off.' },
  /* 1 */ { q: 'Brass is made by melting two metals together. Which two?', a: ['Copper and zinc', 'Iron and gold', 'Copper and tin', 'Silver and lead'], why: 'Copper and zinc make brass. Copper and tin make bronze. A mix of metals is called an alloy.' },
  /* 2 */ { q: 'A wound-up spring makes a clock run. What is kept inside the tight spring?', a: ['Stored energy', 'Heat', 'Light', 'Sound'], why: 'Winding the spring stores energy in it. As the spring unwinds, the stored energy becomes movement.' },
  /* 3 */ { q: 'Water in a boiler is heated until it turns to steam. How much space does the steam take up?', a: ['Far more space than the water did', 'Less space than the water did', 'The same space as the water', 'No space at all'], why: 'Steam takes up more than a thousand times the space of the water it came from. That push is what drives a steam engine.' },
  /* 4 */ { q: 'Two pendulums swing side by side. One is long and one is short. Which takes longer for each swing?', a: ['The long one', 'The short one', 'They always take the same time', 'The heavier one, whatever its length'], why: 'The time of a swing depends on the length, not the weight. A clockmaker makes the pendulum longer to slow a clock down.' }
);
QUIZ.ai.push(
  /* 0 */ { q: 'A learning machine is shown a thousand pictures of real seals and a thousand pictures of fake ones. What is it doing?', a: ['Learning from examples to tell them apart', 'Learning the alphabet', 'Painting new seals', 'Counting how many pictures there are'], why: 'Many thinking machines learn from examples. With enough good examples, each one marked real or fake, they learn to tell the two apart.' },
  /* 1 */ { q: 'A sorting machine learned only from letters in blue ink. Now a letter in red ink comes, and it sorts it wrongly. Why?', a: ['It never saw an example like this when it learned', 'Red ink is heavier than blue ink', 'The machine is being naughty', 'Machines cannot see any colours'], why: 'A thinking machine only knows what its examples showed it. If the examples miss something, it can go wrong on new things.' },
  /* 2 */ { q: 'A talking machine gives you an answer and sounds very sure. The answer matters. What should you do?', a: ['Check it against another source you trust', 'Believe it, because machines are never wrong', 'Believe it, because it sounded sure', 'Never use a machine again'], why: 'A thinking machine can sound sure and still be wrong. For anything that matters, check with a person, a book or a source you trust.' },
  /* 3 */ { q: 'Someone teaches a guard machine with false examples on purpose, and now it lets thieves in. What went wrong?', a: ['It learned from bad examples, so it makes bad choices', 'Its gears were too small', 'It was built on the wrong day', 'It ran out of oil'], why: 'A thinking machine is only as good as the examples it learns from. Bad examples in, bad answers out.' }
);

/* ---------- pictures ---------- */
/* h = height on the battle screen. face = [x, y, width] of the face on the cut-out (read off the finished paintings). */
Object.assign(ART, {
  ic_iva: { file: 'ic_iva_cut', h: 190, face: [0.43, 0.125, 0.27] },
  ic_marta: { file: 'ic_marta_cut', h: 195, face: [0.47, 0.14, 0.27] },
  ic_hesper: { file: 'ic_hesper_cut', h: 205, face: [0.55, 0.115, 0.25] },
  ic_tobin: { file: 'ic_tobin_cut', h: 195, face: [0.48, 0.1, 0.28] },
  ic_nella: { file: 'ic_nella_cut', h: 180, face: [0.44, 0.15, 0.36] },
  ic_fenwick: { file: 'ic_fenwick_cut', h: 190, face: [0.47, 0.115, 0.24] },
  ic_ticker: { file: 'ic_ticker_cut', h: 150, face: [0.2, 0.69, 0.2] },
  ic_courier: { file: 'ic_courier_cut', h: 205, face: [0.47, 0.145, 0.17] },
  ic_sentry: { file: 'ic_sentry_cut', h: 245, face: [0.38, 0.25, 0.32] },
  ic_kite: { file: 'ic_kite_cut', h: 205, face: [0.29, 0.59, 0.16], hover: true },
  ic_stoker: { file: 'ic_stoker_cut', h: 225, face: [0.4, 0.3, 0.25] },
  ic_rust: { file: 'ic_rust_cut', h: 180, face: [0.185, 0.53, 0.28] },
  ic_regent: { file: 'ic_regent_cut', h: 320, face: [0.515, 0.245, 0.09] }
});
Object.assign(BACKGROUNDS, {
  ic_brasswick: 'ic_bg_brasswick', ic_rivet: 'ic_bg_rivet', ic_foundry: 'ic_bg_foundry', ic_keep: 'ic_bg_keep',
  ic_signal: 'ic_bg_signal', ic_boiler: 'ic_bg_boiler', ic_drop: 'ic_bg_drop'
});
Object.assign(PORTRAITS, { Iva: 'ic_iva', Marta: 'ic_marta', Hesper: 'ic_hesper', Tobin: 'ic_tobin', Nella: 'ic_nella', Fenwick: 'ic_fenwick', 'Clockwork Regent': 'ic_regent' });

/* ---------- monsters ----------
   Strength: land 2 is about 1.15 x 1.35 times the chapter 4 monsters of Book One (Eclipse Shade: HP 9000, attack 400, XP 600, Sol 520),
   so about HP 14000, XP 930, Sol 810 for a middle monster. The Regent has HP 95000 and attack 720.
   Attack of the ordinary monsters is kept at about 70 to 80 per cent of the Regent's.
   The drops ic_cog and ic_spring are this land's two materials: see B2_LAND2.mats at the end of this file. */
Object.assign(ENEMIES, {
  ic_ticker: { name: 'Tick Beetle', el: 'Metal', hp: 11500, atk: 530, spd: 16, xp: 590, gil: 500, drop: ['ic_cog', 0.75, 1] },
  ic_courier: { name: 'False Courier', el: 'Metal', hp: 15000, atk: 560, spd: 13, xp: 690, gil: 610, drop: ['ic_cog', 0.75, 1] },
  ic_kite: { name: 'Whisper Kite', el: 'Metal', hp: 13000, atk: 550, spd: 17, xp: 680, gil: 590, drop: ['ic_cog', 0.75, 1], flying: true },
  ic_sentry: { name: 'Lockjaw Sentry', el: 'Metal', hp: 20500, atk: 580, spd: 7, xp: 850, gil: 730, drop: ['ic_spring', 0.5, 1], armoured: true },
  ic_stoker: { name: 'Furnace Stoker', el: 'Fire', hp: 17500, atk: 580, spd: 9, xp: 780, gil: 680, drop: ['ic_spring', 0.5, 1] },
  ic_rust: { name: 'Rust Creeper', el: 'Earth', hp: 16000, atk: 550, spd: 11, xp: 720, gil: 630, drop: ['ic_cog', 0.75, 1] },
  ic_regent: { name: 'Clockwork Regent', el: 'Metal', hp: 95000, atk: 720, spd: 12, xp: 7000, gil: 9000, drop: ['ic_spring', 1, 3], boss: true, armoured: true,
    special: { name: 'Thousand Stamps', power: 1450, chance: 0.32, color: '#e8c060', turns: 2 },
    phase2: { at: 0.5, atk: 1.25, spd: 1.25, msg: 'The Regent winds its great spring tight. All four arms move faster!' } }
});
/* what they do with an ordinary hit: [status, chance, turns]; and what the boss puts on itself: [status, every n turns, turns] */
Object.assign(FIEND_STATUS, {
  ic_courier: ['silence', 0.25, 2],     // a forged order: "mages are forbidden to speak"
  ic_kite: ['sleep', 0.14, 2],          // its chimes are a lullaby
  ic_sentry: ['slow', 0.25, 3],         // its jaw locks on a leg
  ic_stoker: ['poison', 0.3, 3],        // choking soot
  ic_rust: ['defDown', 0.3, 2],         // rust eats armour
  ic_regent: ['silence', 0.15, 2]       // a stamped order of silence
});
Object.assign(FIEND_BUFF, { ic_regent: ['defUp', 5, 2] });   // it seals its own casing

/* ---------- the hunt ---------- */
HUNTS.ic_deadbolt = { town: 'ic_brasswick', base: 'ic_sentry', name: 'Old Deadbolt', bg: 'ic_foundry', scale: 1.45, tint: '#ff7a2a', hp: 48000, atk: 740, xp: 5000, gil: 0, status: ['slow', 0.4, 3],
  post: 'Old Deadbolt. The first lock guard the city ever built, as big as a cart, rusted shut in the Foundry Yards. It bites, and it does not let go.',
  bounty: { gil: 8000, mats: { ic_spring: 2, ic_cog: 3 }, wear: 'ic_springs' } };
/* hunts.js makes its hunt monsters when it loads, so this one is made here in the same way */
(() => {
  const h = HUNTS.ic_deadbolt, b = ENEMIES[h.base];
  ENEMIES.ic_deadbolt = Object.assign({}, b, { name: h.name, hp: h.hp, atk: h.atk, xp: h.xp, gil: h.gil, drop: null, tint: h.tint, boss: true, hunt: true });
  ART.ic_deadbolt = Object.assign({}, ART[h.base], { h: Math.round(ART[h.base].h * h.scale) });
  FIEND_STATUS.ic_deadbolt = h.status;
})();

/* ---------- small rewards to wear: boots (b) and kits (k) ---------- */
Object.assign(WEAR, {
  ic_badge: { name: 'True Seal Badge', slot: 'k', price: 2600, mods: { def: 0.12, mp: 0.15 } },
  ic_cap: { name: 'Clock Winder\'s Cap', slot: 'k', price: 2400, mods: { mag: 0.2, hp: -0.05 } },
  ic_springs: { name: 'Spring-Heel Boots', slot: 'b', price: 3000, mods: { spd: 3, def: 0.05 } }
});

/* ---------- places ---------- */
/* x and y are the place on the WHOLE-WORLD map of Book Two (960 x 540, art/b2_worldmap.png). */
PATH.push('ic_brasswick', 'ic_rivet', 'ic_foundry', 'ic_keep');
CHAPTERS[IC_CH] = 'Land 2: The Iron City';
Object.assign(NODES, {
  ic_brasswick: { name: 'Brasswick', type: 'town', x: 486, y: 179, inn: 150,
    shop: ['potion', 'hipotion', 'megapotion', 'ether', 'hiether', 'elixir', 'antidote', 'remedy', 'revive', 'kicrystal', 'tent'],
    wear: ['sandals', 'greaves', 'wind', 'locket', 'charm', 'fury'], chapter: IC_CH, bg: 'ic_brasswick',
    about: 'A city of brass, steam and a hundred clocks. Its orders are forged and its messengers lie.', who: 'postmistress' },
  ic_rivet: { name: 'Rivet Road', type: 'field', x: 610, y: 165, bg: 'ic_rivet', chapter: IC_CH,
    about: 'An iron road on high bridges. The Regent\'s false messengers march along it day and night.',
    fights: [['ic_ticker', 'ic_courier'], ['ic_kite', 'ic_ticker', 'ic_ticker'], ['ic_courier', 'ic_kite', 'ic_courier']], hunt: ['ic_ticker', 'ic_courier', 'ic_kite'] },
  ic_foundry: { name: 'Foundry Yards', type: 'field', x: 655, y: 205, bg: 'ic_foundry', chapter: IC_CH,
    about: 'Furnaces that nobody feeds still burn here. Old lock guards walk between them, and rust creeps over everything.',
    fights: [['ic_stoker', 'ic_rust'], ['ic_sentry', 'ic_kite'], ['ic_sentry', 'ic_stoker', 'ic_rust']], hunt: ['ic_stoker', 'ic_rust', 'ic_sentry', 'ic_kite'] },
  ic_keep: { name: 'The Clock Keep', type: 'boss', x: 700, y: 160, bg: 'ic_keep', boss: 'ic_regent', escort: [], chapter: IC_CH, shrine: 'Silver Sun' }
});
REGIONS[IC_CH] = { map: 'ic_map', name: 'The Iron City' };
/* where each place is on the region map art/ic_map.png (stage pixels, read off the painted map) */
Object.assign(RPOS, { ic_brasswick: [235, 350], ic_rivet: [520, 322], ic_foundry: [690, 245], ic_keep: [742, 135] });

/* two side places and one hidden cache */
Object.assign(SIDE, {
  ic_signal: { region: IC_CH, name: 'Old Signal Tower', pos: [228, 130], kind: 'chest', needs: 'ic_rivet', bg: 'ic_signal', rest: true,
    intro: ['North of the road stood a signal tower with a broken lamp. Long ago the post riders rested here.',
      'Behind a loose brick Suri found a tin box. In it lay a thick book: a second copy of the post office ledger, every true letter written down.',
      'The first ledger was burned. This copy was kept in another place, so it was safe. That is what a backup is for.'],
    reward: { gil: 1200, items: { hipotion: 2, hiether: 1 }, mats: { ic_cog: 2 } } },
  ic_boiler: { region: IC_CH, name: 'The Boiler House', pos: [745, 405], kind: 'quiz', needs: 'ic_foundry', bg: 'ic_boiler', who: 'Boilerman', topic: 'science', q: IC_Q.science + 3,
    intro: ['One boiler house in the yards was still tended. An old man sat by the great kettle, tapping its glass with one finger.'],
    ask: 'Do not touch that valve! First tell me you know what is inside this kettle, or out you go.',
    right: 'Good. You respect the steam, so the steam will not hurt you. Take this. I made it to keep a clear head by the fire.',
    wrong: 'No! And that is how boilers burst. Come back when you know.',
    reward: { wear: 'ic_cap', gil: 600 } },
  ic_drop: { region: IC_CH, name: 'The Dead Letter Drop', pos: [478, 405], kind: 'chest', needs: 'ic_rivet', bg: 'ic_drop',
    when: () => G.q.ic_ledger === 'done',
    intro: ['On the last page of the second ledger was a tiny map in Iva\'s hand, with one word under it: lost.',
      'It led under the third bridge of the Rivet Road, to an iron post box that no brass messenger had ever found.',
      'It was full of parcels that could not be sent while the Regent ruled. On top lay a note: for whoever makes the post honest again.'],
    reward: { gil: 2500, items: { elixir: 1, megapotion: 1 }, mats: { ic_spring: 1, ic_cog: 3 } } }
});

/* ---------- Brasswick: six townsfolk, and the hunt board ---------- */
/* The places they stand, and the open ground of the square, are read off the painted town picture. */
TOWN_WALK.ic_brasswick = {
  pre: 'ic_', start: [410, 524],
  walk: { farY: 445, nearY: 526, farH: 150, nearH: 250, farX: [450, 720], nearX: [90, 900] },
  people: [
    { id: 'ic_marta', role: 'inn', speaker: 'Marta', name: 'Marta, keeper of the Winding Key inn', art: 'ic_marta', x: 140, y: 500, rel: 0.98 },
    { id: 'ic_tobin', role: 'quiz', topic: 'cyber', speaker: 'Tobin', name: 'Tobin, warden of the Seal Office', art: 'ic_tobin', x: 268, y: 486, rel: 0.96, flip: true },
    { id: 'ic_iva', role: 'talk', speaker: 'Iva', name: 'Iva, the postmistress', art: 'ic_iva', x: 480, y: 455, rel: 0.92 },
    { id: 'ic_nella', role: 'quiz', topic: 'math', speaker: 'Nella', name: 'Nella, the clock winder', art: 'ic_nella', x: 598, y: 452, rel: 0.82 },
    { id: 'ic_fenwick', role: 'quiz', topic: 'ai', speaker: 'Fenwick', name: 'Fenwick, the tinker', art: 'ic_fenwick', x: 790, y: 478, rel: 0.94 },
    { id: 'ic_hesper', role: 'smith', speaker: 'Hesper', name: 'Hesper, the gearsmith', art: 'ic_hesper', x: 900, y: 500, rel: 1.0 },
    { id: 'board', role: 'hunts', speaker: '', name: 'Hunt board', art: 'board', x: 680, y: 515, rel: 0.7 }
  ]
};
/* who asks, and the story reason they ask */
HELPERS.ic_brasswick = {
  cyber: { name: 'Tobin, warden of the Seal Office', about: 'Keeps the one true seal of the city. Forgers copy it every day.', ask: 'Another forged order came in this morning. Help me think like the forger, so that I can catch the next one.' },
  math: { name: 'Nella, the clock winder', about: 'Twelve years old. She winds the hundred clocks, and the Regent has set them all wrong.', ask: 'Every clock in Brasswick tells a different time. I can fix them, but I have to get the sum right first. Help me?' },
  ai: { name: 'Fenwick, the tinker', about: 'Is teaching a small brass owl to tell a true seal from a false one.', ask: 'My owl, Pip, is learning to spot forged seals. But I must teach it properly, or it will learn nonsense. Tell me what you think.' }
};
TOWN_LINES.ic_brasswick = {
  right: { cyber: 'Exactly so. I would trust you with the true seal.', math: 'Yes! That is it. One more clock put right.', ai: 'Just so! Pip, did you hear that? Write it down.' },
  wrong: { cyber: 'No. That is how a forger wins. Listen.', math: 'Oh, no. The hands would be all wrong. Look, it goes like this.', ai: 'Hm, not quite. Even Pip got that one. Let me explain.' },
  more: { cyber: 'I have one more, if you can spare the time.', math: 'There is another clock round the corner. Will you help with that one too?', ai: 'Shall we teach Pip one more thing?' },
  inn: ['Come in, come in. This is the Winding Key, the one house in Brasswick where the clock is right. A bed for the night?', 'Sleep well. I wind the clock myself, so breakfast will be on time.', 'The kettle is always on.'],
  smith: ['Cogs, springs, good hard brass. Bring me what those machines drop, and I will turn it into something that works for you, not for the Regent.', 'My fire is not going anywhere. Come back with a full pack.']
};
/* what Iva says, by how far this land has gone: see B2_LAND2.talkIndex */
TALK.ic_brasswick = [
  'Iva: The Rivet Road runs east from the gate. The Regent\'s tin messengers march on it day and night. Clear it, and honest post can move again.',
  'Iva: Next come the Foundry Yards. The furnace monsters are Fire, so bring Water for those. The rust ones are Earth. Wood breaks Earth.',
  'Iva: The Clock Keep stands past the yards. Old Guild locks guard it. They open to good sense, not to force.',
  'Iva: The Regent stamps a thousand orders a day. Stop its hands, and the lies stop with them.',
  'Iva: A silver sun and honest letters! I have not been this busy in years, and I have never been so glad.'
];

/* ---------- the dungeon: four rooms, a camp, a guardian and a sealed door ---------- */
DUNGEONS.ic_keep = { name: 'The Clock Keep', rooms: [
  { bg: 'ic_dg_keep1', start: [240, 508], things: [
    { id: 'f1', kind: 'fiends', name: 'Tick Beetles', art: 'ic_ticker', foes: ['ic_ticker', 'ic_ticker', 'ic_courier'], x: 500, y: 446 },
    { id: 'c1', kind: 'chest', reward: { gil: 1500, items: { hipotion: 2 } }, x: 270, y: 440 },
    { id: 'gate', kind: 'gate', x: 790, y: 428 }] },
  { bg: 'ic_dg_keep2', start: [240, 508], things: [
    { id: 'f1', kind: 'fiends', name: 'False Couriers', art: 'ic_courier', foes: ['ic_courier', 'ic_kite', 'ic_courier'], x: 520, y: 450 },
    { id: 'c1', kind: 'chest', reward: { mats: { ic_cog: 3 }, items: { hiether: 1 } }, x: 300, y: 470 },
    { id: 'gate', kind: 'gate', x: 790, y: 428 }] },
  { bg: 'ic_dg_keep3', start: [400, 514], things: [
    { id: 'camp', kind: 'camp', x: 150, y: 470 },
    { id: 'f1', kind: 'fiends', name: 'Furnace Stokers', art: 'ic_stoker', foes: ['ic_stoker', 'ic_rust'], x: 560, y: 446 },
    { id: 'c1', kind: 'chest', reward: { items: { megapotion: 1, remedy: 2 } }, x: 340, y: 430 },
    { id: 'gate', kind: 'gate', x: 790, y: 428 }] },
  { bg: 'ic_dg_keep4', start: [400, 514], things: [
    { id: 'c1', kind: 'chest', reward: { mats: { ic_spring: 1, ic_cog: 2 }, items: { elixir: 1 } }, x: 760, y: 486 },
    { id: 'mid', kind: 'fiends', mid: true, name: 'The Twin Locks', art: 'ic_sentry', foes: ['ic_sentry', 'ic_kite', 'ic_sentry'], x: 480, y: 452 },
    { id: 'door', kind: 'door', topic: 'cyber', q: IC_Q.cyber + 1, x: 480, y: 368 }] }],
  camp: [
    { w: 'Suri', t: 'Three hundred and twelve steps so far. I like this keep less with every one.' },
    { w: 'Ren', t: 'My home is a town of iron too. But in Ironhold a guard\'s word is true. Here even the orders lie.' },
    { w: 'Lyra', t: 'That is why we check. A seal, a sender, a second copy. Small habits. They saved us at the gate.' },
    { w: 'Kai', t: 'Rest now. The Regent is behind the next door, and it never sleeps.' }],
  door: ['The last door was older than the Regent. The Guild of Keys had made it, and it did not obey forged orders. A brass plate lit up: "The old pass word was 1234. A thief guessed it in one breath. Choose a new one."',
    'Five brass rings turned and clicked into place. The door had a pass phrase worth keeping, and it swung open.',
    'The rings spun backwards with a scream of metal. The door did not trust that choice, and its guards woke up.'] };
if (typeof BOSS_SCENES !== 'undefined') BOSS_SCENES.ic_keep = ['ic_preRegent', 'ic_postRegent'];   // only when game.js is already loaded: see B2_LAND2.bossScenes

/* ---------- story scenes (w = who speaks, '' = the storyteller) ---------- */
Object.assign(SCENES, {
  /* arriving at Brasswick */
  ic_arrive: { bg: 'ic_brasswick', lines: [
    { w: '', t: 'The Gull\'s Promise followed the coast north from the desert, to a harbour under a wall of brass and iron. Above the roofs of Brasswick hung a sun the colour of old lead.', cam: [640, 170, 1.4, 4200], fx: 'eclipse' },
    { w: 'Suri', t: 'I count forty chimneys and one hundred clocks. And no two clocks show the same time.' },
    { w: '', t: 'At the gate a brass messenger with a painted smile pushed a paper into every hand.', cast: [{ k: 'ic_courier', x: 700, y: 480, h: 210, from: 'right' }] },
    { w: 'Ren', t: 'This paper says the market is closed today. That one says it is open. Which is true?' },
    { w: 'Iva', t: 'Neither one. I am Iva, the postmistress. I used to carry every letter in this city. Now the Regent\'s tin messengers carry them, and half are lies.', cast: [{ k: 'ic_iva', x: 330, y: 486, h: 215, from: 'left' }] },
    { w: 'Kai', t: 'Who is the Regent?' },
    { w: 'Iva', t: 'A great clockwork clerk in the Clock Keep. It was built to stamp the city\'s orders. Since the sun went dark, it writes them too.' },
    { w: 'Lyra', t: 'A city that cannot trust its own letters. That is worse than a city with no letters at all.' },
    { w: 'Iva', t: 'So here is the first rule of Brasswick. Before you believe a message, find out who really sent it.' },
    { w: '', t: 'The party walked in under the hundred clocks. Every one of them was wrong.' }
  ] },
  /* a forged order nearly gets the party arrested. The choice that follows is the moment ic_seal (see B2_LAND2.moments). */
  ic_forged: { bg: 'ic_brasswick', lines: [
    { w: '', t: 'At the east gate, six city guards lowered their spears and made a ring round the party.', fx: 'shake' },
    { w: 'Sergeant', t: 'Stop there! I have an order from the Regent\'s office. Four travellers and a dragon are to be locked up at once.' },
    { w: 'Suri', t: 'Four travellers and a dragon. That is us. I counted.' },
    { w: 'Sergeant', t: 'It says: do it now, do not ask questions, tell no one. A brass messenger put it in my hand one minute ago.' },
    { w: 'Lyra', t: 'One minute ago, just as we reached the gate? How handy. Kai, look at that paper before anybody does anything.' },
    { w: '', t: 'The order had a red wax seal with a gear on it. It looked real. It looked very real.', cam: [480, 300, 1.5, 2200] },
    { w: 'Ren', t: 'Sergeant, I am a guard too. An order that says "do not ask questions" is the very one to ask questions about.' }
  ] },
  /* before the boss */
  ic_preRegent: { bg: 'ic_keep', lines: [
    { w: '', t: 'At the top of the keep, behind the face of the great clock, sat the Clockwork Regent: a giant of brass and black iron with four arms and a crown of gears.', clip: 'boss_regent', cam: [520, 250, 1.14, 7000], snd: 'storm', cast: [{ k: 'ic_regent', x: 528, y: 523, h: 505, from: 'fade' }] },
    { w: '', t: 'Two hands wrote. One hand stamped. One hand fed the letters to a line of brass messengers.' },
    { w: 'Clockwork Regent', t: 'Four travellers. One dragon. You are not on my list. I will write you onto it. Arrest at once.' },
    { w: 'Kai', t: 'Nobody obeys your orders now. They check the seal first.' },
    { w: 'Clockwork Regent', t: 'Then I will stamp faster. A lie that arrives first is believed first. That is how a city is ruled.' },
    { w: 'Lyra', t: 'It was built to stamp the truth. Something has taught it to stamp anything at all.' },
    { w: 'Ren', t: 'It is Metal, like my spear, and it wears armour. Fire melts Metal. Lyra, this one is yours.' },
    { w: 'Suri', t: 'Watch the big spring in its chest. When it winds tight, something bad is coming. GUARD then!' }
  ] },
  /* after the boss */
  ic_postRegent: { bg: 'ic_keep', lines: [
    { w: '', t: 'The great spring snapped with a sound like a bell. The four arms stopped, one by one.', fx: 'shake' },
    { w: 'Clockwork Regent', t: 'Order... number... one. Keep the city safe. I remember. That was the first order. The true one.' },
    { w: 'Kai', t: 'Who gave you the others?' },
    { w: 'Clockwork Regent', t: 'A shadow came with a paper. The seal looked right. I did not check. I... did not... check.' },
    { w: '', t: 'The light in its glass eyes went out. Something grey slid from its crown, out through the clock face, and was gone.' },
    { w: 'Suri', t: 'Even the Regent was tricked by a false message. One forged order, and a whole city went wrong.' },
    { w: 'Lyra', t: 'Then the lesson is the same for clerks and for kings. Check who sent it.' },
    { w: 'Ren', t: 'Look. Inside its chest. Something is shining.' }
  ] },
  /* the silver sun returns */
  ic_sun: { bg: 'ic_keep', lines: [
    { w: '', t: 'Inside the Regent\'s chest lay a ball of silver light, wound round and round with wire like a clock spring.', cam: [480, 280, 1.4, 3000], fx: 'glow' },
    { w: 'Ren', t: 'The light of Metal. It was driving that whole machine.' },
    { w: '', t: 'Kai cut the wire. The light rose through the roof of the keep, up and up, into the lead-grey sun.', fx: ['flash', 'blade'], snd: 'awaken' },
    { w: '', t: 'The sun over Brasswick turned silver, then white, then too bright to look at. Every clock in the city struck noon together.', clip: 'sun_silver', cam: [640, 200, 1.12, 4200], fx: 'day', snd: 'evolve' },
    { w: 'Suri', t: 'One hundred clocks, one time! I counted the chimes. Twelve. All of them, twelve!' },
    { w: '', t: 'Down in the square the brass messengers stood still, their painted smiles turned to the light.' },
    { w: 'Iva', t: 'From tomorrow, people carry the post again. And every letter gets a true seal. You have my word, and you may check it.' },
    { w: 'Lyra', t: 'Two suns shine now. Two are still dark.' },
    { w: 'Kai', t: 'Then we sail on. Captain Marlo says the next shore is all rain and river.' },
    { w: '', t: 'The silver sun has returned. The Iron City is free.' }
  ] }
});
if (typeof SCENE_TITLES !== 'undefined') Object.assign(SCENE_TITLES, { ic_arrive: 'Brasswick, the Iron City', ic_forged: 'The forged order', ic_preRegent: 'Before the Clockwork Regent', ic_postRegent: 'The first order', ic_sun: 'The silver sun returns' });

/* ---------- quests ---------- */
Object.assign(QUESTS, {
  /* backups: the first ledger was burned, the second copy was kept in another place */
  ic_ledger: { name: 'The Second Ledger', town: 'ic_brasswick', giver: 'ic_iva', needs: { side: 'ic_signal' }, reward: { gil: 1800, items: { hiether: 2 }, mats: { ic_cog: 2 } },
    want: 'Find the second copy of the post office ledger in the Old Signal Tower, north of the Rivet Road.',
    offer: 'The Regent\'s messengers burned my ledger, the book of every true letter. But I am not a fool. I kept a second copy in the Old Signal Tower, far from the first. Will you fetch it?',
    wait: 'The Old Signal Tower, north of the Rivet Road. Look behind the loose brick.',
    done: 'My second ledger, safe and whole! Now I can show which letters are true and which are forged. One copy can burn. Two copies in two places cannot. Take this, with my thanks.' },
  /* not sharing secrets, and spotting fakes: needs questions solved, then a night watch at the strongbox */
  ic_trueseal: { name: 'The True Seal', town: 'ic_brasswick', giver: 'ic_tobin', after: 'ic_ledger', needs: { quiz: { cyber: 6 }, fight: ['ic_courier', 'ic_kite', 'ic_courier'] }, reward: { gil: 2200, wear: 'ic_badge' },
    want: 'Solve 6 questions about keeping secrets safe in all, then help Tobin guard the strongbox of the true seal.',
    offer: 'The true seal sleeps in my strongbox, and the forgers want it badly. I need a guard who thinks before he trusts. Answer six of my questions in all, then keep watch with me tonight.',
    wait: 'Six questions first. A guard who can be fooled by a kind word is no guard at all.',
    done: 'Brass messengers, with a forged key and a forged smile. They did not fool you once. Wear this badge. In Brasswick it means: this one checks.' }
});

/* ---------- learning inside the action ----------
   Three moments where keeping secrets safe decides what happens next.
     ic_seal      the forged arrest order: check the seal and the sender (played straight after the scene ic_forged)
     ic_stranger  a stranger asks for the vault word (played on the first visit to the Clock Keep, before the dungeon)
     the third is the sealed door of the dungeon above: choosing a strong pass phrase (DUNGEONS.ic_keep, question IC_Q.cyber + 1)
   A moment uses a QUIZ question, like a side place: before = the lines that lead up to it, ask = the line before the question,
   right / wrong = what is said next, wrongFoes = the fight a wrong answer brings, wrongAfter = said after that fight,
   after = said in both cases, flag = set when it is over. icMoment(id, then) plays one. icMomentLines(id) lists every
   spoken line in the order of its voice files moment_<id>_<n>, for tools/export_lines.js. */
const IC_MOMENTS = {
  ic_seal: { bg: 'ic_brasswick', who: 'Sergeant', topic: 'cyber', q: IC_Q.cyber + 0, flag: 'ic_forged',
    before: [],
    ask: 'Well, boy? You are looking hard at my order. Tell me what a good guard should do with it.',
    right: [{ w: 'Sergeant', t: 'Hm. The Seal Office is across the square. Tobin! Come and look at this.' },
      { w: 'Tobin', t: 'The true seal has a gear with twelve teeth. This one has eleven. It is a forgery, Sergeant. A good one, but a forgery.' },
      { w: 'Sergeant', t: 'Then I nearly locked up four honest people for a lie. Spears up! Go freely, travellers.' }],
    wrong: [{ w: 'Sergeant', t: 'Then the order stands. Guards, take them!' },
      { w: '', t: 'Brass messengers dropped from the rooftops to help with the arrest. Honest guards do not need that kind of help.' }],
    wrongFoes: ['ic_courier', 'ic_courier'],
    wrongAfter: [{ w: 'Tobin', t: 'Stop this! I am the warden of the Seal Office. That seal has eleven teeth. The true one has twelve. The order is forged.' },
      { w: 'Sergeant', t: 'Forged. Forgive me, travellers. Next time I will check before I obey.' }],
    after: [{ w: 'Tobin', t: 'You will want to reach the Clock Keep. Here is the vault word of the old Guild. It opens the service door. Tell it to nobody. Not to a guard, and not to me if I ask again.' }],
    reward: { gil: 500, items: { hipotion: 1 } } },
  ic_stranger: { bg: 'ic_keep', who: 'Stranger', topic: 'cyber', q: IC_Q.cyber + 2, flag: 'ic_stranger',
    before: [{ w: '', t: 'At the foot of the Clock Keep a man in a blue guild coat stepped out of a doorway, smiling.' },
      { w: 'Stranger', t: 'Friends! I am from the Guild of Keys. Tobin sent me. Tell me the vault word he gave you, and I will open the keep for you.' },
      { w: 'Ren', t: 'Tobin said nothing about a helper.' }],
    ask: 'There is no time for that! The guards are coming. Just say the word, quickly now!',
    right: [{ w: '', t: 'The smile slid off his face like wet paint. Under the blue coat there was only brass.' },
      { w: 'Suri', t: 'A False Courier in a coat! Look, it has dropped its bag. It is running!' }],
    wrong: [{ w: 'Stranger', t: 'Thank you. So kind. The Regent will have every lock changed by morning.' },
      { w: '', t: 'The blue coat fell away. Under it there was only brass, and it was not alone.' }],
    wrongFoes: ['ic_courier', 'ic_kite', 'ic_courier'],
    wrongAfter: [{ w: '', t: 'Suri shot the paper out of its hand before it could fly away. The vault word was safe, but only just.' }],
    after: [{ w: 'Lyra', t: 'It had the right coat, the right badge and a friendly voice. None of that made it true. A secret word is for us alone.' }],
    reward: { gil: 400, mats: { ic_cog: 2 }, items: { ether: 1 } } }
};
function icMomentLines(id) {
  const m = IC_MOMENTS[id], x = QUIZ[m.topic][m.q];
  return m.before.concat([{ w: m.who, t: m.ask }, { w: m.who, t: x.q }], m.right, m.wrong, m.wrongAfter, m.after, [{ w: '', t: x.why }]);
}
function icMoment(id, then) {
  const m = IC_MOMENTS[id], x = QUIZ[m.topic][m.q], L = icMomentLines(id), line = n => Object.assign({ v: 'moment_' + id + '_' + n }, L[n]);
  const go = then || showMap;
  if (G.flags[m.flag]) return go();
  const nb = m.before.length, r0 = nb + 2, w0 = r0 + m.right.length, wa0 = w0 + m.wrong.length, a0 = wa0 + m.wrongAfter.length, why = a0 + m.after.length;
  const run = (from, list) => list.map((l, i) => line(from + i)), order = [0, 1, 2, 3].sort(() => Math.random() - 0.5);
  const finish = () => { G.flags[m.flag] = true; autosave(); go(); };
  playLines(run(0, m.before).concat([line(nb), Object.assign(line(nb + 1), { pick: order.map(n => ({ t: x.a[n], go: () => {
    const right = n === 0, kai = { w: 'Kai', t: x.a[n], v: 'quiza_' + m.topic + '_' + (m.q * 4 + n) };
    quizReward(m.topic, m.q, right);
    if (right) {
      const got = giveReward(m.reward); sound('buy');
      return playLines([kai].concat(run(r0, m.right), run(a0, m.after), [line(why), storySay(6, 'Here is what you received: ' + got + '.')]), m.bg, finish);
    }
    autosave();
    playLines([kai].concat(run(w0, m.wrong)), m.bg, () => startBattle({ foes: m.wrongFoes, bg: m.bg, state: G, canRun: false, fall: fallText, onLose: fallBack,
      onWin: () => playLines(run(wa0, m.wrongAfter).concat(run(a0, m.after), [storySay(3), { w: 'Kai', t: x.a[0], v: 'quiza_' + m.topic + '_' + (m.q * 4) }, line(why)]), m.bg, finish) }));   // the storyteller, then Kai says the right answer
  } })) })]), m.bg, showMap);                // a skipped moment is not done: it is asked again next time
}

/* ---------- flags ---------- */
const IC_FLAGS = ['ic_brasswick', 'ic_forged', 'ic_stranger', 'preIc_regent', 'ic_regent', 'ic_sun', 'side_ic_signal', 'side_ic_boiler', 'side_ic_drop'];
if (typeof FLAGS !== 'undefined') IC_FLAGS.forEach(f => { if (!FLAGS.includes(f)) FLAGS.push(f); });   // when game.js is loaded first; if not, see B2_LAND2.flags

/* ================================================================================================================
   B2_LAND2: this land's rules and reference data. js/b2/world.js reads chapter, flags, open, objective, talkIndex
   and bossScenes in its landAdd() call for land 2. The other fields are for reference.
   ================================================================================================================ */
const B2_LAND2 = {
  chapter: IC_CH,
  quizStart: IC_Q,                  // where this land's questions start in QUIZ.cyber, .math, .science and .ai

  /* the two materials of this land. Their names are also in MATS in js/data.js: that is what the game shows and saves. */
  mats: {
    ic_cog: 'Brass Cog',            // dropped by Tick Beetle, False Courier, Whisper Kite and Rust Creeper (3 in 4)
    ic_spring: 'Tempered Spring'    // dropped by Lockjaw Sentry and Furnace Stoker (1 in 2); the Clockwork Regent drops 3
  },
  /* a shop price for a Brass Cog. The Brasswick shop (NODES.ic_brasswick.mats) does not sell it: this is not read. */
  matPrice: { ic_cog: 700 },

  /* flags this land uses (game.js keeps only the flags listed in FLAGS when it loads a save) */
  flags: IC_FLAGS,
  needsFlag: 'ds_sun',              // the flag that says land 1 is finished: Brasswick opens when it is set

  /* when each place can be reached. f = G.flags, c = G.clears */
  open: {
    ic_brasswick: f => !!f[B2_LAND2.needsFlag],
    ic_rivet: f => !!f.ic_brasswick,
    ic_foundry: (f, c) => (c.ic_rivet || 0) >= 3,
    ic_keep: (f, c) => (c.ic_foundry || 0) >= 3
  },
  /* the "Next:" line: the first step whose test is true is the next thing to do. [test, place, text] */
  objective: [
    [f => !f.ic_brasswick, 'ic_brasswick', () => 'Sail to Brasswick, the Iron City'],
    [f => !f.ic_forged, 'ic_rivet', () => 'Leave Brasswick by the east gate'],
    [(f, c) => (c.ic_rivet || 0) < 3, 'ic_rivet', (f, c) => 'Clear the Rivet Road (' + (c.ic_rivet || 0) + ' of 3 fights)'],
    [(f, c) => (c.ic_foundry || 0) < 3, 'ic_foundry', (f, c) => 'Cross the Foundry Yards (' + (c.ic_foundry || 0) + ' of 3 fights)'],
    [f => !f.ic_regent, 'ic_keep', () => 'Climb the Clock Keep and defeat the Clockwork Regent'],
    [f => !f.ic_sun, 'ic_keep', () => 'Free the silver light inside the Regent']
  ],
  /* which line of TALK.ic_brasswick Iva says */
  talkIndex: (f, c) => (f.ic_sun ? 4 : f.preIc_regent ? 3 : (c.ic_foundry || 0) >= 3 ? 2 : (c.ic_rivet || 0) >= 3 ? 1 : 0),

  bossScenes: { ic_keep: ['ic_preRegent', 'ic_postRegent'] },   // js/game.js copies these into BOSS_SCENES
  moments: IC_MOMENTS,

  /* a third stage for the Regent. It is kept here and not in ENEMIES.ic_regent, so it is not played. */
  regentPhase3: { at: 0.2, atk: 1.1, msg: 'The Regent tears up its own orders and stamps the air. It is striking wildly now!' },

  /* the limbs of each monster, by name, for a 3D rig. js/rigs3d.js is where joints are set; this list is not read. */
  limbs: {
    ic_ticker: ['legsR', 'legsL', 'feelers', 'key (the wind-up key on its back, turning)'],
    ic_courier: ['armR (holds a letter out)', 'armL', 'head', 'satchel'],
    ic_kite: ['wingR', 'wingL', 'tail (a string of small bells)', 'head'],
    ic_sentry: ['jaw (the padlock bar of its head, opens and snaps)', 'armR', 'armL'],
    ic_stoker: ['armR (shovel arm)', 'armL', 'door (the furnace door in its belly)', 'chimney'],
    ic_rust: ['head', 'clawR', 'clawL', 'tail'],
    ic_regent: ['armR1 (pen)', 'armR2 (stamp)', 'armL1 (pen)', 'armL2 (letters)', 'head (with the crown of gears)', 'spring (the great spring in its chest)']
  }
};
