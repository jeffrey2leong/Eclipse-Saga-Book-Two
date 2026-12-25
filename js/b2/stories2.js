/* Eclipse Saga, Book Two: THE HERO STORIES. Suri's chapter and Vega's chapter, the leave-and-return, and the evolution
   of every hero but Kai. One classic script. It ADDS to the tables of the engine; it changes nothing that is already there.
   Load it after js/b2/land4.js and before js/b2/world.js.
   Every id of this book's chapters starts with su_ (Suri) or vg_ (Vega).

   The engine functions here start with st (the stories) or evo (the evolutions). */
/* ==================================================================================================================
   PART A: THE HERO STORIES ENGINE. THIS PART IS THE SAME IN ALL THREE BOOKS (js/stories1.js, js/b2/stories2.js, js/b3/stories3.js).
   Change it in one book and copy it to the others, as with js/travel.js. Part B, below it, is this book's own chapters.

   What it does
     1  EVO        each hero other than Kai evolves ONCE, at the end of their own chapter: a new look, a stronger
                   version of their own element, and a new finishing move. G.evo = { lyra: 1, ... }.
     2  solo       a SWITCH chapter is played as that hero alone (G.solo = { id, hero }): the party is not touched,
                   only the list of who fights changes. A hero who has gone ahead and not come back yet is in G.gone.
     3  chapters   a chapter is a list of steps: scene, fight, ask (a question), choose, evolve. G.chap[id] is the step
                   it has reached. It is shown on its own screen (mode 'chapter'), with one big button for the next step.
     4  fights     the monsters of a chapter are sized to the heroes who fight them, when the fight starts, so the same
                   chapter is fair for a party of level 6 and of level 40. A lost fight costs nothing and makes the
                   next try a little easier.

   WHERE THE ENGINE CALLS THIS FILE (every call is a single line). Each is written so that
   the game works unchanged while this file is not loaded:  typeof stX === 'function' && stX(...)
     data.js      statsFor()            return evoStats(state, m.id, st)
     equip.js     sheet()               the same, round its heroStats() call
     battle.js    teamOf()              const solo = stTeam(state); if (solo) return solo;   and leave out stOut(state, id)
                  startBattle()         the reserve leaves out stOut(BS, m.id);  if (cfg.ally) units.push(stAllyUnit(cfg.ally))
                  nextTurn()            an ally with its own act():  later(450, active.act || dragonAct)
                  grantXp()             skip stNoXp(state, m.id)
                  artKey()              evoArt(BS, u.id) in place of HEROES[u.id].art || u.id;  dragonOut() leaves a companion out
                  doMagic(), firestorm  total *= evoSpell(BS, a, el)
                  enemyAct(), fireSpecial()   m = evoWeak(BS, h, m)
                  doOverdrive()         name = evoOdName(BS, a.id);  const evoMs = evoOverdrive(a, t); if (evoMs) { later(evoMs > 1 ? evoMs : 2500, endTurn); return; }
                  renderMenu()          the FINISHER row shows evoOdName(BS, a.id)
     game.js      FLAGS                 ST_FLAGS are added
                  newState()            evo: {}, chap: {}, lost: {}, gone: {}
                  cleanState()          stClean(s, out) straight after out = newState()
                  showMap(), showTown() if (stResume()) return;      (a save made in the middle of a hero story)
                  enterNode()           if (stEnter(id, go)) return;  (a hero leaves, a hero comes back)
                  showParty()           the rows are stPartyList(); each row adds evoPartyHtml(m); the note stPartyNote()
                  partySwap()           refuses a hero who is stOut(G, id)
                  drawWorld()           mode 'chapter' and 'card' draw the standing heroes too; art is evoArt(G, id)
                  drawWorld()           a place of a chapter (stPlaceOn()) is drawn by the 3D town layer;  autosave() and saveTo() do nothing while G.noSave (tools/storytour.js)
     regions.js   sideEnter()           if (s.kind === 'story') return stShow(s.story);
     townwalk.js  townTalk()            if (stAt(id, pid, other)) return;   showTown(): the buttons of stTownButtons(id)
                  walking(), townClick()   a place of a chapter is walked in like a town: stPlaceOn(), stPlaceClick(hit, x, y)
     town3d.js    enter()               cfg.lead: the model of the one who walks (the hero of a switch chapter), cfg.leadName
     quests.js    showQuests()          h += stQuestHtml()
     travel.js    PACK gets 'evo'; packOf, stateWith and mergePacks keep the higher number; ways() is empty while G.solo
     cutscene.js  showLine()            the close-up is evoFace(speaker, key); a picture named by art: or cast: goes through evoHave()
                  showTheatre()         SCENE_NEXT and SCENE_PIECES in both books; the scenes of the chapters under "Hero stories"
     battle3d.js, town3d.js             the models of the evolved heroes (<hero>_evo_b.glb, <hero>_evo_walk.glb; evoWalk())
     tools/playtest.js   mode 'chapter' or 'card': stAuto();   a pick in a story: stPick(texts)
   ================================================================================================================== */

/* ---------- A1. the evolutions ---------- */
/* The same rules for all six. Numbers: HP +8%, attack +10%, magic +10% (one of Kai's four form steps is HP +8%,
   attack and magic +12%); spells of the hero's own element x1.2; a hit by the element that beats theirs is x1.25, not
   x1.5; the finishing move is 15% stronger than the old one and does one more thing. */
const EVO_STEP = { hp: 1.08, atk: 1.1, mag: 1.1, spell: 1.2, weak: 1.25, od: 1.15 };
const EVO = {
  lyra: { title: 'Lightkeeper', art: 'lyra_evo', od: 'Lighthouse Blaze', chapter: 'ly', book: 1,
    odText: 'Fire on every monster, and its light heals each standing hero by 15% of their HP.',
    look: 'Her red robe holds the light of the great lamp: a white and gold keeper\'s mantle, and a small lantern on her staff.' },
  ren: { title: 'Roadguard', art: 'ren_evo', od: 'Oath Lance', chapter: 'rn', book: 1,
    odText: 'One great dive that goes through armour and delays the monster. Then the whole party has Protect for 2 turns.',
    look: 'The white mantle of the road guard over his blue armour, and a small pennant on his spear.' },
  suri: { title: 'Wayfinder', art: 'suri_evo', od: 'Twelve Home', chapter: 'su', book: 2,
    odText: 'Twelve arrows, one for every cart, shared among the monsters. Flying monsters take them in full.',
    look: 'The caravan master\'s long coat, and a disc of gold glass that throws a path of light.' },
  vega: { title: 'Bloom Knight', art: 'vega_evo', od: 'Dawn Bloom', chapter: 'vg', book: 2,
    odText: 'One great cut. Then blossom closes his wounds: Vega gets back 20% of his HP.',
    look: 'The same black armour, with thin lines of green and silver, white blossom on one shoulder and a mantle the colour of leaves.' },
  tavi: { title: 'Raincaster', art: 'tavi_evo', od: 'Long Cast', chapter: 'ta', book: 3,
    odText: 'One great cast that hooks the monster and delays it. Then the rain comes down: every monster is slowed for 2 turns.',
    look: 'A cloud-fisher\'s long coat of storm silk, white on sea-blue, over her quilted jacket, and her grandfather\'s rainbow ribbon tied to her kite-hook.' },
  wick: { title: 'Lamplighter', art: 'wick_evo', od: 'Forty Whys', chapter: 'wk', book: 3,
    odText: 'Forty small flashes in the colour of its glass, and the monster is delayed. Then it stops to think: its defence is down for 2 turns.',
    look: 'The same dented brass, polished till it shines, a new cap with a small brass leaf, and a tall steady flame in the shape of a star.' }
};
/* pictures: the evolved battle pose, art/<hero>_evo_b_cut.png (also the standing figure in scenes, the face on the Party screen
   and in close-ups). The 3D model made from it is models/<hero>_evo_b.glb. The face boxes are the hero's own. */
Object.assign(ART, {
  lyra_evo: { file: 'lyra_evo_b_cut', h: 208, face: [0.5, 0.32, 0.24] },
  ren_evo: { file: 'ren_evo_b_cut', h: 250, face: [0.5, 0.335, 0.2] },
  suri_evo: { file: 'suri_evo_b_cut', h: 192, face: [0.525, 0.17, 0.25] },
  vega_evo: { file: 'vega_evo_b_cut', h: 215, face: [0.505, 0.225, 0.18] },
  tavi_evo: { file: 'tavi_evo_b_cut', h: 188, face: [0.47, 0.36, 0.22] },
  wick_evo: { file: 'wick_evo_b_cut', h: 130, face: [0.42, 0.48, 0.52] },
  /* the standing pose, art/<hero>_evo_walk_cut.png: the face in close-ups and on the Party screen, the figure outside battle */
  lyra_evo_stand: { file: 'lyra_evo_walk_cut', h: 200, face: [0.505, 0.135, 0.26] },
  ren_evo_stand: { file: 'ren_evo_walk_cut', h: 205, face: [0.475, 0.12, 0.2] },
  suri_evo_stand: { file: 'suri_evo_walk_cut', h: 192, face: [0.49, 0.11, 0.3] },
  vega_evo_stand: { file: 'vega_evo_walk_cut', h: 208, face: [0.47, 0.075, 0.26] },
  tavi_evo_stand: { file: 'tavi_evo_walk_cut', h: 168, face: [0.43, 0.135, 0.3] },
  wick_evo_stand: { file: 'wick_evo_walk_cut', h: 120, face: [0.48, 0.45, 0.6] }
});
const evoOn = (state, id) => !!(state && state.evo && EVO[id] && state.evo[id] >= 1);
function evoStats(state, id, st) {
  if (!evoOn(state, id)) return st;
  return Object.assign({}, st, { hp: Math.round(st.hp * EVO_STEP.hp), atk: st.atk * EVO_STEP.atk, mag: st.mag * EVO_STEP.mag });
}
/* the own element of a hero: Wick's is the colour of its glass, whatever it is */
const evoOwnEl = (state, a) => (a.id === 'wick' ? a.el || glassOf(state) : HEROES[a.id].el);
/* a spell of the hero's own element */
const evoSpell = (state, a, el) => (a && a.hero && evoOn(state, a.id) && evoOwnEl(state, a) === el ? EVO_STEP.spell : 1);
/* a hit on a hero by the element that beats theirs */
const evoWeak = (state, h, m) => (m > 1 && h && h.hero && evoOn(state, h.id) ? EVO_STEP.weak : m);
const evoOdName = (state, id) => (evoOn(state, id) ? EVO[id].od : HEROES[id].od);
/* the picture of a hero: the evolved one when it is painted, the hero's own until then */
function evoArt(state, id) {
  const base = HEROES[id].art || id;
  return evoOn(state, id) && typeof artPic === 'function' && artPic(EVO[id].art) ? EVO[id].art : base;
}
/* the standing picture of an evolved hero (outside battle: the Party screen, the figures on a road or in a chapter); the
   battle pose until it is there, the hero's own until that is there */
function evoStand(state, id) { const k = evoArt(state, id); return k === (EVO[id] || {}).art && ART[k + '_stand'] && artPic(k + '_stand') ? k + '_stand' : k; }
/* the close-up of a picture named by a scene (art: { Lyra: 'lyra_evo' }): the standing pose when it is there */
function evoClose(key) { const k = evoHave(key); return k === key && ART[k + '_stand'] && artPic(k + '_stand') ? k + '_stand' : k; }
/* a picture of an evolved hero that is missing: the hero's own picture stands in (a scene's cast and close-ups) */
function evoHave(key) { const id = Object.keys(EVO).find(h => EVO[h].art === key); return id && !artPic(key) ? HEROES[id].art || id : key; }
/* the face of a speaker in any scene of any book: once evolved, and once the new picture is painted, a hero speaks with the new face */
function evoFace(w, key) {
  const id = Object.keys(EVO).find(h => HEROES[h] && HEROES[h].name === w);
  return id && typeof G !== 'undefined' && G && evoOn(G, id) && artPic(EVO[id].art) ? evoClose(EVO[id].art) : key;
}
/* the walking model of an evolved hero in a town: models/<hero>_evo_walk.glb (js/town3d.js uses the hero's own model until it is made).
   In battle the model of an evolved hero is models/<hero>_evo_b.glb (js/battle3d.js). */
const evoWalk = (state, id) => (evoOn(state, id) ? id + '_evo_walk' : '');
/* one more line under a hero's name on the Party screen */
function evoPartyHtml(m) {
  const e = EVO[m.id]; if (!e) return '';
  if (m.id === 'wick' && evoOn(G, 'wick')) { const el = glassOf(G); return '<br><small class="gold">Evolved: ' + e.title + '</small><br><small>' + el + ' magic +20% (the colour of its glass). ' + weakTo(el) + ' hurts less. Finishing move: ' + e.od + '</small>'; }
  return evoOn(G, m.id) ? '<br><small class="gold">Evolved: ' + e.title + '</small><br><small>' + HEROES[m.id].el + ' magic +20%. ' + weakTo(HEROES[m.id].el) + ' hurts less. Finishing move: ' + e.od + '</small>'
    : '<br><small>Has a story of their own, not finished yet.</small>';
}
/* the finishing move of an evolved hero. Called from doOverdrive() after its opening lines. The answer is how long the move
   takes in milliseconds (the turn ends then), or false when the hero has not evolved.
   Each move is a small show of its own. The hero's model moves: u.pose is a move made on the spot ({ t0, dur, every, lift }: a new
   swing every `every` ms), u.dash a run to the monster. The hero shines in the colour of the move (u.shine). And the effect fits
   the name: the fx types rays, arrow, lance, shield, pillar, petals, cast, rain and stars are drawn in js/battle.js. */
function evoOverdrive(a, t) {
  if (!evoOn(BS, a.id)) return false;
  const k = EVO_STEP.od, t0 = now(), h = A(a).h, shine = (u, color, ms) => { u.shine = { color, end: now() + ms }; };
  let ms = 3000;
  if (a.id === 'lyra') {                                               // Lighthouse Blaze: she lifts the lamp-staff and its beam sweeps the field and burns every monster; then its light heals the party
    const col = '#ffd27a', lamp = { x: a.x - 16, y: a.y - h - 4 };
    a.pose = { t0: t0 + 150, dur: 2550, every: 850, lift: 12 }; shine(a, col, 2800);
    addFx({ type: 'rays', x: lamp.x, y: lamp.y, color: '#ffe9a8', turns: 2, t0: t0 + 250, dur: 2000 });
    alive(foes()).forEach(f => {
      const m = mult('Fire', f.el), total = a.mag * 2.6 * k * power(a) * m, fy = f.y - A(f).h * 0.45;
      for (let i = 0; i < 5; i++) later(700 + i * 220, () => {
        const last = i === 4;
        if (i % 2 === 0) addFx({ type: 'beam', x1: lamp.x, y1: lamp.y, x2: f.x, y2: fy, color: col, t0: now(), dur: last ? 420 : 300 });
        addFx({ type: 'blast', x: f.x + (last ? 0 : rnd(-40, 40)), y: last ? f.y : fy + rnd(-30, 30), r: last ? 125 : 40, color: col, t0: now() + 60, dur: last ? 800 : 380 });
        hit(f, total * (last ? 0.4 : 0.15), last ? tagOf(m) : '', '#ffd28a'); flash(last ? '#fff' : col, last ? 220 : 70);
      });
    });
    later(2000, () => {
      sound('heal');
      alive(heroes()).forEach(u => { const n = Math.round(u.max * 0.15); u.hp = Math.min(u.max, u.hp + n); pop('+' + n, u.x, topY(u) + 10, '#7dff9a', 22); shine(u, '#fff0b8', 800); addFx({ type: 'pillar', x: u.x, y: u.y, color: '#ffe9a8', t0: now(), dur: 900 }); });
      renderStatus();
    });
  } else if (a.id === 'suri') {                                        // Twelve Home: three draws of the bow send twelve arrows up, and they come down as rain, one by one
    const total = a.atk * 6.5 * k * power(a), col = '#ffd24a', bow = { x: a.x + 44, y: a.y - h * 0.62 }; ms = 3350;
    a.pose = { t0: t0 + 200, dur: 2400, every: 800 }; shine(a, col, 2700);
    for (let v = 0; v < 3; v++) later(480 + v * 800, () => { sound('kiball'); for (let j = 0; j < 4; j++) addFx({ type: 'arrow', x1: bow.x, y1: bow.y, x2: bow.x + 150 + j * 46 + v * 20, y2: -60, s: 1.4, color: col, t0: now() + j * 45, dur: 300 }); });
    for (let i = 0; i < 12; i++) later(770 + i * 145, () => {
      const list = alive(foes()); if (!list.length) return; const f = list[i % list.length], last = i === 11, x = f.x + rnd(-26, 26), y = f.y - A(f).h * rnd(0.3, 0.55);
      addFx({ type: 'arrow', x1: x - 170 - rnd(0, 40), y1: -50, x2: x, y2: y, s: 1.9, color: col, t0: now(), dur: 280 });
      later(280, () => {
        const g = f.hp > 0 ? f : alive(foes())[0]; if (!g) return;      // the monster fell while the arrow was in the air: it goes to the next one
        addFx({ type: 'blast', x: g === f ? x : g.x, y: last ? g.y : g === f ? y : g.y - A(g).h * 0.4, r: last ? 70 : 26, color: col, t0: now(), dur: last ? 500 : 280 });
        hit(g, total / 12, last ? 'TWELVE!' : '', col); if (last) flash('#fff', 260);
      });
    });
  } else if (a.id === 'vega') {                                        // Dawn Bloom: one run and one great cut that opens in blossom; then the blossom closes his wounds
    const total = a.atk * 6.5 * k * power(a), col = '#8fe89a', ty = t.y - A(t).h * 0.5; ms = 3100;
    shine(a, col, 900); later(350, () => { a.dash = { t0: now(), dur: 1500, tx: t.x - 140 }; });
    later(780, () => {
      addFx({ type: 'cut', x: t.x, y: ty, ang: -0.9, big: true, t0: now(), dur: 340 }); addFx({ type: 'blast', x: t.x, y: t.y, r: 140, color: col, t0: now(), dur: 1000 });
      addFx({ type: 'petals', x: t.x, y: ty, r: 170, n: 34, color: col, t0: now(), dur: 1300 });
      flash('#fff', 300); hit(t, total, 'BLOOM', col);
    });
    later(1900, () => {
      const n = Math.round(a.max * 0.2); if (a.hp <= 0) return;
      a.hp = Math.min(a.max, a.hp + n); pop('+' + n, a.x, topY(a) + 10, '#7dff9a', 24); sound('heal'); a.pose = { t0: now(), dur: 750, every: 750 }; shine(a, col, 1000);
      addFx({ type: 'pillar', x: a.x, y: a.y, color: col, t0: now(), dur: 1000 }); addFx({ type: 'petals', x: a.x, y: a.y - h * 0.45, r: 90, n: 22, rise: true, color: col, t0: now(), dur: 1100 }); renderStatus();
    });
  } else if (a.id === 'tavi') {                                        // Long Cast: the hook flies the whole way, hooks the monster and pulls; then the rain it pulled down slows every monster
    const total = a.atk * 6.5 * k * power(a), col = '#58c8ff', ty = t.y - A(t).h * 0.5, hand = { x: a.x + 40, y: a.y - h * 0.85 }; ms = 3200;
    a.pose = { t0: t0 + 150, dur: 900, every: 450, lift: 10 }; shine(a, col, 1300);
    later(600, () => { addFx({ type: 'cast', x1: hand.x, y1: hand.y, x2: t.x, y2: ty, color: col, t0: now(), dur: 1250 }); sound('cut', { big: true }); });   // the line flies out in a high arc, the hook lands, the line pulls taut
    later(1150, () => {
      addFx({ type: 'blast', x: t.x, y: t.y, r: 130, color: col, t0: now(), dur: 900 }); flash('#fff', 280);
      hit(t, total, 'HOOKED', col); t.next += 100 / speed(t) * 0.6; pop('TURN DELAYED', t.x, topY(t) - 44, '#bfe9ff', 16);
    });
    later(1950, () => {
      sound('heal'); pop('RAIN', 480, 150, col, 24);
      { const fs = alive(foes()); if (fs.length) addFx({ type: 'rain', x: fs.reduce((n, f) => n + f.x, 0) / fs.length, w: 360, color: col, t0: now(), dur: 1250 }); }   // the rain the cast pulled down, and a rainbow over it
      alive(foes()).forEach(f => { addStatus(f, 'slow', 2); });
      renderStatus();
    });
  } else if (a.id === 'wick') {                                        // Forty Whys: the lamp flashes again and again in the colour of its glass; then the monster stops to think
    const col = EL[a.el] || '#ffd24a', total = a.mag * 1.3 * 6.5 * k * power(a), ty = t.y - A(t).h * 0.5; ms = 3300;
    a.pose = { t0: t0 + 150, dur: 2200, every: 550, lift: 8 }; shine(a, col, 2500);
    addFx({ type: 'rays', x: a.x + 6, y: a.y - h * 0.55, color: col, turns: 1, t0: t0 + 250, dur: 2000 });   // the lamp's own light sweeps the field once, in the colour of its glass
    for (let i = 0; i < 8; i++) later(500 + i * 200, () => {
      const last = i === 7;
      addFx({ type: 'blast', x: t.x + (last ? 0 : rnd(-60, 60)), y: last ? t.y : ty + rnd(-50, 50), r: last ? 125 : 32, color: col, t0: now(), dur: last ? 800 : 320 });
      addFx({ type: 'stars', x: t.x + rnd(-50, 50), y: ty + rnd(-40, 40), n: last ? 12 : 4, r: last ? 150 : 60, color: col, t0: now(), dur: last ? 900 : 480 });   // small star-shaped flames: four at each of seven flashes and twelve at the last, forty in all
      if (i % 2 === 0) pop('WHY?', t.x + rnd(-70, 70), topY(t) + rnd(0, 60), col, 18);
      hit(t, total * (last ? 0.3 : 0.1), last ? 'FORTY WHYS' : '', col); if (last) flash('#fff', 260);
    });
    later(2350, () => {
      if (t.hp > 0) { addStatus(t, 'defDown', 2); t.next += 100 / speed(t) * 0.6; pop('IT STOPS TO THINK', t.x, topY(t) - 44, '#ffe9a8', 16); }
      renderStatus();
    });
  } else {                                                             // Ren, Oath Lance: one run and one thrust that goes through the monster; then he raises the spear, and a shield of light stands before every hero
    const total = a.atk * 6.5 * k * power(a), col = '#e8f0ff', ty = t.y - A(t).h * 0.5;
    shine(a, '#9adfff', 900); later(350, () => { a.dash = { t0: now(), dur: 1500, tx: t.x - 150 }; });
    later(780, () => {
      addFx({ type: 'lance', x1: t.x - 120, y1: ty, x2: Math.min(1010, t.x + 300), y2: ty, color: col, t0: now(), dur: 620 }); sound('cut', { big: true });
      addFx({ type: 'blast', x: t.x, y: t.y, r: 140, color: col, t0: now() + 60, dur: 1000 });
      flash('#fff', 300); hit(t, total, 'PIERCE', col); t.next += 100 / speed(t) * 0.6; pop('TURN DELAYED', t.x, topY(t) - 44, '#bfe9ff', 16);
    });
    later(1900, () => {
      sound('guard'); a.pose = { t0: now(), dur: 750, every: 750 };
      alive(heroes()).forEach(u => { addStatus(u, 'protect', 2, u !== a); shine(u, '#9adfff', 1000); addFx({ type: 'shield', u, color: '#9adfff', t0: now(), dur: 1000 }); });
      renderStatus();
    });
  }
  darkEnd = t0 + ms - 100;
  return ms;
}

/* ---------- A2. who fights: a hero alone, a hero who is away, a companion ---------- */
const stTeam = state => (state && state.solo && HEROES[state.solo.hero] && state.party.some(m => m.id === state.solo.hero) ? [state.solo.hero] : null);
/* true for a hero who takes no part in fights now: everyone but the hero of a solo story; or a hero who has gone ahead */
const stOut = (state, id) => !!state && (state.solo ? id !== state.solo.hero : !!(state.gone && state.gone[id]));
/* in a solo story only its hero gains XP (a hero who is away keeps pace with the party, so comes back at its level) */
const stNoXp = (state, id) => !!(state && state.solo && id !== state.solo.hero);
/* a companion of a solo story: stands beside the hero, cannot be hurt, and acts by itself (like the summoned dragon) */
function stAllyUnit(spec) {
  return { id: spec.key, tid: spec.art, name: spec.name, hero: false, ally: true, el: spec.el, hp: 1, max: 1, atk: 0, spd: spec.spd || 10, tpl: {}, charging: 0, turns: 0, phase: 1,
    x: spec.x || 196, y: spec.y || 318, st: {}, hitT: -9999, vanT: -9999, dash: null, guard: false, awake: 0, spec, act: stAllyAct };
}
function stAllyAct() {
  const c = active, list = alive(foes()); if (ended) return; if (!list.length) return finishBattle('win');
  const s = c.spec, hero = alive(heroes())[0]; c.turns++;
  if (hero && s.heal && c.turns % (s.every || 3) === 0 && hero.hp < hero.max * 0.8) {
    const n = Math.round(hero.max * s.heal); hero.hp = Math.min(hero.max, hero.hp + n);
    chosen = s.moves[1]; showBanner(c.name, s.moves[1]); hint(c.name + ' ' + s.moves[1] + '.'); renderMenu(); sound('heal');
    pop('+' + n, hero.x, topY(hero) + 10, '#7dff9a', 24); addFx({ type: 'charge', u: hero, color: '#7dff9a', t0: now(), dur: 700 }); renderStatus();
    return later(1000, () => endTurn());
  }
  const t = list.slice().sort((p, q) => p.hp - q.hp)[0], total = (hero ? hero.atk : 100) * 1.3 * s.hit * rnd(0.92, 1.08);
  chosen = s.moves[0]; showBanner(c.name, s.moves[0]); hint(c.name + ' ' + s.moves[0] + '.'); renderMenu();
  addFx({ type: 'kiball', x1: c.x + 40, y1: c.y - A(c).h * 0.6, x2: t.x, y2: t.y - A(t).h * 0.5, color: '#ffe9a8', t0: now(), dur: 260 });
  later(280, () => { addFx({ type: 'blast', x: t.x, y: t.y - A(t).h * 0.4, r: 34, color: '#ffe9a8', t0: now(), dur: 300 }); hit(t, total, '', '#ffe9a8'); });
  later(1100, () => endTurn());
}

/* ---------- A3. chapters ---------- */
const STORIES = {};                    // the chapters of this book, by id ('ly', 'rn', 'su', 'vg')
const ST_Q = {};                       // their questions, by key:  { q, a: [right, wrong, wrong, wrong], why }
const ST_QUIZ = [];                    // the same questions as a list (the robot playtest finds the right answer here)
const ST_FLAGS = [];                   // story flags kept in a save
const ST_VOICED = true;              // set to true when tools/voice_batch.py has spoken the lines (<scene>_<line>.ogg)
let stNow = '', stCardThen = null, stWalk = null; const stSeen = {};
/* the voice file of a line that is not in a scene (see tools/export_lines.js): <chapter>_offer_0 the townsperson's offer,
   <question>_q_0 the question and _1 its lesson, <question>_a_<n> answer n, <chapter>_choose_0 the question of a choice */
const stV = file => (ST_VOICED ? { v: file } : {});
/* a scene of a chapter watched from the title screen (Story scenes) is spoken too: js/cutscene.js asks this */
const stVoicedScene = id => ST_VOICED && !!SCENES[id] && !SCENES[id].from && Object.keys(STORIES).some(k => id.indexOf(k + '_') === 0);
/* a chapter may have other words for a game that is already past the place where the hero would come back (startSceneLate ...) */
const stLate = (ch, k) => (ch.ret && ch.ret.late && ch.ret.late() && ch[k + 'Late']) || ch[k];
function stAdd(ch) {
  STORIES[ch.id] = ch;
  [ch.id + '_open', ch.id + '_done'].concat(ch.mode === 'switch' ? [ch.id + '_back'] : [], ch.spot ? ['side_' + ch.spot] : []).forEach(f => { if (!ST_FLAGS.includes(f)) ST_FLAGS.push(f); });
  Object.keys(ch.questions || {}).forEach(k => { ST_Q[k] = ch.questions[k]; ST_QUIZ.push(ch.questions[k]); });
  if (typeof FLAGS !== 'undefined') ST_FLAGS.forEach(f => { if (!FLAGS.includes(f)) FLAGS.push(f); });     // when game.js is loaded first
}
/* the save fields of the hero stories, made if they are not there (an older save) */
function stState(g) { g = g || G; ['evo', 'chap', 'lost', 'gone'].forEach(k => { if (!g[k] || typeof g[k] !== 'object') g[k] = {}; }); return g; }
/* cleanState: the fields are rebuilt one value at a time, like the rest of a save */
function stClean(s, out) {
  const n = (v, hi) => Math.max(0, Math.min(hi, Math.round(Number(v) || 0))), ids = Array.isArray(s.party) ? s.party.map(m => m && m.id) : [];
  out.evo = {}; out.chap = {}; out.lost = {}; out.gone = {};
  Object.keys(EVO).forEach(id => { if (s.evo && n(s.evo[id], 9) >= 1) out.evo[id] = 1; });
  Object.keys(STORIES).forEach(id => { const c = n(s.chap && s.chap[id], STORIES[id].steps.length), l = n(s.lost && s.lost[id], 9); if (c) out.chap[id] = c; if (l) out.lost[id] = l; });
  Object.keys(HEROES).forEach(id => { if (id !== 'kai' && s.gone && s.gone[id] && ids.includes(id)) out.gone[id] = true; });
  const so = s.solo; if (so && typeof so === 'object' && STORIES[so.id] && STORIES[so.id].hero === so.hero && ids.includes(so.hero) && s.flags && s.flags[so.id + '_open'] && !s.flags[so.id + '_done']) out.solo = { id: so.id, hero: so.hero };
  return out;
}
const stHas = id => !!G && G.party.some(m => m.id === id) && !stOut(G, id);
const stName = id => HEROES[id].name;
const stLvl = () => teamOf(G).reduce((n, id) => Math.max(n, G.party.find(m => m.id === id).lvl), 1);
/* the lines of a scene as they are played now: a line with has: 'ren' is said only when Ren is with the party */
function stLines(id) {
  const sc = SCENES[id], src = sc.from && SCENES[sc.from];           // from: a scene that is another one with a few lines changed: the lines that are the same share its voice files
  return sc.lines.map((l, i) => Object.assign(ST_VOICED ? { v: (src && src.lines[i] && src.lines[i].t === l.t ? sc.from : id) + '_' + i } : {}, l)).filter(l => !l.has || stHas(l.has));
}
function stPlay(id, then) { playLines(stLines(id), SCENES[id].bg, then); }
/* a title card: "Meanwhile, Ren...", "Back with Kai" */
function stCard(title, text, bg, then) {
  stPlaceNow = null; setMode('card'); if (bg) screenBg = bg; closeModal(); stCardThen = then; sound('save');
  $('screen').innerHTML = '<div class="win" style="left:180px;top:170px;width:600px;padding:22px 24px;text-align:center;border-color:#ffe14a"><h2 style="font-size:30px;margin:0 0 12px">' + esc(title) + '</h2>' +
    '<p style="font-size:17px;line-height:1.45">' + esc(text) + '</p><p><button id="stCardBtn" class="inline primary" onclick="stCardGo()">Go on</button></p></div>';
}
function stCardGo() { const then = stCardThen; stCardThen = null; sound('click'); if (then) then(); }

/* --- starting a chapter --- */
const stCanStart = ch => !G.flags[ch.id + '_open'] && !G.solo && G.party.some(m => m.id === ch.hero) && !stOut(G, ch.hero) && !!ch.opens();
/* a townsperson who starts a chapter (townTalk asks this before the person's usual role). other = what the person does otherwise */
function stAt(town, pid, other) {
  if (!G) return false; stState();
  const ch = Object.keys(STORIES).map(k => STORIES[k]).find(c => c.start && c.start.town === town && c.start.person === pid && stCanStart(c)); if (!ch) return false;
  const person = TOWN_WALK[town].people.find(p => p.id === pid);
  townSay(town, [Object.assign(stV(ch.id + '_offer_0'), { w: person.speaker, t: ch.start.offer, pick: [{ t: ch.start.yes, go: () => stBegin(ch.id) }, { t: 'Not now', go: other }] })], null, person);
  return true;
}
/* the same, for a town shown as a menu: buttons for panel() */
function stTownButtons(town) {
  if (!G) return []; stState();
  return Object.keys(STORIES).map(k => STORIES[k]).filter(c => c.start && c.start.town === town && stCanStart(c)).map(c => [esc(c.start.button), 'stBegin(\'' + c.id + '\')']);
}
function stBegin(id) {
  const ch = STORIES[id]; stState(); if (!ch || !stCanStart(ch)) return;
  if (typeof Town3D !== 'undefined' && Town3D.ok && Town3D.leave) Town3D.leave();
  stPlay(stLate(ch, 'startScene'), () => {
    G.flags[id + '_open'] = true; G.chap[id] = 0;
    if (ch.mode !== 'switch') { autosave(); showMap(); toast('New story: ' + ch.name + '. Look for ' + SIDE[ch.spot].name + ' on the map.'); return; }
    G.solo = { id, hero: ch.hero }; const m = G.party.find(p => p.id === ch.hero), st = statsFor(G, m); m.hp = st.hp; m.mp = st.mp; autosave();
    stCard('Meanwhile, ' + stName(ch.hero) + '...', 'For a while you play as ' + stName(ch.hero) + '. ' + stLate(ch, 'meanwhile') + ' Everything the party has is safe, and the game comes back to Kai when this story is told.', ch.bg, () => stShow(id));
  });
}
/* a place is being entered: does a hero leave here, or come back here?  true = this file has taken over; go() enters the place */
function stEnter(place, go) {
  if (!G) return false; stState(); if (G.solo && stResume()) return true;
  const list = Object.keys(STORIES).map(k => STORIES[k]);
  const back = list.find(c => c.ret && G.flags[c.id + '_done'] && !G.flags[c.id + '_back'] && (c.ret.now() || c.ret.at(place)));
  if (back) { stReturn(back.id, go); return true; }
  const off = list.find(c => c.leaveAt && c.leaveAt(place) && stCanStart(c) && G.party.filter(m => m.id !== c.hero && !stOut(G, m.id)).length >= 3);
  if (off) { stBegin(off.id); return true; }
  return false;
}
/* a game is shown again (loaded, or the page opened): go back into a hero story that was not finished */
function stResume() {
  if (!G) return false; stState();
  if (G.solo && !(STORIES[G.solo.id] && G.flags[G.solo.id + '_open'] && !G.flags[G.solo.id + '_done'])) delete G.solo;      // not a story that is being told: back to Kai
  if (G.solo) { stShow(G.solo.id); return true; }
  const back = Object.keys(STORIES).map(k => STORIES[k]).find(c => c.ret && G.flags[c.id + '_done'] && !G.flags[c.id + '_back'] && c.ret.now());
  if (back) { stReturn(back.id, showMap); return true; }
  return false;
}

/* --- the chapter screen --- */
function stBar(ch) {
  return '<div class="win topbar"><b>' + esc(stName(ch.hero)) + '\'s story</b><span>' + esc(ch.name) + '</span><span class="gold">' + G.gil + ' Sol</span>' +
    '<span class="right"><button class="inline" onclick="showParty()">Party</button><button class="inline" onclick="showSaves()">Save</button><button class="inline sndBtn" onclick="setSound(!soundOn)">SOUND: ' + (soundOn ? 'ON' : 'OFF') + '</button><button class="inline" onclick="showHelp()">Help</button><button class="inline" onclick="toTitle()">Title</button></span></div>';
}
function stShow(id) {
  const ch = STORIES[id]; stState(); if (!ch || !G.flags[id + '_open']) return showMap();
  if (G.flags[id + '_done']) { showMap(); toast('This story is told. ' + stName(ch.hero) + ' is ' + (evoOn(G, ch.hero) ? 'the ' + EVO[ch.hero].title + ' now.' : 'back.')); return; }
  const i = G.chap[id] || 0, step = ch.steps[i]; if (!step) return stFinish(id);
  if (ch.mode !== 'switch' && !teamOf(G).includes(ch.hero) && stHas(ch.hero)) { const t = teamOf(G), out = t.find(k => k !== 'kai') || t[0]; G.team = t.map(k => (k === out ? ch.hero : k)); }   // it is this hero's own story: they fight in it
  stNow = id; setMode('chapter'); screenBg = step.bg || ch.bg; closeModal(); autosave();
  if (stWalkable(ch, step)) return stShowPlace(ch, i, step);            // a place to walk in: click the thing or the person of this part
  const walk = !!(ch.places && step.place && ch.places[step.place] && step.at) && !!window.Town3D && Town3D.ok; stPlaceNow = null;
  const solo = ch.mode === 'switch', lost = G.lost[id] || 0;
  const sub = '<b>Next:</b> ' + esc(step.goal) + '<br><small>Part ' + (i + 1) + ' of ' + ch.steps.length + '.' + (solo ? ' You are playing as ' + esc(stName(ch.hero)) + '. Kai and the others are waiting.' : G.party.length > 3 ? ' ' + esc(stName(ch.hero)) + ' fights in this story.' : '') +
    (step.kind === 'fight' && lost ? ' The monsters are a little weaker after a lost fight.' : '') + '</small>';
  $('screen').innerHTML = stBar(ch) + panel(ch.name, sub, [[esc(step.label), 'stGo()', 'primary'], ['Rest by the fire (free)', 'stRest()'], ['Party and items', 'showParty()'], ['Save', 'showSaves()'],
    walk ? ['Walk around', 'stShow(stNow)'] : null, solo ? null : ['Back to the map', 'showMap()']]);
}
function stRest() { fullHeal(); sound('heal'); autosave(); toast('A rest by the fire. HP and MP restored.'); }
function stNext(id) { stState(); G.chap[id] = (G.chap[id] || 0) + 1; autosave(); stShow(id); }
/* the big button: the heroes walk on across the picture (drawWorld asks stWalkX), then the step the chapter has reached is played */
const ST_WALK_MS = 1000;
function stGo() {
  if (mode !== 'chapter' || stWalk || !STORIES[stNow]) return;
  stWalk = { t0: now() }; sound('step'); const scr = $('screen'), b = scr && scr.querySelector ? scr.querySelector('.side button.primary') : null; if (b) b.disabled = true;
  setTimeout(() => { stWalk = null; if (mode === 'chapter') stDo(); }, ST_WALK_MS);
}
/* how far the standing heroes have walked (pixels to the right), and how high they bob */
function stWalkX(t) { if (!stWalk || mode !== 'chapter') return [0, 0]; const p = Math.min(1, (t - stWalk.t0) / ST_WALK_MS); return [p * 230, Math.abs(Math.sin(p * 14)) * 6]; }
function stDo() {
  const id = stNow, ch = STORIES[id]; if (!ch || mode !== 'chapter') return; stState();
  const i = G.chap[id] || 0, step = ch.steps[i], back = () => stShow(id), next = () => stNext(id); if (!step) return stFinish(id);
  if (step.kind === 'scene') return stPlay(step.scene, next);
  if (step.kind === 'fight') { const key = id + i; if (step.pre && !stSeen[key]) { stSeen[key] = true; return stPlay(step.pre, () => stFight(ch, step, next, back)); } return stFight(ch, step, next, back); }
  if (step.kind === 'ask') return stAsk(ch, step, next, back);
  if (step.kind === 'choose') return stChoose(ch, step, next, back);
  if (step.kind === 'evolve') return stEvolve(ch, step, next);
}
/* the robot playtest (local only) presses on: the card button, or the big button of the chapter screen */
function stAuto() { if (!TEST_LOCAL) return; if (mode === 'card') return stCardGo(); if (mode === 'chapter') { if (stWalk || (stPlaceNow && stPlaceNow.going)) return; if (G.party.some(m => !stOut(G, m.id) && m.hp < statsFor(G, m).hp * 0.7)) stRest(); if (stPlaceNow) stDo(); else stGo(); } }
/* which of the replies on screen is the right one (a question of a hero story, or the reply that moves a choice on); -1 = not ours.
   For the test tools (local only). */
function stPick(texts) {
  if (!TEST_LOCAL) return -1;
  const q = ST_QUIZ.find(x => x.a.every(a => texts.includes(a))); if (q) return texts.indexOf(q.a[0]);
  let k = -1; Object.keys(STORIES).forEach(id => STORIES[id].steps.forEach(s => { if (s.kind === 'choose' && s.options.every(o => texts.includes(o.t))) k = texts.indexOf(s.options.find(o => o.ok).t); }));
  return k;
}

/* --- fights: the monsters are sized to the heroes who fight --- */
/* what one hero of the team does with one action (the better of ATTACK and a spell), how much damage one can take, the top level */
function stRef() {
  const ms = teamOf(G).map(id => G.party.find(m => m.id === id)); let dmg = 0, hp = 0, lvl = 1;
  ms.forEach(m => { const st = statsFor(G, m); dmg += Math.max(st.atk * 1.3, TIERS[spellTier(m.lvl)].pow * st.mag / 100); hp += st.hp / st.guard; lvl = Math.max(lvl, m.lvl); });
  return { dmg: dmg / ms.length, hp: hp / ms.length, lvl };
}
/* scale: { hp: how many such actions it takes, atk: the share of a hero's HP one hit removes, sp: the same for its
   special attack, xp: a share of the XP of one level, gil: Sol for each level }. ease: 15% weaker for each lost fight, down to 55%. */
const stEase = id => Math.max(0.55, Math.pow(0.85, (G.lost && G.lost[id]) || 0));
function stScale(foeIds, id) {
  const r = stRef(), ease = stEase(id);
  foeIds.forEach(k => {
    const e = ENEMIES[k], s = e.scale; if (!s) return;
    e.hp = Math.max(50, Math.round(s.hp * r.dmg * ease)); e.atk = Math.max(5, Math.round(s.atk * r.hp * ease));
    e.xp = Math.round((s.xp || 0) * xpNeed(r.lvl)); e.gil = Math.round((s.gil || 0) * r.lvl);
    if (e.special && s.sp) e.special.power = Math.round(s.sp * r.hp * ease);
  });
  return r;
}
/* the bag as it was when the fight began (battleSnap, js/battle.js) */
function stGiveBack() { try { const o = JSON.parse(battleSnap); if (o && o.items) Object.keys(G.items).forEach(k => { G.items[k] = Math.max(G.items[k], Math.round(Number(o.items[k]) || 0)); }); } catch (e) { /* nothing to give back */ } }
function stFight(ch, step, next, back) {
  if (teamOf(G).every(k => G.party.find(m => m.id === k).hp < 1)) fullHeal();
  stScale(step.foes, ch.id); const solo = ch.mode === 'switch', who = solo ? stName(ch.hero) : 'The party';
  startBattle({ foes: step.foes, bg: step.bg || ch.bg, state: G, boss: !!step.boss, canRun: true, ally: step.ally ? ch.ally : null, story: ch.id,
    fall: () => who + ' is carried back to the fire, and nothing is lost. Rest, and try again: the monsters will be a little weaker.',
    onLose: () => { G.lost[ch.id] = Math.min(9, (G.lost[ch.id] || 0) + 1); stGiveBack(); fullHeal(); autosave(); back(); },
    onRun: back,
    onWin: () => { autosave(); if (step.post) stPlay(step.post, next); else next(); } });
  if (solo) B.summoned = true;                                         // the dragon stays with Kai: this road is the hero's own
}
/* --- a question that decides something in the story. A wrong answer costs nothing: it is asked again. --- */
function stAsk(ch, step, next, back) {
  const x = ST_Q[step.q], order = [0, 1, 2, 3].sort(() => Math.random() - 0.5), by = step.by || 'Kai', bg = SCENES[step.scene].bg;
  const pick = order.map(n => ({ t: x.a[n], go: () => {
    const said = Object.assign(stV(step.q + '_a_' + n), { w: by, t: x.a[n] });
    if (n !== 0) return playLines([said].concat(stLines(step.wrong)), bg, () => stAsk(ch, step, next, back));
    const pay = 30 * stLvl(); G.gil += pay; sound('buy');
    playLines([said].concat(stLines(step.right), [Object.assign(stV(step.q + '_q_1'), { w: '', t: x.why }), { w: '', t: 'Right answer. Received: ' + pay + ' Sol.' }]), bg, next);
  } }));
  playLines(stLines(step.scene).concat([Object.assign(stV(step.q + '_q_0'), { w: step.who, t: x.q, pick })]), bg, back);          // a skipped question is not answered: it is asked again
}
/* --- a choice that is not a question: every reply has its own short scene; the one marked ok moves the story on --- */
function stChoose(ch, step, next, back) {
  const bg = SCENES[step.scene].bg, ask = short => playLines((short ? [] : stLines(step.scene)).concat([Object.assign(stV(ch.id + '_choose_0'), { w: step.who, t: step.ask, pick: step.options.map(o => ({ t: o.t, go: () => stPlay(o.scene, o.ok ? next : () => ask(true)) })) })]), bg, back);
  ask(false);
}
/* --- the evolution: always shown, in a full scene with the new look --- */
function stEvolve(ch, step, next) {
  const m = G.party.find(p => p.id === ch.hero), before = statsFor(G, m);
  G.evo[ch.hero] = 1; const st = statsFor(G, m); m.hp = Math.max(1, m.hp) + st.hp - before.hp; fullHeal(); autosave();
  if (typeof artPic === 'function') { artPic(EVO[ch.hero].art); if (ART[EVO[ch.hero].art + '_stand']) artPic(EVO[ch.hero].art + '_stand'); }
  const lines = stLines(step.scene), nm = stName(ch.hero);
  if (lines.length) lines[0] = Object.assign({}, lines[0], { art: Object.assign({ [nm]: PORTRAITS[nm] || HEROES[ch.hero].art || ch.hero }, lines[0].art) });
  playLines(lines, SCENES[step.scene].bg, () => { next(); toast(stName(ch.hero) + ' evolved: ' + EVO[ch.hero].title + '. New finishing move: ' + EVO[ch.hero].od + '.'); });
}
/* --- the end of a chapter --- */
function stReward(ch) {
  const r = Object.assign({}, ch.reward, { gil: Math.round((ch.reward.gilPerLevel || 0) * Math.max(1, G.party.find(m => m.id === ch.hero).lvl)) }); delete r.gilPerLevel;
  return giveReward(r);
}
function stFinish(id) {
  const ch = STORIES[id]; stState(); if (G.flags[id + '_done']) return showMap();
  G.flags[id + '_done'] = true; if (ch.spot) G.flags['side_' + ch.spot] = true; delete G.lost[id];
  const got = stReward(ch); sound('evolve');
  if (ch.mode !== 'switch') { autosave(); return playLines(stLines(ch.endScene).concat([{ w: '', t: 'Story complete: ' + ch.name + '. Received: ' + got + '.' }]), SCENES[ch.endScene].bg, showMap); }
  /* a switch chapter: back to Kai. The hero has gone ahead and comes back when the party needs them (or at once: ret.now). */
  delete G.solo; G.gone[ch.hero] = true; autosave();
  stCard('Back with Kai', stName(ch.hero) + '\'s story is told: ' + stName(ch.hero) + ' is the ' + EVO[ch.hero].title + ' now, and keeps everything earned on the way (' + got + '). ' + stLate(ch, 'backText'), NODES[G.node].bg,
    () => { if (ch.ret.now()) stReturn(id, showMap); else { showMap(); toast(stName(ch.hero) + ' will be back when the party needs ' + ch.them + '.'); } });
}
/* the hero comes back, in the new look the player has already seen them earn: a scene, one fight with the finishing move ready, a scene */
function stReturn(id, go) {
  const ch = STORIES[id], r = ch.ret, late = !!(r.late && r.late()), scene = late && r.lateScene ? r.lateScene : r.scene; stState();
  const fight = () => {
    delete G.gone[ch.hero];
    const m = G.party.find(p => p.id === ch.hero), st = statsFor(G, m), others = teamOf(G).filter(k => k !== ch.hero && k !== 'kai');
    m.hp = st.hp; m.mp = st.mp; m.od = 100; G.team = ['kai', ch.hero].concat(others).slice(0, 3);
    stScale(r.foes, id);
    startBattle({ foes: r.foes, bg: SCENES[scene].bg, state: G, canRun: false, story: id,
      fall: () => 'The party falls back, and nothing is lost. They try again at once: the monsters are a little weaker.',
      onLose: () => { G.lost[id] = Math.min(9, (G.lost[id] || 0) + 1); stGiveBack(); fullHeal(); fight(); },
      onWin: () => { G.flags[id + '_back'] = true; delete G.lost[id]; autosave(); stPlay(late && r.lateAfter ? r.lateAfter : r.after, () => { go(); toast(stName(ch.hero) + ' is back with the party.'); }); } });
  };
  stPlay(scene, fight);
}

/* ---------- A4. places you can walk in ---------- */
/* A chapter can give each of its parts a place: a painted background with a walk area, the people who stand there, and the
   thing or the person to click to begin the part (step.place, step.at). It is shown with the town-walk engine (js/town3d.js,
   js/townwalk.js): in a switch chapter the hero of the chapter is the one who walks; in a chapter played with the party Kai
   walks and the others follow. Without 3D, or from "Menu", the same part is shown as the list with one big button. */
const ST_WALK_AREA = { farY: 352, nearY: 522, farH: 118, nearH: 240, farX: [70, 890], nearX: [50, 910] };
let stPlaceNow = null, stPlaceTok = 0;                                 // the place on screen: { id, i, people, who, x, y }
const stPlaceOn = () => mode === 'chapter' && !!stPlaceNow;
const stWalkable = (ch, step) => !!(ch.places && step && step.place && ch.places[step.place] && step.at) && typeof window !== 'undefined' && !!window.Town3D && Town3D.ok && !window.stMenuOnce;
const stPeopleAt = (ch, i, key) => Object.keys(ch.people || {}).map(k => Object.assign({ id: k }, ch.people[k])).filter(p => p.place === key && i >= (p.from || 0) && i <= (p.to == null ? 99 : p.to));
function stShowPlace(ch, i, step) {
  const pl = ch.places[step.place], solo = ch.mode === 'switch', people = stPeopleAt(ch, i, step.place), walkAs = {}, team = teamOf(G), lead = solo ? ch.hero : team.includes('kai') ? 'kai' : team[0];
  team.forEach(k => { if (evoWalk(G, k)) walkAs[k] = evoWalk(G, k); });
  Town3D.enter({ town: 'st_' + ch.id + '_' + step.place, lead: lead === 'kai' ? null : [walkAs[lead], lead + '_walk', HEROES[lead].art || lead].filter(Boolean), leadName: stName(lead), party: team.filter(k => k !== lead), walkAs,
    bg: 'art/' + BACKGROUNDS[pl.bg] + '.png', walk: pl.walk || ST_WALK_AREA, start: pl.start || [300, 486],
    people: people.map(p => ({ id: p.id, name: p.name, file: 'art/' + ART[p.art].file + '.png', model: 'models/' + p.art + '.glb', speaker: p.speaker, x: p.x, y: p.y, rel: p.rel, flip: p.flip })) });
  Town3D.unfocus(); Town3D.blur(false); Town3D.say(false); Town3D.speaker(''); Town3D.with(null);
  const who = typeof step.at === 'string' ? people.find(p => p.id === step.at) : null, x = who ? who.x : step.at[0], y = who ? who.y : step.at[1], label = who ? who.name : step.at[2];
  stPlaceNow = { id: ch.id, i, people, who: who ? who.id : '', x, y }; stPlaceTok++;
  const top = who ? Math.max(118, y - Town3D.heightAt(y) * (who.rel || 0.95) - 26) : y - 6, lost = G.lost[ch.id] || 0;
  $('screen').innerHTML = stBar(ch) + '<div class="win goalbar"><b>Next:</b> ' + esc(step.goal) + '. <span class="gold">Click ' + esc(label.replace(/^The /, 'the ')) + '.</span>' + (step.kind === 'fight' && lost ? ' <small>The monsters are a little weaker now.</small>' : '') + '</div>' +
    '<div class="node spot goal" style="left:' + x + 'px;top:' + top + 'px" onclick="stPlaceGo()"><i></i><span>' + esc(label) + '</span></div>' +
    '<div class="walkbtns"><button class="inline primary" onclick="stPlaceGo()">Go there</button><button class="inline" onclick="stRest()">Rest (free)</button>' + (solo ? '' : '<button class="inline" onclick="showMap()">Back to the map</button>') +
    '<button class="inline" onclick="stMenu()">Menu</button></div><div id="walkName" class="win"></div>';
}
/* what the people of a chapter say when they are clicked and it is not their part: each different line once (voice files <chapter>_idle_<n>) */
const stIdles = ch => Object.keys(ch.people || {}).map(k => ch.people[k].idle).filter((t, i, a) => t && a.indexOf(t) === i);
/* the list with one big button, for the part that is on screen (and back: stShow) */
function stMenu() { window.stMenuOnce = true; try { stShow(stNow); } finally { window.stMenuOnce = false; } }
/* walk to the thing or the person of this part, then begin the part */
function stPlaceGo() {
  const p = stPlaceNow, tok = stPlaceTok; if (!stPlaceOn() || p.going) return; p.going = true; sound('step');
  const then = () => { if (tok !== stPlaceTok || !stPlaceOn() || p.done) return; p.done = true; stDo(); };
  const person = p.who && Town3D.people.find(q => q.id === p.who);
  if (person) Town3D.standBy(person, then); else Town3D.walkTo(p.x, p.y + 16, then);
  setTimeout(then, 9000);                                              // the walk was held up (the window is hidden): begin anyway
}
/* a click in the place (js/townwalk.js): the person of this part begins it; another person says their line; the ground is walked on */
function stPlaceClick(hit, x, y) {
  const p = stPlaceNow; if (!stPlaceOn() || p.going) return;
  if (!hit) return Town3D.walkTo(x, y);
  if (hit.id === p.who) return stPlaceGo();
  const def = p.people.find(q => q.id === hit.id), ch = STORIES[p.id], tok = stPlaceTok;
  let said = false; const say = () => {
    if (said || tok !== stPlaceTok || !stPlaceOn() || p.going) return; said = true;
    if (!def || !def.idle) return toast('Next: ' + ch.steps[p.i].goal + '.');
    playLines([Object.assign(stV(ch.id + '_idle_' + stIdles(ch).indexOf(def.idle)), { w: def.speaker, t: def.idle })], ch.places[ch.steps[p.i].place].bg, () => stShow(p.id));
    story.over3d = true; Town3D.blur(!!PORTRAITS[def.speaker]); Town3D.with(hit.id); const k = Town3D.kaiPos; Town3D.focus((k.x + hit.x) / 2, Math.min(k.y, hit.y) - Town3D.heightAt(hit.y) * 0.45, 1.45);
  };
  Town3D.standBy(hit, say); setTimeout(say, 9000);                    // the walk was held up: they speak anyway
}

/* --- the Party screen and the quest log --- */
const stPartyList = () => (G.solo ? G.party.filter(m => !stOut(G, m.id)) : G.party);
function stPartyNote() {
  if (!G) return ''; stState();
  if (G.solo) return '<p class="small">This is ' + esc(stName(G.solo.hero)) + '\'s own story. Kai and the others are waiting at ' + esc(NODES[G.node].name) + ', with everything they have.</p>';
  const away = Object.keys(G.gone).filter(id => G.gone[id]);
  return away.length ? '<p class="small">' + away.map(id => esc(stName(id))).join(' and ') + ' ' + (away.length > 1 ? 'have' : 'has') + ' gone ahead, and will be back when the party needs them.</p>' : '';
}
function stQuestHtml() {
  if (!G) return ''; stState(); const list = Object.keys(STORIES).map(k => STORIES[k]); let h = '<h3>Hero stories</h3>';
  const on = list.filter(c => G.flags[c.id + '_open'] && !G.flags[c.id + '_done']), done = list.filter(c => G.flags[c.id + '_done']), open = list.filter(c => c.start && stCanStart(c));
  if (on.length) h += '<table class="list">' + on.map(c => '<tr><td><b>' + esc(c.name) + '</b><br><small>' + esc((c.steps[G.chap[c.id] || 0] || {}).goal || '') + '</small></td><td><small>' + (c.spot ? 'Go to ' + esc(SIDE[c.spot].name) + ' on the map.' : '') + '</small></td></tr>').join('') + '</table>';
  if (open.length) h += '<p class="small">' + open.map(c => esc(c.start.hint)).join(' &nbsp;&middot;&nbsp; ') + '</p>';
  if (done.length) h += '<p>' + done.map(c => esc(c.name) + ' &#10003;').join(' &nbsp;&middot;&nbsp; ') + '</p>';
  return on.length || open.length || done.length ? h : '';
}
/* the Story scenes viewer (js/cutscene.js): every scene of a chapter has a title; a question's pieces are shown as one scene */
function stTitles(titles, next, pieces) {
  if (typeof SCENE_TITLES !== 'undefined') Object.assign(SCENE_TITLES, titles);
  if (typeof SCENE_NEXT !== 'undefined') Object.assign(SCENE_NEXT, next);
  if (typeof SCENE_PIECES !== 'undefined') pieces.forEach(p => { if (!SCENE_PIECES.includes(p)) SCENE_PIECES.push(p); });
}
/* monsters of the hero stories: a Book One or Book Two picture with another name (a stronger form), or a new painting */
function stFoe(id, spec, artFrom, size) {
  ENEMIES[id] = Object.assign({ hp: 100, atk: 10, xp: 0, gil: 0, drop: null }, spec);
  if (artFrom && ART[artFrom]) ART[id] = Object.assign({}, ART[artFrom], size ? { h: Math.round(ART[artFrom].h * size) } : {});
}
/* ============================================ END OF PART A ====================================================== */

/* ==================================================================================================================
   PART B: BOOK TWO. Suri's chapter (ids su_) and Vega's chapter (ids vg_), and the one leave-and-return of the book.

   SURI: THE TWELFTH CART    played WITH the whole party, on a side road of the Burning Desert. Opens when the red
                             sun is back and Grandmother's Cache has been found (flags ds_sun, side_ds_cache). Nessa
                             in Dunehaven starts it. A new place appears on the desert map: the Old Caravan Trail.
   VEGA: THE BLACK HEDGE     the SWITCH chapter, and the leave-and-return. In the Canyon Kingdom, the first time the
                             party sets out on the Rim Road (flag cn_gate is set), Vega sees a hedge he grew under the
                             Eclipse Lord, says goodbye and goes to unmake it. The game follows Vega alone, with Sprig
                             the orchard Echo as his companion, shows why and shows him evolve, then comes back to Kai
                             exactly where the party was. Kai, Lyra, Ren and Suri (four heroes) clear the Rim Road and
                             the Thousand Steps. Vega comes back at the doors of the Hollow Throne (entering cn_throne),
                             already the Bloom Knight, in a fight where his new finishing move is ready.
                             A game that is already past the Hollow King: Vega leaves the next time the party comes to
                             Highmesa, and comes back at once at the town gate.
   ================================================================================================================== */

/* ---------- B1. pictures, people, places ---------- */
Object.assign(BACKGROUNDS, { su_trail: 'su_bg_trail', su_cart: 'su_bg_cart', su_well: 'su_bg_well', vg_hedge: 'vg_bg_hedge', vg_ledge: 'vg_bg_ledge' });
/* until a background is painted, a picture of the same land stands in for it */
const ST_BG_STANDIN = { su_trail: 'ds_bg_dunes', su_cart: 'ds_bg_caravan', su_well: 'ds_bg_cache', vg_hedge: 'cn_bg_arch', vg_ledge: 'cn_bg_ledge' };
if (typeof Image !== 'undefined') Object.keys(ST_BG_STANDIN).forEach(k => { const im = new Image(); im.onerror = () => { BACKGROUNDS[k] = ST_BG_STANDIN[k]; }; im.src = 'art/' + BACKGROUNDS[k] + '.png'; });
Object.assign(ART, {
  su_amara: { file: 'su_amara_cut', h: 185, face: [0.51, 0.12, 0.3] },
  vg_hesta: { file: 'vg_hesta_cut', h: 185, face: [0.48, 0.135, 0.24] },
  vg_sprig: { file: 'vg_sprig_cut', h: 112, face: [0.44, 0.43, 0.6] },
  su_grumble: { file: 'su_grumble_cut', h: 280, face: [0.375, 0.52, 0.4], hover: true },
  vg_heart: { file: 'vg_heart_cut', h: 300, face: [0.48, 0.42, 0.3] }
});
Object.assign(PORTRAITS, { Amara: 'su_amara', Hesta: 'vg_hesta', Sprig: 'vg_sprig' });

/* monsters. scale: see stScale() in part A. None of them puts a status on a hero. */
stFoe('su_devil', { name: 'Dust Devil', el: 'Earth', spd: 13, flying: true, tint: '#e0b060', scale: { hp: 6, atk: 0.12, xp: 0.07, gil: 20 } }, 'ds_wisp');
stFoe('su_burrower', { name: 'Trail Burrower', el: 'Earth', spd: 9, armoured: true, tint: '#c08a5a', scale: { hp: 7, atk: 0.13, xp: 0.08, gil: 22 } }, 'ds_scuttler');
stFoe('su_grumble', { name: 'Old Grumble', el: 'Water', spd: 10, flying: true, boss: true, scale: { hp: 40, atk: 0.18, sp: 0.28, xp: 0.5, gil: 120 },
  special: { name: 'Cloudburst', power: 100, chance: 0.3, color: '#7ab8ff' } });
stFoe('vg_briar', { name: 'Black Briar', el: 'Wood', spd: 11, tint: '#3a3050', scale: { hp: 5, atk: 0.09, xp: 0.12, gil: 40 } }, 'stalker');
stFoe('vg_knot', { name: 'Hedge Knot', el: 'Wood', spd: 10, tint: '#4a4060', scale: { hp: 4.5, atk: 0.065, xp: 0.08, gil: 25 } }, 'stalker', 0.85);
stFoe('vg_heart', { name: 'Heart of the Hedge', el: 'Wood', spd: 8, boss: true, scale: { hp: 15, atk: 0.08, sp: 0.16, xp: 0.5, gil: 120 },
  special: { name: 'Root Whip', power: 100, chance: 0.25, color: '#6a5a8a' },
  phase2: { at: 0.5, atk: 0.8, pop: 'THE THORNS TURN GREEN', flash: '#8fe89a', msg: 'The black thorns are turning green. The Heart is not hitting so hard now.' } });
stFoe('vg_guard', { name: 'Door Echo', el: 'Metal', spd: 7, armoured: true, scale: { hp: 8, atk: 0.13, xp: 0.08, gil: 25 } }, 'cn_gatekeeper');

/* the new place of Suri's chapter, on the map of the Burning Desert. kind 'story': sideEnter() hands it to stShow(). */
SIDE.su_trail = { region: 5, name: 'Old Caravan Trail', pos: [150, 452], kind: 'story', story: 'su', needs: 'ds_dunes', bg: 'su_trail', intro: [],
  when: () => !!G.flags.su_open, reward: {} };

/* ---------- B2. SURI: THE TWELFTH CART ---------- */
Object.assign(SCENES, {
  /* Nessa, the water keeper, has found an old book */
  su_start: { bg: 'ds_dunehaven', lines: [
    { w: 'Nessa', t: 'Suri, wait. When the sun came back I cleaned out the old gate shelf, and I found this. It is the tally book from the year of the great storm. Your own counting is in it.' },
    { w: 'Suri', t: 'I remember that book. I was seven. Grandmother Amara took twelve carts to the far wells, and she let me count them out of the gate. One to twelve. I was so proud.' },
    { w: 'Suri', t: 'Then the storm came. Three days of it. And I stood at this gate and counted them home. One, two, three... eleven. I counted again. Eleven. I counted until it was dark.' },
    { w: 'Lyra', t: 'So that is why you count everything.', has: 'lyra' },
    { w: 'Suri', t: 'If I count everything, every time, nobody gets lost. That is my rule. It has not failed once since then.' },
    { w: 'Kai', t: 'And the twelfth cart?' },
    { w: 'Nessa', t: 'It was her grandmother\'s own cart. People looked for a month. But the storm had buried every marker on the old trail. Nobody ever found the way.' },
    { w: 'Suri', t: 'But the red sun is strong again, and the old markers throw shadows again. And in Grandmother\'s box from the cache there was a cord with twelve knots. Eleven plain ones. One tied with red thread.' },
    { w: 'Ren', t: 'A message.', has: 'ren' },
    { w: 'Suri', t: 'Or a count that is not finished. I have to go and finish it. Will you come? It may be only sand.' },
    { w: 'Kai', t: 'Then we will count the sand with you.' }
  ] },
  su_trail: { bg: 'su_trail', lines: [
    { w: '', t: 'South of the dunes the old trail began: a line of tall stones, each with a round hole cut through its top.', cam: [520, 230, 1.2, 4200] },
    { w: 'Suri', t: 'Marker stones. When the sun is low, the light goes through the hole and makes a bright dot on the sand. The dot points to the next stone.' },
    { w: 'Suri', t: 'Grandmother taught me the caravan rule. Every stone is the same distance from the last one. Count the paces once, and you can never lose the trail.' },
    { w: 'Lyra', t: 'And if a stone is buried?', has: 'lyra' },
    { w: 'Suri', t: 'Then you count, and you trust your count, and you dig.' },
    { w: '', t: 'At the fourth stone the trail stopped. Ahead lay only smooth sand.' }
  ] },
  su_q1ask: { bg: 'su_trail', lines: [
    { w: 'Suri', t: 'I paced it out. From one stone to the next is 150 paces. The next stones are all under the sand. If I can find number seven, the trail is open again. Help me check my sum, Kai. I only want to dig once.' }
  ] },
  su_q1right: { bg: 'su_trail', lines: [
    { w: 'Suri', t: 'Nine hundred. Six gaps, not seven! Everybody says seven. Grandmother used to laugh at that.' },
    { w: '', t: 'They walked nine hundred paces from the first stone, and dug. The top of a marker stone came out of the sand, with its hole still clear.' },
    { w: 'Suri', t: 'There you are, number seven. I have been looking for you for nine years.' }
  ] },
  su_q1wrong: { bg: 'su_trail', lines: [
    { w: 'Suri', t: 'We walked, and dug, and found only sand. Count the gaps between the stones, not the stones. Once more.' }
  ] },
  su_preDevils: { bg: 'su_trail', lines: [
    { w: '', t: 'The wind rose. Out of the sand in front of the seventh stone spun three small storms, with eyes.', fx: 'shake' },
    { w: 'Suri', t: 'Dust devils, and something digging under them! The devils fly. Leave the high ones to me: an arrow does not care how high they are.' }
  ] },
  su_cart: { bg: 'su_cart', lines: [
    { w: '', t: 'Past the ninth stone, in the shelter of a red rock, stood a caravan cart. Its wheels were deep in the sand. Its red flag had faded to pink.', cam: [540, 260, 1.2, 4200] },
    { w: 'Suri', t: 'Twelve. That is cart twelve. That is her flag.' },
    { w: '', t: 'Suri stood very still. Then she climbed up, and looked inside.' },
    { w: 'Suri', t: 'Empty. No barrels. No blankets. Nobody. They unloaded it. You do not unload a cart when you are lost. You unload a cart when you are going somewhere.' },
    { w: 'Ren', t: 'There are marks cut into the side board.', has: 'ren' },
    { w: 'Suri', t: 'Caravan signs! "All twelve people safe. Axle broken. Gone to the Singing Well. Follow the..." The rest is worn away.' },
    { w: 'Lyra', t: 'Twelve people safe. Suri, she wrote that for you.', has: 'lyra' },
    { w: 'Suri', t: 'She wrote it for whoever came counting. That is me. I am the one who counts.' },
    { w: 'Vega', t: 'The Singing Well is on no map that I have seen.', has: 'vega' },
    { w: 'Suri', t: 'It is on no map that anybody has seen. That is rather the trouble.', has: 'vega' }
  ] },
  su_q2ask: { bg: 'su_cart', lines: [
    { w: 'Suri', t: 'Follow the what? The stars? The wind?' },
    { w: 'Kai', t: 'Why would anyone call a well the Singing Well?' },
    { w: 'Suri', t: 'Because it sings, I suppose. But a well cannot sing. Can it?' }
  ] },
  su_q2right: { bg: 'su_cart', lines: [
    { w: 'Suri', t: 'Like blowing across the top of a bottle! So when the evening wind blows, the well will hum, and we can walk towards the sound. "Follow the song." That is what she wrote.' },
    { w: '', t: 'They waited. The sun sank low. The wind came up, and far away to the south something began to hum, low and sweet.', fx: 'dim', snd: 'awaken' }
  ] },
  su_q2wrong: { bg: 'su_cart', lines: [
    { w: 'Suri', t: 'I do not think that is it. Think of a bottle, when you blow across the top of it.' }
  ] },
  su_preGrumble: { bg: 'su_well', lines: [
    { w: '', t: 'The humming led them to a ring of red cliffs. Inside the ring, round and round, went a storm cloud the size of a house, muttering to itself.', fx: 'shake', snd: 'storm', cast: [{ k: 'su_grumble', x: 540, y: 430, h: 400, from: 'fade' }] },
    { w: 'Suri', t: 'That is the storm. The same one! Nine years, and it never left.' },
    { w: 'Lyra', t: 'It is a rain cloud, poor thing. It blew into the desert and could not find its way out. Now it guards the only water it knows.', has: 'lyra' },
    { w: 'Suri', t: 'It kept the searchers out and one cart in. I am sorry for it. I am still going to move it.' },
    { w: 'Suri', t: 'It is Water, and I am Earth. Earth swallows Water. And it flies, so a sword will do little. Arrows will do a lot. GUARD when it turns dark.' }
  ] },
  su_postGrumble: { bg: 'su_well', lines: [
    { w: '', t: 'Old Grumble gave one last roll of thunder, rained hard on the whole party out of spite, and sailed away north towards the sea, where clouds belong.' },
    { w: 'Lyra', t: 'I am soaked. In a desert. I did not know that was possible.', has: 'lyra' }
  ] },
  /* the Singing Well, and the evolution */
  su_evolve: { bg: 'su_well', lines: [
    { w: '', t: 'Inside the ring of cliffs lay a green valley: date palms, a round stone well that hummed in the wind, and nine small houses with red flags on their roofs.', cam: [480, 230, 1.2, 5000], fx: 'day' },
    { w: '', t: 'An old woman sat by the well, tying knots in a long cord. She looked up, and the cord fell out of her hands.', cast: [{ k: 'su_amara', x: 600, y: 480, h: 220, from: 'fade' }] },
    { w: 'Amara', t: 'Travellers. And one of them walks like my daughter, and counts under her breath like me.' },
    { w: 'Suri', t: 'Grandmother?' },
    { w: 'Amara', t: 'Suri. Little star. Look how long your legs are.' },
    { w: '', t: 'For quite a long time, Suri did not count anything at all.' },
    { w: 'Suri', t: 'I counted eleven. I counted and counted. I thought that if I had counted better, there would have been twelve.' },
    { w: 'Amara', t: 'Child. You counted right. Eleven came home. That was the true number, and you found it at seven years old, in the dark. The twelfth was not lost. It was only late.' },
    { w: 'Amara', t: 'The axle broke. The cloud would not let us out, and it would not let anyone in. So we dug a garden, and waited. I tied one knot for every day. I knew that someone who could count would come.' },
    { w: 'Kai', t: 'How many knots?' },
    { w: 'Amara', t: 'Three thousand, two hundred and ninety. Suri will check it.' },
    { w: 'Suri', t: 'I will. Later. Twice.' },
    { w: 'Amara', t: 'You did not count to stop people being lost, little star. Nobody can do that. You counted so that they could be found. That is a wayfinder\'s work, and this is a wayfinder\'s sign. It was my mother\'s. Stand up straight.' },
    { w: '', t: 'Amara hung a disc of gold glass around Suri\'s neck, and put the caravan master\'s long coat on her shoulders. The evening sun came through the disc and drew a bright path across the sand, all the way home.', cam: [480, 250, 1.16, 6000], fx: ['flash', 'glow'], snd: 'evolve', art: { Suri: 'suri_evo' },
      cast: [{ k: 'suri_evo', x: 480, y: 523, h: 470, from: 'fade' }] },
    { w: '', t: 'Suri evolved: Wayfinder. Her Earth is stronger, Wood hurts her less, and she has a new finishing move: Twelve Home.' },
    { w: 'Suri', t: 'Twelve Home?' },
    { w: 'Amara', t: 'Twelve arrows. One for every cart. From now on you always bring all twelve home.' },
    { w: 'Lyra', t: 'I am not crying. It is the cloud. It rained on me.', has: 'lyra' }
  ] },
  su_home: { bg: 'ds_dunehaven', lines: [
    { w: '', t: 'Three days later a caravan came in through the gate of Dunehaven: one mended cart, twelve people, and Suri walking in front.', art: { Suri: 'suri_evo' } },
    { w: 'Odel', t: 'Ten, eleven, twelve. Twelve! Amara, you old camel. You are nine years late.' },
    { w: 'Amara', t: 'The road was closed, Odel. My granddaughter opened it.' },
    { w: 'Suri', t: 'The trail is marked again, all nine stones. Anyone can walk to the Singing Well now. I counted the paces. Twice.' },
    { w: 'Nessa', t: 'Then the tally book can be closed at last. Write it yourself, Suri.' },
    { w: '', t: 'Suri took the pen. Under the word "eleven", in a child\'s round writing, she wrote one more number.' }
  ] }
});
stAdd({
  id: 'su', hero: 'suri', book: 2, mode: 'party', name: 'Suri: The Twelfth Cart', bg: 'su_trail', spot: 'su_trail',
  opens: () => !!G.flags.ds_suri && !!G.flags.ds_sun && !!G.flags.side_ds_cache,
  start: { town: 'ds_dunehaven', person: 'ds_nessa', offer: 'Suri, wait. I found something on the old gate shelf, with your own counting in it. From the year of the great storm.',
    yes: 'Show us, Nessa', button: 'Nessa has found an old tally book', hint: 'Nessa in Dunehaven has found something of Suri\'s' },
  startScene: 'su_start', endScene: 'su_home',
  /* the places the party walks in: the line of marker stones, cart twelve by the red rock, and the valley of the Singing Well */
  places: { trail: { bg: 'su_trail', start: [220, 492] }, cart: { bg: 'su_cart', start: [200, 492] }, well: { bg: 'su_well', start: [300, 492] } },
  /* the old woman by the Singing Well, seen from far off before the last scene */
  people: { amara: { name: 'An old woman by the well', speaker: 'Amara', art: 'su_amara', place: 'well', x: 612, y: 368, rel: 0.9, flip: true, from: 6 } },
  questions: {
    su_q1: { q: 'The marker stones stand in a straight line, 150 paces apart. How far is it from the first stone to the seventh stone?',
      a: ['900 paces', '1050 paces', '750 paces', '157 paces'],
      why: 'From the first stone to the seventh there are six gaps, not seven. 6 times 150 is 900.' },
    su_q2: { q: 'When the wind blows across the top of the well, it hums. Why?',
      a: ['The wind makes the air inside the well shake, and shaking air is sound', 'The water at the bottom is boiling', 'A bird lives inside it', 'The stones are very old'],
      why: 'Sound is made when something shakes, or vibrates. Wind across the top of a hollow thing makes the air inside it vibrate, like blowing across a bottle.' }
  },
  steps: [
    { kind: 'scene', scene: 'su_trail', place: 'trail', at: [336, 356, 'The first marker stone'], label: 'Walk out to the first marker stone', goal: 'Go to the Old Caravan Trail, south of the Glass Dunes' },
    { kind: 'ask', q: 'su_q1', scene: 'su_q1ask', who: 'Suri', right: 'su_q1right', wrong: 'su_q1wrong', place: 'trail', at: [610, 356, 'Where the trail stops'], label: 'Help Suri find the buried stone', goal: 'Work out where the seventh marker stone is buried' },
    { kind: 'fight', foes: ['su_devil', 'su_burrower', 'su_devil'], pre: 'su_preDevils', place: 'trail', at: [790, 362, 'The seventh stone'], label: 'Follow the markers', goal: 'Get past the dust devils on the trail' },
    { kind: 'scene', scene: 'su_cart', bg: 'su_cart', place: 'cart', at: [404, 384, 'The cart'], label: 'Look at the cart by the red rock', goal: 'Something stands by the red rock, past the ninth stone' },
    { kind: 'ask', q: 'su_q2', scene: 'su_q2ask', who: 'Suri', right: 'su_q2right', wrong: 'su_q2wrong', bg: 'su_cart', place: 'cart', at: [470, 384, 'The marks on the side board'], label: 'Work out what the signs mean', goal: 'Find out how to follow the trail to the Singing Well' },
    { kind: 'fight', foes: ['su_grumble'], boss: true, pre: 'su_preGrumble', post: 'su_postGrumble', bg: 'su_well', place: 'cart', at: [850, 380, 'The way of the song'], label: 'Follow the song', goal: 'Move Old Grumble, the storm that never left' },
    { kind: 'evolve', scene: 'su_evolve', bg: 'su_well', place: 'well', at: [474, 352, 'The Singing Well'], label: 'Walk into the valley', goal: 'Walk into the valley of the Singing Well' }
  ],
  reward: { gilPerLevel: 150, items: { elixir: 1, kicrystal: 1 }, mats: { ds_glass: 3, ds_coal: 1 } }
});

/* ---------- B3. VEGA: THE BLACK HEDGE, and the leave-and-return ---------- */
Object.assign(SCENES, {
  /* the goodbye, where the Rim Road leaves Highmesa */
  vg_start: { bg: 'cn_canyon', lines: [
    { w: '', t: 'Where the Rim Road left Highmesa, an old path turned off down the canyon wall. A wall of black thorns grew right across it, taller than a house.', cam: [300, 260, 1.25, 4600] },
    { w: 'Suri', t: 'A signpost! "Greenledge. Orchard village. Peaches, plums and..." The thorns have eaten the rest.' },
    { w: 'Lyra', t: 'Those are not canyon plants. Nothing here grows black.' },
    { w: 'Vega', t: 'No. I grew it.' },
    { w: 'Ren', t: 'You did what?' },
    { w: 'Vega', t: 'Years ago. The Eclipse Lord said: close that road. I did not ask why. I put my hand on the ground, and the hedge came up. Then I left.' },
    { w: 'Suri', t: 'And the village behind it?' },
    { w: 'Vega', t: 'I did not ask about that either. That is the part I cannot put down.' },
    { w: 'Kai', t: 'Then we cut it down together. Five blades are quicker than one.' },
    { w: 'Vega', t: 'No. It grows thicker when a stranger cuts it. It knows me. I made this by myself. I will unmake it by myself.' },
    { w: 'Ren', t: 'And we are to believe that you will come back?' },
    { w: 'Vega', t: 'You are to go on towards the King. I will be at his door before you open it.' },
    { w: 'Suri', t: 'Here. Three dried figs. One a day. When they run out, you are late. And I will know, because I will be counting.' },
    { w: 'Vega', t: 'Three figs. I will not be late.' },
    { w: '', t: 'Vega walked down the old path alone, and the black thorns closed behind him.', cast: [{ k: 'vega_hero', x: 260, y: 480, h: 200, from: 'right' }] }
  ] },
  vg_hedge: { bg: 'vg_hedge', lines: [
    { w: '', t: 'Inside, the hedge was a dark tunnel. Thorns as long as fingers pointed at Vega from every side.' },
    { w: 'Vega', t: 'You remember me. Good. Then you know that I am not afraid of you.' },
    { w: '', t: 'He lifted his sword. Then, for the first time in his life, he lowered it again.' },
    { w: 'Vega', t: 'No. Cutting is how I made you.' },
    { w: '', t: 'But the hedge did not wait to be asked. A knot of black briar pulled itself out of the wall and stood up on its roots.', fx: 'shake' }
  ] },
  vg_sprig: { bg: 'vg_hedge', lines: [
    { w: '', t: 'Something small went clink in the dark. Out from under the thorns came a little stone Echo, no higher than Vega\'s knee, with a watering can where one hand should be.', cast: [{ k: 'vg_sprig', x: 600, y: 480, h: 130, from: 'right' }] },
    { w: 'Sprig', t: 'You are standing on the path. The path must be kept clear. I have kept it clear for one thousand, one hundred and four days.' },
    { w: 'Vega', t: 'You have been cutting this hedge?' },
    { w: 'Sprig', t: 'I have been watering it! I am Sprig, an orchard Echo. I was taught: water what grows. It is growing very well.' },
    { w: 'Vega', t: 'You have been watering the hedge that shuts in your own village.' },
    { w: 'Sprig', t: 'Yes! Is that wrong? I am sure it is right. I was only ever shown the one lesson.' },
    { w: 'Vega', t: 'I know someone like that. Walk with me, small one. We will both learn a second lesson today.' },
    { w: '', t: 'Sprig the orchard Echo joins Vega for a while. In battle Sprig acts by itself: it throws clay pots at monsters, and it waters Vega to heal him.' }
  ] },
  vg_ledge: { bg: 'vg_ledge', lines: [
    { w: '', t: 'The tunnel opened on to a wide green shelf in the canyon wall. Stone houses with empty windows. And row after row of fruit trees, tall and wild, with not one fruit on them.', cam: [520, 240, 1.2, 5000] },
    { w: '', t: 'One chimney smoked. An old woman came out with a bucket in each hand, and stopped.', cast: [{ k: 'vg_hesta', x: 620, y: 480, h: 215, from: 'right' }] },
    { w: 'Hesta', t: 'Black armour. Silver hair. I said to myself: Hesta, if you live long enough, he will come back to see what he did. So I ate my greens every day, to be sure.' },
    { w: 'Vega', t: 'I am Vega. I grew the hedge. I have come to take it away.' },
    { w: 'Hesta', t: 'Have you. Thirty families lived here. They could not get their fruit to market, so they left by the cliff ropes, one by one. I stayed. Somebody has to water the trees.' },
    { w: 'Vega', t: 'I am sorry.' },
    { w: 'Hesta', t: 'Sorry does not carry buckets. There are two hundred trees and one old woman. Pick those up.' },
    { w: '', t: 'Vega, who had once held the Storm Summit against three heroes, picked up two buckets.' },
    { w: 'Sprig', t: 'I will show you which trees! I know all two hundred.' }
  ] },
  vg_q1ask: { bg: 'vg_ledge', lines: [
    { w: 'Hesta', t: 'Before you pour, knight, look at my trees. They get all the water I can carry. But the black hedge has grown over them like a roof. They have leaves, and no flowers, and no fruit. If you cannot see what is wrong, you cannot put it right.' }
  ] },
  vg_q1right: { bg: 'vg_ledge', lines: [
    { w: 'Hesta', t: 'Light. So you can see something besides your own sword. Water I can carry. Light I cannot.' },
    { w: 'Vega', t: 'Then the roof comes off. Where is its root?' },
    { w: 'Hesta', t: 'In the middle of the orchard, where you stood that day. It has grown a heart there, black, and as big as a barn. It does not like visitors.' },
    { w: 'Sprig', t: 'I have watered that too. I am beginning to think I should not have.' }
  ] },
  vg_q1wrong: { bg: 'vg_ledge', lines: [
    { w: 'Hesta', t: 'No. Look up, knight. What is over your head, where the sky should be?' }
  ] },
  vg_preHeart: { bg: 'vg_ledge', lines: [
    { w: '', t: 'In the middle of the orchard the hedge had tied itself into one great knot, as big as a barn. In the middle of the knot was a closed black bud.', fx: 'shake', cast: [{ k: 'vg_heart', x: 540, y: 523, h: 460, from: 'fade' }] },
    { w: 'Vega', t: 'There you are. Every thorn in you is an order that I did not question.' },
    { w: 'Sprig', t: 'Shall I water it?' },
    { w: 'Vega', t: 'Not yet, small one. First I cut away what I added. Only that, and no more. Watch its roots: when they lift out of the ground, it will whip at everything at once.' },
    { w: '', t: 'Sprig fights beside Vega, and acts by itself. GUARD when the Heart of the Hedge is CHARGING.' }
  ] },
  vg_postHeart: { bg: 'vg_ledge', lines: [
    { w: '', t: 'The last black thorn fell. In the middle of the knot the bud was still closed: small, and tight, and frightened.' },
    { w: 'Vega', t: 'I will not cut this part. This part was never an order. It is only a plant that was told to be a wall.' },
    { w: '', t: 'Vega put his sword into the ground. He took off one glove, and laid his bare hand on the bud, the way he had laid it on the earth years before.' },
    { w: 'Vega', t: 'Sprig. Now.' }
  ] },
  /* the evolution */
  vg_evolve: { bg: 'vg_ledge', lines: [
    { w: '', t: 'Sprig tipped its watering can. Vega\'s Wood ran into the hedge: not black, this time, but green.', fx: 'glow', snd: 'awaken' },
    { w: '', t: 'The bud opened. Then every thorn on the hedge opened too. White blossom, all the way up the canyon wall, like snow going the wrong way. Sunlight fell on the orchard for the first time in years.', cam: [480, 170, 1.3, 5200], fx: ['flash', 'day'], snd: 'evolve' },
    { w: 'Hesta', t: 'Well. Would you look at that. I asked for no hedge at all, and he has made me a hedge of flowers.' },
    { w: 'Vega', t: 'It has a gate now. It opens for anyone who carries fruit, and closes for anyone who carries a torch. I can do no better than that.' },
    { w: 'Hesta', t: 'Hm. It is a start. I do not forgive you, knight. Thirty families do not come home because one hedge has flowers on it.' },
    { w: 'Vega', t: 'I did not come to be forgiven. I came to carry buckets.' },
    { w: 'Hesta', t: 'That is the first thing you have said that I like. Come back at harvest. Bring your own basket. We will see about forgiving then.' },
    { w: '', t: 'The blossom light climbed Vega\'s black armour and stayed there, in thin lines of green and silver. His torn cape fell away, and a new mantle the colour of leaves grew in its place.', cam: [480, 250, 1.16, 6000], fx: ['flash', 'glow'], snd: 'evolve', art: { Vega: 'vega_evo' },
      cast: [{ k: 'vega_evo', x: 480, y: 523, h: 510, from: 'fade' }] },
    { w: '', t: 'Vega evolved: Bloom Knight. His Wood is stronger, Metal hurts him less, and he has a new finishing move: Dawn Bloom.' },
    { w: 'Sprig', t: 'I have learned a second lesson! Water what grows, and look at what it is growing into.' },
    { w: 'Vega', t: 'So have I, small one. Keep the path clear.' },
    { w: 'Sprig', t: 'For how many days?' },
    { w: 'Vega', t: 'All of them.' },
    { w: '', t: 'Hesta pushed a peach into his hand. It was the first one of the year. Vega looked at it for a long time, and put it carefully in his belt, next to the last dried fig.' }
  ] },
  /* Vega comes back: the doors of the Hollow Throne, at the top of the Thousand Steps */
  vg_return: { bg: 'cn_steps', lines: [
    { w: '', t: 'At the top of the Thousand Steps stood the doors of the Hollow Throne. In front of them stood a row of stone guards, shoulder to shoulder.', cam: [520, 200, 1.2, 4200], fx: 'shake' },
    { w: 'Suri', t: 'Nine, ten, eleven. Eleven Door Echoes, and four of us. And it is the third day, and there were only three figs.' },
    { w: 'Ren', t: 'I said he would not come back.' },
    { w: 'Lyra', t: 'You said it three times. I counted. Suri is rubbing off on me.' },
    { w: 'Kai', t: 'Backs together. We hold here until we find a gap.' },
    { w: '', t: 'The first Echo raised its stone fist. Then a line of white blossom ran up the last step, right between its feet, and the Echo stopped to look at it. So did everybody else.', fx: 'flash', snd: 'awaken' },
    { w: 'Vega', t: 'You are late to the door, Kai. I have been standing here since morning.', art: { Vega: 'vega_evo' }, cast: [{ k: 'vega_evo', x: 660, y: 500, h: 300, from: 'right' }] },
    { w: 'Suri', t: 'Vega! You have flowers on your armour! Why do you have flowers on your armour?' },
    { w: 'Vega', t: 'I carried some buckets. I will tell you at the camp. Here. One fig left over. And this is for the counting.' },
    { w: '', t: 'He put a peach into Suri\'s hand.' },
    { w: 'Suri', t: 'He was not late. Write that down, Ren.' },
    { w: 'Ren', t: 'Hm. I will write it down when these eleven are gravel.' },
    { w: '', t: 'Vega is back, as the Bloom Knight. His FINISHER is ready: use it to try his new finishing move, Dawn Bloom.' }
  ] },
  vg_after: { bg: 'cn_steps', lines: [
    { w: 'Kai', t: 'Welcome back, Vega.', art: { Vega: 'vega_evo' } },
    { w: 'Vega', t: 'The King is behind this door. He was shown one lesson, ten thousand times. I know how that feels. Let us go and show him a second.', art: { Vega: 'vega_evo' } }
  ] },
  /* the same, for a game in which the Hollow King has already fallen: Vega comes back at once, at the gate of Highmesa */
  vg_returnLate: { bg: 'cn_highmesa', lines: [
    { w: '', t: 'Three days later, at the gate of Highmesa, the ground began to shake. Up the stair came a row of old Door Echoes that nobody had told the news to.', fx: 'shake' },
    { w: 'Suri', t: 'Nine, ten, eleven. Eleven, and they still think they are guarding a king! And it is the third day, and there were only three figs.' },
    { w: 'Ren', t: 'I said he would not come back.' },
    { w: 'Kai', t: 'Backs together. Keep them off the gate.' },
    { w: '', t: 'A line of white blossom ran up the last step, right between the first Echo\'s feet, and it stopped to look. So did everybody else.', fx: 'flash', snd: 'awaken' },
    { w: 'Vega', t: 'You started without me.', art: { Vega: 'vega_evo' }, cast: [{ k: 'vega_evo', x: 660, y: 500, h: 300, from: 'right' }] },
    { w: 'Suri', t: 'Vega! You have flowers on your armour! Why do you have flowers on your armour?' },
    { w: 'Vega', t: 'I carried some buckets. I will tell you at the inn. Here. One fig left over. And this is for the counting.' },
    { w: '', t: 'He put a peach into Suri\'s hand.' },
    { w: '', t: 'Vega is back, as the Bloom Knight. His FINISHER is ready: use it to try his new finishing move, Dawn Bloom.' }
  ] },
  vg_afterLate: { bg: 'cn_highmesa', lines: [
    { w: 'Suri', t: 'He was not late. Write that down, Ren.', art: { Vega: 'vega_evo' } },
    { w: 'Ren', t: 'Hm. It is written.' },
    { w: 'Kai', t: 'Welcome back, Vega.' }
  ] }
});
/* the goodbye in a game where the Hollow King has already fallen: the same scene, but Vega does not speak of the King's door */
SCENES.vg_startLate = { bg: 'cn_canyon', from: 'vg_start', lines: SCENES.vg_start.lines.map(l => (l.t === 'You are to go on towards the King. I will be at his door before you open it.'
  ? Object.assign({}, l, { t: 'You are to wait for me in Highmesa. Three days. I will be at the town gate before the third sunset.' }) : l)) };
stAdd({
  id: 'vg', hero: 'vega', book: 2, mode: 'switch', name: 'Vega: The Black Hedge', bg: 'vg_hedge',
  opens: () => !!G.flags.jg_vega && !!G.flags.cn_gate,
  /* no townsperson starts it: Vega leaves when the party sets out on the Rim Road (or, after the King, comes to Highmesa) */
  leaveAt: place => place === 'cn_rimroad' || (!!G.flags.cn_king && place === 'cn_highmesa'),
  startScene: 'vg_start', startSceneLate: 'vg_startLate',
  /* the tunnel of the Black Hedge and the orchard of Greenledge: Vega walks here by himself. Sprig keeps close once it has
     joined him; Hesta stands at her door. */
  places: { hedge: { bg: 'vg_hedge', start: [470, 496], walk: { farY: 338, nearY: 522, farH: 104, nearH: 240, farX: [350, 620], nearX: [130, 830] } }, ledge: { bg: 'vg_ledge', start: [300, 492] } },
  people: {
    sprig: { name: 'Sprig', speaker: 'Sprig', art: 'vg_sprig', place: 'hedge', x: 610, y: 446, rel: 0.5, from: 3, to: 3, idle: 'I am keeping the path clear! It is this way. I think. It was always this way.' },
    sprig2: { name: 'Sprig', speaker: 'Sprig', art: 'vg_sprig', place: 'ledge', x: 764, y: 432, rel: 0.5, from: 4, idle: 'I am keeping the path clear! It is this way. I think. It was always this way.' },
    hesta: { name: 'Hesta', speaker: 'Hesta', art: 'vg_hesta', place: 'ledge', x: 640, y: 384, rel: 0.95, flip: true, from: 4, idle: 'The buckets will not carry themselves, knight. And mind my trees.' }
  },
  meanwhile: 'Kai, Lyra, Ren and Suri go on along the Rim Road.', backText: 'Kai, Lyra, Ren and Suri go on. Vega will be at the King\'s door.', them: 'him',
  meanwhileLate: 'Kai, Lyra, Ren and Suri wait for him in Highmesa.', backTextLate: 'Three days later, at the gate of Highmesa...',
  ally: { key: 'vg_sprig', name: 'Sprig', art: 'vg_sprig', el: 'Wood', spd: 11, hit: 0.6, heal: 0.12, every: 3, moves: ['throws a clay pot', 'waters Vega'] },
  questions: {
    vg_q1: { q: 'The trees get plenty of water, but the hedge has grown over them like a roof. They have leaves, but no flowers and no fruit. What are they missing?',
      a: ['Sunlight. A plant makes its food from light', 'More water', 'Colder air', 'Bigger buckets'],
      why: 'A green plant makes its own food from sunlight, water and air. With too little light it can stay alive, but it has no food to spare for flowers and fruit.' }
  },
  steps: [
    { kind: 'scene', scene: 'vg_hedge', place: 'hedge', at: [490, 344, 'The dark of the tunnel'], label: 'Walk into the Black Hedge', goal: 'Go into the Black Hedge that Vega grew, years ago' },
    { kind: 'fight', foes: ['vg_briar'], place: 'hedge', at: [520, 346, 'The Black Briar'], label: 'Face the Black Briar', goal: 'A Black Briar bars the tunnel' },
    { kind: 'scene', scene: 'vg_sprig', place: 'hedge', at: [650, 430, 'Something small'], label: 'Look for what went clink', goal: 'Something small is moving under the thorns' },
    { kind: 'fight', foes: ['vg_knot', 'vg_knot'], ally: true, post: 'vg_ledge', place: 'hedge', at: [486, 344, 'The path to Greenledge'], label: 'Clear the path with Sprig', goal: 'Clear the path to Greenledge, with Sprig' },
    { kind: 'ask', q: 'vg_q1', scene: 'vg_q1ask', who: 'Hesta', by: 'Vega', right: 'vg_q1right', wrong: 'vg_q1wrong', bg: 'vg_ledge', place: 'ledge', at: 'hesta', label: 'Carry the buckets for Hesta', goal: 'Carry water for Hesta, and see what is wrong with her trees' },
    { kind: 'fight', foes: ['vg_heart'], ally: true, boss: true, pre: 'vg_preHeart', post: 'vg_postHeart', bg: 'vg_ledge', place: 'ledge', at: [300, 376, 'The middle of the orchard'], label: 'Go to the Heart of the Hedge', goal: 'Cut away the Heart of the Hedge, in the middle of the orchard' },
    { kind: 'evolve', scene: 'vg_evolve', bg: 'vg_ledge', place: 'ledge', at: [300, 376, 'The last bud'], label: 'Let the hedge bloom', goal: 'Lay a hand on the last bud' }
  ],
  reward: { gilPerLevel: 150, items: { megapotion: 1, kicrystal: 1 }, mats: { cn_sunstone: 3 } },
  /* the way back: the first time the party comes to the Hollow Throne. After the King: at once, at the gate of Highmesa. */
  ret: { now: () => !!G.flags.cn_king, at: place => place === 'cn_throne', late: () => !!G.flags.cn_king,
    scene: 'vg_return', after: 'vg_after', lateScene: 'vg_returnLate', lateAfter: 'vg_afterLate', foes: ['vg_guard', 'vg_guard', 'vg_guard'] }
});
/* the Story scenes viewer: a title for every scene; a question and its right answer are shown as one scene; the scenes of a
   game that is already past the King are not listed by themselves */
stTitles({ su_start: 'Suri: the tally book', su_trail: 'Suri: the marker stones', su_q1ask: 'Suri: the buried stone', su_preDevils: 'Suri: dust devils', su_cart: 'Suri: cart twelve', su_q2ask: 'Suri: follow the song',
  su_preGrumble: 'Suri: Old Grumble', su_postGrumble: 'Suri: rain in the desert', su_evolve: 'Suri evolves: Wayfinder', su_home: 'Suri: twelve come home',
  vg_start: 'Vega: three figs', vg_hedge: 'Vega: the Black Hedge', vg_sprig: 'Vega: Sprig', vg_ledge: 'Vega: Greenledge', vg_q1ask: 'Vega: Hesta\'s trees', vg_preHeart: 'Vega: the Heart of the Hedge',
  vg_postHeart: 'Vega: the last bud', vg_evolve: 'Vega evolves: Bloom Knight', vg_return: 'Vega: at the King\'s door', vg_after: 'Vega: a second lesson' },
  { su_q1ask: 'su_q1right', su_q2ask: 'su_q2right', vg_q1ask: 'vg_q1right' },
  ['su_q1right', 'su_q1wrong', 'su_q2right', 'su_q2wrong', 'vg_q1right', 'vg_q1wrong', 'vg_startLate', 'vg_returnLate', 'vg_afterLate']);
