/* Writes every question of Book Two as one readable HTML page.
   Run from the game folder:  node tools/export_quiz.js > book-two-game-questions.html
   Part 1: the questions of each land (written into the story: town askers, side places, sealed doors, story moments), by
           land and subject, with the number each has in the game (for example "math 15").
   Part 2: the question bank (js/b2/quiz_b2.js), by subject and level. The townsfolk ask from it when a land's own questions
           on a subject are all solved: easy in lands 1 and 2, medium in lands 2 and 3, hard in lands 3 and 4.
   The Book One questions are still in the lists (so that numbers do not move), but nobody asks them in Book Two: they are
   left out here. A summary is written to the error stream. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const read = f => fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8');
const FILES = ['data.js', 'quiz.js', 'townwalk.js', 'skills.js', 'regions.js', 'dungeon.js', 'quests.js', 'hunts.js', 'dragon.js', 'relics.js',
  'b2/land1.js', 'b2/land2.js', 'b2/land3.js', 'b2/land4.js', 'b2/quiz_b2.js', 'b2/world.js'];
const box = {}; vm.createContext(box);
vm.runInContext(FILES.map(read).join('\n') + '\nthis.X = { QUIZ, QUIZ_B2, QUIZ_BOOK1, LANDS, TOPIC_ORDER, TOPIC_NAMES, BANK_TOPIC, BANK_LEVELS, SIDE, DUNGEONS, TOWN_WALK, IC_MOMENTS, B2_LAND4 };', box);
const { QUIZ, QUIZ_B2, QUIZ_BOOK1, LANDS, TOPIC_ORDER, TOPIC_NAMES, BANK_TOPIC, BANK_LEVELS, SIDE, DUNGEONS, TOWN_WALK, IC_MOMENTS, B2_LAND4 } = box.X;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const NAMES = { cyber: 'Cybersecurity', math: 'Maths', science: 'Science', ai: 'AI' };
/* where a land question is asked besides the town asker */
const where = (t, i) => {
  const out = [];
  Object.keys(SIDE).forEach(k => { if (SIDE[k].kind === 'quiz' && SIDE[k].topic === t && SIDE[k].q === i) out.push('side place: ' + SIDE[k].name); });
  Object.keys(DUNGEONS).forEach(k => DUNGEONS[k].rooms.forEach(r => r.things.forEach(x => { if (x.kind === 'door' && x.topic === t && x.q === i) out.push('the sealed door of ' + DUNGEONS[k].name); })));
  Object.keys(IC_MOMENTS).forEach(k => { if (IC_MOMENTS[k].topic === t && IC_MOMENTS[k].q === i) out.push('story moment: ' + (k === 'ic_seal' ? 'the forged order' : 'the stranger at the keep')); });
  Object.keys(B2_LAND4.moments).forEach(k => { const m = B2_LAND4.moments[k]; if (k === 'gate' && m.topic === t && m.q === i) out.push('story moment: the gate Echo of Highmesa'); });
  return out;
};
const card = (label, q, note) => '<div class="c"><span class="n">' + label + '.</span> ' + esc(q.q) + '<ul>' + q.a.map((a, k) => '<li' + (k === 0 ? ' class="r"' : '') + '>' + esc(a) + (k === 0 ? ' &nbsp;(right)' : '') + '</li>').join('') +
  '</ul><small>Shown after the answer: ' + esc(q.why) + (note ? '<br>Also asked at: ' + esc(note) : '') + '</small></div>';
let h = '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Eclipse Saga, Book Two: every question in the game</title><style>' +
  'body{margin:0;background:#0b1030;color:#e8ecff;font:16px/1.5 "Segoe UI",Arial,sans-serif}main{max-width:900px;margin:0 auto;padding:24px 22px 60px}' +
  'h1,h2,h3{color:#ffe14a}h2{border-top:1px solid #33407a;padding-top:20px;margin-top:30px}.c{background:#141c4a;border:1px solid #33407a;border-radius:8px;padding:10px 16px;margin:12px 0}' +
  '.n{color:#ffe14a;font-weight:bold}.r{color:#7dff9a;font-weight:bold}ul{margin:6px 0}small{color:#a9b6e6}</style></head><body><main>' +
  '<h1>Eclipse Saga, Book Two: every question in the game</h1><p>The right answer is in green. In the game the four answers are shuffled.</p>';
let landCount = 0, bankCount = 0; const perLand = [];
h += '<h2>Part 1: the questions of each land</h2><p>These are written into the story. A town asker asks the ones of their own land and subject.</p>';
LANDS.forEach((l, n) => {
  let mine = 0; h += '<h2>Land ' + (n + 1) + ': ' + esc(l.name) + '</h2>';
  TOPIC_ORDER.forEach(t => {
    const r = l.quiz && l.quiz[t]; if (!r) return;
    const asker = (TOWN_WALK[l.town].people.find(p => p.role === 'quiz' && p.topic === t) || {}).name;
    h += '<h3>' + NAMES[t] + ' (' + (r[1] - r[0] + 1) + ')' + (asker ? ', asked in town by ' + esc(asker) : ', no town asker in this land') + '</h3>';
    for (let i = r[0]; i <= r[1]; i++) { h += card('Land ' + (n + 1) + ', ' + NAMES[t] + ' ' + i, QUIZ[t][i], where(t, i).join('; ')); mine++; }
  });
  landCount += mine; perLand.push(l.name + ' ' + mine);
});
h += '<h2>Part 2: the question bank</h2><p>Asked by the townsfolk when a land\'s own questions on a subject are all solved. Levels: ' +
  LANDS.map((l, n) => 'land ' + (n + 1) + ' ' + BANK_LEVELS[l.chapter].join(' then ')).join('; ') + '. A solved bank question is never asked again.</p>';
const perBank = [];
TOPIC_ORDER.forEach(t => {
  const list = QUIZ_B2[BANK_TOPIC[t] || t] || []; h += '<h2>Bank: ' + NAMES[t] + ' (' + list.length + ')</h2>'; let level = '';
  list.forEach((q, i) => { if (q.level !== level) { level = q.level; h += '<h3>' + level.charAt(0).toUpperCase() + level.slice(1) + '</h3>'; } h += card('Bank, ' + NAMES[t] + ' ' + i, q, ''); bankCount++; });
  perBank.push(NAMES[t] + ' ' + list.length);
});
process.stdout.write(h + '</main></body></html>');
const unused = TOPIC_ORDER.map(t => { const n = QUIZ[t].length - (QUIZ_BOOK1[t] || 0), used = LANDS.reduce((k, l) => k + (l.quiz && l.quiz[t] ? l.quiz[t][1] - l.quiz[t][0] + 1 : 0), 0); return n === used ? '' : t + ': ' + n + ' in the list, ' + used + ' in the lands'; }).filter(Boolean);
process.stderr.write('Book Two questions: ' + (landCount + bankCount) + ' in all. Land questions ' + landCount + ' (' + perLand.join(', ') + '). Bank questions ' + bankCount + ' (' + perBank.join(', ') + ').\n' +
  (unused.length ? 'MISMATCH: ' + unused.join('; ') + '\n' : 'Every Book Two question in QUIZ belongs to a land.\n'));
