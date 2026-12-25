/* Plays, at high speed, every part of Book Two that the story robot (playtest.js) does not reach, for all four lands:
   sailing there on the ship and the arrival scene, the land's story moments (land 2: the forged order and the stranger,
   each with a right and a wrong answer; land 4: the gate Echo, a wrong pick first), every townsperson (talk, inn, smith,
   each question giver with a right and a wrong answer, and the question bank when the land's own questions are solved),
   every side place, every quest, every hunt, the smith forging the land's boots and kits from its two materials, the five
   runes, the dragon at each stage, the team and the reserve (SWAP, a fallen hero replaced, Kai in reserve), each dungeon
   end to end, each Shadow Lord, the return of the sun, the hidden caches, and what a save keeps.
   Once, at the start: a party with no dragon is given one on arrival; the dragon's training skill changes its breath.
   At the end: the Book Two ending, the save list, and the hidden super boss after the four hunts. Fights are real, on AUTO.
   Part 12: the hero stories, each chapter from its start to its end (see storyPart): Suri's with the party; Vega's as the
   switch chapter, with the leave on the Rim Road, the time he is away and the return at the Hollow Throne; a lost fight,
   wrong answers, a save and reload in the middle, the evolution scene; and the same for a game already past the King.
   Load this file in the game page (after tools/layoutcheck.js, so the new screens are measured too), then run:  checkAll(40)
   It returns one line per part: ok or what went wrong. */
async function checkAll(speed) {
  const K = speed || 40, realNow = performance.now.bind(performance), realTimeout = window.setTimeout.bind(window);
  performance.now = () => realNow() * K;
  window.setTimeout = (fn, ms, ...rest) => realTimeout(fn, (ms || 0) / K, ...rest);
  const sleep = ms => new Promise(r => realTimeout(r, ms));
  const out = {}, errors = []; let lostFights = 0, wonFights = 0;
  window.addEventListener('error', e => errors.push(String(e.message)));
  /* drive the game until done() is true: speak through scenes, pick a reply with choose(texts), fight on AUTO */
  const drive = async (done, choose, limit) => {
    for (let n = 0; n < (limit || 4000); n++) {
      await sleep(25);
      if (done()) return true;
      if (mode === 'story' && story) {
        const p = story.lines[story.i].pick;
        if (p) { const k = choose ? choose(p.map(x => x.t), story.lines[story.i].t) : 0; storyPick(k < 0 ? 0 : k); } else { storyNext(); storyNext(); }
        continue;
      }
      if (mode === 'battle') {
        if (!auto) toggleAuto();
        if (!ended) continue;
        const defeat = $('over').textContent.includes('DEFEAT'); if (defeat) lostFights++; else wonFights++;
        const b = [...$('over').querySelectorAll('button')]; (defeat ? b[b.length - 1] : b[0]).click(); continue;
      }
      if (mode === 'dungeon') { dungeonAuto(); continue; }
      if (modalOpen()) closeModal();
    }
    return false;
  };
  const strong = () => { G.party.forEach(m => { const st = statsFor(G, m); m.hp = st.hp; m.mp = st.mp; }); Object.keys(ITEMS).forEach(k => { G.items[k] = ITEMS[k].max; }); };
  const person = (town, pid) => TOWN_WALK[town].people.find(p => p.id === pid);
  const everyQ = () => Object.values(QUIZ).concat(Object.values(typeof QUIZ_B2 !== 'undefined' ? QUIZ_B2 : {}));
  /* which of the answers on screen is the right one. ask = the question as it is shown: two questions may offer the same four answers */
  const rightOf = (texts, ask) => { let hit = -1; for (const list of everyQ()) for (const q of list) if (texts.includes(q.a[0]) && q.a.every(a => texts.includes(a))) { if (q.q === ask) return texts.indexOf(q.a[0]); if (hit < 0) hit = texts.indexOf(q.a[0]); } return hit; };
  const wrongOf = (texts, ask) => { const r = rightOf(texts, ask); return r < 0 ? -1 : (r + 1) % texts.length; };
  const pickText = word => (texts, ask) => { const r = rightOf(texts, ask); return r >= 0 ? r : Math.max(0, texts.findIndex(t => t.includes(word))); };
  const wrongOnce = () => { let n = 0; return (texts, ask) => (rightOf(texts, ask) < 0 ? 0 : n++ === 0 ? wrongOf(texts, ask) : rightOf(texts, ask)); };   // a wrong answer to the first question, right ones after it
  const askText = () => story.lines[story.i].t;
  const waitTurn = async () => { for (let i = 0; i < 600; i++) { if (active && active.hero && !busy && !ended) return true; await sleep(20); } return false; };
  const joinedBefore = L => [].concat(...LANDS.filter(x => x.chapter < L.chapter).map(x => (x.joins || []).map(j => j.hero)));
  /* a party of the level this land is played at, with everything before this land done */
  const partyFor = (L, arrived) => {
    G = trialState(L.rush && L.rush.lvl || 22, 4, ['kai', 'lyra', 'ren'].concat(joinedBefore(L)));
    LANDS.filter(x => x.chapter < L.chapter).forEach(x => { x.flags.forEach(f => { G.flags[f] = true; }); PATH.forEach(id => { if (NODES[id].chapter === x.chapter && NODES[id].type === 'field') G.clears[id] = 3; }); });
    const before = LANDS.filter(x => x.chapter < L.chapter).pop(); G.node = G.town = arrived ? L.town : before ? before.town : L.town; G.gil = 9000;
    G.dragon = { stage: 2, fed: 12, wins: 5, food: { Water: 3 } }; strong();
    Object.keys(STORIES).forEach(k => { if (STORIES[k].leaveAt) ['_open', '_done', '_back'].forEach(x => { G.flags[k + x] = true; }); });   // a hero who leaves by himself on the road (Vega) has his own part, 12: here his story is told already
  };
  try {
    /* A. a party that comes over from Book One with no dragon is given a young one after the arrival scene */
    {
      G = trialState(18, 4, ['kai', 'lyra', 'ren']); G.dragon = null; G.flags.from1 = true; G.node = G.town = homeTown(); enterNode(G.node);
      const lines = story ? story.lines.map(l => l.t).join(' ') : '';
      await drive(() => mode === 'town' && !story, null, 2000);
      out['dragon given'] = G.flags.ds_arrive && G.dragon && G.dragon.stage === 1 && lines.includes('followed us') ? 'ok: no dragon on arrival, so a ' + DRAGON.names[G.dragon.stage].toLowerCase() + ' that followed the ship joins after the arrival scene' : 'FAILED';
      G.dragon = { stage: 2, fed: 12, wins: 5, food: {} }; delete G.flags.ds_arrive; G.node = G.town = homeTown(); enterNode(G.node);
      const kept = story && story.lines[story.lines.length - 1].t.includes('Your dragon can stay'); await drive(() => mode === 'town' && !story, null, 2000);
      out['dragon kept'] = kept && G.dragon.stage === 2 ? 'ok: a party that has a dragon keeps it, and no second one arrives' : 'FAILED';
    }
    /* B. the dragon's training skill in battle: the same breath at skill 0 and at skill 100 */
    {
      const breath = async skill => {
        G = trialState(22, 4, ['kai', 'lyra', 'ren']); G.dragon = { stage: 2, fed: 12, wins: 5, food: { Water: 3 }, skill }; strong(); if (auto) toggleAuto();
        startBattle({ foes: ['ds_husk'], bg: 'ds_dunes', state: G, canRun: true, noReward: true }); const f = units.find(u => !u.hero); f.hp = f.max = 5000000; f.atk = 1;
        await waitTurn(); active.ki = 3; doSummon(); const turns = dragonOut() ? dragonOut().left : 0, seen = []; let last = turns, gone = false; await sleep(30);
        for (let i = 0; i < 4000 && !gone; i++) { if (B.breath && dragonOut() && dragonOut().left !== last) { last = dragonOut().left; seen.push(B.breath); } if (active && active.hero && !busy) doGuard(); if (!dragonOut()) gone = true; await sleep(15); }
        const hits = Math.max(seen.length, 1); leaveBattle();
        return { turns, each: Math.round(seen.reduce((a, b) => a + b, 0) / hits), n: seen.length };
      };
      const a = await breath(0), b = await breath(39), c = await breath(100), ratio = c.each / a.each;
      out['dragon skill in battle'] = a.turns === 3 && b.turns === 3 && c.turns === 4 && ratio > 1.3 && ratio < 1.7 ? 'ok: skill 0, a breath does ' + a.each + ' and the dragon stays ' + a.turns + ' turns; skill 100, a breath does ' + c.each + ' (' + ratio.toFixed(2) + ' times) and it stays ' + c.turns + ' turns; skill 39 still ' + b.turns + ' turns'
        : 'FAILED ' + JSON.stringify([a, b, c]);
      G.dragon.skill = 60; showShip(); await sleep(60); const ship = $('modalBody').textContent; closeModal(); showParty(); await sleep(60); const party = $('modalBody').textContent; closeModal();
      out['dragon skill shown'] = ship.includes('Dragon skill: 60 of 100') && party.includes('Dragon skill: 60 of 100') ? 'ok: "Dragon skill: 60 of 100" is on the ship and on the Party screen' : 'FAILED';
    }

    for (const L of LANDS) {
      const tag = L.id + ' ', town = L.town, places = PATH.filter(id => NODES[id].chapter === L.chapter), roads = places.filter(id => NODES[id].type === 'field'), bossPlace = places.find(id => NODES[id].type === 'boss'), bossFlag = NODES[bossPlace].boss, n = LANDS.indexOf(L);
      /* 0. sailing there: the land is shut until the sun of the land before it is back; then "Sail to ..." on the ship, and the arrival scene */
      if (n > 0) {
        const before = LANDS[n - 1]; partyFor(L, false); delete G.flags[before.sunFlag];
        showTown(before.town); await sleep(80); showShip(); await sleep(60);
        const btn = () => [...$('modalBody').querySelectorAll('.shipBtns button')].find(b => b.textContent.includes(L.name.replace(/^The /, '')));
        const shut = btn() && btn().disabled && btn().textContent.includes('Not yet'); closeModal();
        G.flags[before.sunFlag] = true; showShip(); await sleep(60); const b = btn(), open = b && !b.disabled && b.textContent.startsWith('Sail to'); let seen = '';
        if (open) b.click(); await sleep(60); if (mode === 'story' && story) seen = story.id || (story.lines[0] && story.lines[0].t.slice(0, 30));
        await drive(() => mode === 'town' && !story && G.town === town, wrongOnce(), 3000);
        const back = (showShip(), await sleep(60), [...$('modalBody').querySelectorAll('.shipBtns button')].find(x => x.textContent.includes(before.name.replace(/^The /, '')))), canBack = back && !back.disabled; closeModal();
        out[tag + 'sailing'] = shut && open && G.node === town && G.flags[L.arrive.flag] && seen === L.arrive.scene && canBack ? 'ok: shut until ' + before.sunFlag + ', then "Sail to ' + L.name.replace(/^The /, 'the ') + '" plays ' + seen + ' and lands in ' + NODES[town].name + '; sailing back to ' + before.name + ' is open'
          : 'FAILED shut ' + shut + ' open ' + open + ' scene ' + seen + ' node ' + G.node + ' back ' + canBack;
      } else {
        G = freshState(); G.node = G.town = town; enterNode(town); const seen = story && story.id; await drive(() => mode === 'town' && !story, null, 2000);
        out[tag + 'arrival'] = seen === L.arrive.scene && G.flags[L.arrive.flag] ? 'ok: a new game opens with ' + seen + ' and lands in ' + NODES[town].name : 'FAILED';
      }
      /* 0b. the story moments of this land */
      if (L.id === 'ic') {
        for (const [name, place, flag, wrong] of [['forged order, checked', 'ic_rivet', 'ic_forged', false], ['forged order, obeyed', 'ic_rivet', 'ic_forged', true], ['stranger, refused', 'ic_keep', 'ic_stranger', false], ['stranger, told', 'ic_keep', 'ic_stranger', true]]) {
          partyFor(L, true); G.flags.ic_brasswick = true; G.clears.ic_rivet = place === 'ic_keep' ? 3 : 0; G.clears.ic_foundry = place === 'ic_keep' ? 3 : 0; if (place === 'ic_keep') G.flags.ic_forged = true;
          const gil = G.gil, won = wonFights, need = place === 'ic_keep' ? 'dungeon' : 'field'; showMap(); await sleep(60); enterNode(place); const scene = story && story.id;
          await drive(() => mode === need && !story, wrong ? wrongOf : rightOf, 6000);
          const fought = wonFights - won, ok = G.flags[flag] && mode === need && (wrong ? fought === 1 && G.gil === gil + ENEMIES.ic_courier.gil * (place === 'ic_keep' ? 2 : 2) + (place === 'ic_keep' ? ENEMIES.ic_kite.gil : 0) : fought === 0 && G.gil > gil);
          out[tag + 'moment: ' + name] = ok ? 'ok: ' + (place === 'ic_rivet' ? 'scene ' + scene + ', then ' : '') + (wrong ? 'the wrong answer brought a fight, and the story went on after it' : 'the right answer was paid ' + (G.gil - gil) + ' Sol, no fight') + '; flag ' + flag + ' set, on to the ' + (need === 'field' ? 'Rivet Road' : 'Clock Keep')
            : 'FAILED flag ' + !!G.flags[flag] + ' mode ' + mode + ' fights ' + fought + ' gil ' + (G.gil - gil);
          if (mode === 'dungeon') leaveDungeon();
        }
        partyFor(L, true); G.flags.ic_brasswick = true; showMap(); await sleep(60); enterNode('ic_rivet'); await sleep(60); storySkip(); await sleep(60); if (mode === 'story') storySkip(); await sleep(60);
        out[tag + 'moment: skipped'] = !G.flags.ic_forged && mode === 'map' ? 'ok: a skipped moment is not done; it is asked again next time' : 'FAILED mode ' + mode;
      }
      if (L.id === 'cn') {
        partyFor(L, false); G.flags.jg_sun = true; let wrongSeen = false, asked = 0;
        sailTo(L.chapter); await drive(() => { if (mode === 'story' && story && story.lines.some(l => l.t.startsWith('I have learned. Now I am even more sure'))) wrongSeen = true; return mode === 'town' && !story; },
          (texts, ask) => { asked++; return asked === 1 ? wrongOf(texts, ask) : rightOf(texts, ask); }, 4000);
        out[tag + 'moment: the gate Echo'] = wrongSeen && asked === 2 && G.flags.cn_gate && G.flags.cn_arrive && isOpen('cn_rimroad') ? 'ok: a one-sided pick made the Echo more sure and the question came again; the fair pick opened the gate (flag cn_gate), and the Rim Road' : 'FAILED wrong ' + wrongSeen + ' asked ' + asked + ' gate ' + !!G.flags.cn_gate;
        delete G.flags.cn_gate; showMap(); await sleep(60); const shutRoad = !isOpen('cn_rimroad'); enterNode('cn_highmesa'); await sleep(60); const again = mode === 'story'; storySkip(); await sleep(60);
        out[tag + 'moment: gate skipped'] = shutRoad && again && mode === 'map' && !G.flags.cn_gate ? 'ok: until the Echo is taught the town stays shut and the Rim Road is closed' : 'FAILED';
      }

      /* a party that has cleared both roads of this land and stands before its Shadow Lord */
      partyFor(L, true); G.flags[L.arrive.flag] = true; (L.testFlags || []).forEach(f => { G.flags[f] = true; }); roads.forEach(id => { G.clears[id] = 3; }); G.node = roads[roads.length - 1];
      /* 1. whoever joins on a road of this land joins, at Kai's level */
      for (const j of L.joins || []) {
        const was = G.party.length; showField(j.after); await drive(() => mode === 'field', null);
        const m = G.party.find(p => p.id === j.hero), said = $('toast').textContent, fights = teamOf(G).includes(j.hero);
        out[tag + 'join ' + j.hero] = m && G.flags[j.flag] && m.lvl === lead().lvl && m.hp > 0 && !fights && said.includes('waits in reserve') ? 'ok, level ' + m.lvl + ', ' + gearName(j.hero, 'w') + ', party of ' + was + ' is now ' + G.party.length + ': team ' + teamOf(G).join(' ') + ', reserve ' + G.party.filter(p => !teamOf(G).includes(p.id)).map(p => p.id).join(' ') + '; toast: "' + said + '"' : 'DID NOT JOIN';
        /* with a free place among the fighting three, the new hero fights at once */
        const keep = JSON.stringify(G); G.party = G.party.filter(p => p.id === 'kai' || p.id === 'lyra'); delete G.team; delete G.flags[j.flag];
        showField(j.after); await drive(() => mode === 'field', null); const said2 = $('toast').textContent;
        out[tag + 'join ' + j.hero + ' with a free place'] = teamOf(G).includes(j.hero) && said2.includes('joins the fighting three') ? 'ok: with two heroes, ' + j.hero + ' takes the third place; toast: "' + said2 + '"' : 'FAILED';
        G = JSON.parse(keep);
      }
      strong();

      /* 2. every townsperson talks; each question giver asks, pays for a right answer and handles a wrong one */
      for (const p of TOWN_WALK[town].people) {
        showTown(town); await sleep(80);
        if (p.role === 'quiz') {
          let gil = G.gil, missed = Object.keys(G.quiz.missed).length; townRole(town, p.id);
          const asked = await drive(() => mode === 'story' && story && !!story.lines[story.i].pick, null, 400), texts = asked ? story.lines[story.i].pick.map(x => x.t) : [], own = quizNow && !quizNow.bank && quizPool(town, p.topic).includes(quizNow.i);
          if (asked) storyPick(wrongOf(texts, story.lines[story.i].t)); let said = 0;
          await drive(() => { if (mode === 'story' && story && story.lines[story.i].pick && story.lines[story.i].pick.length === 2) { said = 1; storyPick(1); } return mode === 'town' && said === 1; }, null, 600);
          const wrongOk = asked && G.gil === gil && Object.keys(G.quiz.missed).length === missed + 1;
          showTown(town); await sleep(60); gil = G.gil; townRole(town, p.id); let step = 0;
          await drive(() => { if (mode === 'story' && story && story.lines[story.i].pick) { const t = story.lines[story.i].pick.map(x => x.t); if (t.length === 4) { storyPick(rightOf(t, askText())); step = 1; } else { storyPick(1); step = 2; } } return mode === 'town' && step === 2; }, null, 600);
          const paid = G.gil - gil;
          /* the bank: with every one of the land's own questions on this subject solved, the same person asks from the bank, at this land's levels, never one already solved */
          const keepQ = JSON.stringify(G.quiz); quizPool(town, p.topic).forEach(i => { G.quiz.done[quizId(p.topic, i)] = true; });
          const levels = BANK_LEVELS[L.chapter], seenBank = []; let bankOk = true, bankPaid = 0;
          for (let r = 0; r < 14 && bankOk; r++) {
            showTown(town); await sleep(40); const g0 = G.gil; townRole(town, p.id); let st2 = 0;
            await drive(() => { if (mode === 'story' && story && story.lines[story.i].pick) { const t = story.lines[story.i].pick.map(x => x.t); if (t.length === 4) { storyPick(rightOf(t, askText())); st2 = 1; } else { storyPick(1); st2 = 2; } } return mode === 'town' && st2 === 2; }, null, 600);
            const q = quizNow; if (!q || !q.bank || seenBank.includes(q.i) || q.x.level !== levels[r < 12 ? 0 : Math.min(1, levels.length - 1)] && levels.length > 1 && r >= 12 || (r < 12 && q.x.level !== levels[0]) || G.gil <= g0 || !G.quiz.done[q.key]) bankOk = false; else { seenBank.push(q.i); bankPaid = G.gil - g0; }
          }
          const lvlText = levels.length > 1 ? '12 ' + levels[0] + ' then ' + levels[1] : '12 ' + levels[0] + (seenBank.length > 12 ? ', then the next level' : '');
          const cs = cleanState({ state: JSON.parse(JSON.stringify(G)) }), kept = cs && seenBank.every(i => cs.quiz.done[bankId(p.topic, i)]);
          G.quiz = JSON.parse(keepQ);
          out[tag + 'person ' + p.id] = wrongOk && paid > 0 && own ? 'ok: asks its own land\'s ' + p.topic + ' question, a wrong answer costs nothing, a right one paid ' + paid + ' Sol' : 'FAILED asked ' + asked + ' own ' + own + ' wrong ' + wrongOk + ' paid ' + paid;
          out[tag + 'person ' + p.id + ', bank'] = bankOk && kept ? 'ok: own questions solved, so 14 bank questions on ' + p.topic + ' were asked (' + lvlText + '), none twice, each paid ' + bankPaid + ' Sol, kept in the save as ' + bankId(p.topic, seenBank[0]) + ' and so on' : 'FAILED after ' + seenBank.length + ' bank questions, kept ' + kept;
        } else if (p.role === 'talk') {
          const seen = []; const flags0 = Object.assign({}, G.flags);
          for (let i = 0; i < TALK[town].length; i++) { townRole(town, p.id); await sleep(40); if (mode === 'story' && story) seen.push(story.lines[0].t); await drive(() => mode === 'town', null, 300); }
          out[tag + 'person ' + p.id] = seen.length === TALK[town].length && seen[0] === TALK[town][talkIndex(town)].split(': ')[1] ? 'ok, says line ' + talkIndex(town) + ': "' + seen[0].slice(0, 40) + '..."' : 'FAILED'; G.flags = flags0;
        } else if (p.role === 'inn') {
          G.party[0].hp = 1; const gil = G.gil; townRole(town, p.id);
          await drive(() => mode === 'town' && G.party[0].hp > 1, texts => texts.findIndex(t => t.startsWith('Yes')), 600);
          out[tag + 'person ' + p.id] = G.party[0].hp > 1 && G.gil === gil - NODES[town].inn ? 'ok, a night for ' + NODES[town].inn + ' Sol heals the party' : 'FAILED';
        } else if (p.role === 'smith') {
          townRole(town, p.id); await drive(() => modalOpen() || mode === 'town', texts => texts.findIndex(t => t.startsWith('Show me')), 600);
          const ok = modalOpen() && $('modalBody').textContent.includes('Forge weapons') && $('modalBody').textContent.includes('Forge boots and kits') && !$('modalBody').textContent.includes('undefined'); closeModal();
          out[tag + 'person ' + p.id] = ok ? 'ok, the forge and shop open for ' + G.party.length + ' heroes' : 'FAILED';
        } else if (p.role === 'hunts') {
          townRole(town, p.id); await sleep(60); const ok = mode === 'story'; await drive(() => mode === 'town', texts => texts.findIndex(t => t.startsWith('Leave')), 400);
          out[tag + 'person ' + p.id] = ok ? 'ok, the board can be read' : 'FAILED';
        }
      }
      /* 2b. the smith forges this land's boots and kits from its two materials, and the shop sells them for more */
      {
        const made = [], mats0 = Object.assign({}, G.mats), wear0 = Object.assign({}, G.wear); let ok = true;
        for (const k of Object.keys(L.craft || {})) {
          const r = L.craft[k]; Object.keys(MATS).forEach(m => { G.mats[m] = 0; }); G.wear[k] = 0; G.gil = 20000;
          showTown(town); await sleep(50); showShop(town); await sleep(50);
          const find = () => [...$('modalBody').querySelectorAll('button')].find(b => (b.getAttribute('onclick') || '').includes('craftWear(\'' + town + '\',\'' + k + '\')'));
          const blocked = find() && find().disabled; Object.keys(r.mats).forEach(m => { G.mats[m] = r.mats[m]; }); showShop(town); await sleep(50);
          const b = find(), ready = b && !b.disabled; if (ready) b.click(); await sleep(60);
          const sells = NODES[town].wear.includes(k) && WEAR[k].price > r.fee, mine = Object.keys(r.mats).every(m => m.indexOf(L.id + '_') === 0);
          if (!(blocked && ready && G.wear[k] === 1 && G.gil === 20000 - r.fee && Object.keys(r.mats).every(m => G.mats[m] === 0) && sells && mine)) ok = false;
          made.push(WEAR[k].name + ' (' + Object.keys(r.mats).map(m => r.mats[m] + ' ' + MATS[m]).join(' + ') + ' + ' + r.fee + ' Sol; the shop asks ' + WEAR[k].price + ')');
          const m0 = G.party[0]; equipPiece(m0.id, WEAR[k].slot, k); if (G.gear[m0.id][WEAR[k].slot] !== k) ok = false; equipPiece(m0.id, WEAR[k].slot, ''); closeModal();
        }
        G.mats = mats0; G.wear = wear0; G.gil = 9000;
        out[tag + 'smith forges wear'] = ok && made.length ? 'ok: without the materials the button is off; with them ' + made.join('; ') + ' was forged, paid for and worn' : 'FAILED ' + made.join('; ');
      }

      /* 3. every side place that is open before the Shadow Lord falls */
      const sides = Object.keys(SIDE).filter(k => SIDE[k].region === L.chapter && k !== 'cn_super' && SIDE[k].kind !== 'story'), early = sides.filter(k => sideOpen(k));
      const doSide = async id => { let tries = 0; while (!sideDone(id) && tries++ < 3) { strong(); showMap(); await sleep(60); sideEnter(id); await drive(() => mode === 'map' || mode === 'town', pickText('zzz')); } return sideDone(id) ? 'ok' : 'NOT DONE'; };
      for (const id of early) out[tag + 'side ' + id] = await doSide(id);

      /* 4. every quest: take it, meet its needs, hand it in */
      for (const id of Object.keys(QUESTS).filter(k => QUESTS[k].town === town)) {
        const q = QUESTS[id]; strong();
        if (!questOffered(id)) { out[tag + 'quest ' + id] = 'NOT OFFERED'; continue; }
        showTown(q.town); await sleep(80); questTalk(q.town, person(q.town, q.giver), id, () => showTown(q.town));
        await drive(() => mode === 'town', pickText('I will do it'));
        if (G.q[id] !== 'on') { out[tag + 'quest ' + id] = 'NOT TAKEN'; continue; }
        Object.keys(q.needs.mats || {}).forEach(k => { G.mats[k] = Math.max(G.mats[k] || 0, q.needs.mats[k]); });           // as if dropped by monsters
        Object.keys(q.needs.quiz || {}).forEach(t => { for (let i = 0; i < q.needs.quiz[t]; i++) G.quiz.done[quizId(t, i)] = true; });   // as if answered in town
        const miss = questMissing(id); if (miss.length) { out[tag + 'quest ' + id] = 'STILL MISSING ' + miss.join('; '); continue; }
        const end = q.to || { town: q.town, person: q.giver };
        if (questAt(end.town, end.person) !== id) { out[tag + 'quest ' + id] = 'WRONG PERSON'; continue; }
        showTown(end.town); await sleep(80); questTalk(end.town, person(end.town, end.person), id, () => showTown(end.town));
        await drive(() => mode === 'town' && G.q[id] === 'done', null);
        out[tag + 'quest ' + id] = G.q[id] === 'done' ? 'ok' : 'NOT FINISHED';
      }

      /* 5. the hunts of this town */
      for (const id of Object.keys(HUNTS).filter(k => HUNTS[k].town === town)) {
        const h = HUNTS[id]; let tries = 0;
        if (!huntOpen(id)) { out[tag + 'hunt ' + id] = 'NOT POSTED'; continue; }
        while (!G.hunts[id] && tries++ < 4) { strong(); showTown(h.town); await sleep(80); huntPost(h.town, person(h.town, 'board'), id); await drive(() => mode === 'town' || mode === 'map', pickText('Take the hunt'), 9000); }
        out[tag + 'hunt ' + id] = G.hunts[id] ? 'ok after ' + tries + ' tr' + (tries === 1 ? 'y' : 'ies') : 'NOT BEATEN';
      }

      /* 6. the team and the reserve */
      if (G.party.length > 3) {
        const road = roads[0], foe = NODES[road].hunt[0], waiting = () => G.party.map(m => m.id).filter(id => !teamOf(G).includes(id));
        strong(); G.team = null; const inId = waiting()[0], outId = teamOf(G)[0];
        showParty(); await sleep(60); const tags = [...document.querySelectorAll('#modal .tag')].map(t => t.textContent), nF = tags.filter(t => t === 'FIGHTS').length, nR = tags.filter(t => t === 'RESERVE').length;
        const btn = [...document.querySelectorAll('#modal td.swapRow button')].find(b => b.getAttribute('onclick').includes('\'' + inId + '\',\'' + outId + '\'')); if (btn) btn.click(); await sleep(60); closeModal();
        out[tag + 'party screen swap'] = btn && nF === 3 && nR === G.party.length - 3 && teamOf(G).includes(inId) && waiting().includes(outId) ? 'ok: the Party screen shows ' + nF + ' fighting and ' + nR + ' in reserve; one click put ' + inId + ' in the team and ' + outId + ' in reserve' : 'FAILED';
        G.team = ['kai', 'lyra', 'ren']; strong(); if (auto) toggleAuto();              // by hand: AUTO would act first
        startBattle({ foes: [foe], bg: NODES[road].bg, state: G, canRun: true, noReward: true }); const f = units.find(u => !u.hero); f.hp = f.max = 5000000; f.atk = 1;
        await waitTurn(); const was = active.id, res = bench[0].id; openMenu('swap'); await sleep(40);
        const row = [...$('menu').querySelectorAll('.row')].find(r => r.textContent.startsWith(bench[0].name)); if (row) row.click(); await sleep(60);
        out[tag + 'battle SWAP'] = row && active.id === res && heroes().some(h => h.id === res) && bench.some(b => b.id === was) ? 'ok: ' + was + ' stepped back, ' + res + ' stepped in and acts at once' : 'FAILED';
        const victim = heroes().find(h => h !== active), standby = bench.find(b => b.hp > 0); victim.hp = 0; doGuard();
        for (let i = 0; i < 200 && !heroes().some(h => h.id === standby.id); i++) await sleep(20);
        out[tag + 'fallen hero replaced'] = heroes().some(h => h.id === standby.id) && bench.some(b => b.id === victim.id) && heroes().length === 3 ? 'ok: ' + victim.id + ' fell, ' + standby.id + ' stepped in' : 'FAILED';
        leaveBattle(); strong(); G.team = G.party.map(m => m.id).filter(id => id !== 'kai').slice(0, 3);
        startBattle({ foes: [foe], bg: NODES[road].bg, state: G, canRun: true, noReward: true }); const noKai = !heroes().some(h => h.id === 'kai') && bench.some(b => b.id === 'kai');
        const won = await drive(() => ended, null, 6000); out[tag + 'Kai in reserve'] = noKai && won && $('over').textContent.includes('VICTORY') ? 'ok: the other three won a fight' : 'FAILED';
        leaveBattle(); G.team = ['kai', 'lyra', 'ren']; showMap();
      }

      /* 7. all five runes: the price is taken, the numbers move, the two battle runes act */
      for (const k of Object.keys(RUNES)) {
        const r = RUNES[k], m = G.party[0]; Object.keys(r.cost).forEach(x => { G.mats[x] = r.cost[x]; }); G.gear.kai.r = null;
        const a = sheet(m); showTown(town); await sleep(60); setRune(town, 'kai', k); await sleep(60); closeModal(); const b = sheet(m);
        const paid = Object.keys(r.cost).every(x => G.mats[x] === 0), moved = !r.mods || Object.keys(r.mods).every(s => b[s] > a[s]);
        out[tag + 'rune ' + k] = G.gear.kai.r === k && paid && moved ? 'ok' : 'FAILED set ' + (G.gear.kai.r === k) + ' paid ' + paid + ' numbers ' + moved;
      }

      /* 8. the dragon at each stage: summoned, breathes three times, flies off */
      for (const stage of [1, 2, 3]) {
        strong(); G.dragon = { stage, fed: 0, wins: 5, food: { Water: 3 } }; if (auto) toggleAuto();
        startBattle({ foes: [NODES[roads[0]].hunt[0]], bg: NODES[roads[0]].bg, state: G, canRun: true, noReward: true }); const f = units.find(u => !u.hero); f.hp = f.max = 5000000; f.atk = 1;
        await waitTurn(); active.ki = 3; doSummon(); await sleep(60); const seen = !!dragonOut(), hp0 = f.hp; let gone = false;
        for (let i = 0; i < 3000 && !gone; i++) { if (active && active.hero && !busy) doGuard(); if (!dragonOut() && seen) gone = true; await sleep(20); }
        out[tag + 'dragon stage ' + stage] = seen && gone && hp0 - f.hp > 0 ? 'ok, three breaths did ' + Math.round(hp0 - f.hp) + ' damage, then it flew off' : 'FAILED seen ' + seen + ' gone ' + gone;
        leaveBattle();
      }
      showTown(town); await sleep(50); showShip(); await sleep(60); const shipOk = $('modalBody').textContent.includes('Train the dragon') && $('modalBody').textContent.includes('Dragon skill') && $('modalBody').querySelectorAll('.shipBtns:not(.books) button').length === 1 + LANDS.length;   // the voyages to the other books are not counted
      showDragonTraining(); await sleep(60); out[tag + 'the ship'] = shipOk && $('modalBody').textContent.length > 100 ? 'ok: Train the dragon opens the lessons; the four lands are listed' : 'FAILED'; closeModal();
      /* the whole-world map: a marker for each land, the land the party is in opens its own map, another open land begins a voyage */
      {
        showMap(); showWorld(); await sleep(60); const ms = [...$('screen').querySelectorAll('.node.region')], names = ms.map(m => m.textContent), seenWorld = mapWorld;
        const other = LANDS.find(l => l.chapter !== regionOf(G.node) && isOpen(l.town)); worldSail(regionOf(G.node)); const backOk = mode === 'map' && !mapWorld && !!$('screen').querySelector('.walkbtns button');
        let voyage = true; if (other) { showWorld(); worldSail(other.chapter); voyage = mode === 'voyage'; showMap(); }
        out[tag + 'the world map'] = seenWorld && LANDS.every(l => names.some(n => n.includes(l.name))) && backOk && voyage ? 'ok: ' + ms.length + ' markers; this land opens its own map' + (other ? '; ' + other.name + ' begins a voyage' : '') : 'FAILED ' + names.join(' | ') + ' back ' + backOk + ' voyage ' + voyage;
        showTown(town); await sleep(50);
      }

      /* 9. the dungeon end to end, the Shadow Lord, and the sun */
      strong(); G.dg = {}; showMap(); await sleep(60); enterNode(bossPlace);
      for (let i = 0; i < 200 && mode !== 'dungeon' && mode !== 'boss'; i++) await sleep(25);
      if (mode === 'dungeon') {
        const okRun = await drive(() => { if (mode === 'dungeon') strong(); return !!(G.dg[bossPlace] && G.dg[bossPlace].open) && mode === 'boss'; }, pickText('zzz'), 12000);
        out[tag + 'dungeon'] = okRun ? 'ok, ' + DUNGEONS[bossPlace].rooms.length + ' rooms, door opened' : 'NOT FINISHED (room ' + (G.dg[bossPlace] ? G.dg[bossPlace].room : '?') + ', mode ' + mode + ')';
      } else out[tag + 'dungeon'] = 'SKIPPED: no 3D in this browser, the boss place opens directly';
      let tries = 0; const form = G.form;
      while (!G.flags[bossFlag] && tries++ < 5) { strong(); enterNode(bossPlace); await sleep(80); if (mode !== 'boss') { showBoss(bossPlace); await sleep(40); } bossFight(bossPlace); await drive(() => (mode === 'boss' || mode === 'town') && !story, null, 12000); if (!G.flags[bossFlag]) G.party.forEach(m => { m.lvl += 1; }); }
      out[tag + 'Shadow Lord'] = G.flags[bossFlag] ? 'ok, ' + ENEMIES[bossFlag].name + ' beaten after ' + tries + ' tr' + (tries === 1 ? 'y' : 'ies') + ' at level ' + lead().lvl : 'NOT BEATEN';
      G.party[0].hp = 1; showBoss(bossPlace); await sleep(60); const b = $('screen').querySelector('.side button.primary'), last = L === LANDS[LANDS.length - 1]; let endSeen = false; if (b) b.click();
      await drive(() => { if (mode === 'story' && story && story.id === 'cn_ending') endSeen = true; return mode === 'boss' && modalOpen(); }, null, 3000); const box = $('modalBody').textContent; closeModal();
      out[tag + 'sun returns'] = G.flags[L.sunFlag] && G.form === form && G.party[0].hp > 1 && box.includes(last ? 'Book Two complete' : 'saved') ? 'ok: flag ' + L.sunFlag + ' set, party healed, Kai\'s form unchanged (' + G.form + ')' : 'FAILED';
      if (last) {
        const p = parseSave(saveText());
        out['Book Two ending'] = endSeen && G.flags.done && G.flags.cn_done && box.includes('The story goes on in Book Three, The Sixth Element.') && (box.includes('This save will carry over') || (box.includes('go on with you') && box.includes('Continue in Book Three'))) && p && describe(p).startsWith('Book Two complete')
          ? 'ok: the ending scene cn_ending played; flags done and cn_done set; the box says: "' + box.slice(0, 150).replace(/\s+/g, ' ') + '..."; the save list says "' + describe(p).split('<br>')[0] + '"' : 'FAILED end ' + endSeen + ' done ' + !!G.flags.done + ' box ' + box.slice(0, 200);
      }

      /* 10. what opens only afterwards: the hidden cache */
      for (const id of sides.filter(k => !early.includes(k))) out[tag + 'side ' + id + ' (hidden)'] = sideOpen(id) ? await doSide(id) : 'NOT OPEN';
      out[tag + 'next'] = objective()[1];
      const c = cleanState({ state: JSON.parse(JSON.stringify(G)) });
      out[tag + 'save keeps it all'] = c && Object.keys(QUESTS).filter(k => QUESTS[k].town === town).every(id => c.q[id] === 'done') && Object.keys(HUNTS).filter(k => HUNTS[k].town === town).every(id => c.hunts[id]) && sides.every(id => c.flags['side_' + id]) &&
        L.flags.every(f => !G.flags[f] || c.flags[f]) && !!c.flags.done === !!G.flags.done && c.party.length === G.party.length && JSON.stringify(c.team) === JSON.stringify(G.team) && c.node === G.node && Object.keys(G.mats).every(k => (c.mats[k] || 0) === (G.mats[k] || 0)) && c.dragon.stage === 3 ? 'ok' : 'FAILED';

      /* 11. the hidden super boss: only after the book is finished AND all four hunts are done */
      if (last) {
        const hunts = Object.keys(HUNTS); G.hunts = {}; const noHunts = !sideOpen('cn_super'), text1 = objective()[1];
        hunts.slice(0, 3).forEach(id => { G.hunts[id] = true; }); const three = !sideOpen('cn_super'); hunts.forEach(id => { G.hunts[id] = true; });
        const keepDone = G.flags.done; delete G.flags.cn_done; const notEnded = !sideOpen('cn_super'); G.flags.cn_done = true; G.flags.done = keepDone;
        const open = sideOpen('cn_super'), text2 = objective()[1]; showMap(); await sleep(80); const onMap = [...document.querySelectorAll('#screen .node.spot span')].some(s => s.textContent.includes('Sunless Crater'));
        let t2 = 0; while (!sideDone('cn_super') && t2++ < 6) { strong(); showMap(); await sleep(60); sideEnter('cn_super'); await drive(() => mode === 'map' || mode === 'town', null, 20000); if (!sideDone('cn_super')) G.party.forEach(m => { m.lvl += 2; }); }
        out['super boss'] = hunts.length === 4 && noHunts && three && notEnded && open && onMap && sideDone('cn_super') && G.wear.cn_fourcrest === 1
          ? 'ok: hidden with 0 or 3 of the 4 hunts done ("' + text1 + '") and before the ending; with all four it is on the map ("' + text2 + '"); ' + ENEMIES.cn_super.name + ' beaten after ' + t2 + ' tr' + (t2 === 1 ? 'y' : 'ies') + ' at level ' + lead().lvl + '; prize ' + WEAR.cn_fourcrest.name + '; then: "' + objective()[1] + '"'
          : 'FAILED hunts ' + hunts.length + ' hidden ' + noHunts + three + notEnded + ' open ' + open + ' on map ' + onMap + ' done ' + sideDone('cn_super');
      }
    }
    /* ---------- THE HERO STORIES (the same text in the checkall.js of both books) ----------
       storyPart(id, make, more) plays one chapter from its start to its end as a child would meet it: the townsperson's
       offer ("Not now" first, then yes) or the place where the hero leaves; every question and choice answered wrong once;
       the first fight lost (it must cost nothing, and the next try must be easier); in a switch chapter the top bar, the
       Party screen, no ship, no SUMMON, the companion who acts alone and cannot be hurt or aimed at, and a save and reload
       in the middle; the evolution scene and its numbers; the "Back with Kai" card and the return fight with the finishing
       move ready; then the finishing move itself, the Party screen, the quest log and what a save keeps. */
    const storyPart = async (id, make, more) => {
      const ch = STORIES[id], hero = ch.hero, name = HEROES[hero].name, solo = ch.mode === 'switch', bad = [], need = (ok, what) => { if (!ok) bad.push(what); };
      make(); strong(); G.lost = {}; G.chap = {}; G.evo = Object.assign({}, G.evo); delete G.evo[hero];
      const m = () => G.party.find(p => p.id === hero), bagOf = it => Object.keys(it).reduce((n, k) => n + (it[k] || 0), 0), others = () => G.party.filter(p => p.id !== hero).map(p => p.lvl + ':' + p.xp).join();
      const before = { gil: G.gil, node: G.node, town: G.town, ids: G.party.map(p => p.id).join(), others: others(), lvl: m().lvl };
      const seen = { wrong: 0, lost: 0, lostCost: '', cards: [], bar: '', soloParty: '', ways: -1, reload: null, cardReload: null, evolveLine: false, mate: '', mateBad: '', mateActed: false, summon: false, od: false, backOthers: null, backPlace: null, retTeam: '', retOd: false, easier: null, said: {}, hp0: 0 };
      let lose = 1, declined = false, reloadAt = solo ? 2 : -1, tok = -1, lostHp = 0; const wrongQ = {};
      const run = async (done, limit) => {
        for (let n = 0; n < (limit || 9000); n++) {
          await sleep(25);
          if (done()) return true;
          if (mode === 'story' && story) {
            const l = story.lines[story.i]; if (/ evolved: /.test(l.t)) seen.evolveLine = true; (more && more.probes || []).forEach(p => { if (l.t.includes(p)) seen.said[p] = true; }); if (seen.idle && l.t === seen.idle) seen.idleHeard = true;
            if (!l.pick) { storyNext(); storyNext(); continue; }
            const texts = l.pick.map(x => x.t); let k = stPick(texts);
            if (k >= 0 && !wrongQ[l.t]) { wrongQ[l.t] = true; seen.wrong++; k = (k + 1) % texts.length; }           // every question and every choice: a wrong reply first
            else if (k < 0 && texts.includes('Not now') && !declined) { declined = true; k = texts.indexOf('Not now'); }   // the offer: "Not now" first
            storyPick(k < 0 ? 0 : k); continue;
          }
          if (mode === 'card') {
            const text = $('screen').textContent.trim(); if (seen.cards[seen.cards.length - 1] !== text) { seen.cards.push(text); const p = typeof layoutProblems === 'function' ? layoutProblems() : []; if (p.length) bad.push('card layout: ' + p.join('; ')); }
            if (text.startsWith('Back with Kai')) {
              seen.backOthers = others() === before.others; seen.backPlace = G.node === before.node && G.town === before.town && !G.solo && !!G.gone[hero];
              if (ch.ret.now() && seen.cardReload === null) { G = parseSave(saveText()).state; showMap(); await sleep(60); seen.cardReload = mode === 'story' && !!G.gone[hero]; continue; }   // the game is closed on this card: the next load plays the return
            }
            stCardGo(); continue;
          }
          if (mode === 'chapter') {
            if (stWalk) continue;
            { const p = typeof layoutProblems === 'function' ? layoutProblems() : [], k = 'chapter screen, part ' + ((G.chap[id] || 0) + 1) + ': ' + p.join('; '); if (p.length && !bad.includes(k)) bad.push(k); }
            if (solo && G.solo) {
              seen.bar = $('screen').querySelector('.topbar b').textContent; seen.soloParty = stPartyList().map(p => p.id).join(); seen.ways = Travel.ways().length;
              if ((G.chap[id] || 0) === reloadAt) { reloadAt = -1; G = parseSave(saveText()).state; showMap(); await sleep(60); seen.reload = mode === 'chapter' && !!G.solo && (G.chap[id] || 0) === 2 && $('screen').textContent.includes(ch.steps[2].goal); continue; }   // a save made in the middle, loaded again
            }
            if (stPlaceNow && !seen.place) {                              // a place to walk in: the list instead ("Menu") and back; then the marker is clicked, the hero walks there and the part begins
              const mark = document.querySelector('#screen .node.spot.goal'), hint = $('screen').querySelector('.goalbar'), at = G.chap[id] || 0;
              seen.place = { lead: Town3D.leadKey, mark: !!mark, hint: hint ? hint.textContent : '' };
              stMenu(); await sleep(40); seen.place.menu = !!$('screen').querySelector('.side') && $('screen').textContent.includes('Walk around') && !stPlaceNow; stShow(id); await sleep(40); seen.place.back = !!stPlaceNow;
              document.querySelector('#screen .node.spot.goal').click(); seen.place.ordered = !!Town3D.target && !!stPlaceNow && !!stPlaceNow.going; let moved = false; for (let k = 0; k < 600 && !moved; k++) { await sleep(20); moved = mode !== 'chapter' || (G.chap[id] || 0) !== at; }
              seen.place.began = moved; continue;   // (how far the hero got is not measured: a hidden window draws few frames, and the part then begins by itself)
            }
            { const idler = stPlaceNow && !seen.idle && stPlaceNow.people.find(p => p.id !== stPlaceNow.who && p.idle), body = idler && Town3D.people.find(q => q.id === idler.id);   // someone who is not the person of this part: clicked, they say their own line
              if (body) { seen.idle = idler.idle; stPlaceClick(body, 0, 0); for (let k = 0; k < 600 && mode === 'chapter'; k++) await sleep(20); continue; } }
            stAuto(); continue;
          }
          if (mode === 'battle') {
            if (!auto) toggleAuto();
            if (!ended) {
              const mate = units.find(u => u.ally && u.act), h = U(hero);
              if (mate) { seen.mate = mate.name; if (mate.hp !== 1) seen.mateBad = 'was hurt'; if (mate.turns > 0) seen.mateActed = true; const t0 = target; setTarget(mate.id); if (target === mate) { seen.mateBad = 'can be aimed at'; target = t0; } }
              if (solo && G.solo && [...$('menu').querySelectorAll('.row')].some(r => r.textContent.startsWith('SUMMON'))) seen.summon = true;
              if ($('banner').textContent.includes(EVO[hero].od.toUpperCase())) seen.od = true;
              if (tok !== battleTok) {                                   // a new fight
                tok = battleTok;
                if (B.story && !B.ally && ch.ret && B.foes === ch.ret.foes) { seen.retTeam = heroes().map(u => u.id).join(); seen.retOd = !!h && (h.od >= 100 || seen.od); }
                if (B.story && lostHp) { seen.easier = foes()[0].max < lostHp; lostHp = 0; }
                if (lose > 0 && B.story) { lose--; lostHp = foes()[0].max; seen.hp0 = { gil: G.gil, bag: bagOf(JSON.parse(battleSnap).items) }; units.concat(bench).forEach(u => { if (u.hero) u.hp = Math.min(u.hp, 1); else if (!u.ally) { u.atk = 1e7; u.next = 0; } }); }   // this fight will be lost
              }
              continue;
            }
            const defeat = $('over').textContent.includes('DEFEAT'), b = [...$('over').querySelectorAll('button')]; if (defeat) lostFights++; else wonFights++;
            (defeat ? b[b.length - 1] : b[0]).click();
            if (defeat) { seen.lost++; await sleep(50); seen.lostCost = G.gil === seen.hp0.gil && bagOf(G.items) === seen.hp0.bag && G.lost[id] === 1 && m().hp === statsFor(G, m()).hp ? 'nothing' : 'Sol ' + seen.hp0.gil + ' to ' + G.gil + ', bag ' + seen.hp0.bag + ' to ' + bagOf(G.items) + ', lost count ' + G.lost[id] + ', HP ' + m().hp; }
            continue;
          }
          if (modalOpen()) closeModal();
        }
        return false;
      };
      /* the start */
      if (ch.start) {
        need(stTownButtons(ch.start.town).length === 1, 'no button in the town menu'); showQuests(); need($('modalBody').textContent.includes(ch.start.hint), 'the quest log does not say who has a story to start'); closeModal();
        showTown(ch.start.town); await sleep(80); let other = false;
        need(stAt(ch.start.town, ch.start.person, () => { other = true; showTown(ch.start.town); }), 'the townsperson does not offer it'); await run(() => other, 600);
        need(other, '"Not now" does not lead on to the person\'s usual talk'); await sleep(60);
        stAt(ch.start.town, ch.start.person, () => showTown(ch.start.town)); await run(() => !!G.flags[id + '_open'] && (mode === 'map' || mode === 'chapter'), 2000);
      } else { showMap(); await sleep(60); enterNode(more.leave); await run(() => !!G.flags[id + '_open'] && mode === 'chapter', 2000); }
      need(!!G.flags[id + '_open'], 'it did not start');
      if (ch.spot) {
        await sleep(60); need(mode === 'map' && [...document.querySelectorAll('#screen .node.spot span')].some(s => s.textContent.includes(SIDE[ch.spot].name)), 'the new place is not on the map');
        showQuests(); need($('modalBody').textContent.includes('Go to ' + SIDE[ch.spot].name), 'the quest log does not show the open story'); closeModal();
        G.at = ch.spot; showMap(); await sleep(40); travelSide(ch.spot); await sleep(60); need(mode === 'chapter', 'the place does not open the chapter screen');
      }
      /* the whole chapter, to its last scene (and, when the hero comes back at once, through the return fight) */
      const ended2 = await run(() => !!G.flags[id + '_done'] && (mode === 'map' || mode === 'town') && (!ch.ret || !ch.ret.now() || !!G.flags[id + '_back']));
      need(ended2, 'NOT FINISHED: step ' + (G.chap[id] || 0) + ', mode ' + mode);
      const st = statsFor(G, m()), plain = heroStats(hero, m().lvl, G.form, G.gear[hero]), steps = ch.steps.filter(s => s.kind === 'ask' || s.kind === 'choose').length;
      need(G.evo[hero] === 1 && seen.evolveLine, 'the evolution scene was not played');
      need(st.hp === Math.round(plain.hp * EVO_STEP.hp) && Math.abs(st.atk / plain.atk - EVO_STEP.atk) < 1e-9 && Math.abs(st.mag / plain.mag - EVO_STEP.mag) < 1e-9, 'evolved numbers: HP ' + plain.hp + ' to ' + st.hp);
      need(evoOdName(G, hero) === EVO[hero].od && evoSpell(G, { hero: true, id: hero }, HEROES[hero].el) === EVO_STEP.spell && evoWeak(G, { hero: true, id: hero }, 1.5) === EVO_STEP.weak && evoWeak(G, { hero: true, id: 'kai' }, 1.5) === 1.5, 'element rules');
      need(seen.wrong === steps, 'wrong answers tried: ' + seen.wrong + ' of ' + steps);
      need(seen.lost === 1 && seen.lostCost === 'nothing' && seen.easier === true, 'the lost fight: lost ' + seen.lost + ', cost ' + seen.lostCost + ', easier ' + seen.easier);
      need(G.gil > before.gil && G.party.map(p => p.id).join() === before.ids && G.node === before.node && G.town === before.town, 'Sol, party or place: ' + before.gil + ' to ' + G.gil + ', ' + G.node + ', ' + G.town);
      if (solo) {
        need(seen.bar === name + '\'s story', 'top bar: ' + seen.bar); need(seen.soloParty === hero, 'Party screen in the story: ' + seen.soloParty); need(seen.ways === 0, 'a ship can sail in the middle of the story');
        need(seen.reload === true, 'save and reload in the middle'); need(!seen.summon, 'SUMMON is offered'); need(!!seen.mate && !seen.mateBad && seen.mateActed, 'the companion: ' + (seen.mate || 'none') + ' ' + seen.mateBad + (seen.mateActed ? '' : ' never acted'));
        need(seen.cards.length === 2 && seen.cards[0].startsWith('Meanwhile, ' + name) && seen.cards[1].startsWith('Back with Kai'), 'cards: ' + seen.cards.map(c => c.slice(0, 30)).join(' | '));
        need(seen.backOthers === true && seen.backPlace === true, 'back with Kai: others unchanged ' + seen.backOthers + ', place ' + seen.backPlace);
        need(!G.solo, 'still in the story');
        if (ch.ret.now()) need(seen.cardReload === true && !!G.flags[id + '_back'] && !G.gone[hero] && seen.retTeam.split(',').includes(hero) && seen.retTeam.split(',').includes('kai') && seen.retOd && seen.od, 'the return: reload on the card ' + seen.cardReload + ', team ' + seen.retTeam + ', gauge full ' + seen.retOd + ', finishing move used ' + seen.od);
      }
      if (window.Town3D && Town3D.ok && ch.places) {
        const pl = seen.place || {}, leads = String(pl.lead).split('|'), leadOk = solo ? leads.includes(hero + '_walk') && leads.every(f => f.indexOf(hero) === 0) : pl.lead === 'kai_walk';   // the hero of a switch chapter walks with its own model (the evolved walk model, the walk model, then the battle model), never Kai's
        need(pl.mark && pl.hint.includes('Next:') && pl.hint.includes('Click') && pl.menu && pl.back && pl.began && pl.ordered && leadOk, 'the place to walk in: ' + JSON.stringify(pl));
        if (Object.keys(ch.people || {}).some(k => ch.people[k].idle)) need(seen.idleHeard === true, 'a person of the place does not say their line when clicked');
      }
      if (more && more.after) await more.after({ need, run, seen, more: n => { lose = n; }, m });
      /* the finishing move, used by hand: the new name is in the menu, it does damage, and it does its one more thing */
      {
        strong(); G.team = ['kai', hero].concat(G.party.map(p => p.id).filter(k => k !== 'kai' && k !== hero && !stOut(G, k))).slice(0, 3);
        startBattle({ foes: ch.steps.find(s => s.kind === 'fight').foes, bg: ch.bg, state: G, canRun: true, noReward: true }); if (auto) toggleAuto();
        foes().forEach(f => { f.hp = f.max = 5e6; f.atk = 1; }); let mine = false;
        for (let n = 0; n < 80 && !mine; n++) { let free = false; for (let i = 0; i < 600 && !free; i++) { free = !!active && active.hero && !busy && !ended; if (!free) await sleep(15); } if (!free) break; if (active.id === hero) mine = true; else { doGuard(); await sleep(30); } }
        if (!mine) bad.push('the finishing move: ' + name + ' had no turn');
        else {
          const a = active; a.od = 100; heroes().forEach(h => { h.hp = Math.round(h.max * 0.5); h.st = {}; }); const hp0 = foes().reduce((n, f) => n + f.hp, 0), mineHp = a.hp; render();
          const row = [...$('menu').querySelectorAll('.row')].find(r => r.textContent.startsWith('FINISHER')), shown = !!row && row.textContent.includes(EVO[hero].od); let twelve = false, effect = false;
          doOverdrive();
          for (let i = 0; i < 400 && !effect; i++) {
            await sleep(8); if (pops.some(p => p.text === 'TWELVE!')) twelve = true;
            effect = hero === 'lyra' ? alive(heroes()).every(h => h.hp > h.max * 0.6) : hero === 'ren' ? alive(heroes()).every(h => hasSt(h, 'protect')) : hero === 'suri' ? twelve : a.hp >= mineHp + Math.round(a.max * 0.2) - 1;
          }
          const dmg = hp0 - foes().reduce((n, f) => n + f.hp, 0);
          need(shown && dmg > 0 && effect, 'the finishing move ' + EVO[hero].od + ': in the menu ' + shown + ', damage ' + Math.round(dmg) + ', its second effect ' + effect);
          seen.odDmg = Math.round(dmg);
        }
        leaveBattle(); showMap(); await sleep(60);
      }
      /* afterwards: the Party screen, the quest log, the place on the map, the save */
      showParty(); await sleep(60); need($('modalBody').textContent.includes('Evolved: ' + EVO[hero].title) && $('modalBody').textContent.includes('Finisher: ' + EVO[hero].od), 'the Party screen does not show the evolved form'); { const p = typeof layoutProblems === 'function' ? layoutProblems() : []; if (p.length) bad.push('party layout: ' + p.join('; ')); } closeModal();
      showQuests(); need($('modalBody').textContent.includes(ch.name + ' \u2713'), 'the quest log does not show the story as told'); closeModal();
      if (ch.spot) { need(sideDone(ch.spot), 'the place is not marked done'); G.at = ch.spot; showMap(); await sleep(40); sideEnter(ch.spot); await sleep(60); need(mode === 'map', 'a told story opens again'); }
      const c = cleanState({ state: JSON.parse(JSON.stringify(G)) });
      need(!!c && c.evo[hero] === 1 && c.flags[id + '_open'] && c.flags[id + '_done'] && c.chap[id] === ch.steps.length && !c.solo && !Object.keys(c.gone).length && Object.keys(c.lost).length === 0 && c.party.find(p => p.id === hero).hp === statsFor(G, m()).hp, 'the save does not keep it: ' + (c ? JSON.stringify([c.evo, c.chap, c.lost, c.gone, c.solo || null]) : 'no save'));
      return bad.length ? 'FAILED ' + bad.join('; ') : 'ok: ' + (ch.start ? 'offered, declined, then started' : 'the hero left by himself') + '; ' + seen.wrong + ' wrong replies asked again; a lost fight cost nothing and the next try was easier; ' +
        (seen.place ? 'walked to the thing to click; ' : '') + (solo ? 'played as ' + name + ' alone with ' + seen.mate + ', saved and reloaded in the middle, no ship; back with Kai at ' + NODES[G.node].name + '; ' : '') + name + ' Lv ' + m().lvl + ' evolved: ' + EVO[hero].title + ', HP ' + plain.hp + ' to ' + st.hp + ', ' + EVO[hero].od + ' did ' + seen.odDmg + '; reward ' + (G.gil - before.gil) + ' Sol';
    };

    /* 12. the hero stories of Book Two: Suri's chapter (with the party) at two strengths; Vega's (the switch chapter, the
       leave on the Rim Road and the return at the Hollow Throne); and Vega's in a game that is already past the King */
    {
      const upTo = (n, lvl, ids) => { G = trialState(lvl, 4, ids); LANDS.slice(0, n).forEach(x => { x.flags.forEach(f => { G.flags[f] = true; }); PATH.forEach(k => { if (NODES[k].chapter === x.chapter && NODES[k].type === 'field') G.clears[k] = 3; }); }); G.gil = 500; G.dragon = { stage: 2, fed: 12, wins: 5, food: { Water: 3 } }; };
      const suri = (lvl, ids) => () => { upTo(ids.length > 4 ? 4 : 1, lvl, ids); ['su_open', 'su_done', 'side_su_trail'].forEach(f => delete G.flags[f]); G.flags.side_ds_cache = true; G.node = G.town = 'ds_dunehaven'; if (ids.includes('vega')) ['vg_open', 'vg_done', 'vg_back'].forEach(f => { G.flags[f] = true; }); };
      out['story su (Suri: The Twelfth Cart), Lv 22, four heroes'] = await storyPart('su', suri(22, ['kai', 'lyra', 'ren', 'suri']));
      out['story su, Lv 40, five heroes'] = await storyPart('su', suri(40, ['kai', 'lyra', 'ren', 'suri', 'vega']));
      const road = () => { upTo(3, 30, ['kai', 'lyra', 'ren', 'suri', 'vega']); G.flags.cn_arrive = G.flags.cn_gate = true; G.node = 'cn_rimroad'; G.town = 'cn_highmesa'; };
      out['story vg (Vega: The Black Hedge), Lv 30: he leaves on the Rim Road, comes back at the Hollow Throne'] = await storyPart('vg', road, { leave: 'cn_rimroad',
        probes: ['I will be at his door before you open it', 'You are late to the door, Kai', 'Three days later, at the gate of Highmesa'],
        after: async t => {
          t.need(!!G.gone.vega && !teamOf(G).includes('vega') && teamOf(G).length === 3, 'Vega is not away after his story'); t.need(objective()[0] === 'cn_rimroad', 'the Next line changed: ' + objective()[1]);
          t.need(t.seen.cards[1].includes('Vega will be at the King') && t.seen.said['I will be at his door before you open it'], 'the words of the leave');
          showParty(); await sleep(60); const txt = $('modalBody').textContent; t.need(txt.includes('AWAY') && txt.includes('Vega has gone ahead') && ![...document.querySelectorAll('#modal td.swapRow')].some(r => r.textContent.includes('Let Vega fight')), 'the Party screen while Vega is away'); closeModal();
          const c = cleanState({ state: JSON.parse(JSON.stringify(G)) }); t.need(!!c && c.gone.vega === true && !c.solo && c.evo.vega === 1, 'a save made while Vega is away');
          const xp0 = t.m().lvl * 1e7 + t.m().xp; startBattle({ foes: NODES.cn_rimroad.fights[0], bg: 'cn_canyon', state: G, canRun: true, noReward: true }); const inFight = units.concat(bench).some(u => u.id === 'vega'); leaveBattle(); grantXp(G, 500);
          t.need(!inFight && t.m().lvl * 1e7 + t.m().xp > xp0, 'while away: in a fight ' + inFight + ', or no XP');
          showMap(); await sleep(40); enterNode('cn_rimroad'); await sleep(60); t.need(mode === 'field', 'the Rim Road does not open as usual: ' + mode);
          /* the return at the doors of the Hollow Throne: the fight is lost once (it starts again at once, easier), then won */
          G.clears.cn_rimroad = 3; G.clears.cn_steps = 3; strong(); t.more(1); t.seen.od = false; showMap(); await sleep(40); G.node = 'cn_throne'; enterNode('cn_throne');
          const back = await t.run(() => !!G.flags.vg_back && mode !== 'story' && mode !== 'battle');
          const team = t.seen.retTeam.split(',');
          t.need(back && !G.gone.vega && team.includes('vega') && team.includes('kai') && team.length === 3 && t.seen.retOd && t.seen.od && t.seen.lost === 2 && t.seen.lostCost === 'nothing' && t.seen.easier === true && t.seen.said['You are late to the door, Kai'] && !t.seen.said['Three days later, at the gate of Highmesa'],
            'the return: done ' + back + ', team ' + t.seen.retTeam + ', gauge full ' + t.seen.retOd + ', Dawn Bloom used ' + t.seen.od + ', lost ' + t.seen.lost + ' cost ' + t.seen.lostCost + ', easier ' + t.seen.easier);
          t.need(mode === 'dungeon' || mode === 'boss', 'after the return the Hollow Throne does not open: ' + mode); if (mode === 'dungeon') leaveDungeon(); await sleep(60); G.node = 'cn_rimroad'; showMap(); await sleep(60);
        } });
      const past = () => { upTo(4, 34, ['kai', 'lyra', 'ren', 'suri', 'vega']); ['vg_open', 'vg_done', 'vg_back'].forEach(f => delete G.flags[f]); G.flags.done = true; G.node = G.town = 'cn_highmesa'; };
      out['story vg in a game already past the King: he leaves at Highmesa and is back at once'] = await storyPart('vg', past, { leave: 'cn_highmesa', probes: ['You are to wait for me in Highmesa', 'Three days later, at the gate of Highmesa', 'You started without me', 'I will be at his door before you open it'],
        after: async t => { t.need(t.seen.said['You are to wait for me in Highmesa'] && t.seen.said['Three days later, at the gate of Highmesa'] && t.seen.said['You started without me'] && !t.seen.said['I will be at his door before you open it'] && t.seen.cards[0].includes('wait for him in Highmesa') && t.seen.cards[1].includes('Three days later'), 'the words for a game past the King: ' + Object.keys(t.seen.said).join(' | ')); } });
      /* an evolved hero from Book One shows evolved here; the Story scenes viewer lists the chapters' scenes with titles */
      upTo(1, 22, ['kai', 'lyra', 'ren']); G.evo = { lyra: 1, ren: 1 }; G.node = G.town = 'ds_dunehaven'; strong(); showParty(); await sleep(60); const pt = $('modalBody').textContent; closeModal();
      showTheatre(); const list = $('modalBody').textContent, raw = Object.keys(SCENES).filter(k => /^(su|vg)_/.test(k) && !SCENE_PIECES.includes(k) && !SCENE_TITLES[k]); closeModal();
      out['evolved heroes of Book One, the story scenes viewer, trial states'] = pt.includes('Evolved: Lightkeeper') && pt.includes('Evolved: Roadguard') && pt.includes('Finisher: Oath Lance') && statsFor(G, G.party[1]).hp === Math.round(heroStats('lyra', 22, 4, G.gear.lyra).hp * 1.08) &&
        !Object.keys(trialState(22, 4, BOOK_HEROES).evo).length && !raw.length && list.includes('Hero stories') && list.includes(SCENE_TITLES.su_evolve) && list.includes(SCENE_TITLES.vg_return) && !/\b(su|vg)_[a-zA-Z0-9]+/.test(list) ? 'ok' : 'FAILED untitled: ' + raw.join(' ');
    }
  } catch (e) { out.CRASH = String(e && e.stack || e); }
  performance.now = realNow; window.setTimeout = realTimeout;
  out.fights = wonFights + ' won, ' + lostFights + ' lost'; out.errors = errors;
  return out;
}
