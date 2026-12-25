/* Eclipse Saga, Book Two: DRAGON TRAINING. How the game teaches AI.
   On the deck of the Gull's Promise the player shows the dragon example cards of monsters. Each card has things the
   dragon can see (what the monster is made of, its glow, where it lives, its size) and the element that beats it.
   The dragon then meets six NEW monsters and guesses. Its guesses come from a real, small learner (naive Bayes: it counts
   which seen things went with which answer), so the result truly depends on the cards the player chose. Nothing is faked.
   Step 1 Teach, step 2 Test, step 3 What happened.
   This file is self-contained. The top half is pure (no page, no save) so tools\b2-dragontrain-test.js can run it in Node.
   It changes only G.dragon.skill, G.dragon.badges, G.gil and G.items, and calls autosave(). */

const DTRAIN = {
  homeTrue: 0.7,       /* how often a monster is found in its own land (levels 4 and 5) */
  alpha: 0.5,          /* smoothing: how much the dragon allows for things it has not seen */
  tests: 6,            /* new monsters in every test */
  badgeGil: 60,        /* paid the first time each badge is won */
  onDone: null,        /* may be set to a function; it is called after rewards are given (the world file sets it) */
  /* the hidden rule of the world: what a monster is MADE OF decides which element beats it (the Book One circle) */
  kinds: [
    { body: 'flame', el: 'Fire', glow: 'red', home: 'desert', weak: 'Water', why: 'Water puts out flame.', names: ['Ember', 'Cinder', 'Scorch'] },
    { body: 'water', el: 'Water', glow: 'blue', home: 'sea', weak: 'Earth', why: 'Earth dams water.', names: ['Tide', 'Ripple', 'Brine'] },
    { body: 'stone', el: 'Earth', glow: 'amber', home: 'canyon', weak: 'Wood', why: 'Roots split stone.', names: ['Pebble', 'Gravel', 'Boulder'] },
    { body: 'vine', el: 'Wood', glow: 'green', home: 'jungle', weak: 'Metal', why: 'A blade cuts vine.', names: ['Bramble', 'Thistle', 'Moss'] },
    { body: 'iron', el: 'Metal', glow: 'silver', home: 'city', weak: 'Fire', why: 'Fire melts iron.', names: ['Rivet', 'Rust', 'Clank'] }
  ],
  tails: ['hopper', 'snout', 'wing', 'back', 'claw', 'tail', 'horn', 'paw', 'whisker', 'shell'],
  sizes: ['small', 'big'],
  glowCss: { red: '#ff5a3a', blue: '#3aa0ff', amber: '#c9933a', green: '#4cc26a', silver: '#c9d1d9' },
  elCss: { Water: '#3aa0ff', Fire: '#ff5a3a', Metal: '#c9d1d9', Wood: '#4cc26a', Earth: '#c9933a' },
  label: { body: 'what it is made of', glow: 'its glow', home: 'where it lives', size: 'its size' },
  /* kinds = how many kinds of monster; slots = cards the player may show; tray = cards of each kind on the tray (the first
     kind is the common one, so a lazy one-sided pick is possible); trap = the glow does not always match;
     noisy = cards with a wrong answer written on them */
  levels: [
    { name: 'Three kinds', about: 'Three kinds of monster. The glow always matches.', kinds: 3, slots: 6, tray: [6, 3, 3], feats: ['body', 'glow'], trap: false, noisy: 0,
      tip: 'Pick cards for the dragon to study. It learns only from the cards you show it.' },
    { name: 'All five', about: 'All five kinds of monster.', kinds: 5, slots: 6, tray: [6, 2, 2, 2, 2], feats: ['body', 'glow'], trap: false, noisy: 0,
      tip: 'Five kinds now, and only six cards. Make sure the dragon sees every kind.' },
    { name: 'The tricky glow', about: 'The glow does not always match. More cards to show.', kinds: 4, slots: 8, tray: [7, 3, 3, 3], feats: ['body', 'glow'], trap: true, noisy: 0,
      tip: 'Careful: a glow can fool you. Some monsters glow the wrong colour. Help the dragon see what truly goes with the answer.' },
    { name: 'Far from home', about: 'Five kinds, tricky glows, and monsters far from home.', kinds: 5, slots: 10, tray: [6, 3, 3, 3, 3], feats: ['body', 'glow', 'home'], trap: true, noisy: 0,
      tip: 'Monsters wander. Where one lives is only a hint. Show the dragon a good mix.' },
    { name: 'Smudged cards', about: 'Everything at once, and two cards have a mistake on them.', kinds: 5, slots: 10, tray: [6, 3, 3, 3, 3], feats: ['body', 'glow', 'home', 'size'], trap: true, noisy: 2,
      tip: 'A tired deckhand wrote two of these cards wrong. Can you spot them before the dragon learns them?' }
  ],
  badges: {
    test: { name: 'Honest Tester', how: 'Test the dragon on monsters it has not seen.' },
    fair: { name: 'Fair Teacher', how: 'Show the dragon every kind, with no kind taking more than half the cards.' },
    enough: { name: 'Plenty to Learn From', how: 'Use every card slot and beat what two cards alone would score.' },
    bias: { name: 'Bias Spotter', how: 'Teach a one-sided lesson on purpose, then say why it went wrong.' },
    clue: { name: 'Clue Finder', how: 'Score 5 or more when the glow is tricky.' },
    clean: { name: 'Sharp Eyes', how: 'Score 5 or more on Smudged cards without showing a card that has a mistake.' }
  }
};

/* ---------- pure helpers (no page, no save) ---------- */
/* a small seeded random number maker, so a round can be repeated exactly in tests */
function dtRng(seed) {
  let a = seed >>> 0;
  return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const dtPick = (list, r) => list[Math.floor(r() * list.length)];
function dtShuffle(list, r) { const a = list.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
const dtKind = body => DTRAIN.kinds.find(k => k.body === body);
const dtHas = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

/* THE LEARNER. examples = [{ feats: { body: 'flame', glow: 'red', ... }, answer: 'Water' }, ...]
   The model is only counts: how many cards gave each answer, and how often each seen thing went with each answer. */
function trainDragon(examples) {
  const m = { n: 0, classes: {}, order: [], feats: [], table: {}, vals: {} };
  (examples || []).forEach(ex => {
    if (!ex || !ex.answer || !ex.feats) return;
    m.n++;
    if (!dtHas(m.classes, ex.answer)) { m.classes[ex.answer] = 0; m.order.push(ex.answer); }
    m.classes[ex.answer]++;
    Object.keys(ex.feats).forEach(f => {
      if (!dtHas(m.table, f)) { m.table[f] = {}; m.vals[f] = 0; m.feats.push(f); }
      const v = ex.feats[f];
      if (!dtHas(m.table[f], v)) { m.table[f][v] = {}; m.vals[f]++; }
      m.table[f][v][ex.answer] = (m.table[f][v][ex.answer] || 0) + 1;
    });
  });
  return m;
}
/* The dragon's guess for one monster = { feats: {...} }. For every answer it has seen, it multiplies how common that answer
   was by how well each thing it can see fits that answer, and says the best one. It can only say answers it was shown.
   Returns { guess, sure (0 to 1), scores: { answer: share }, parts: { answer: { prior, body, glow, ... } } (logs) }. */
function dragonGuess(model, monster) {
  if (!model || !model.n) return { guess: null, sure: 0, scores: {}, parts: {} };
  const a = DTRAIN.alpha, K = model.order.length, feats = (monster && monster.feats) || {}, logs = {}, parts = {};
  model.order.forEach(c => {
    const nc = model.classes[c], p = { prior: Math.log((nc + a) / (model.n + a * K)) }; let sum = p.prior;
    model.feats.forEach(f => {
      if (!dtHas(feats, f)) return;
      const row = dtHas(model.table[f], feats[f]) ? model.table[f][feats[f]] : null, V = model.vals[f] + (row ? 0 : 1);
      p[f] = Math.log((((row && row[c]) || 0) + a) / (nc + a * V)); sum += p[f];
    });
    logs[c] = sum; parts[c] = p;
  });
  /* a draw goes to the answer seen on more cards, then to the answer seen first */
  const ranked = model.order.slice().sort((x, y) => (Math.abs(logs[y] - logs[x]) > 1e-9 ? logs[y] - logs[x] : model.classes[y] - model.classes[x] || model.order.indexOf(x) - model.order.indexOf(y)));
  const top = logs[ranked[0]], scores = {}; let total = 0;
  model.order.forEach(c => { scores[c] = Math.exp(logs[c] - top); total += scores[c]; });
  model.order.forEach(c => { scores[c] /= total; });
  return { guess: ranked[0], sure: scores[ranked[0]], scores, parts };
}
/* why the dragon said `guess` when the truth was `truth`: 'unseen' (never shown that answer), 'prior' (that answer was
   simply on more cards), or the name of the seen thing that pulled it the wrong way */
function dragonBlame(model, monster, guess, truth) {
  if (!dtHas(model.classes, truth)) return 'unseen';
  const p = dragonGuess(model, monster).parts, pg = p[guess], pt = p[truth]; let best = 'prior', top = -Infinity;
  Object.keys(pg).forEach(k => { const d = pg[k] - pt[k]; if (d > top + 1e-9) { top = d; best = k; } });
  return best;
}
function dtRunTest(model, monsters) {
  return monsters.map(m => { const g = dragonGuess(model, m); return { m, guess: g.guess, sure: g.sure, ok: g.guess === m.truth }; });
}

/* build one round: the tray of example cards and the six new monsters. r is a random number maker (dtRng or Math.random) */
function dtMakeRound(level, r) {
  r = r || Math.random;
  const lv = Math.max(1, Math.min(DTRAIN.levels.length, level)), cfg = DTRAIN.levels[lv - 1];
  const kinds = dtShuffle(DTRAIN.kinds, r).slice(0, cfg.kinds), glows = kinds.map(k => k.glow), homes = DTRAIN.kinds.map(k => k.home);
  const used = {};
  const name = k => { for (let i = 0; i < 40; i++) { const n = dtPick(k.names, r) + dtPick(DTRAIN.tails, r); if (!used[n]) { used[n] = true; return n; } } return dtPick(k.names, r) + dtPick(DTRAIN.tails, r); };
  const otherGlow = k => dtPick(glows.filter(g => g !== k.glow), r);
  const feats = (k, glow) => {
    const f = { body: k.body, glow };
    if (cfg.feats.indexOf('home') >= 0) f.home = r() < DTRAIN.homeTrue ? k.home : dtPick(homes, r);
    if (cfg.feats.indexOf('size') >= 0) f.size = dtPick(DTRAIN.sizes, r);
    return f;
  };
  let tray = [];
  kinds.forEach((k, ki) => {
    const n = cfg.tray[ki], odd = !cfg.trap ? 0 : ki === 0 ? 2 : 1;   /* how many of this kind glow the wrong colour */
    for (let i = 0; i < n; i++) tray.push({ name: name(k), feats: feats(k, i >= n - odd ? otherGlow(k) : k.glow), answer: k.weak, truth: k.weak, noisy: false });
  });
  if (cfg.noisy) {
    dtShuffle(kinds.slice(1), r).slice(0, cfg.noisy).forEach(k => {
      const c = dtPick(tray.filter(x => x.feats.body === k.body), r);
      c.answer = dtPick(kinds.filter(x => x !== k), r).weak; c.noisy = true;
    });
  }
  tray = dtShuffle(tray, r); tray.forEach((c, i) => { c.id = i; });
  /* the test: every kind at least once; when the glow is a trap, four of the six glow the wrong colour */
  let tk = kinds.slice(); while (tk.length < DTRAIN.tests) tk.push(dtPick(kinds, r));
  tk = dtShuffle(tk, r);
  const test = tk.map((k, i) => ({ name: name(k), feats: feats(k, cfg.trap && i < 4 ? otherGlow(k) : k.glow), truth: k.weak }));
  return { level: lv, kinds, big: kinds[0], tray, test: dtShuffle(test, r) };
}

function dtRewards(level, score) {
  const gil = score * (4 + 2 * level), item = score < DTRAIN.tests ? '' : level >= 5 ? 'hipotion' : level >= 3 ? 'ether' : 'potion';
  return { gil, item, skill: score >= 4 ? (score - 3) * 3 : 0, cap: 20 * level };
}
const dtNeed = level => Math.max(0, (level - 1) * 20 - 5);   /* skill needed to open a level */
const dtA = word => (/^[aeiou]/i.test(word) ? 'an ' : 'a ') + word;

/* mark a lesson: train on the picked cards, test on the new monsters, and work out in plain words what happened */
function dtJudge(round, picks) {
  const cfg = DTRAIN.levels[round.level - 1], model = trainDragon(picks), results = dtRunTest(model, round.test), score = results.filter(x => x.ok).length;
  const few = dtRunTest(trainDragon(picks.slice(0, 2)), round.test).filter(x => x.ok).length;
  const seen = picks.filter(c => dragonGuess(model, c).guess === c.answer).length;
  const byBody = {}; picks.forEach(c => { byBody[c.feats.body] = (byBody[c.feats.body] || 0) + 1; });
  const covered = round.kinds.every(k => byBody[k.body] > 0), most = Math.max.apply(null, Object.keys(byBody).map(b => byBody[b]).concat(0));
  const wrongs = results.filter(x => !x.ok), tally = {};
  wrongs.forEach(x => {
    let why = dragonBlame(model, x.m, x.guess, x.m.truth);
    if (why !== 'unseen' && picks.some(c => c.noisy && c.feats.body === x.m.feats.body && c.answer === x.guess)) why = 'noise';
    else if (why === 'prior') why = model.classes[x.guess] > model.classes[x.m.truth] ? 'prior' : 'few';
    else if (why === 'body') why = 'few';
    else if (why !== 'unseen') { x.clue = why; why = 'clue'; }
    x.why = why; tally[why] = (tally[why] || 0) + 1;
  });
  const order = ['unseen', 'prior', 'noise', 'clue', 'few'];
  let cause = 'good';
  if (wrongs.length) cause = model.order.length === 1 ? 'onesided' : order.slice().sort((p, q) => (tally[q] || 0) - (tally[p] || 0) || order.indexOf(p) - order.indexOf(q))[0];
  const w = wrongs.find(x => x.why === cause) || wrongs[0], lines = [];
  const N = DTRAIN.tests, topAns = model.order.slice().sort((p, q) => model.classes[q] - model.classes[p])[0];
  let ai = 'Real AI is the same. It learns from examples, and fair examples of every kind make it right more often.';
  if (cause === 'good') {
    lines.push('Your cards showed the dragon every kind of monster, so it found the real rule: what a monster is made of decides which element beats it.');
  } else if (cause === 'onesided') {
    lines.push('It only ever saw monsters that are weak to ' + topAns + ', so it thinks ' + topAns + ' beats everything. It said ' + topAns + ' for all ' + N + ' monsters.');
    lines.push('Next time, show it some of every kind.');
    ai = 'Real AI makes this mistake too. If its examples are one-sided, its answers are one-sided. This is called bias.';
  } else if (cause === 'unseen') {
    const b = w.m.feats.body;
    lines.push('It never saw a card for a monster made of ' + b + ', so it could never say ' + w.m.truth + '. It said ' + w.guess + ' instead.');
    lines.push('Next time, make sure every kind of monster is in your cards.');
    ai = 'Real AI cannot know about things that were never in its examples. Leaving a group out is one way bias begins.';
  } else if (cause === 'prior') {
    lines.push(model.classes[w.guess] + ' of your ' + picks.length + ' cards said ' + w.guess + '. So when the dragon is not sure, it says ' + w.guess + '. The lesson leaned one way.');
    lines.push('Next time, show about the same number of each kind.');
    ai = 'Real AI does this too. If most of its examples say one thing, it leans that way. This is called bias.';
  } else if (cause === 'noise') {
    const bad = picks.find(c => c.noisy && c.feats.body === w.m.feats.body && c.answer === w.guess) || picks.find(c => c.noisy);
    lines.push('One of your cards had a mistake on it: ' + bad.name + ' is made of ' + bad.feats.body + ', but the card said weak to ' + bad.answer + '. The dragon learnt the mistake.');
    lines.push('Next time, look for a card that does not agree with the others of its kind, and leave it out.');
    ai = 'Real AI learns mistakes too, when its examples have mistakes in them. People check the examples with care.';
  } else if (cause === 'clue') {
    const f = w.clue, v = w.m.feats[f];
    lines.push(f === 'glow' ? 'In your cards, a ' + v + ' glow went with ' + w.guess + '. So the dragon trusted the glow. But ' + w.m.name + ' is made of ' + w.m.feats.body + ', and that is what counts.'
      : 'In your cards, ' + (f === 'home' ? 'living in the ' + v : 'being ' + v) + ' went with ' + w.guess + ' by chance. The dragon trusted ' + DTRAIN.label[f] + ', but only what a monster is made of counts.');
    lines.push(f === 'glow' ? 'Next time, show it monsters made of the same thing with different glows. Then it can see the glow does not decide.' : 'Next time, show it more of a mix, so luck cannot look like a rule.');
    ai = 'Real AI can learn the wrong clue too, when two things keep turning up together in its examples.';
  } else {
    lines.push('The dragon had too few cards about monsters made of ' + w.m.feats.body + ', so it was partly guessing.');
    lines.push(picks.length < cfg.slots ? 'You had room for ' + cfg.slots + ' cards and showed ' + picks.length + '. Next time, fill every slot.' : 'Next time, give that kind one more card.');
    ai = 'Real AI needs plenty of examples. With only a few, it is mostly guessing.';
  }
  if (cause !== 'good' && cause !== 'few' && picks.length < Math.min(cfg.slots, 4)) lines.push('It also had very few cards to learn from. You had room for ' + cfg.slots + '.');
  const facts = [];
  if (picks.length > 2 && few < score) facts.push('More examples helped. With only your first two cards, the dragon would have scored ' + few + ' of ' + N + '.');
  if (seen > score * picks.length / N + 0.001) facts.push('On the cards it had already seen, the dragon gets ' + seen + ' of ' + picks.length + '. On new monsters it got ' + score + ' of ' + N + '. Only the new monsters show what it truly learnt.');
  /* one click to check the child saw the cause */
  const right = { onesided: 'It was shown too many of one kind.', prior: 'It was shown too many of one kind.', unseen: 'It was never shown that kind of monster.', noise: 'A card with a mistake taught it wrong.', clue: 'It learnt the wrong clue from the cards.', few: 'It did not see enough examples.' };
  let question = null;
  if (cause !== 'good' && wrongs.length >= 2) {
    const falseHere = [];
    if (!picks.some(c => c.noisy)) falseHere.push(right.noise);
    if (covered && cause !== 'unseen') falseHere.push(right.unseen);
    if (most * 2 <= picks.length && cause !== 'prior' && cause !== 'onesided') falseHere.push(right.onesided);
    question = { q: 'Why did the dragon get ' + wrongs.length + ' wrong?', right: right[cause], wrong: [falseHere[0] || 'The new monsters were too strong.', 'The dragon was too sleepy to think.'] };
  }
  const flags = {
    test: true,
    fair: covered && most * 2 <= picks.length,
    enough: picks.length === cfg.slots && score >= 4 && score > few,
    clue: !!cfg.trap && score >= 5 && !tally.clue,
    clean: cfg.noisy > 0 && picks.length === cfg.slots && score >= 5 && !picks.some(c => c.noisy)
  };
  return { model, results, score, few, seen, cause, lines, ai, facts, question, why: right[cause] || '', biasCause: cause === 'onesided' || cause === 'prior' || cause === 'unseen', flags, covered, tally };
}

/* THE SPOKEN LINES of the lesson screens. The storyteller reads these fixed sentences aloud: sound/voice/dt_<n>.ogg, where
   n is the place in this list (tools/export_lines.js makes the list of files from it). A sentence on screen that has a
   name or a changing number in it is shown only; the fixed sentence beside it is spoken (the dragon's score has a file for
   each of the seven scores). The words here must be the same as in dtJudge and the screens below: dtVoice finds a
   sentence by its words, and one that is not in the list stays silent. Add new sentences at the END. */
const DT_SAY = [
  'Captain Marlo keeps a box of monster cards from every shore. Show some to the dragon. It learns from the cards you show it, and from nothing else. Then it meets ' + DTRAIN.tests + ' new monsters and must say which element beats each one.']
  .concat(DTRAIN.levels.map(l => l.tip), [
    'Now ' + DTRAIN.tests + ' new monsters climb over the rail. The dragon has never seen them.',
    'It has seen those answers, so that tells us little. The real test is monsters it has never met.'],
  ['Water', 'Fire', 'Metal', 'Wood', 'Earth'].map(e => 'The dragon says ' + e + '.'), ['That is right.'],
  ['Water', 'Fire', 'Metal', 'Wood', 'Earth'].map(e => 'That is wrong. It was weak to ' + e + '.'),
  [0, 1, 2, 3, 4, 5, 6].map(n => 'The dragon got ' + n + ' of ' + DTRAIN.tests + ' right.'), [
    'Why did the dragon get some wrong?', 'Yes.', 'Not quite.',
    /* why it went as it did */
    'Your cards showed the dragon every kind of monster, so it found the real rule: what a monster is made of decides which element beats it.',
    'It was shown too many of one kind.', 'It was never shown that kind of monster.', 'A card with a mistake taught it wrong.', 'It learnt the wrong clue from the cards.', 'It did not see enough examples.',
    /* what to do next time */
    'Next time, show it some of every kind.', 'Next time, make sure every kind of monster is in your cards.', 'Next time, show about the same number of each kind.',
    'Next time, look for a card that does not agree with the others of its kind, and leave it out.',
    'Next time, show it monsters made of the same thing with different glows. Then it can see the glow does not decide.',
    'Next time, show it more of a mix, so luck cannot look like a rule.', 'Next time, fill every slot.', 'Next time, give that kind one more card.',
    /* how real AI is the same */
    'Real AI is the same. It learns from examples, and fair examples of every kind make it right more often.',
    'Real AI makes this mistake too. If its examples are one-sided, its answers are one-sided. This is called bias.',
    'Real AI cannot know about things that were never in its examples. Leaving a group out is one way bias begins.',
    'Real AI does this too. If most of its examples say one thing, it leans that way. This is called bias.',
    'Real AI learns mistakes too, when its examples have mistakes in them. People check the examples with care.',
    'Real AI can learn the wrong clue too, when two things keep turning up together in its examples.',
    'Real AI needs plenty of examples. With only a few, it is mostly guessing.',
    'Dragon skill rises.', 'This lesson can teach the dragon no more. Try a harder one.']);
/* the voice file of a sentence: the one with the same words, or the one the sentence ends with; '' when there is none */
function dtVoice(text) {
  let i = DT_SAY.indexOf(text); if (i < 0) i = DT_SAY.findIndex(s => text.length > s.length && text.slice(-s.length - 1) === ' ' + s);
  return i < 0 ? '' : 'dt_' + i;
}

if (typeof module !== 'undefined' && module.exports) module.exports = { DTRAIN, DT_SAY, dtVoice, dtRng, dtShuffle, trainDragon, dragonGuess, dragonBlame, dtRunTest, dtMakeRound, dtRewards, dtNeed, dtJudge };

/* ---------- the screens (browser only; everything below runs only from a click) ---------- */
let dtNow = null;   /* the lesson in play: { round, picked: [card ids in click order], judge, shown, paid, answered } */

function dtCss() {
  if (document.getElementById('dtStyle')) return;
  const s = document.createElement('style'); s.id = 'dtStyle';
  s.textContent = '.dtTray{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}' +
    'button.dtc{box-sizing:border-box;width:118px;margin:0;padding:5px 7px;text-align:left;font-size:11.5px;line-height:1.4;background:rgba(20,32,106,.75);border:1px solid #8fa0e0;border-radius:6px}' +
    'button.dtc:hover{background:rgba(58,88,200,.75)}button.dtc.on{border-color:#ffe14a;box-shadow:0 0 8px #ffe14a;background:rgba(70,70,20,.75)}' +
    'button.dtc b.nm{display:block;font-size:12.5px}.dtBadge{display:inline-block;border:1px solid #8fa0e0;border-radius:10px;padding:1px 8px;margin:0 4px 4px 0;font-size:11.5px;opacity:.6}' +
    '.dtBadge.got{border-color:#ffe14a;color:#ffe14a;opacity:1}.dtRow button{display:inline-block}.dtBig{font-size:17px}';
  document.head.appendChild(s);
}
function dtDragon() { return typeof G !== 'undefined' && G && G.dragon && G.dragon.stage >= 1 ? G.dragon : null; }
function dtSkill() { const d = dtDragon(); return d ? Math.max(0, Math.min(100, Math.round(Number(d.skill) || 0))) : 0; }
function dtElCol(e) { return (typeof EL !== 'undefined' && EL[e]) || DTRAIN.elCss[e] || '#fff'; }
function dtEl(e) { return '<b style="color:' + dtElCol(e) + '">' + esc(e) + '</b>'; }
function dtSound(k) { if (typeof sound === 'function') sound(k); }
function dtFeatLines(f) {
  return '<span class="dot" style="background:' + DTRAIN.glowCss[f.glow] + '"></span>' + esc(f.glow) + ' glow<br>Made of ' + esc(f.body) +
    (f.home ? '<br>Lives in the ' + esc(f.home) : '') + (f.size ? '<br>Size: ' + esc(f.size) : '');
}
function dtFeatLine(f) {
  return '<span class="dot" style="background:' + DTRAIN.glowCss[f.glow] + '"></span>' + esc(f.glow) + ' glow, made of ' + esc(f.body) +
    (f.home ? ', lives in the ' + esc(f.home) : '') + (f.size ? ', ' + esc(f.size) : '');
}
function dtBadgeHtml() {
  const got = (dtDragon() && dtDragon().badges) || {};
  return Object.keys(DTRAIN.badges).map(k => '<span class="dtBadge' + (got[k] ? ' got' : '') + '" title="' + esc(DTRAIN.badges[k].how) + '">' + esc(DTRAIN.badges[k].name) + '</span>').join('');
}

/* Speaking on the lesson screens: dtSay(sentences) says them one after another in the storyteller's voice (voicePlay in
   js/cutscene.js). A sentence with no file is left out. The speaking stops when the lesson screen is closed. */
let dtQueue = [];
function dtSay(texts) {
  if (typeof voicePlay !== 'function') return;
  dtQueue = texts.map(t => dtVoice(String(t || ''))).filter(Boolean);
  if (dtQueue.length) voicePlay('', 0, dtQueue.shift()); else if (typeof voiceStop === 'function') voiceStop();
}
if (typeof voice !== 'undefined' && voice.addEventListener) {
  const mine = () => /dt_\d+\.ogg$/.test(String(voice.src || '')), open = () => $('modal').style.display === 'block' && /^<h2>(Train the dragon|Step \d)/.test($('modalBody').innerHTML);
  voice.addEventListener('ended', () => { if (mine() && open() && dtQueue.length) voicePlay('', 0, dtQueue.shift()); else dtQueue = []; });
  voice.addEventListener('timeupdate', () => { if (mine() && !open()) { dtQueue = []; voiceStop(); } });
}

/* the way in: the list of lessons. quiet = do not say the introduction again (coming back from a lesson) */
function showDragonTraining(quiet) {
  dtCss(); dtNow = null; dtSay(quiet || !dtDragon() ? [] : [DT_SAY[0]]);
  const d = dtDragon();
  if (!d) { openModal('<h2>Train the dragon</h2><p>There is no dragon on deck to teach yet. Once it has hatched, come back here.</p>'); return; }
  const skill = dtSkill(), got = d.badges || {}, key = typeof DRAGON !== 'undefined' ? DRAGON.art[d.stage] : '';
  const face = key && typeof faceStyle === 'function' ? '<div class="face" style="' + faceStyle(key, 72, 72) + '"></div>' : '';
  let h = '<h2>Train the dragon</h2><p>Captain Marlo keeps a box of monster cards from every shore. Show some to the dragon. It learns from the cards you show it, and from nothing else. ' +
    'Then it meets ' + DTRAIN.tests + ' new monsters and must say which element beats each one.</p>' +
    '<table class="list"><tr><td>' + face + '</td><td><b>Dragon skill: ' + skill + ' of 100</b> ' + (typeof bar === 'function' ? bar(skill, 100, '#ffe14a') : '') +
    '<br><small>A good lesson raises its skill. A bad lesson never lowers it, so try things and see what happens.</small><br><small>Badges: </small>' + dtBadgeHtml() + '</td></tr></table>';
  if (!got.bias) h += '<p class="small">Badge hint: show the dragon only one kind of monster, on purpose. Then work out what went wrong.</p>';
  h += '<h3>Lessons</h3><table class="list">';
  DTRAIN.levels.forEach((cfg, i) => {
    const lv = i + 1, open = skill >= dtNeed(lv);
    h += '<tr><td><b>' + lv + '. ' + esc(cfg.name) + '</b><br><small>' + esc(cfg.about) + ' Show ' + cfg.slots + ' cards out of ' + cfg.tray.reduce((a, b) => a + b, 0) + '.</small></td>' +
      '<td><small>' + (open ? (skill >= 20 * lv ? 'Skill is past what this lesson can teach.' : 'Can raise skill up to ' + 20 * lv + '.') : 'Opens at skill ' + dtNeed(lv) + '.') + '</small></td>' +
      '<td class="btns"><button ' + (open ? '' : 'disabled ') + 'class="' + (open && skill < 20 * lv ? 'primary' : '') + '" onclick="dtStart(' + lv + ')">' + (open ? 'Start' : 'Locked') + '</button></td></tr>';
  });
  openModal(h + '</table>');
}
function dtStart(level) {
  if (!dtDragon() || dtSkill() < dtNeed(level)) return;
  dtNow = { round: dtMakeRound(level), picked: [], judge: null, shown: 0, paid: null, answered: null, seenAsked: false };
  dtSound('click'); dtShowTeach(); dtSay([DTRAIN.levels[dtNow.round.level - 1].tip]);
}

/* Step 1: Teach */
function dtShowTeach() {
  const n = dtNow; if (!n) return;
  const cfg = DTRAIN.levels[n.round.level - 1];
  let h = '<h2>Step 1 of 3: Teach</h2><p>' + esc(cfg.tip) + '</p><p>Click cards to pick them. You may show up to <b>' + cfg.slots + '</b>. <span id="dtCount" class="gold"></span></p><div class="dtTray">';
  n.round.tray.forEach(c => {
    h += '<button class="dtc' + (n.picked.indexOf(c.id) >= 0 ? ' on' : '') + '" id="dtc' + c.id + '" onclick="dtToggle(' + c.id + ')"><b class="nm">' + esc(c.name) + '</b>' + dtFeatLines(c.feats) + '<br>Weak to ' + dtEl(c.answer) + '</button>';
  });
  h += '</div><p class="btns dtRow"><button class="inline primary" id="dtGo" onclick="dtTeachDone()">Show these to the dragon</button><button class="inline" onclick="dtClear()">Clear my picks</button><button class="inline" onclick="showDragonTraining(1)">Back</button></p>';
  openModal(h); dtCount();
}
function dtCount() {
  const n = dtNow, cfg = DTRAIN.levels[n.round.level - 1], c = document.getElementById('dtCount'), go = document.getElementById('dtGo');
  if (c) c.textContent = 'Picked ' + n.picked.length + ' of ' + cfg.slots + '.';
  if (go) go.disabled = n.picked.length < 1;
}
function dtToggle(id) {
  const n = dtNow; if (!n || n.judge) return;
  const cfg = DTRAIN.levels[n.round.level - 1], at = n.picked.indexOf(id), b = document.getElementById('dtc' + id);
  if (at >= 0) n.picked.splice(at, 1);
  else if (n.picked.length >= cfg.slots) { toast('The dragon can study ' + cfg.slots + ' cards. Click a picked card to put it back.'); return; }
  else n.picked.push(id);
  if (b) b.className = 'dtc' + (at >= 0 ? '' : ' on');
  dtSound('click'); dtCount();
}
function dtClear() { if (!dtNow || dtNow.judge) return; dtNow.picked = []; dtShowTeach(); }
const dtPicks = () => dtNow.picked.map(id => dtNow.round.tray[id]);
function dtTeachDone() {
  const n = dtNow; if (!n || n.judge || !n.picked.length) return;
  n.judge = dtJudge(n.round, dtPicks()); n.shown = 0; dtSound('heal'); dtShowTest(); dtSay([DT_SAY[1 + DTRAIN.levels.length]]);   // "Now 6 new monsters climb over the rail ..."
}

/* Step 2: Test */
function dtShowTest() {
  const n = dtNow; if (!n || !n.judge) return;
  const j = n.judge, m = j.model, N = n.round.test.length;
  let h = '<h2>Step 2 of 3: Test</h2><p>The dragon studied your ' + m.n + (m.n === 1 ? ' card' : ' cards') + '. What it saw: ' +
    m.order.map(c => dtEl(c) + ' x' + m.classes[c]).join(', ') + '.</p>';
  if (n.seenAsked) h += '<p class="small">On the cards it has already seen, the dragon gets ' + j.seen + ' of ' + m.n + '. But it has seen those answers, so that tells us little. The real test is monsters it has never met.</p>';
  h += '<p>Now ' + N + ' new monsters climb over the rail. The dragon has never seen them.</p><table class="list">';
  j.results.slice(0, n.shown).forEach(x => {
    h += '<tr><td><b>' + esc(x.m.name) + '</b><br><small>' + dtFeatLine(x.m.feats) + '</small></td><td>The dragon says ' + dtEl(x.guess) + '<br><small>How sure: ' + (typeof bar === 'function' ? bar(x.sure * 100, 100, dtElCol(x.guess)) : Math.round(x.sure * 100) + '%') + '</small></td>' +
      '<td>' + (x.ok ? '<span class="weak">Right</span>' : '<span class="resist">Wrong</span><br><small>It was weak to ' + dtEl(x.m.truth) + '</small>') + '</td></tr>';
  });
  h += '</table><p class="btns dtRow">';
  if (n.shown < N) h += '<button class="inline primary" onclick="dtNext()">' + (n.shown ? 'Next monster' : 'Meet the first monster') + ' (' + (n.shown + 1) + ' of ' + N + ')</button>' +
    (n.shown || n.seenAsked ? '' : '<button class="inline" onclick="dtSeen()">First ask it about the cards it has seen</button>');
  else h += '<span class="gold dtBig">' + j.score + ' of ' + N + ' right. </span><button class="inline primary" onclick="dtShowResult()">What happened?</button>';
  openModal(h + '</p>');
  const win = document.querySelector('#modal .win'); if (win) win.scrollTop = win.scrollHeight;
}
function dtSeen() { if (!dtNow || !dtNow.judge) return; dtNow.seenAsked = true; dtShowTest(); dtSay([DT_SAY[2 + DTRAIN.levels.length]]); }
function dtNext() {
  const n = dtNow; if (!n || !n.judge || n.shown >= n.round.test.length) return;
  const x = n.judge.results[n.shown];
  dtSound(x.ok ? 'buy' : 'click'); n.shown++; dtShowTest();
  dtSay(['The dragon says ' + x.guess + '.', x.ok ? 'That is right.' : 'That is wrong. It was weak to ' + x.m.truth + '.']);
}

/* rewards are given once, when the result is first opened */
function dtGiveBadge(k, out) {
  const d = G.dragon; if (!d.badges) d.badges = {};
  if (d.badges[k] || !DTRAIN.badges[k]) return false;
  d.badges[k] = true; G.gil = Math.min(9999999, G.gil + DTRAIN.badgeGil); out.badges.push(k); return true;
}
function dtPay() {
  const n = dtNow, j = n.judge, d = G.dragon, rw = dtRewards(n.round.level, j.score), out = { gil: rw.gil, item: '', badges: [], from: dtSkill(), to: 0 };
  G.gil = Math.min(9999999, G.gil + rw.gil);
  if (rw.item && typeof ITEMS !== 'undefined' && ITEMS[rw.item] && (G.items[rw.item] || 0) < ITEMS[rw.item].max) { G.items[rw.item] = (G.items[rw.item] || 0) + 1; out.item = ITEMS[rw.item].name; }
  d.skill = Math.max(out.from, Math.min(rw.cap, out.from + rw.skill)); out.to = d.skill;
  Object.keys(j.flags).forEach(k => { if (j.flags[k]) dtGiveBadge(k, out); });
  n.paid = out; autosave(); dtSound('buy');
  if (typeof DTRAIN.onDone === 'function') DTRAIN.onDone(out);
}

/* Step 3: What happened */
function dtShowResult() {
  const n = dtNow; if (!n || !n.judge || n.shown < n.round.test.length) return;
  if (!n.paid) dtPay();
  const j = n.judge, p = n.paid, N = n.round.test.length;
  let h = '<h2>Step 3 of 3: What happened</h2><p class="dtBig">The dragon got <b class="' + (j.score >= 5 ? 'weak' : j.score >= 3 ? 'gold' : 'resist') + '">' + j.score + ' of ' + N + '</b> right.</p>';
  if (j.question && n.answered === null) {
    if (!n.order) n.order = dtShuffle([j.question.right].concat(j.question.wrong), Math.random);
    h += '<h3>' + esc(j.question.q) + '</h3><div class="answers">' + n.order.map((a, i) => '<button onclick="dtAnswer(' + i + ')">' + esc(a) + '</button>').join('') + '</div>';
    openModal(h); dtSay(['The dragon got ' + j.score + ' of ' + N + ' right.', 'Why did the dragon get some wrong?']); return;
  }
  /* spoken: the score (or Yes / Not quite after the question), why it went so, what to do next time, how real AI is the same, the skill */
  dtSay((j.question ? [n.answered ? 'Yes.' : 'Not quite.'] : ['The dragon got ' + j.score + ' of ' + N + ' right.']).concat([j.why], j.lines, [j.ai,
    p.to > p.from ? 'Dragon skill rises.' : j.score >= 4 && p.from >= 20 * n.round.level ? 'This lesson can teach the dragon no more. Try a harder one.' : '']));
  if (j.question) h += '<p>' + (n.answered ? '<span class="weak">Yes.</span> ' : '<span class="resist">Not quite.</span> ') + 'The cause: <b>' + esc(j.question.right) + '</b></p>';
  h += j.lines.map(t => '<p>' + esc(t) + '</p>').join('') + j.facts.map(t => '<p class="small">' + esc(t) + '</p>').join('');
  const bad = dtPicks().filter(c => c.noisy);
  if (bad.length && j.cause !== 'noise') h += '<p class="small">By the way, ' + bad.map(c => esc(c.name)).join(' and ') + (bad.length > 1 ? ' were cards' : ' was a card') + ' with a mistake on it. The true answer was ' + bad.map(c => esc(c.truth)).join(' and ') + '.</p>';
  h += '<p><i>' + esc(j.ai) + '</i></p>';
  h += '<p class="gold">You earn ' + p.gil + ' Sol' + (p.item ? ' and a ' + esc(p.item) : '') + '.' + (p.to > p.from ? ' Dragon skill rises from ' + p.from + ' to ' + p.to + '.' : j.score >= 4 && p.from >= 20 * n.round.level ? ' This lesson can teach the dragon no more. Try a harder one.' : '') + '</p>';
  p.badges.forEach(k => { h += '<p class="gold">New badge: <b>' + esc(DTRAIN.badges[k].name) + '</b> (+' + DTRAIN.badgeGil + ' Sol). ' + esc(DTRAIN.badges[k].how) + '</p>'; });
  h += '<h3>The real rule</h3><p class="small">' + n.round.kinds.map(k => 'Made of ' + esc(k.body) + ': weak to ' + dtEl(k.weak) + '. ' + esc(k.why)).join('<br>') + '</p>';
  h += '<p class="btns dtRow"><button class="inline primary" onclick="dtStart(' + n.round.level + ')">Teach again</button><button class="inline" onclick="showDragonTraining(1)">All lessons</button></p>';
  openModal(h);
}
function dtAnswer(i) {
  const n = dtNow; if (!n || !n.judge || !n.judge.question || n.answered !== null || !n.order) return;
  n.answered = n.order[Number(i)] === n.judge.question.right;
  if (n.answered && n.judge.biasCause && dtGiveBadge('bias', n.paid)) autosave();
  dtSound(n.answered ? 'buy' : 'click'); dtShowResult();
}
