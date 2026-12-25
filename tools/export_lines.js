/* Prints every spoken line of Book Two as JSON, for tools/voice_batch.py:  node tools/export_lines.js > lines.json
   Each group becomes sound/voice/<group>_<line number>.ogg. A line that is null has no voice file (its number is kept so
   that the numbers of the others do not move): voice_batch.py skips it.
   The tables are loaded as the game loads them: the Book One engine files, the four land files, the question bank and
   js/b2/world.js (which takes the Book One island out). So this lists Book Two only:
     story scenes                         <scene>_<n>
     each town, one set of voices         talk_<town>_<n>, <pre>townask_<s>, <pre>townright_<s>, <pre>townwrong_<s>, <pre>townmore_<s>,
                                          <pre>towninn_<n>, <pre>townsmith_<n>      (s = the subject's place in TOPIC_ORDER: cyber, math, science, ai)
     its own land's questions             <pre>quizq_<subject>_<question number>, <pre>quizw_<subject>_<question number>
     Kai's answers                        quiza_<subject>_<question number * 4 + answer>
     side places, camps, doors, quests    side_<id>_<n>, camp_<place>_<n>, door_<place>_<n>, quest_<id>_<n>
     the story moments of land 2          moment_<id>_<n>
     the gate Echo of land 4              moment_cn_gate_0 (the question) and _1 (the lesson); its scenes are story scenes
     a party that arrives with no dragon  ds_noDragon_<n>
     the dragon and the relics            dragon_<n>, relic_<n>
     the question bank (js/b2/quiz_b2.js) <pre>bankq_<subject>_<n>, <pre>bankw_<subject>_<n> for every town that has an asker for the
                                          subject (any of them may come to ask any bank question), banka_<subject>_<n * 4 + answer> for Kai
     the storyteller's fixed lines        say_<n> (STORY_SAY in js/quiz.js: a reward, a wrong answer, a chest, a camp, a door or a side
                                          place that asks from the bank)
     the storyteller at a quest           quest_<id>_3 (the new quest), _4 (the quest is complete), _5 (the night watch before its fight)
     the hunt boards                      huntboard_<n> (the board itself), hunt_<id>_0 (the notice) and _1 (the monster is beaten)
     the dragon training screens          dt_<n> (DT_SAY in js/b2/dragontrain.js)
     bank questions at doors, side places tale_bankq_<subject>_<n>, tale_bankw_<subject>_<n>: told by the storyteller, and made only for
                                          the questions a sealed door or a side place can ask (its subject, at the levels of its land)
   A town has no asker for some subjects (Dunehaven: no ai; Brasswick and Highmesa: no science): those lines are null.
   A summary (how many groups and lines) is written to the error stream, so it does not end up in the JSON. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const read = f => fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8');
const FILES = ['data.js', 'quiz.js', 'townwalk.js', 'skills.js', 'regions.js', 'dungeon.js', 'quests.js', 'hunts.js', 'dragon.js', 'b2/dragontrain.js', 'relics.js',
  'b2/land1.js', 'b2/land2.js', 'b2/land3.js', 'b2/land4.js', 'b2/quiz_b2.js', 'b2/stories2.js', 'b2/world.js'];
const box = {}; vm.createContext(box);
vm.runInContext(FILES.map(read).join('\n') +
  '\nthis.X = { SCENES, TALK, QUIZ, QUIZ_BOOK1, HELPERS, TOWN_LINES, TOWN_WALK, TOPIC_ORDER, SIDE, sideLines, DUNGEONS, dungeonLines, QUESTS, DRAGON, RELICS, RELIC_LINES, LANDS, NODES, IC_MOMENTS, icMomentLines, B2_LAND4, cnMomentLines, DS_NO_DRAGON, bankList, STORY_SAY, BANK_LEVELS, questSay, HUNTS, HUNT_BOARD, huntDoneLine, DT_SAY, STORIES };', box);
const { SCENES, TALK, QUIZ, QUIZ_BOOK1, HELPERS, TOWN_LINES, TOWN_WALK, TOPIC_ORDER, SIDE, sideLines, DUNGEONS, dungeonLines, QUESTS, DRAGON, RELICS, RELIC_LINES, LANDS, NODES, IC_MOMENTS, icMomentLines, B2_LAND4, cnMomentLines, DS_NO_DRAGON, bankList,
  STORY_SAY, BANK_LEVELS, questSay, HUNTS, HUNT_BOARD, huntDoneLine, DT_SAY, STORIES } = box.X, out = {};
Object.keys(SCENES).forEach(k => { out[k] = SCENES[k].lines.map(l => ({ w: l.w, t: l.t })); });
Object.keys(TOWN_WALK).forEach(town => {
  const cfg = TOWN_WALK[town], pre = cfg.pre, L = TOWN_LINES[town], land = LANDS.find(l => l.chapter === NODES[town].chapter);
  const who = role => (cfg.people.find(p => p.role === role) || {}).speaker, asker = topic => cfg.people.find(p => p.role === 'quiz' && p.topic === topic);
  out['talk_' + town] = TALK[town].map(line => ({ w: who('talk'), t: line.slice(line.indexOf(': ') + 2) }));
  out[pre + 'townask'] = TOPIC_ORDER.map(t => (asker(t) ? { w: asker(t).speaker, t: HELPERS[town][t].ask } : null));
  ['right', 'wrong', 'more'].forEach(kind => { out[pre + 'town' + kind] = TOPIC_ORDER.map(t => (asker(t) ? { w: asker(t).speaker, t: L[kind][t] } : null)); });
  out[pre + 'towninn'] = L.inn.map(t => ({ w: who('inn'), t }));
  out[pre + 'townsmith'] = L.smith.map(t => ({ w: who('smith'), t }));
  TOPIC_ORDER.forEach(t => {                                           // the town asks its own land's questions only
    const a = asker(t), r = land && land.quiz && land.quiz[t]; if (!a || !r) return;
    const mine = i => i >= r[0] && i <= r[1];
    out[pre + 'quizq_' + t] = QUIZ[t].map((x, i) => (mine(i) ? { w: a.speaker, t: x.q } : null));
    out[pre + 'quizw_' + t] = QUIZ[t].map((x, i) => (mine(i) ? { w: a.speaker, t: x.why } : null));
  });
});
/* Kai's answers: answer n of question i is line i * 4 + n. Only the questions of Book Two (the Book One ones keep their numbers, and are null). */
TOPIC_ORDER.forEach(t => { out['quiza_' + t] = [].concat(...QUIZ[t].map((x, i) => x.a.map(a => (i >= (QUIZ_BOOK1[t] || 0) ? { w: 'Kai', t: a } : null)))); });
Object.keys(SIDE).forEach(id => { out['side_' + id] = sideLines(id).map(l => ({ w: l.w, t: l.t })); });      // the side places on the region maps
Object.keys(DUNGEONS).forEach(id => { const L = dungeonLines(id); out['camp_' + id] = L.camp.map(l => ({ w: l.w, t: l.t })); out['door_' + id] = L.door.map(l => ({ w: l.w, t: l.t })); });   // dungeon camps and sealed doors
Object.keys(QUESTS).forEach(id => {                                    // quests: offer and wait by the giver, done by whoever it is handed to
  const q = QUESTS[id], voice = (town, pid) => TOWN_WALK[town].people.find(p => p.id === pid).speaker, giver = voice(q.town, q.giver), end = q.to ? voice(q.to.town, q.to.person) : giver;
  const endName = TOWN_WALK[q.to ? q.to.town : q.town].people.find(p => p.id === (q.to ? q.to.person : q.giver)).name.split(',')[0];
  out['quest_' + id] = [{ w: giver, t: q.offer }, { w: giver, t: q.wait }, { w: end, t: q.done },
    { w: '', t: questSay(id, 3) }, { w: '', t: questSay(id, 4) }, q.needs.fight ? { w: '', t: questSay(id, 5, endName) } : null];   // the storyteller: new quest, complete, the night watch
});
out.say = STORY_SAY.map(t => ({ w: '', t }));                           // the storyteller's fixed lines
out.huntboard = HUNT_BOARD.map(t => ({ w: '', t }));                    // the hunt boards, read by the storyteller
Object.keys(HUNTS).forEach(id => { out['hunt_' + id] = [{ w: '', t: HUNTS[id].post }, { w: '', t: huntDoneLine(id) }]; });
out.dt = DT_SAY.map(t => ({ w: '', t }));                               // the dragon training screens
/* bank questions told by the storyteller: only those a sealed door or a side place can ask (its subject, the levels of its land) */
{
  const need = {}, want = (chapter, topic) => bankList(topic).forEach((x, i) => { if ((BANK_LEVELS[chapter] || ['easy']).includes(x.level)) (need[topic] = need[topic] || {})[i] = true; });
  Object.keys(DUNGEONS).forEach(id => { const door = [].concat(...DUNGEONS[id].rooms.map(r => r.things)).find(t => t.kind === 'door'); if (door) want(NODES[id].chapter, door.topic); });
  Object.keys(SIDE).forEach(id => { if (SIDE[id].kind === 'quiz') want(SIDE[id].region, SIDE[id].topic); });
  TOPIC_ORDER.forEach(t => { if (!need[t]) return;
    out['tale_bankq_' + t] = bankList(t).map((x, i) => (need[t][i] ? { w: '', t: x.q } : null)); out['tale_bankw_' + t] = bankList(t).map((x, i) => (need[t][i] ? { w: '', t: x.why } : null)); });
}
Object.keys(IC_MOMENTS).forEach(id => { out['moment_' + id] = icMomentLines(id).map(l => ({ w: l.w, t: l.t })); });   // the forged order and the stranger (land 2)
out.moment_cn_gate = cnMomentLines('gate').map(l => ({ w: l.w, t: l.t }));                             // the gate Echo of Highmesa: the question and the lesson
out.ds_noDragon = DS_NO_DRAGON.map(l => ({ w: l.w, t: l.t }));         // a party that arrives with no dragon
/* the question bank. Any town asker may come to ask any bank question of their subject (the levels of the land first, then
   whatever is not solved yet), so each of them has a file for every one. */
Object.keys(TOWN_WALK).forEach(town => { const cfg = TOWN_WALK[town]; TOPIC_ORDER.forEach(t => {
  const a = cfg.people.find(p => p.role === 'quiz' && p.topic === t); if (!a || !bankList(t).length) return;
  out[cfg.pre + 'bankq_' + t] = bankList(t).map(x => ({ w: a.speaker, t: x.q })); out[cfg.pre + 'bankw_' + t] = bankList(t).map(x => ({ w: a.speaker, t: x.why }));
}); });
TOPIC_ORDER.forEach(t => { if (bankList(t).length) out['banka_' + t] = [].concat(...bankList(t).map(x => x.a.map(a => ({ w: 'Kai', t: a })))); });
out.dragon = DRAGON.lines.map(t => ({ w: '', t }));                    // the dragon companion's story lines
out.relic = RELIC_LINES.concat(Object.keys(RELICS).map(id => RELICS[id].line)).map(t => ({ w: '', t }));   // waking a relic weapon
/* The hero stories (js/b2/stories2.js). Their scenes are in SCENES, so they are listed above as <scene>_<line> (the number of a
   line is its place in the scene, also for a line that is said only when a certain hero is with the party). A scene that is
   another scene with a few lines changed (from:) lists only the changed lines: the others share the first scene's files.
   The lines that are not in a scene:
     <chapter>_offer_0     the townsperson's offer that starts a chapter
     <question>_q_0, _q_1  a chapter's question (asked by a person of the chapter) and its lesson (the storyteller)
     <question>_a_<n>      the four answers, said by the hero who answers (Kai, or the hero of a switch chapter)
     <chapter>_choose_0    the question of a choice that is not a quiz (Lyra's two flames)
   The game asks for these files only when ST_VOICED in the story file is true: until then every line of a chapter is silent. */
Object.keys(SCENES).forEach(k => { const src = SCENES[k].from && SCENES[SCENES[k].from]; if (src) out[k] = SCENES[k].lines.map((l, i) => (src.lines[i] && src.lines[i].t === l.t ? null : { w: l.w, t: l.t })); });
Object.keys(STORIES).forEach(id => {
  const ch = STORIES[id];
  if (ch.start) out[id + '_offer'] = [{ w: TOWN_WALK[ch.start.town].people.find(p => p.id === ch.start.person).speaker, t: ch.start.offer }];
  ch.steps.forEach(s => {
    if (s.kind === 'ask') { const x = ch.questions[s.q]; out[s.q + '_q'] = [{ w: s.who, t: x.q }, { w: '', t: x.why }]; out[s.q + '_a'] = x.a.map(t => ({ w: s.by || 'Kai', t })); }
    if (s.kind === 'choose') out[id + '_choose'] = [{ w: s.who, t: s.ask }];
  });
  const idles = []; Object.keys(ch.people || {}).forEach(k => { const p = ch.people[k]; if (p.idle && !idles.some(l => l.t === p.idle)) idles.push({ w: p.speaker, t: p.idle }); });   // <chapter>_idle_<n>: what a person of a place says when clicked and it is not their part
  if (idles.length) out[id + '_idle'] = idles;
});
process.stdout.write(JSON.stringify(out, null, 1));
const groups = Object.keys(out), count = pick => groups.filter(pick).reduce((n, g) => n + out[g].filter(Boolean).length, 0);
const speakers = {}; groups.forEach(g => out[g].forEach(l => { if (l) speakers[l.w || '(storyteller)'] = (speakers[l.w || '(storyteller)'] || 0) + 1; }));
process.stderr.write('Book Two spoken lines: ' + groups.length + ' groups, ' + count(() => true) + ' lines (' + groups.reduce((n, g) => n + out[g].filter(l => !l).length, 0) + ' numbers kept empty).\n' +
  '  story scenes ' + Object.keys(SCENES).length + ' with ' + count(g => !!SCENES[g]) + ' lines; towns ' + Object.keys(TOWN_WALK).length + ' with ' + count(g => /^talk_|town(ask|right|wrong|more|inn|smith)$/.test(g)) + ' fixed lines; ' +
  'questions and lessons ' + count(g => /quiz[qw]_/.test(g)) + '; Kai\'s answers ' + count(g => /^quiza_/.test(g)) + ';\n  side places ' + count(g => /^side_/.test(g)) + '; camps and doors ' + count(g => /^(camp|door)_/.test(g)) +
  '; quests ' + count(g => /^quest_/.test(g)) + '; moments ' + count(g => /^moment_|^ds_noDragon$/.test(g)) + '; bank questions and lessons ' + count(g => /bank[qw]_/.test(g) && !/^tale_/.test(g)) +'; Kai\'s bank answers ' + count(g => /^banka_/.test(g)) + '; dragon and relics ' + count(g => g === 'dragon' || g === 'relic') +
  ';\n  the storyteller\'s fixed lines ' + count(g => g === 'say') + '; hunt boards ' + count(g => /^hunt(board$|_)/.test(g)) + '; dragon training ' + count(g => g === 'dt') + '; bank questions and lessons told by the storyteller ' + count(g => /^tale_bank/.test(g)) + '.\n  ' + Object.keys(speakers).length + ' speakers: ' +
  Object.keys(speakers).sort((a, b) => speakers[b] - speakers[a]).map(k => k + ' ' + speakers[k]).join(', ') + '\n');
/* the hero stories by themselves */
{ const mine = groups.filter(g => /^(su|vg)_/.test(g)), who = {}; mine.forEach(g => out[g].forEach(l => { if (l) who[l.w || '(storyteller)'] = (who[l.w || '(storyteller)'] || 0) + 1; }));
  process.stderr.write('Hero stories of Book Two: ' + mine.length + ' groups, ' + mine.reduce((n, g) => n + out[g].filter(Boolean).length, 0) + ' lines. Speakers: ' + Object.keys(who).sort((a, b) => who[b] - who[a]).map(k => k + ' ' + who[k]).join(', ') + '\n'); }
