/* Plays the whole story of Book Two by itself at high speed (all four lands, from a new game to the ending of the book),
   to check that every step works and to measure the difficulty. It sails from land to land on the ship, answers the
   questions of the story moments (the forged order, the stranger, the gate Echo) and of the sealed doors, and fights
   only what is on the road: the six road fights of each land, its dungeon and its Shadow Lord.
   Load this file in the game page, then run:  playtest(40)
   The robot fights on auto battle, rests at inns, buys items, and when it loses a fight it goes hunting until it has
   gained a level, then tries again, like a player who trains. The result shows, for each boss: the level it was beaten
   at, how many times it was lost to first, and how many training fights were needed.
   It returns { done, fights, lost, trainingFights, freeHeals, bosses, endLevel, levels, team, flags, gil, errors, log }.
   bosses: for each Shadow Lord, Kai's level when it fell and how many times the party lost to it first. */
/* The hero stories: Vega's chapter is on the road (he leaves at the Rim Road and comes back at the Hollow Throne), so it is
   always played. Suri's chapter opens only when Grandmother's Cache has been found, which is not on the road: when the red
   sun is back the robot walks to the cache, answers its question, and plays her chapter too, so one run covers every
   chapter of the book. The result counts the chapter fights apart (storyFights, storyLost, stories).
   window.PLAY_NO_STORIES = true before a run: no chapter is started by the robot (Vega still leaves by himself). */
/* playtest(6, true) is the WATCH run: slower, and story scenes are shown line by line instead of skipped */
/* playtest(40, false, true) carries on from the game as it stands (for example a party carried over from Book One).
   playtest(40, false, false, () => G.flags.jg_vega) stops at the first quiet moment (map, town or road) when the test is true. */
async function playtest(speed, watch, resume, until, allStories) {             // resume: carry on from the game as it stands, not a new game
  const K = speed || 25, realNow = performance.now.bind(performance), realTimeout = window.setTimeout.bind(window);
  performance.now = () => realNow() * K;
  window.setTimeout = (fn, ms, ...rest) => realTimeout(fn, (ms || 0) / K, ...rest);
  const sleep = ms => new Promise(r => realTimeout(r, ms));
  const log = [], errors = []; let lineSeen = null, lineAt = 0;
  let shopDue = false, lost = 0, freeHeals = 0, fights = 0, hunts = 0, guard = 0, trainTo = 0, lostHere = 0, huntsHere = 0, retryNode = ''; const bosses = [], hard = {}; let low = 1, down = 0, bag0 = 0;
  /* how hard each fight was: the lowest share of the whole party's HP seen during it, and how many heroes were down at once */
  const partyHp = () => { const all = heroes().concat(bench); return all.reduce((n, u) => n + Math.max(0, u.hp), 0) / all.reduce((n, u) => n + u.max, 0); };
  const bagCount = () => Object.keys(G.items).reduce((n, k) => n + G.items[k], 0);
  const rightOf = texts => { { const k = stPick(texts); if (k >= 0) return k; }                                  // a question or a choice of a hero story (they are not in QUIZ)
    for (const list of Object.values(QUIZ).concat(Object.values(typeof QUIZ_B2 !== 'undefined' ? QUIZ_B2 : {}))) for (const q of list) if (texts.includes(q.a[0]) && q.a.every(a => texts.includes(a))) return texts.indexOf(q.a[0]); return 0; };
  /* go to a place: by ship when it is in another land (the ship is taken from town, as a player would) */
  const goTo = id => { if (regionOf(id) !== regionOf(G.node)) { showMap(); showWorld(); mapWorld = false; sailTo(regionOf(id)); } else travel(id); };   // another land: the World map is opened, then the ship sails
  window.addEventListener('error', e => errors.push(String(e.message)));
  /* the hero stories. chStart: a chapter that someone in an open town can start; chSpot: the place on the map of a chapter that is open.
     A chapter screen and a title card are pressed on by stAuto(). A lost chapter fight costs nothing and is easier the next time, so the robot does not train for it. */
  const chapters = () => Object.keys(STORIES).map(k => STORIES[k]);
  const chStart = () => (window.PLAY_NO_STORIES ? undefined : chapters().find(c => c.start && stCanStart(c) && isOpen(c.start.town)));   // PLAY_NO_STORIES: a run that starts no chapter, to compare with
  const chSpot = () => chapters().find(c => c.spot && G.flags[c.id + '_open'] && !G.flags[c.id + '_done']);
  let storyFights = 0, storyLost = 0; const storyLog = [], evolvedAt = {};
  const hurt = () => G.party.some(m => m.hp / statsFor(G, m).hp < 0.7);
  const prepare = () => {
    while (G.party.some(m => m.hp < 1) && G.items.revive > 0) useFieldItem('revive');
    let n = 0; while (hurt() && n++ < 12 && (G.items.potion > 0 || G.items.hipotion > 0)) useFieldItem(G.items.hipotion > 0 ? 'hipotion' : 'potion');
    closeModal(); if (hurt()) { fullHeal(); freeHeals++; }
  };
  const huntGround = () => { const open = PATH.filter(isOpen).filter(id => NODES[id].type === 'field' && (G.clears[id] || 0) >= 1); return open[open.length - 1]; };
  if (!(resume && G)) newGame();
  const steps = 20000 * 40 / K;                                        // the step limit allows the same playing time at any speed
  while (guard++ < steps) {
    await sleep(30);
    if (modalOpen() && mode !== 'battle') { closeModal(); continue; }
    if (until && (mode === 'map' || mode === 'town' || mode === 'field') && !mapWalk && until()) { log.push('stopped by the test at ' + G.node); break; }
    if (mode === 'story') {
      if (story && story.lines[story.i].pick) { storyPick(rightOf(story.lines[story.i].pick.map(x => x.t))); continue; }   // a question in the story: answer it
      if (story && !watch && story.lines.some((l, i) => i > story.i && l.pick)) { storyNext(); storyNext(); continue; }      // a question is coming: do not skip past it
      if (!watch || !story) { storySkip(); continue; }
      const key = story.lines[story.i];                               // watch run: leave each line on screen for a moment
      if (key !== lineSeen) { lineSeen = key; lineAt = realNow(); }
      else { const speaking = typeof voice !== 'undefined' && !voice.paused && !voice.ended, waited = realNow() - lineAt;   // playtest(40, 'listen'): fights and walking at full speed, but each spoken line is heard to its end
        if (watch === 'listen' ? (waited > 1200 && !speaking) || waited > 30000 : waited > 2400) { storyNext(); storyNext(); } }
      continue;
    }
    if (mode === 'dungeon') { dungeonAuto(); continue; }
    if (mode === 'chapter' || mode === 'card') { stAuto(); continue; }  // a hero story: the card button, a rest when a hero is hurt, then the big button
    if (mode === 'battle') {
      if (!auto) toggleAuto();
      if (!ended) { if (low === 1 && down === 0) bag0 = bagCount(); low = Math.min(low, partyHp() - 1e-6); down = Math.max(down, heroes().concat(bench).filter(u => u.hp <= 0).length); continue; }
      const defeat = $('over').textContent.includes('DEFEAT'), names = foes().map(f => f.name).join(', '); fights++;
      if (B.story) {                                                   // a chapter fight: nothing is lost and it is easier the next time, so no training; counted apart
        storyFights++; if (defeat) storyLost++; low = 1; down = 0;
        if (B.boss && !defeat) storyLog.push(foes()[0].name + ': beaten by ' + heroes().concat(bench).map(u => u.name + ' Lv ' + u.lvl).join(', ') + (G.lost[B.story] ? ', after ' + G.lost[B.story] + ' lost' : ''));
        const bs = [...$('over').querySelectorAll('button')]; (defeat ? bs[bs.length - 1] : bs[0]).click(); continue;
      }
      { const ids = G.party.map(m => m.id); if (ids.length > 3) { const k = fights % ids.length; G.team = [0, 1, 2].map(i => ids[(k + i) % ids.length]); } }   // the robot takes turns: each fight a different three, so every hero fights and you see the swap
      { const land = (landOf(G.node) || {}).id || '?', h = hard[land] = hard[land] || { fights: 0, lost: 0, lows: [], downs: 0, boss: '' };
        if (B.boss) h.boss += (h.boss ? '; ' : '') + (defeat ? 'LOST' : 'won') + ' at Lv ' + lead().lvl + ', party HP fell to ' + Math.round(low * 100) + '%, ' + down + ' down at once, ' + (bag0 - bagCount()) + ' items used';
        else { h.fights++; if (defeat) h.lost++; h.lows.push(low); h.downs += down ? 1 : 0; }
        low = 1; down = 0; }
      if (defeat) {
        lost++; lostHere++; retryNode = G.node; trainTo = lead().lvl + 1;
        if (lost > 60) { log.push('GAVE UP at ' + names); break; }
        [...$('over').querySelectorAll('button')].pop().click(); continue;
      }
      if (B.boss) { bosses.push({ boss: foes()[0].name, level: lead().lvl, lostFirst: lostHere, trainingFights: huntsHere });
        log.push(foes()[0].name + ': beaten at Kai Lv ' + lead().lvl + ', lost ' + lostHere + ' times first, ' + huntsHere + ' training fights, weapons ' + G.party.map(m => G.gear[m.id].w).join('') + ', armour ' + G.party.map(m => G.gear[m.id].a).join('') + ', Sol ' + G.gil); lostHere = 0; huntsHere = 0; }
      $('over').querySelector('button').click(); continue;
    }
    if (trainTo && lead().lvl >= trainTo) { trainTo = 0; shopDue = true; }
    if (mode === 'map') {
      if (mapWalk) continue;
      const smith = G.party.some(m => canForge(m.id, 'w') || canForge(m.id, 'a')), town = PATH.find(id => regionOf(id) === regionOf(G.node) && NODES[id].type === 'town');   // the town of the land the party is in
      if ((smith || shopDue) && G.node !== town && isOpen(town)) { travel(town); continue; }
      if (smith || shopDue) { shopDue = false; if (G.node === town) { enterNode(G.node); continue; } }
      if (trainTo) { const g = huntGround(); if (g) { goTo(g); continue; } trainTo = 0; }
      const far = r => { if (regionOf(G.node) === r) return false; goTo(PATH.find(id => regionOf(id) === r && NODES[id].type === 'town')); return true; };
      const cs = chSpot(); if (cs) { if (!far(SIDE[cs.spot].region)) travelSide(cs.spot); continue; }                    // a hero story is open: go to its place
      const c0 = chStart(); if (c0) { if (far(regionOf(c0.start.town))) continue; if (G.node !== c0.start.town || G.at) travel(c0.start.town); else enterNode(G.node); continue; }   // someone has one to start
      if (!window.PLAY_NO_STORIES && G.flags.ds_sun && !G.flags.side_ds_cache && G.flags.ds_suri && !G.flags.su_open && sideOpen('ds_cache')) { if (!far(SIDE.ds_cache.region)) travelSide('ds_cache'); continue; }   // the cache that opens Suri's chapter
      const [goal] = objective(); if (!goal) break;
      goTo(retryNode && isOpen(retryNode) ? retryNode : goal); retryNode = ''; continue;
    }
    if (mode === 'town') {
      { const c0 = chStart(); if (c0 && c0.start.town === G.node) { stBegin(c0.id); continue; } }
      inn(G.node); const shop = NODES[G.node].shop;
      const sold = NODES[G.node].mats || {};
      for (const slot of ['w', 'a']) for (let pass = 0; pass < 4; pass++) G.party.forEach(m => {
        const r = recipe(m.id, slot); if (!r) return;
        Object.keys(r.mats).forEach(k => { while (sold[k] && (G.mats[k] || 0) < r.mats[k] && G.gil >= sold[k] + r.fee) buyMat(G.node, k); });
        if (canForge(m.id, slot)) forge(G.node, m.id, slot);
      });
      Object.keys(wearRecipes(G.node)).forEach(k => { if (!G.wear[k] && canCraft(G.node, k) && G.gil > wearRecipes(G.node)[k].fee + 3000) { craftWear(G.node, k); const s = WEAR[k].slot, m = G.party.find(x => !G.gear[x.id][s]); if (m) equipPiece(m.id, s, k); } });   // one of each of this land's boots and kits, when there is Sol to spare
      const sells = NODES[G.node].wear || [], want = { kai: ['charm', 'ring'], lyra: ['locket', 'ring'], ren: ['fury', 'band'], suri: ['band', 'charm'], vega: ['charm', 'band'] }, boots = ['wind', 'travel'];
      G.party.forEach(m => [['k', want[m.id]], ['b', boots]].forEach(([slot, picks]) => {
        const pick = picks.find(k => sells.includes(k)), have = picks.indexOf(G.gear[m.id][slot]);
        if (!pick || (have >= 0 && have <= picks.indexOf(pick)) || G.gil < WEAR[pick].price + 150 || WEAR[pick].price > 1200) return;
        buyWear(G.node, pick); equipPiece(m.id, slot, pick);
      }));
      if (shop.includes('antidote')) while (G.gil >= 200 && G.items.antidote < 3 && chapterNow() >= 2) buy(G.node, 'antidote');
      if (shop.includes('remedy')) while (G.gil >= 600 && G.items.remedy < 3) buy(G.node, 'remedy');
      if (G.dragon && G.dragon.stage >= 1) ['ember', 'shell', 'thorn', 'core'].forEach(k => { let n = 0; while ((G.mats[k] || 0) > 6 && G.dragon.stage < 3 && n++ < 12 && mode === 'town') feedDragon(k); });
      if (mode === 'story') continue;                                  // the dragon grew: let its scene play
      while (G.gil >= 200 && shop.includes('hipotion') && G.items.hipotion < 8) buy(G.node, 'hipotion');
      while (G.gil >= 900 && shop.includes('megapotion') && G.items.megapotion < 3) buy(G.node, 'megapotion');
      while (G.gil >= 700 && shop.includes('hiether') && G.items.hiether < 3) buy(G.node, 'hiether');
      while (G.gil >= 60 && G.items.potion < 8) buy(G.node, 'potion');
      if (shop.includes('revive')) while (G.gil >= 500 && G.items.revive < 3) buy(G.node, 'revive');
      closeModal(); shopDue = false; showMap(); continue;
    }
    if (mode === 'field') {
      prepare();
      if (trainTo && (G.clears[G.node] || 0) >= 1) { hunts++; huntsHere++; fieldFight(G.node, true); continue; }
      if (trainTo) { showMap(); continue; }
      if ((G.clears[G.node] || 0) < 3) fieldFight(G.node, false); else { shopDue = true; showMap(); } continue;
    }
    if (mode === 'boss') {
      if (trainTo) { showMap(); continue; }
      prepare(); const b = $('screen').querySelector('.side button.primary');
      if (b && !b.textContent.startsWith('Rest')) b.click(); else showMap(); continue;
    }
  }
  performance.now = realNow; window.setTimeout = realTimeout;
  const margin = Object.keys(hard).map(k => { const h = hard[k], pc = x => Math.round(x * 100) + '%'; return k + ': ' + h.fights + ' road and dungeon fights, ' + h.lost + ' lost, party HP fell to ' + pc(Math.min(...h.lows)) + ' at worst and ' + pc(h.lows.reduce((a, b) => a + b, 0) / h.lows.length) + ' on average, a hero fell in ' + h.downs + '; boss: ' + h.boss; });
  return { done: !!G && LANDS.every(l => G.flags[l.sunFlag]) && !!G.flags.done, margin, fights, storyFights, storyLost, stories: storyLog, evolved: G ? Object.keys(G.evo || {}) : [], lost, trainingFights: hunts, freeHeals, bosses: bosses.map(b => b.boss + ' Lv ' + b.level + (b.lostFirst ? ' (lost ' + b.lostFirst + ' first, ' + b.trainingFights + ' training fights)' : '')), endLevel: G ? lead().lvl : 0, levels: G ? G.party.map(m => m.id + ' ' + m.lvl) : [], team: G ? teamOf(G) : [],
    flags: G ? Object.keys(G.flags) : [], gil: G ? G.gil : 0, errors, log };
}
