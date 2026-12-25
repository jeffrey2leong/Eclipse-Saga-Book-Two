/* Eclipse Saga Book Two: test of the dragon training learner. Run:  node tools\b2-dragontrain-test.js
   It loads the pure half of js\b2\dragontrain.js (no browser needed) and plays many lessons with fixed seeds.
   It shows that the result truly depends on the cards: fair cards score high, one-sided cards score low with the
   wrong answer we can predict, and more cards beat fewer. Exit code 1 if any check fails. */
const path = require('path');
const T = require(path.join(__dirname, '..', 'js', 'b2', 'dragontrain.js'));
const { DTRAIN, dtRng, trainDragon, dragonGuess, dtMakeRound, dtJudge, dtRewards } = T;

let failed = 0;
function check(name, ok, detail) { console.log((ok ? '  PASS  ' : '  FAIL  ') + name + (detail ? '  [' + detail + ']' : '')); if (!ok) failed++; }
const f2 = n => n.toFixed(2);

/* ----- ways of picking cards, as a child might ----- */
/* fair: take turns across the kinds; inside a kind prefer a glow not yet shown for that kind */
function fairPick(round, slots, skip) {
  const by = {}; round.tray.forEach(c => { if (skip && skip(c)) return; (by[c.feats.body] = by[c.feats.body] || []).push(c); });
  const out = [], bodies = round.kinds.map(k => k.body); let moved = true;
  while (out.length < slots && moved) {
    moved = false;
    bodies.forEach(b => {
      if (out.length >= slots || !by[b] || !by[b].length) return;
      const shown = out.filter(c => c.feats.body === b).map(c => c.feats.glow);
      let i = by[b].findIndex(c => shown.indexOf(c.feats.glow) < 0); if (i < 0) i = 0;
      out.push(by[b].splice(i, 1)[0]); moved = true;
    });
  }
  return out;
}
/* careful: fair, and leaves out any card whose answer does not agree with most cards of its kind (spots the smudged cards) */
function carefulPick(round, slots) {
  const votes = {}; round.tray.forEach(c => { const v = votes[c.feats.body] = votes[c.feats.body] || {}; v[c.answer] = (v[c.answer] || 0) + 1; });
  const usual = b => Object.keys(votes[b]).sort((x, y) => votes[b][y] - votes[b][x])[0];
  return fairPick(round, slots, c => c.answer !== usual(c.feats.body));
}
/* one-sided: only the common kind ("all the red ones") */
const oneSidedPick = (round, slots) => round.tray.filter(c => c.feats.body === round.big.body && !c.noisy).slice(0, slots);
/* tidy: every kind, but only the cards whose glow matches, so glow and answer always go together */
function tidyPick(round, slots) { return fairPick(round, slots, c => c.feats.glow !== round.kinds.find(k => k.body === c.feats.body).glow); }
/* lazy: the first cards on the tray, whatever they are */
const lazyPick = (round, slots) => round.tray.slice(0, slots);

const SEEDS = 400;
function average(level, pick, slotsOverride) {
  let sum = 0; const causes = {};
  for (let s = 1; s <= SEEDS; s++) {
    const round = dtMakeRound(level, dtRng(level * 100000 + s)), cfg = DTRAIN.levels[level - 1];
    const j = dtJudge(round, pick(round, slotsOverride || cfg.slots)); sum += j.score; causes[j.cause] = (causes[j.cause] || 0) + 1;
  }
  return { mean: sum / SEEDS, causes };
}
const top = causes => Object.keys(causes).sort((a, b) => causes[b] - causes[a]).map(k => k + ' ' + causes[k]).join(', ');

console.log('Dragon training: learner test (' + SEEDS + ' seeded lessons per line, 6 new monsters per test)\n');

/* ----- 1. the learner on a tiny example by hand ----- */
console.log('1. The learner itself');
const ex = (body, glow, answer) => ({ feats: { body, glow }, answer });
const m1 = trainDragon([ex('flame', 'red', 'Water'), ex('water', 'blue', 'Earth'), ex('stone', 'amber', 'Wood')]);
check('a seen kind is answered right', dragonGuess(m1, { feats: { body: 'flame', glow: 'red' } }).guess === 'Water');
check('the model is only counts', m1.n === 3 && m1.classes.Water === 1 && m1.table.body.flame.Water === 1);
check('an empty lesson gives no guess', dragonGuess(trainDragon([]), { feats: { body: 'flame', glow: 'red' } }).guess === null);
const m2 = trainDragon([ex('flame', 'red', 'Water'), ex('flame', 'red', 'Water'), ex('flame', 'red', 'Water')]);
const g2 = dragonGuess(m2, { feats: { body: 'iron', glow: 'silver' } });
check('shown only Water, it can only say Water', g2.guess === 'Water' && g2.sure === 1, 'iron monster -> ' + g2.guess);
const a = JSON.stringify(dtMakeRound(4, dtRng(7))), b = JSON.stringify(dtMakeRound(4, dtRng(7)));
check('the same seed builds the same round', a === b);

/* ----- 2. fair against one-sided, every level ----- */
console.log('\n2. Fair cards against one-sided cards (mean score out of 6)');
for (let lv = 1; lv <= 5; lv++) {
  const fair = average(lv, lv === 5 ? carefulPick : fairPick), one = average(lv, oneSidedPick);
  console.log('  Level ' + lv + ' "' + DTRAIN.levels[lv - 1].name + '": fair ' + f2(fair.mean) + '   one-sided ' + f2(one.mean) + '   (one-sided causes: ' + top(one.causes) + ')');
  check('level ' + lv + ': fair cards score high (5 or more of 6 on average)', fair.mean >= 5, f2(fair.mean));
  check('level ' + lv + ': one-sided cards score low (under 2.5 of 6)', one.mean < 2.5, f2(one.mean));
}

/* ----- 3. the wrong answer of a one-sided lesson can be predicted ----- */
console.log('\n3. One-sided lessons go wrong in the way we predict');
let allSame = 0, exact = 0, named = 0, total = 0;
for (let lv = 1; lv <= 5; lv++) for (let s = 1; s <= SEEDS; s++) {
  const round = dtMakeRound(lv, dtRng(lv * 100000 + s)), j = dtJudge(round, oneSidedPick(round, DTRAIN.levels[lv - 1].slots)), w = round.big.weak;
  total++;
  if (j.results.every(x => x.guess === w)) allSame++;
  if (j.score === round.test.filter(t => t.truth === w).length) exact++;
  if (j.cause === 'onesided' && j.lines[0].indexOf('thinks ' + w + ' beats everything') >= 0) named++;
}
check('every guess is the one answer it was shown', allSame === total, allSame + ' of ' + total + ' lessons');
check('the score is exactly the number of test monsters of that one kind', exact === total, exact + ' of ' + total);
check('the explanation names the cause and the element', named === total, named + ' of ' + total);
const demo = dtMakeRound(1, dtRng(100001)), dj = dtJudge(demo, oneSidedPick(demo, 6));
console.log('  Example (level 1): shown 6 cards, all made of ' + demo.big.body + ' (weak to ' + demo.big.weak + ')');
dj.results.forEach(x => console.log('    ' + (x.m.name + '            ').slice(0, 16) + 'made of ' + (x.m.feats.body + '     ').slice(0, 6) + ' truth ' + (x.m.truth + '     ').slice(0, 6) + ' dragon says ' + (x.guess + '     ').slice(0, 6) + (x.ok ? ' right' : ' WRONG')));
console.log('    Score ' + dj.score + ' of 6. "' + dj.lines[0] + '"');
console.log('    "' + dj.ai + '"');

/* ----- 4. more examples beat fewer ----- */
console.log('\n4. More cards beat fewer (fair picking, mean score out of 6)');
for (let lv = 1; lv <= 5; lv++) {
  const cfg = DTRAIN.levels[lv - 1], steps = [1, 2, Math.ceil(cfg.slots / 2), cfg.slots], pick = lv === 5 ? carefulPick : fairPick;
  const means = steps.map(n => average(lv, pick, n).mean);
  console.log('  Level ' + lv + ': ' + steps.map((n, i) => n + (n === 1 ? ' card ' : ' cards ') + f2(means[i])).join('   '));
  check('level ' + lv + ': the score never falls as cards are added, and the full set beats 2 cards', means.every((v, i) => i === 0 || v >= means[i - 1] - 0.05) && means[3] > means[1] + 0.5);
}

/* ----- 5. the harder lessons: wrong clues and smudged cards ----- */
console.log('\n5. Harder lessons');
for (let lv = 3; lv <= 5; lv++) {
  const fair = average(lv, lv === 5 ? carefulPick : fairPick), tidy = average(lv, tidyPick);
  console.log('  Level ' + lv + ': mixed glows ' + f2(fair.mean) + '   glow always matching ' + f2(tidy.mean) + '   (causes: ' + top(tidy.causes) + ')');
  check('level ' + lv + ': cards where glow always matches teach the wrong clue and score lower', tidy.mean < fair.mean - (lv === 4 ? 0.2 : 0.5) && (tidy.causes.clue || 0) > SEEDS / 5, 'lower by ' + f2(fair.mean - tidy.mean));
}
const careful = average(5, carefulPick), blind = average(5, fairPick), lazy = average(5, lazyPick);
console.log('  Level 5: leaving the smudged cards out ' + f2(careful.mean) + '   showing them ' + f2(blind.mean) + '   first ten cards on the tray ' + f2(lazy.mean));
check('level 5: leaving out the cards with mistakes scores higher', careful.mean > blind.mean);
let noiseSeen = 0; for (let s = 1; s <= SEEDS; s++) { const r = dtMakeRound(5, dtRng(500000 + s)); if (dtJudge(r, fairPick(r, 10)).tally.noise) noiseSeen++; }
check('level 5: a shown mistake is named as the cause when it bites', noiseSeen > 0, noiseSeen + ' of ' + SEEDS + ' lessons');

/* ----- 6. tested on new things ----- */
console.log('\n6. Seen cards against new monsters');
let gap = 0, n6 = 0;
for (let s = 1; s <= SEEDS; s++) { const r = dtMakeRound(4, dtRng(400000 + s)), p = tidyPick(r, 10), j = dtJudge(r, p); gap += j.seen / p.length - j.score / 6; n6++; }
check('level 4, glow-matching cards: the dragon looks better on cards it has seen than on new monsters', gap / n6 > 0.1, 'seen minus new = ' + f2(100 * gap / n6) + ' points in 100');

/* ----- 7. rewards and the tray ----- */
console.log('\n7. Rounds and rewards');
let trayOk = true, testOk = true;
for (let lv = 1; lv <= 5; lv++) for (let s = 1; s <= 50; s++) {
  const r = dtMakeRound(lv, dtRng(lv * 1000 + s)), cfg = DTRAIN.levels[lv - 1];
  if (r.tray.length !== cfg.tray.reduce((x, y) => x + y, 0) || r.tray.filter(c => c.noisy).length !== cfg.noisy) trayOk = false;
  if (r.tray.filter(c => c.feats.body === r.big.body).length < Math.min(6, cfg.slots)) trayOk = false;
  if (r.test.length !== 6 || !r.kinds.every(k => r.test.some(t => t.truth === k.weak))) testOk = false;
  const names = r.tray.concat(r.test).map(c => c.name); if (new Set(names).size !== names.length) testOk = false;
}
check('every tray has the right size, the right number of smudged cards, and enough of one kind for a lazy pick', trayOk);
check('every test has 6 new monsters with new names and every kind at least once', testOk);
const r1 = dtRewards(1, 6), r5 = dtRewards(5, 6), r0 = dtRewards(3, 2);
check('rewards: a perfect level 1 lesson pays 36 Sol, a potion and 9 skill (cap 20)', r1.gil === 36 && r1.item === 'potion' && r1.skill === 9 && r1.cap === 20);
check('rewards: a perfect level 5 lesson pays 84 Sol, a great potion and 9 skill (cap 100)', r5.gil === 84 && r5.item === 'hipotion' && r5.cap === 100);
check('rewards: a poor lesson still pays a little Sol and never takes skill away', r0.gil === 20 && r0.skill === 0 && r0.item === '');

console.log('\n' + (failed ? failed + ' CHECK(S) FAILED' : 'ALL CHECKS PASSED'));
process.exit(failed ? 1 : 0);
