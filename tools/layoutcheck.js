/* Finds text that is cut off, things that stick out of their box, boxes that overlap and boxes that leave the screen.
   layoutProblems() checks whatever is on screen now. layoutTour() walks through every screen of Book Two with the
   largest numbers and longest names it can produce (five heroes with two in reserve, the ship with its four lands,
   dragon training, the smith's boots and kits, questions from the bank, the story moments, the ending, battles with every
   monster of the four lands and SWAP in the menu; and the hero stories: every chapter screen, the two title cards, the Party
   screen with every hero evolved and with Vega away, a fight beside a companion), and returns the problems found on each: {} when there are none. */
function layoutProblems() {
  const out = [], stage = $('stage').getBoundingClientRect();
  const shown = el => { const r = el.getBoundingClientRect(), cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none'; };
  const tag = el => (el.id ? '#' + el.id : el.className ? '.' + String(el.className).split(' ')[0] : el.tagName.toLowerCase()) + ' "' + el.textContent.trim().replace(/\s+/g, ' ').slice(0, 28) + '"';
  document.querySelectorAll('#stage .win, #stage .win *, #screen .node span, #screen button, #top button').forEach(el => {
    if (!shown(el)) return; const cs = getComputedStyle(el);
    if (el.scrollWidth > el.clientWidth + 1 && cs.overflowX !== 'visible') out.push('cut off sideways: ' + tag(el));
    if (el.scrollHeight > el.clientHeight + 1 && cs.overflowY === 'hidden') out.push('cut off at the bottom: ' + tag(el));
  });
  document.querySelectorAll('#stage .win').forEach(w => {
    if (!shown(w)) return; const wr = w.getBoundingClientRect(), scrolls = getComputedStyle(w).overflowY === 'auto';
    w.querySelectorAll('*').forEach(c => {
      if (!shown(c)) return; const r = c.getBoundingClientRect();
      if (r.right > wr.right + 1 || r.left < wr.left - 1 || (!scrolls && (r.bottom > wr.bottom + 1 || r.top < wr.top - 1))) out.push('sticks out: ' + tag(c) + ' from ' + tag(w));
    });
  });
  const modal = $('modal').style.display === 'block';
  const boxes = [...document.querySelectorAll(modal ? '#modal .win' : '#battleHud .win, #top button, #screen .win, #screen .node, #screen .titleMenu button, #screen .skip, #dlg, #toast')].filter(shown)
    .filter(el => el.id !== 'over' && el.id !== 'chartBox' && el.id !== 'toast');
  boxes.forEach((a, i) => {
    const ra = a.getBoundingClientRect();
    if (ra.left < stage.left - 1 || ra.right > stage.right + 1 || ra.top < stage.top - 1 || ra.bottom > stage.bottom + 1) out.push('leaves the screen: ' + tag(a));
    boxes.slice(i + 1).forEach(b => {
      if (a.contains(b) || b.contains(a)) return; const rb = b.getBoundingClientRect();
      const ox = Math.min(ra.right, rb.right) - Math.max(ra.left, rb.left), oy = Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top);
      if (ox > 2 && oy > 2) out.push('overlap: ' + tag(a) + ' and ' + tag(b));
    });
  });
  return [...new Set(out)];
}

async function layoutTour() {
  const wait = ms => new Promise(r => setTimeout(r, ms)), report = {};
  const note = name => { const p = layoutProblems(); if (p.length) report[name] = p; };
  const all = Object.keys(HEROES), last = PATH[PATH.length - 1];
  /* the fullest game there can be: all five heroes at the top level, every bag full, every flag set, a great dragon */
  const big = () => {
    const s = newState(); s.form = 4; s.gil = 9999999; s.secs = 3599999; s.node = last; s.town = homeTown();
    s.party = all.map(id => member(id, MAX_LEVEL, 4)); Object.keys(ITEMS).forEach(k => { s.items[k] = ITEMS[k].max; });
    all.forEach(id => { s.gear[id] = { w: 3, a: 1, b: null, k: null }; s.own[id] = { w: 3, a: 1 }; }); Object.keys(MATS).forEach(k => { s.mats[k] = 99; }); s.party.forEach(m => { const st = statsFor(s, m); m.hp = st.hp; m.mp = st.mp; });
    s.gear.kai.w = s.own.kai.w = 5; s.dragon = { stage: 3, fed: 99, wins: 9, food: { Fire: 9 }, skill: 100, badges: { test: true, fair: true, enough: true, bias: true, clue: true, clean: true } };
    FLAGS.forEach(f => { s.flags[f] = true; }); PATH.forEach(id => { if (NODES[id].type === 'field') s.clears[id] = 3; });
    Object.keys(QUESTS).forEach((id, i) => { s.q[id] = i % 2 ? 'done' : 'on'; }); return s;
  };
  await showTitle(); await wait(200); note('title');
  for (const m of [showHelp, showStory, showFightSetup, showTheatre]) { m(); await wait(80); note('title: ' + m.name); closeModal(); }
  await showSaves(); await wait(150); note('title: saves'); closeModal();

  G = big();
  let longest = { w: '', t: '' }, longestName = { w: '', t: '' };
  Object.values(SCENES).forEach(sc => sc.lines.forEach(l => { if (l.t.length > longest.t.length) longest = l; if (l.w.length >= longestName.w.length && l.t.length > longestName.t.length) longestName = l; }));
  Object.keys(QUIZ).forEach(t => QUIZ[t].forEach(x => { if (x.why.length > longest.t.length) longest = { w: '', t: x.why }; }));
  playLines([longest], NODES[last].bg, () => {}); cine.lineT = -1e9; drawStory(now()); await wait(120); note('story: longest line'); story = null;
  playLines([longestName], NODES[last].bg, () => {}); cine.lineT = -1e9; drawStory(now()); await wait(120); note('story: longest name'); story = null;
  /* the question with the longest answers, as it is asked in a town, at a side place and at a sealed door */
  let longQ = null, len = 0, bankWhy = ''; Object.keys(QUIZ).forEach(t => QUIZ[t].forEach((x, i) => { if (i >= (QUIZ_BOOK1[t] || 0)) { const n = x.q.length + x.a.join('').length; if (n > len) { len = n; longQ = x; } } }));
  Object.values(typeof QUIZ_B2 !== 'undefined' ? QUIZ_B2 : {}).forEach(list => list.forEach(x => { const n = x.q.length + x.a.join('').length; if (n > len) { len = n; longQ = x; } if (x.why.length > bankWhy.length) bankWhy = x.why; }));   // the question bank too
  playLines([{ w: 'Clockwork Regent', t: bankWhy }], NODES[last].bg, () => {}); cine.lineT = -1e9; drawStory(now()); await wait(120); note('story: longest bank lesson'); story = null;
  playLines([{ w: 'Ember Lord', t: longQ.q, pick: longQ.a.map(a => ({ t: a, go: () => {} })) }], NODES[last].bg, () => {}); cine.lineT = -1e9; drawStory(now()); await wait(120); note('story: longest question'); story = null; $('dlg').style.display = 'none';
  /* the story moments: the forged order and the stranger (land 2), the gate Echo (land 4), as they are asked */
  for (const m of Object.values(typeof IC_MOMENTS !== 'undefined' ? IC_MOMENTS : {}).concat(typeof B2_LAND4 !== 'undefined' ? [Object.assign({ bg: 'cn_highmesa' }, B2_LAND4.moments.gate)] : [])) {
    const x = QUIZ[m.topic][m.q]; playLines([{ w: m.who || '', t: x.q, pick: x.a.map(a => ({ t: a, go: () => {} })) }], m.bg, () => {}); cine.lineT = -1e9; drawStory(now()); await wait(100); note('moment ' + m.flag + ': question'); story = null; $('dlg').style.display = 'none';
  }

  showMap(); await wait(150); note('map: all places open, done');
  G.flags = {}; G.clears = {}; showMap(); await wait(100); note('map: start'); G = big();
  for (const id of PATH) {
    const n = NODES[id]; G.node = id;
    if (n.type === 'town') {
      G.at = null; showMap(); await wait(120); note('map of ' + landOf(id).name + ', every place and side place');
      showTown(id); await wait(150); note('town ' + id); townMenu(id); await wait(80); note('town menu ' + id);
      showShop(id); await wait(80); note('shop ' + id); closeModal(); showHelpBoard(id); await wait(80); note('help board ' + id);
      Object.keys(HELPERS[id] || {}).forEach(t => { askQuiz(id, t); note('question ' + id + ' ' + t); answerQuiz(0); note('answer ' + id + ' ' + t); }); closeModal();
      /* the same askers when the land's own questions are solved: they ask from the bank */
      Object.keys(HELPERS[id] || {}).forEach(t => { quizPool(id, t).forEach(i => { G.quiz.done[quizId(t, i)] = true; }); askQuiz(id, t); if (!quizNow.bank) report['bank ' + id + ' ' + t] = ['a bank question was expected']; note('bank question ' + id + ' ' + t); answerQuiz(quizNow.order.indexOf(0)); note('bank answer ' + id + ' ' + t); });
      showHelpBoard(id); await wait(60); note('help board with bank ' + id); closeModal();
      showShip(); await wait(80); note('the ship ' + id); closeModal(); showMap(); showWorld(); await wait(80); note('world map ' + id); mapWorld = false;
      G.dragon.skill = 0; showShip(); await wait(60); note('the ship, skill 0 ' + id); closeModal(); G.flags = { ds_arrive: true }; showShip(); await wait(60); note('the ship, lands shut ' + id); closeModal(); showMap(); showWorld(); await wait(60); note('world map, lands shut ' + id); mapWorld = false; G = big(); G.node = id;
      G.dragon = null; showShip(); await wait(60); note('the ship, no dragon ' + id); closeModal(); G = big(); G.node = id;
    }
    else if (n.type === 'field') { showField(id); await wait(80); note('field ' + id); G.clears[id] = 1; showField(id); await wait(60); note('field ' + id + ' part way'); G.clears[id] = 3; }
    else {
      const l = landOf(id); showBoss(id); await wait(80); note('boss place ' + id + ' sun back');
      const keep = Object.assign({}, G.flags); delete G.flags[l.sunFlag]; showBoss(id); await wait(60); note('boss place ' + id + ' lord beaten');
      delete G.flags[n.boss]; showBoss(id); await wait(60); note('boss place ' + id + ' before'); G.flags = keep;
      showLandDone(l); await wait(80); note('book done, shown at ' + l.id); closeModal();
      delete G.flags.done; showLandDone(l); await wait(80); note('land done ' + l.id); closeModal(); G.flags = keep;
    }
  }
  /* the ways to the other books (js/travel.js): Book One and Book Three both here and open, on the ship, on the World map and in the
     box at the end of the book; then both not on this computer; then Book Three here but the book not cleared */
  { const there0 = Travel.there, seen0 = Travel.seen, lastLand = LANDS[LANDS.length - 1];
    for (const kind of ['', ', books not here', ', book not cleared']) {
      const here = kind !== ', books not here'; Travel.there = { 1: here, 3: here }; Travel.seen = { 1: [{}], 2: [], 3: [] }; G = big(); G.node = G.town = lastLand.town; if (kind === ', book not cleared') delete G.flags.done;
      showShip(); await wait(80); note('the ship, the ways to Books One and Three' + kind);
      if (document.querySelectorAll('#modal .shipBtns.books button').length !== 2) report['the ship: the ways' + kind] = ['expected two buttons'];
      closeModal(); showMap(); showWorld(); await wait(80); note('world map, the ways to Books One and Three' + kind);
      if (document.querySelectorAll('#screen .node.far').length !== 2) report['world map: the ways' + kind] = ['expected two, the island and the bright mist'];
      mapWorld = false; if (kind !== ', book not cleared') { showLandDone(lastLand); await wait(80); note('book done' + kind); if (here !== /Continue in Book Three/.test($('modalBody').textContent)) report['book done: Continue in Book Three' + kind] = [here ? 'the button is missing' : 'the button is shown']; closeModal(); }
    }
    Travel.there = there0; Travel.seen = seen0; G = big(); }
  /* the party: five heroes, two of them in reserve; then a swap by clicking */
  showParty(); await wait(150); note('party: five heroes and reserve');
  const sw = document.querySelector('#modal td.swapRow button'); if (sw) { sw.click(); await wait(120); note('party: after a swap'); } else report['party: swap buttons'] = ['none shown'];
  if (teamOf(G).length !== 3 || G.party.length - teamOf(G).length !== all.length - 3) report['party: team'] = ['expected three fighting and the other ' + (all.length - 3) + ' in reserve'];   // all = every hero in HEROES
  closeModal(); G.team = ['suri', 'vega', 'lyra']; showParty(); await wait(100); note('party: Kai in reserve'); closeModal(); G = big();
  for (const id of all) { showEquip(id); await wait(60); note('stats and gear ' + id); showEquip(id, 'w'); await wait(60); note('weapons ' + id); } closeModal();
  showQuests(); await wait(80); note('quests'); closeModal();
  showStory(); await wait(80); note('the story, all four lands told'); closeModal();
  G.dragon.skill = 20; showParty(); await wait(100); note('party: dragon skill 20'); closeModal(); G = big();
  await showSaves(); await wait(150); note('saves in game'); closeModal();
  /* dragon training: the list of lessons, the cards, the test and what happened */
  showDragonTraining(); await wait(120); note('dragon training: lessons');
  for (const lv of [1, 5]) {
    dtStart(lv); await wait(120); note('dragon training ' + lv + ': cards');
    [...document.querySelectorAll('#modal button.dtc')].slice(0, 12).forEach(b => b.click()); await wait(80); note('dragon training ' + lv + ': cards picked');
    dtTeachDone(); await wait(100); note('dragon training ' + lv + ': test'); dtSeen(); await wait(60); note('dragon training ' + lv + ': seen cards');
    for (let i = 0; i < 6; i++) { dtNext(); await wait(40); note('dragon training ' + lv + ': monster ' + (i + 1)); }
    dtShowResult(); await wait(100); note('dragon training ' + lv + ': what happened');
    if (document.querySelector('#modal .answers button')) { dtAnswer(0); await wait(80); note('dragon training ' + lv + ': the reason'); }
  }
  closeModal(); G = big();
  toast('You cannot pay, so the innkeeper lets you stay for free. HP and MP restored.'); await wait(60);
  if ($('toast').getBoundingClientRect().right > $('stage').getBoundingClientRect().right) report.toast = ['leaves the screen'];

  /* battles: every kind of monster of every land, with two heroes in reserve so that SWAP is in the menu */
  const fights = [];
  LANDS.forEach(l => { const ids = PATH.filter(id => NODES[id].chapter === l.chapter);
    ids.forEach(id => { const n = NODES[id]; if (n.fights) fights.push(n.fights[2]); if (n.boss) fights.push([n.boss]); });
    Object.keys(DUNGEONS).filter(id => ids.includes(id)).forEach(id => DUNGEONS[id].rooms.forEach(r => r.things.forEach(t => { if (t.mid) fights.push(t.foes); })));
    Object.keys(HUNTS).filter(id => HUNTS[id].town === l.town).forEach(id => fights.push([id])); });
  if (ENEMIES.cn_super) fights.push(['cn_super']);                     // the hidden super boss
  {                                                                    // Kai's commands at every length the list can have (his form, a reserve or none, a dragon or none): each number of rows once.
    const s = big(), name = 'battle menu';                             // All the heroes this book knows and a grown dragon, so that SWAP and SUMMON can be in the list: 8 to 12 rows (11 once stood 6 px out of its box)
    Object.keys(HEROES).forEach(id => { if (!s.party.some(m => m.id === id)) s.party.push(member(id, MAX_LEVEL, 4)); }); s.party.forEach(m => { const st = statsFor(s, m); m.hp = st.hp; m.mp = st.mp; });
    if (!s.dragon || !(s.dragon.stage >= 1)) s.dragon = { stage: 3, fed: 99, wins: 9, food: { Fire: 9 }, skill: 100, badges: {} };
    startBattle({ foes: fights[0], bg: NODES[G.node].bg, state: s, canRun: true, noReward: true });
    battleTok++; active = U('kai'); busy = false; target = foes()[0]; units.forEach(u => { if (u.hero) { u.ki = 3; u.od = 100; } });
    const keep = [bench.slice(), BS.dragon], seen = {};
    for (const fm of [4, 3, 2, 1, 0]) for (const be of [1, 0]) for (const dr of [1, 0]) {
      BS.form = fm; bench.length = 0; if (be) keep[0].forEach(b => bench.push(b)); BS.dragon = dr ? keep[1] : null; menuState = 'root'; render();
      const n = $('menu').querySelectorAll('.row').length; if (seen[n]) continue; seen[n] = 1; await wait(40); note(name + ': Kai, ' + n + ' commands');
    }
    [9, 10, 11, 12].forEach(n => { if (!seen[n]) report[name + ': Kai, ' + n + ' commands'] = ['a list of ' + n + ' rows was not looked at']; });
  }
  for (const group of fights) {
    const s = big(), name = 'battle ' + group.join('+');
    startBattle({ foes: group, bg: NODES[last].bg, state: s, canRun: true, noReward: true });
    battleTok++; active = U('kai'); busy = false; units.forEach(u => { if (u.hero) { u.ki = 3; u.od = 100; u.guard = true; u.st = { poison: 2, slow: 2, defDown: 2 }; } else { u.charging = u.tpl.special ? 1 : 0; } });
    for (const f of foes()) { target = f; menuState = 'root'; render(); await wait(50); note(name + ': commands, target ' + f.name); }
    if (![...$('menu').querySelectorAll('.row')].some(r => r.textContent.startsWith('SWAP'))) report[name + ': SWAP'] = ['not in the menu'];
    menuState = 'swap'; renderMenu(); await wait(40); note(name + ': swap list');
    menuState = 'magic'; renderMenu(); await wait(40); note(name + ': magic');
    active = U('lyra'); renderMenu(); await wait(40); note(name + ': magic, Lyra');
    menuState = 'skill'; renderMenu(); await wait(40); note(name + ': abilities, Lyra');
    menuState = 'item'; renderMenu(); await wait(40); note(name + ': items');
    doSwap('suri'); await wait(60); note(name + ': Suri swapped in'); if (!U('suri') || bench.some(b => b.id === 'suri')) report[name + ': swap'] = ['Suri did not step in'];
    hint('LIGHT CLASH! The party pushes back, but ' + foes()[0].name + ' has the edge.'); showBanner(foes()[0].name, (foes()[0].tpl.special || { name: 'Attack' }).name.toUpperCase() + ' (hits everyone)');
    active = foes()[0]; chosen = 'ATTACK on Lyra'; renderMenu(); await wait(40); note(name + ': enemy turn');
    showBanner('Kai', 'CHAIN BEAM: ECLIPSE FLARE (3 heroes)'); hint('CHAIN: Ren + Lyra + Kai fire ECLIPSE FLARE!'); await wait(40); note(name + ': banner');
  }
  /* the hero stories (the same text in both books): the chapter screen of every chapter at every part, with and without
     lost fights; the two title cards with their longest words; the switch-chapter top bar; the Party screen in a hero's
     own story, with every hero evolved, and with a hero away; the quest log; a fight beside the companion */
  {
    const everyHero = Object.keys(EVO).filter(id => HEROES[id]), longBag = Object.keys(ITEMS).slice(0, 4).map(k => ITEMS[k].name + ' x9').concat(Object.keys(MATS).slice(-2).map(k => MATS[k] + ' x9')).join(', ');
    for (const id of Object.keys(STORIES)) {
      const ch = STORIES[id], name = HEROES[ch.hero].name, solo = ch.mode === 'switch';
      G = big(); everyHero.forEach(h => { if (!G.party.some(m => m.id === h)) G.party.push(member(h, MAX_LEVEL, 4)); }); G.party.forEach(m => { const st = statsFor(G, m); m.hp = st.hp; m.mp = st.mp; });
      [id + '_done', id + '_back'].forEach(f => delete G.flags[f]); if (ch.spot) delete G.flags['side_' + ch.spot]; if (solo) G.solo = { id, hero: ch.hero };
      if (ch.start) {                                                  // before it is started: the button in the town menu, the line in the quest log
        delete G.flags[id + '_open']; const so = G.solo; delete G.solo; G.node = G.town = ch.start.town; townMenu(ch.start.town); await wait(100); note('story ' + id + ': town menu with the story button');
        if (!$('screen').textContent.includes(ch.start.button)) report['story ' + id + ': town menu'] = ['the button that starts the story is not shown'];
        showQuests(); await wait(80); note('story ' + id + ': quest log, story waiting'); closeModal(); G.flags[id + '_open'] = true; if (so) G.solo = so;
      }
      for (let i = 0; i < ch.steps.length; i++) { G.chap[id] = i; G.lost[id] = i % 2 ? 9 : 0; stShow(id); await wait(60); note('story ' + id + ': chapter screen, part ' + (i + 1)); if (stPlaceNow) { stMenu(); await wait(40); note('story ' + id + ': the list, part ' + (i + 1)); stShow(id); await wait(40); } if (mode !== 'chapter') report['story ' + id + ': part ' + (i + 1)] = ['the chapter screen is not shown']; }
      if (solo && !$('screen').querySelector('.topbar b').textContent.includes(name + '\'s story')) report['story ' + id + ': top bar'] = ['does not say whose story it is'];
      showParty(); await wait(100); note('story ' + id + ': party in the story'); closeModal();
      showQuests(); await wait(80); note('story ' + id + ': quest log, story open'); closeModal();
      await showSaves(); await wait(120); note('story ' + id + ': saves in the story'); closeModal();
      if (solo) {
        stCard('Meanwhile, ' + name + '...', 'For a while you play as ' + name + '. ' + (ch.meanwhileLate && ch.meanwhileLate.length > ch.meanwhile.length ? ch.meanwhileLate : ch.meanwhile) + ' Everything the party has is safe, and the game comes back to Kai when this story is told.', ch.bg, () => {}); await wait(80); note('story ' + id + ': the Meanwhile card');
        stCard('Back with Kai', name + '\'s story is told: ' + name + ' is the ' + EVO[ch.hero].title + ' now, and keeps everything earned on the way (9999999 Sol, ' + longBag + '). ' + (ch.backTextLate && ch.backTextLate.length > ch.backText.length ? ch.backTextLate : ch.backText), NODES[G.node].bg, () => {}); await wait(80); note('story ' + id + ': the Back with Kai card');
        /* a fight beside the companion: the commands (no SUMMON), the companion's own turn, the line that says who fights beside you */
        G.dragon = { stage: 3, fed: 99, wins: 9, food: { Fire: 9 } }; const step = ch.steps.find(s => s.ally); stScale(step.foes, id);
        startBattle({ foes: step.foes, bg: ch.bg, state: G, canRun: true, noReward: true, ally: ch.ally }); B.summoned = true; battleTok++; active = U(ch.hero); busy = false; active.ki = 3; active.od = 100; active.guard = true; active.st = { poison: 2, slow: 2, defDown: 2 };
        menuState = 'root'; render(); await wait(60); note('story ' + id + ': battle beside the companion');
        if ([...$('menu').querySelectorAll('.row')].some(r => r.textContent.startsWith('SUMMON'))) report['story ' + id + ': SUMMON'] = ['is offered in a hero\'s own story'];
        if (!$('party').textContent.includes(ch.ally.name.toUpperCase())) report['story ' + id + ': companion'] = ['is not named in the party box'];
        active = units.find(u => u.ally); chosen = ch.ally.moves[1]; showBanner(active.name, ch.ally.moves[1]); hint(active.name + ' ' + ch.ally.moves[1] + '.'); renderMenu(); await wait(50); note('story ' + id + ': the companion\'s turn');
        battleTok++; music(false); setMode('chapter'); delete G.solo;
      }
      /* the story told: every hero evolved on the Party screen, the hero of a switch chapter away, the stat sheet, the quest log */
      G.flags[id + '_done'] = true; G.flags[id + '_back'] = true; everyHero.forEach(h => { G.evo[h] = 1; }); if (solo) G.gone[ch.hero] = true; G.team = ['kai'].concat(everyHero.filter(h => h !== ch.hero).slice(0, 2));
      showMap(); await wait(100); note('story ' + id + ': map, story told'); if (mode !== 'map') report['story ' + id + ': map'] = ['the map is not shown, mode ' + mode];
      showParty(); await wait(120); note('story ' + id + ': party, all evolved' + (solo ? ', one away' : ''));
      if (!$('modalBody').textContent.includes('Evolved: ' + EVO[ch.hero].title)) report['story ' + id + ': party'] = ['the evolved form is not shown'];
      closeModal(); showEquip(ch.hero); await wait(60); note('story ' + id + ': stats and gear, evolved'); closeModal();
      showQuests(); await wait(80); note('story ' + id + ': quest log, story told'); closeModal();
      /* a battle with the evolved hero: the new finishing move in the menu */
      delete G.gone[ch.hero]; G.team = ['kai', ch.hero]; const f1 = ch.steps.find(s => s.kind === 'fight'); stScale(f1.foes, id);
      startBattle({ foes: f1.foes, bg: ch.bg, state: G, canRun: true, noReward: true }); battleTok++; active = U(ch.hero); busy = false; units.forEach(u => { if (u.hero) { u.ki = 3; u.od = 100; } });
      menuState = 'root'; render(); await wait(60); note('story ' + id + ': battle, evolved hero');
      if (![...$('menu').querySelectorAll('.row')].some(r => r.textContent.includes(EVO[ch.hero].od))) report['story ' + id + ': finishing move'] = ['the new name is not in the menu'];
      showBanner(HEROES[ch.hero].name, 'FINISHER: ' + EVO[ch.hero].od.toUpperCase()); hint('FINISHER: ' + HEROES[ch.hero].name + ' unleashes ' + EVO[ch.hero].od + '!'); await wait(40); note('story ' + id + ': finishing move banner');
      music(false); setMode('map');
    }
    /* the toasts of the hero stories, the longest of each kind */
    for (const id of Object.keys(STORIES)) { const ch = STORIES[id], nm = HEROES[ch.hero].name;
      for (const t of [nm + ' evolved: ' + EVO[ch.hero].title + '. New finishing move: ' + EVO[ch.hero].od + '.', 'This story is told. ' + nm + ' is the ' + EVO[ch.hero].title + ' now.', ch.spot ? 'New story: ' + ch.name + '. Look for ' + SIDE[ch.spot].name + ' on the map.' : nm + ' will be back when the party needs ' + ch.them + '.']) {
        toast(t); await wait(40); if ($('toast').getBoundingClientRect().right > $('stage').getBoundingClientRect().right + 1 || $('toast').getBoundingClientRect().left < $('stage').getBoundingClientRect().left - 1) report['toast: ' + t.slice(0, 30)] = ['leaves the screen']; } }
    G = big();
  }
  const o = $('over');
  o.innerHTML = '<b>VICTORY!</b><div class="small">+12345 XP &nbsp; +12345 Sol</div><div class="small weak">Found: Desert Glass x3, Red Sun Coal x2</div>' + all.map(id => '<div class="small gold">' + HEROES[id].name + ' reached level 32 and learned stronger magic</div>').join('') + '<button>Continue</button>';
  o.style.display = 'block'; await wait(40);
  if (o.scrollHeight > o.clientHeight + 1 || o.getBoundingClientRect().bottom > $('stage').getBoundingClientRect().bottom) report['victory box'] = ['too tall'];
  o.style.display = 'none'; music(false); await showTitle();
  return report;
}
