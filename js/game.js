/* Eclipse Saga, Book Two - the game around the battles: title, story, the map, towns, boss places, party, saving, and the test tools.
   The lands themselves are in js/b2/: this file asks the LANDS registry (js/b2/world.js) what is open, what comes next and what happens where. */

let mode = 'title';      // title, story, map, town, field, boss, battle
let G = null;            // the game in progress (see newState)
let screenBg = 'title';  // which background the canvas shows outside battle
let story = null, mapWalk = null, rush = null, toastTimer = 0;
const SAVE_VERSION = 1, SAVE_KEY = 'eclipseSaga2.save.', BOOK1_KEY = 'eclipseSaga.save.', GAME_ID = 'eclipse-saga-2';
let bookOne = null;      // a Book One save found on this device (see findBookOne)
/* the story flags that are kept in a save: where the party came from, each land's own flags, and the side places already visited */
const FLAGS = ['from1', 'done'];             // done: Book Two is finished (Book Three will look for it in this save)
LANDS.forEach(l => l.flags.forEach(f => { if (!FLAGS.includes(f)) FLAGS.push(f); }));
Object.keys(SIDE).forEach(k => { if (!FLAGS.includes('side_' + k)) FLAGS.push('side_' + k); });
ST_FLAGS.forEach(f => { if (!FLAGS.includes(f)) FLAGS.push(f); });   // the hero stories (js/b2/stories2.js)

/* ---------- state ---------- */
function member(id, lvl, form) { const st = heroStats(id, lvl, form); return { id, lvl, xp: 0, hp: st.hp, mp: st.mp, od: 0 }; }
function newState() {
  return { party: [member('kai', 1, 0)], form: 0, gil: 120, items: Object.assign(emptyBag(), { potion: 3, ether: 1 }), gear: Object.fromEntries(Object.keys(HEROES).map(id => [id, { w: 0, a: 0, b: null, k: null }])), own: Object.fromEntries(Object.keys(HEROES).map(id => [id, { w: 0, a: 0 }])), wear: {}, quiz: { done: {}, missed: {} }, dg: {}, q: {}, hunts: {}, dragon: null, mats: {}, evo: {}, chap: {}, lost: {}, gone: {}, node: homeTown(), town: homeTown(), flags: {}, clears: {}, secs: 0, glass: 'Fire', shards: 0 };   // glass, shards: Wick's glass and the Sunrise Shards of Book Three, which come here with a party that travels
}
const int = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.round(Number(v) || 0)));
/* a save is rebuilt field by field, so a damaged or edited file can never put anything unexpected into the game */
function cleanState(saved) {
  try {
    const s0 = saved && saved.state; if (!s0 || !Array.isArray(s0.party)) return null;
    const s = Travel.open(s0);                                       // what was put aside as unknown lies beside the rest again (js/travel.js)
    const out = newState(); out.form = int(s.form, 0, 4); out.gil = int(s.gil, 0, 9999999); out.secs = int(s.secs, 0, 1e9);
    out.glass = glassOf(s); out.shards = int(s.shards, 0, 5);        // Book Three: the colour of Wick's glass and the Sunrise Shards. First of all: the shards decide how much HP a hero can have
    if (s.sky && typeof s.sky === 'object') { out.sky = { skill: int(s.sky.skill, 0, 100), badges: {} }; Travel.SKY.forEach(k => { if (s.sky.badges && s.sky.badges[k]) out.sky.badges[k] = true; }); }   // Book Three: the Sky Charts skill is used there; here it is only kept
    stClean(s, out);                                                  // the hero stories: evo, chap, lost, gone, solo (before the party, so HP is checked against the evolved numbers)
    const has = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);
    out.node = has(NODES, s.node) ? s.node : homeTown();             // a place this game does not have (a Book One save, an old test save): start in the first town
    out.town = has(NODES, s.town) && NODES[s.town].type === 'town' ? s.town : homeTown();
    Object.keys(HEROES).forEach(id => { const g = s.gear && s.gear[id]; const fits = (k, slot) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(WEAR, k) && WEAR[k].slot === slot ? k : null;
      const o = s.own && s.own[id]; const top = GEAR[id].w.length - 1; out.gear[id] = { w: int(g && g.w, 0, top), a: int(g && g.a, 0, 4), b: fits(g && g.b, 'b'), k: fits(g && g.k, 'k') }; if (g && typeof g.r === 'string' && Object.prototype.hasOwnProperty.call(RUNES, g.r)) out.gear[id].r = g.r;
      out.own[id] = { w: Math.max(out.gear[id].w, int(o && o.w, 0, top)), a: Math.max(out.gear[id].a, int(o && o.a, 0, 4)) }; });
    const keepQ = k => { if (s.quiz && s.quiz.done && s.quiz.done[k]) out.quiz.done[k] = true; else if (s.quiz && s.quiz.missed && s.quiz.missed[k]) out.quiz.missed[k] = true; };
    Object.keys(QUIZ).forEach(t => { QUIZ[t].forEach((x, i) => keepQ(t + i)); bankList(t).forEach((x, i) => keepQ(bankId(t, i))); });   // the land questions, and the question bank
    Object.keys(DUNGEONS).forEach(id => { const d = s.dg && s.dg[id]; if (!d) return; const o = { room: int(d.room, 0, DUNGEONS[id].rooms.length - 1), done: {}, open: !!d.open, talked: !!d.talked };
      DUNGEONS[id].rooms.forEach((r, ri) => r.things.forEach(t => { if (d.done && d.done[ri + t.id]) o.done[ri + t.id] = true; })); out.dg[id] = o; });
    Object.keys(HUNTS).forEach(id => { if (s.hunts && s.hunts[id]) out.hunts[id] = true; });
    if (s.dragon && typeof s.dragon === 'object') { out.dragon = { stage: int(s.dragon.stage, 0, 3), fed: int(s.dragon.fed, 0, 9999), wins: int(s.dragon.wins, 0, 99), food: {}, skill: int(s.dragon.skill, 0, 100), badges: {} }; ['test', 'fair', 'enough', 'bias', 'clue', 'clean'].forEach(k => { if (s.dragon.badges && s.dragon.badges[k]) out.dragon.badges[k] = true; }); ALL.forEach(e => { const n = int(s.dragon.food && s.dragon.food[e], 0, 9999); if (n) out.dragon.food[e] = n; }); }
    Object.keys(QUESTS).forEach(id => { const v = s.q && s.q[id]; if (v === 'on' || v === 'done') out.q[id] = v; });
    Object.keys(WEAR).forEach(k => { const worn = Object.keys(HEROES).filter(id => out.gear[id].b === k || out.gear[id].k === k).length, n = Math.max(worn, int(s.wear && s.wear[k], 0, 3)); if (n) out.wear[k] = n; });
    const seen = {}; out.party = [];
    s.party.forEach(m => {
      if (!m || !Object.prototype.hasOwnProperty.call(HEROES, m.id) || seen[m.id]) return; seen[m.id] = true;
      const lvl = int(m.lvl, 1, MAX_LEVEL), st = statsFor(out, { id: m.id, lvl });
      out.party.push({ id: m.id, lvl, xp: int(m.xp, 0, 1e7), hp: int(m.hp, 0, st.hp), mp: int(m.mp, 0, st.mp), od: int(m.od, 0, 100) });
    });
    if (!seen.kai) return null;
    if (Array.isArray(s.team)) out.team = s.team.filter((id, i, a) => seen[id] && a.indexOf(id) === i).slice(0, 3);
    if (out.party.every(m => m.hp < 1)) out.party[0].hp = 1;
    Object.keys(ITEMS).forEach(k => { out.items[k] = int(s.items && s.items[k], 0, ITEMS[k].max); });
    Object.keys(MATS).forEach(k => { const n = int(s.mats && s.mats[k], 0, 99); if (n) out.mats[k] = n; });
    FLAGS.forEach(f => { if (s.flags && s.flags[f]) out.flags[f] = true; });
    PATH.forEach(id => { if (NODES[id].type === 'field') out.clears[id] = int(s.clears && s.clears[id], 0, 999); });
    return Travel.close(s, out);                                     // what no table here knows is kept in away; the saga stamp
  } catch (e) { return null; }
}
const lead = () => G.party.find(m => m.id === 'kai');
function fullHeal() { G.party.forEach(m => { const st = statsFor(G, m); m.hp = st.hp; m.mp = st.mp; }); }
/* the party fell in a story fight: they wake in the last town they visited, and the healers take a fee */
function fallFee() { const town = NODES[G.town] ? G.town : homeTown(); return Math.min(G.gil, Math.max(NODES[town].inn, Math.floor(G.gil * 0.25))); }
function fallText() { const town = NODES[G.town] ? G.town : homeTown(); return 'The party is carried back to ' + NODES[town].name + '. The healers take ' + fallFee() + ' Sol. Train, forge better gear, and come back.'; }
function fallBack() { const town = NODES[G.town] ? G.town : homeTown(); G.gil -= fallFee(); fullHeal(); G.node = town; autosave(); showTown(town); }
function addMember(id) { if (!G.party.some(m => m.id === id)) G.party.push(member(id, lead().lvl, G.form)); }
/* the chapter is the land the story is in: 5 to 8 (Book One used 1 to 4) */
const chapterNow = () => landFor(G.flags).chapter;
const isOpen = id => { const l = landOf(id); return !!l && !!l.open(id); };
/* what to do next, and where */
function objective() {
  for (const l of LANDS) {
    const j = (l.joins || []).find(x => (G.clears[x.after] || 0) >= x.clears && !G.flags[x.flag] && isOpen(x.after));   // a hero is waiting on a cleared road (the game was closed before the meeting)
    if (j) return [j.after, 'Go to ' + NODES[j.after].name + '. Someone is waiting there'];
    const o = l.objective(); if (o) return o;
  }
  const last = LANDS[LANDS.length - 1];
  if (LANDS.length < 4) return ['', last.doneText || 'This land is saved. The next land is not ready yet. Every place stays open.'];
  return ['', typeof bookDoneText === 'function' ? bookDoneText() : 'Book Two is complete. Every place stays open.'];
}
/* a hero who joins on a road: at Kai's level, with weapon and armour of the grade the party has forged (not a relic) */
function joinDue(id) { const l = landOf(id); return (l && l.joins || []).find(j => j.after === id && (G.clears[id] || 0) >= j.clears && !G.flags[j.flag]) || null; }
function joinNow(j, then) {
  G.flags[j.flag] = true;
  if (!G.party.some(m => m.id === j.hero)) {
    const k = G.own.kai, grade = { w: Math.min(4, k.w), a: Math.min(4, k.a) };
    G.own[j.hero] = { w: Math.max(G.own[j.hero].w, grade.w), a: Math.max(G.own[j.hero].a, grade.a) }; G.gear[j.hero].w = G.own[j.hero].w; G.gear[j.hero].a = G.own[j.hero].a;
    addMember(j.hero); const m = G.party.find(p => p.id === j.hero), st = statsFor(G, m); m.hp = st.hp; m.mp = st.mp;
  }
  /* a free place among the fighting three is taken at once; with three already fighting, the new hero waits in reserve */
  const fights = teamOf(G).includes(j.hero); if (G.team) G.team = teamOf(G);
  autosave(); const sc = SCENES[j.scene], name = HEROES[j.hero].name;
  const more = [{ w: '', t: fights ? name + ' takes the free place in the team and fights from now on.' : 'Three heroes fight at a time. ' + name + ' waits in reserve and steps in if a hero falls. Open Party to choose who fights, or use SWAP in battle.' }];
  playLines(sc.lines.concat(more), sc.bg, () => { then(); toast(fights ? name + ' joins the fighting three.' : name + ' waits in reserve. Open Party to choose who fights.'); }, j.scene);
}

/* ---------- saving ---------- */
const Store = {
  disk: false, where: 'this browser',
  beside: false,                                                     // the one launcher for all the books serves this page: the front page with every book is one folder up
  async init() {
    /* the Windows launcher answers this; a plain web page or the public site does not */
    if (location.protocol === 'file:') return;
    try {
      const r = await fetch('api/ping', { cache: 'no-store' });
      if (r.ok) { const j = await r.json(); if (j && j.app === GAME_ID) { this.disk = true; this.beside = j.beside === true; this.where = String(j.folder || 'the saves folder'); setInterval(() => fetch('api/alive', { method: 'POST' }).catch(() => {}), 3000); addEventListener('pagehide', () => { navigator.sendBeacon('api/bye'); }); } }
    } catch (e) { /* no launcher: keep saves in the browser */ }
  },
  async get(slot) {
    if (this.disk) { try { const r = await fetch('api/save/' + slot, { cache: 'no-store' }); return r.ok ? await r.text() : null; } catch (e) { return null; } }
    try { return localStorage.getItem(SAVE_KEY + slot); } catch (e) { return null; }
  },
  async set(slot, text) {
    if (this.disk) { try { const r = await fetch('api/save/' + slot, { method: 'POST', body: text }); return r.ok; } catch (e) { return false; } }
    try { localStorage.setItem(SAVE_KEY + slot, text); return true; } catch (e) { return false; }
  },
  /* a save of another book on this device is read by Travel.read (js/travel.js) */
};
const saveText = () => JSON.stringify({ game: GAME_ID, v: SAVE_VERSION, when: Date.now(), state: Travel.stamp(G) });
function parseSave(text) { try { const o = JSON.parse(text), s = o && o.game === GAME_ID ? cleanState(o) : null; return s ? { state: s, when: int(o.when, 0, 9e15) } : null; } catch (e) { return null; } }
/* ---------- carried over from Book One ---------- */
/* Everything the party earned comes along: levels, XP, Kai's form, Sol, items, materials, gear and runes, the dragon, time played. */
const CARRIED = ['party', 'form', 'gil', 'items', 'mats', 'gear', 'own', 'wear', 'dragon', 'secs'];
function carryFrom(saved) {
  try {
    const n = saved && Travel.bookOf(saved.game); if (!n || saved.game === GAME_ID) return null;
    const out = Travel.begin({ saga: Travel.sagaOf(saved.state && saved.state.saga), saved }); if (!out) return null;
    out.flags.from1 = true; Travel.heal(out);
    return { state: out, done: !!(saved.state.flags && saved.state.flags.done), when: int(saved.when, 0, 9e15) };
  } catch (e) { return null; }
}
/* the best Book One save on this device: a finished one first, then the newest. Its heroes may have been in another
   book since: then the newest pack of the same heroes is the one that comes along. */
async function findBookOne() {
  await Travel.scan(); let best = null;
  Travel.seen[1].forEach(x => { if (!best || (x.done && !best.done) || (x.done === best.done && x.when > best.when)) best = x; });
  if (!best) return null;
  const c = carryFrom(Travel.freshest(best).saved); if (c) { c.done = best.done; c.when = best.when; }
  return c;
}
/* a voyage to this book when it was never played: its story begins, with the party that has arrived (js/travel.js) */
function travelBegin(src) { G.flags.from1 = true; G.node = G.town = homeTown(); enterNode(G.node); }
/* nobody should have to play Book One first: a ready party at the strength Book One ends with */
function freshState() {
  const s = newState(); s.form = 4; s.gil = 1500; s.party = ['kai', 'lyra', 'ren'].map(id => member(id, 18, 4));
  ['kai', 'lyra', 'ren'].forEach(id => { s.gear[id].w = 3; s.gear[id].a = 3; s.own[id] = { w: 3, a: 3 }; });
  Object.assign(s.items, { potion: 6, ether: 3 }); s.dragon = { stage: 2, fed: 12, wins: 0, food: {} };
  s.party.forEach(m => { const st = statsFor(s, m); m.hp = st.hp; m.mp = st.mp; });
  return s;
}
function autosave() { if (G && !rush && !(TEST_LOCAL && G.noSave)) Store.set('auto', saveText()); }   // noSave (local only): a story tour (tools/storytour.js) plays in a game of its own that is never written
async function saveTo(slot) { if (G && TEST_LOCAL && G.noSave) { toast('This is a story tour: it is not saved.'); return; } const ok = await Store.set(slot, saveText()); sound('save'); toast(ok ? 'Saved to slot ' + slot + '.' : 'Could not save.'); showSaves(); }
async function loadFrom(slot) {
  const p = parseSave(await Store.get(slot)); if (!p) { toast('That save could not be read.'); return; }
  G = p.state; await Travel.lead(); closeModal(); toast('Game loaded.'); showMap();
}
function describe(p) {
  const s = p.state, k = s.party.find(m => m.id === 'kai'), h = Math.floor(s.secs / 3600), m = Math.floor(s.secs / 60) % 60, d = new Date(p.when);
  const ch = s.flags.done ? 'Book Two complete' : CHAPTERS[landFor(s.flags).chapter];
  return ch + '<br><small>' + NODES[s.node].name + ' &middot; Kai Lv ' + k.lvl + ' &middot; ' + s.party.length + ' in party &middot; played ' + h + 'h ' + m + 'm &middot; ' + (p.when ? d.toLocaleDateString() + ' ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '') + '</small>';
}
async function showSaves() {
  const slots = ['auto', '1', '2', '3', 'back']; let h = '<h2>Save and load</h2><p class="small">Saves are kept in: <b>' + esc(Store.where) + '</b>' +
    (Store.disk ? '' : '. Clearing this browser\'s site data removes them, so back up to a file now and then.') + '</p><table class="list">';
  for (const sl of slots) {
    const p = parseSave(await Store.get(sl)); if (sl === 'back' && !p) continue;     // back: the autosave as it was before the last voyage or new game
    h += '<tr><td><b>' + (sl === 'auto' ? 'Autosave' : sl === 'back' ? 'Before the last voyage' : 'Slot ' + sl) + '</b></td><td>' + (p ? describe(p) : '<small>Empty</small>') + '</td><td class="btns">' +
      (G && sl !== 'auto' && sl !== 'back' ? '<button onclick="saveTo(\'' + sl + '\')">Save here</button>' : '') + (p ? '<button onclick="loadFrom(\'' + sl + '\')">Load</button>' : '') + '</td></tr>';
  }
  h += '</table><p>' + (G ? '<button class="inline" onclick="exportSave()">Back up to a file</button>' : '') +
    '<button class="inline" onclick="$(\'importFile\').click()">Load from a file</button><input id="importFile" type="file" accept=".json,application/json" style="display:none" onchange="importSave(this)"></p>';
  openModal(h);
}
function exportSave() {
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([saveText()], { type: 'application/json' }));
  a.download = 'eclipse-saga-book-two-save.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); toast('Save file downloaded.');
}
function importSave(input) {
  const file = input.files && input.files[0]; if (!file) return;
  if (file.size > 200000) { toast('That file is too large to be a save.'); return; }
  const r = new FileReader();
  r.onload = () => { let p = parseSave(String(r.result)); if (!p) { try { p = carryFrom(JSON.parse(String(r.result))); } catch (e) { p = null; } } if (!p) { toast('That file is not an Eclipse Saga save.'); return; } G = p.state; Travel.lead().then(() => { closeModal(); autosave(); toast('Save file loaded.'); showMap(); }); };
  r.readAsText(file);
}

/* ---------- small screen helpers ---------- */
function setMode(m) {
  mode = m; $('battleHud').style.display = m === 'battle' ? 'block' : 'none'; $('screen').style.display = m === 'battle' ? 'none' : 'block';
  if (m !== 'story') $('dlg').style.display = 'none';
}
function toast(msg) { const t = $('toast'); t.textContent = msg; t.style.display = 'block'; clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.style.display = 'none'; }, 2600); }
function openModal(html) { $('modalBody').innerHTML = html; $('modal').style.display = 'block'; }
function closeModal() { $('modal').style.display = 'none'; $('modalBody').innerHTML = ''; if (typeof shopFilmOff === 'function') shopFilmOff(); }
const modalOpen = () => $('modal').style.display === 'block';
function panel(title, sub, buttons) {
  return '<div class="win side' + (buttons.filter(Boolean).length > 7 ? ' many' : '') + '"><h2>' + esc(title) + '</h2>' + (sub ? '<p>' + sub + '</p>' : '') +
    buttons.filter(Boolean).map(b => '<button class="' + (b[2] || '') + '" onclick="' + b[1] + '">' + b[0] + '</button>').join('') + '</div>';
}
function topbar() {
  return '<div class="win topbar"><b>' + esc(NODES[G.node].name) + '</b><span>' + (G.flags.done ? 'Book Two complete' : CHAPTERS[chapterNow()]) + '</span><span class="gold">' + G.gil + ' Sol</span>' +
    '<span class="right"><button class="inline" onclick="showParty()">Party</button><button class="inline" onclick="showQuests()">Quests</button><button class="inline" onclick="showSaves()">Save</button><button class="inline sndBtn" onclick="setSound(!soundOn)">SOUND: ' + (soundOn ? 'ON' : 'OFF') + '</button><button class="inline" onclick="showHelp()">Help</button><button class="inline" onclick="toTitle()">Title</button></span></div>';
}

/* ---------- title ---------- */
/* The two practice modes are test tools. Their buttons show only when the page is served from this computer (TEST_LOCAL in
   js/core.js) and its address ends in ?test. On any other host they never show, and their functions do nothing. */
const TEST_TOOLS = TEST_LOCAL && /[?&]test\b/.test(location.search);
async function showTitle() {
  G = null; rush = null; setMode('title'); screenBg = 'title'; music(false);
  const hasAuto = !!parseSave(await Store.get('auto')); bookOne = await findBookOne();
  const carry = bookOne && bookOne.done ? bookOne : null, k = carry && carry.state.party.find(m => m.id === 'kai');
  $('screen').innerHTML = '<div class="titleMenu">' +
    (hasAuto ? '<button class="primary" onclick="Travel.resume()">Continue</button>' : '') + Travel.titleButton() +
    (carry && !hasAuto ? '<button class="primary big" onclick="newGame()">Continue your adventure<small>Kai Lv ' + k.lvl + ' &middot; ' + carry.state.gil + ' Sol &middot; from Book One</small></button>'
      : '<button class="' + (hasAuto ? '' : 'primary') + '" onclick="newGame()">New Game</button>') +
    '<button onclick="showSaves()">Load Game</button>' +
    (TEST_TOOLS ? '<button onclick="showFightSetup()">Fight Mode</button><button onclick="startRush()">Boss Rush</button>' : '') +
    '<button onclick="showHelp()">How to Play</button><button onclick="showStory()">The Story</button><button onclick="showTheatre()">Watch Story Scenes</button></div>' +
    (Store.beside ? '<button class="allBooks" onclick="allBooks()">All books</button>' : '') +   // only with the Windows launcher, when it has all the books side by side: back to its front page
    '<div class="credit">A free game by Jeffrey Leong &middot; built with AI &middot; Book Two: The Four Dark Suns' + Travel.gitLine() + '</div>';
}
function allBooks() { location.href = new URL('../', location.href).href; }   // the front page of the launcher, one folder up (nothing is in play on the title screen, so nothing needs saving)
function toTitle() { autosave(); showTitle(); }
/* a new game always brings the Book One party along when a finished Book One save is on this device */
function newGame() {
  const carry = bookOne && bookOne.done; G = carry ? JSON.parse(JSON.stringify(bookOne.state)) : freshState();
  Travel.keep(); Travel.stamp(G); G.saga.n = Math.max(G.saga.n, Travel.top()) + 1;    // the old autosave is kept in slot "back"; this game leads from now on
  G.node = G.town = homeTown(); enterNode(G.node);                 // the ship comes in: the arrival scene plays, then the first town
  toast(carry ? 'Your party from Book One has arrived.' : 'A new party sets out.');
}

/* ---------- story text ---------- */
function playScene(id, then) { const sc = SCENES[id]; playLines(sc.lines, sc.bg, then, id); }
function playLines(lines, bg, then, id) {
  setMode('story'); screenBg = bg; closeModal(); story = { lines, i: 0, then, id };
  $('screen').innerHTML = '<button class="skip inline" onclick="storySkip()">Skip</button>'; showLine();
}
/* showLine and storyNext are in cutscene.js */
function storySkip() { if (!story) return; const then = story.then; story = null; voiceStop(); clipStop(); $('dlg').style.display = 'none'; if (then) then(); }

/* ---------- world map ---------- */
/* showMap, travel and walkPos are in regions.js */
function enterNode(id) {
  if (stEnter(id, () => enterNode(id))) return;                        // the hero stories: Vega leaves on the Rim Road and comes back at the Hollow Throne
  G.node = id; autosave(); const l = landOf(id);
  if (l && l.enter && l.enter(id, () => enterPlace(id))) return;      // the land has something to play first
  enterPlace(id);
}
function enterPlace(id) {
  const type = NODES[id].type;
  if (type === 'town') showTown(id); else if (type === 'field') showField(id); else if (dungeonOn(id)) showDungeon(id); else showBoss(id);
}

/* ---------- towns ---------- */
function showTown(id) {
  if (stResume()) return;                                              // a hero's own story is being told (a save made in the middle of it)
  const n = NODES[id]; setMode('town'); screenBg = n.bg; G.town = id;
  const l = landOf(id), ar = l && l.town === id && l.arrive;         // the first time: the arrival scene of this land
  if (ar && !G.flags[ar.flag]) {
    G.flags[ar.flag] = true; autosave(); const back = () => { autosave(); showTown(id); }, after = () => (l.afterArrive ? l.afterArrive(back) : back());
    return playLines(l.arriveLines ? l.arriveLines() : SCENES[ar.scene].lines, SCENES[ar.scene].bg, after, ar.scene);
  }
  if (townWalkOn(id)) return showTownWalk(id);
  $('screen').innerHTML = topbar() + panel(n.name, esc(n.about), [
    ['Rest at the inn (' + n.inn + ' Sol)', 'inn(\'' + id + '\')', 'primary'], ['Blacksmith and shop', 'showShop(\'' + id + '\')'],
    ['Talk to the ' + n.who, 'talk(\'' + id + '\')'], ['Help the townsfolk', 'showHelpBoard(\'' + id + '\')'], ['The ship', 'showShip()'], ['Party and items', 'showParty()'], ['Save', 'showSaves()'], ['Leave town', 'showMap()']].concat(stTownButtons(id)));   // stTownButtons: someone here has a hero's own story to start
}
function inn(id) {
  const cost = NODES[id].inn, poor = G.gil < cost; if (!poor) G.gil -= cost;
  fullHeal(); sound('heal'); autosave(); showTown(id);
  toast(poor ? 'You cannot pay, so the innkeeper lets you stay for free. HP and MP restored.' : 'A good night\'s sleep. HP and MP restored.');
}
/* which line of TALK[town] the town leader says: the land decides, by how far its story has gone */
function talkIndex(id) { const l = landOf(id), i = l && l.talkIndex ? l.talkIndex() : 0; return Math.max(0, Math.min(TALK[id].length - 1, i || 0)); }
function talk(id) {
  const i = talkIndex(id), line = TALK[id][i], k = line.indexOf(': ');
  playLines([{ w: line.slice(0, k), t: line.slice(k + 2), v: 'talk_' + id + '_' + i }], NODES[id].bg, () => showTown(id));   // the same voice file as walking up to the person
}
/* boots and kits of this land: its smith makes them from the land's own two materials, for a fee (LANDS[..].craft).
   The shop of the same town sells them too, for more Sol. */
const wearRecipes = town => { const l = landOf(town); return (l && l.craft) || {}; };
function canCraft(town, k) { const r = wearRecipes(town)[k]; return !!r && G.gil >= r.fee && (G.wear[k] || 0) < 3 && Object.keys(r.mats).every(m => (G.mats[m] || 0) >= r.mats[m]); }
function craftWear(town, k) {
  const r = wearRecipes(town)[k]; if (!canCraft(town, k)) return;
  G.gil -= r.fee; Object.keys(r.mats).forEach(m => { G.mats[m] -= r.mats[m]; }); G.wear[k] = (G.wear[k] || 0) + 1;
  sound('evolve'); autosave(); showTown(town); showShop(town); toast('Forged: ' + WEAR[k].name + '. Put it on a hero from Party and items.');
}
function shopCraftHtml(town) {
  const rec = wearRecipes(town), keys = Object.keys(rec); if (!keys.length) return '';
  let h = '</table><h3>Forge boots and kits</h3><p class="small">Made from what the monsters of this land drop. Forging costs much less Sol than buying. Any hero can wear them.</p><table class="list">';
  keys.forEach(k => {
    const r = rec[k], w = WEAR[k], have = G.wear[k] || 0;
    const needs = Object.keys(r.mats).map(m => '<span class="' + ((G.mats[m] || 0) >= r.mats[m] ? 'weak' : 'resist') + '">' + MATS[m] + ' ' + (G.mats[m] || 0) + '/' + r.mats[m] + '</span>').join(', ');
    h += '<tr><td>' + wearPic(k) + '<b>' + w.name + '</b> <small>(' + SLOT_NAMES[w.slot].toLowerCase() + ')</small><br><small>' + modText(w) + '</small></td><td><small>' + needs + '</small><br><span class="' + (G.gil >= r.fee ? '' : 'resist') + '">' + r.fee + ' Sol</span></td><td>You have ' + have + ' of 3</td>' +
      '<td class="btns"><button ' + (canCraft(town, k) ? '' : 'disabled ') + 'onclick="craftWear(\'' + town + '\',\'' + k + '\')">Forge</button></td></tr>';
  });
  return h;
}
function recipe(hero, slot) { const next = G.own[hero][slot] + 1; return next > 4 ? null : { next, fee: FORGE.fee[next], mats: FORGE[slot][next] }; }
function canForge(hero, slot) { const r = recipe(hero, slot); return !!r && G.gil >= r.fee && Object.keys(r.mats).every(k => (G.mats[k] || 0) >= r.mats[k]); }
function showShop(id) {
  let h = '<h2>Blacksmith and shop</h2><p class="gold">You have ' + G.gil + ' Sol</p><h3>Forge weapons and armour</h3>' +
    '<p class="small">Monsters drop materials. Bring the materials and the fee, and the smith forges the next grade. A new weapon is a big step up in power.</p><table class="list">';
  G.party.forEach(m => ['w', 'a'].forEach(slot => {
    const now = G.own[m.id][slot], names = GEAR[m.id][slot], r = recipe(m.id, slot);
    const effect = slot === 'w' ? 'attack and magic +' + Math.round(WEAPON_POWER * 100) + '%' : 'HP +' + Math.round(ARMOUR_HP * 100) + '%, damage taken -' + Math.round(ARMOUR_GUARD * 100) + '%';
    h += '<tr><td>' + (slot === 'w' ? weaponPic(m.id, now) : itemPic('armour')) + '<b>' + HEROES[m.id].name + '</b> ' + (slot === 'w' ? 'weapon' : 'armour') + '<br><small>Best owned: ' + names[now] + '</small></td>';
    if (!r) { h += '<td colspan="3"><small>The best there is.</small></td></tr>'; return; }
    const needs = Object.keys(r.mats).map(k => '<span class="' + ((G.mats[k] || 0) >= r.mats[k] ? 'weak' : 'resist') + '">' + MATS[k] + ' ' + (G.mats[k] || 0) + '/' + r.mats[k] + '</span>').join(', ');
    h += '<td><b>' + names[r.next] + '</b><br><small>' + effect + '</small></td><td><small>' + needs + '</small><br><span class="' + (G.gil >= r.fee ? '' : 'resist') + '">' + r.fee + ' Sol</span></td>' +
      '<td class="btns"><button ' + (canForge(m.id, slot) ? '' : 'disabled ') + 'onclick="forge(\'' + id + '\',\'' + m.id + '\',\'' + slot + '\')">Forge</button></td></tr>';
  }));
  h += shopCraftHtml(id);
  if (NODES[id].mats) {
    h += '</table><h3>Materials</h3><table class="list">';
    Object.keys(NODES[id].mats).forEach(k => {
      const price = NODES[id].mats[k], have = G.mats[k] || 0;
      h += '<tr><td>' + matPic(k) + '<b>' + MATS[k] + '</b></td><td>' + price + ' Sol</td><td>You have ' + have + '</td><td class="btns"><button ' + (G.gil < price || have >= 99 ? 'disabled ' : '') + 'onclick="buyMat(\'' + id + '\',\'' + k + '\')">Buy</button></td></tr>';
    });
  }
  h += shopRuneHtml(id);
  h += shopWearHtml(id);
  h += '</table><h3>Items</h3><table class="list">';
  NODES[id].shop.forEach(k => {
    const it = ITEMS[k];
    h += '<tr><td>' + itemPic(k) + '<b>' + it.name + '</b><br><small>' + it.desc + '</small></td><td>' + it.price + ' Sol</td><td>You have ' + G.items[k] + ' of ' + it.max + '</td><td class="btns"><button ' + (G.gil < it.price || G.items[k] >= it.max ? 'disabled ' : '') + 'onclick="buy(\'' + id + '\',\'' + k + '\')">Buy</button></td></tr>';
  });
  openModal(h + '</table>');
  if (typeof shopFilm === 'function') shopFilm(id);
}
function buy(id, k) { const it = ITEMS[k]; if (G.gil < it.price || G.items[k] >= it.max) return; G.gil -= it.price; G.items[k]++; sound('buy'); showShop(id); showTown(id); }
function buyMat(id, k) { const price = NODES[id].mats && NODES[id].mats[k]; if (!price || G.gil < price || (G.mats[k] || 0) >= 99) return; G.gil -= price; G.mats[k] = (G.mats[k] || 0) + 1; sound('buy'); showShop(id); showTown(id); }
function forge(id, hero, slot) {
  const m = G.party.find(p => p.id === hero), r = recipe(hero, slot); if (!m || !canForge(hero, slot)) return;
  const before = statsFor(G, m); G.gil -= r.fee; Object.keys(r.mats).forEach(k => { G.mats[k] -= r.mats[k]; }); G.own[hero][slot] = r.next; G.gear[hero][slot] = r.next;
  const st = statsFor(G, m); m.hp += st.hp - before.hp; sound('evolve'); autosave(); showTown(id); showShop(id);
  toast('Forged: ' + GEAR[hero][slot][r.next] + ' for ' + HEROES[hero].name + (slot === 'w' ? '. Attack and magic are much stronger.' : '. Tougher and harder to hurt.'));
}

/* ---------- fields: fights on the road ---------- */
function showField(id) {
  const n = NODES[id]; setMode('field'); screenBg = n.bg;
  const j = joinDue(id); if (j) return joinNow(j, () => { autosave(); showField(id); });      // someone joins the party on this road
  const c = G.clears[id] || 0;
  $('screen').innerHTML = topbar() + panel(n.name, esc(n.about) + '<br><br>' + (c < 3 ? 'Monsters block the way: <b>' + c + ' of 3</b> fights won.' : '<span class="weak">The way is clear.</span>'), [
    c < 3 ? ['Fight to clear the way', 'fieldFight(\'' + id + '\',false)', 'primary'] : null,
    c >= 1 ? ['Hunt monsters for XP and Sol', 'fieldFight(\'' + id + '\',true)', c >= 3 ? 'primary' : ''] : null,
    ['Party and items', 'showParty()'], ['Back to the map', 'showMap()']]);
}
function fieldFight(id, hunt) {
  const n = NODES[id], c = G.clears[id] || 0;
  const group = hunt ? Array.from({ length: G.party.length === 1 ? 1 : pickOne([2, 2, 3]) }, () => pickOne(n.hunt)) : n.fights[c];
  startBattle({ foes: group, bg: n.bg, state: G, canRun: true, fall: fallText, onLose: fallBack, onRun: () => showField(id), onWin: () => {
    if (!hunt) G.clears[id] = c + 1;
    autosave(); showField(id);
  } });
}

/* ---------- boss places ---------- */
/* Book Two has no shrines and no new forms for Kai. When a Shadow Lord has fallen, the party sets the land's sun free:
   the land's sun scene plays, its flag is set and the party is healed. */
const BOSS_SCENES = {};
LANDS.forEach(l => Object.assign(BOSS_SCENES, l.bossScenes || {}));
function showBoss(id) {
  const n = NODES[id], l = landOf(id), f = G.flags, beaten = !!f[n.boss], back = !!f[l.sunFlag], boss = ENEMIES[n.boss].name, court = n.shrine || 'last hall', sun = n.sun || 'sun'; setMode('boss'); screenBg = n.bg;
  let sub, main;
  if (!beaten) { sub = '<b>' + esc(boss) + '</b> bars the way. There is no running from this fight, so heal and stock up first.'; main = ['Challenge ' + esc(boss), 'bossFight(\'' + id + '\')', 'primary']; }
  else if (!back) { sub = esc(boss) + ' has fallen. The way to the ' + esc(court) + ' is open, and the ' + esc(sun.toLowerCase()) + ' is waiting to be set free.'; main = ['Enter the ' + esc(court), 'doSun(\'' + id + '\')', 'primary']; }
  else { sub = 'The ' + esc(sun.toLowerCase()) + ' shines again over the ' + esc(court) + '. Its light heals.'; main = ['Rest in the sunlight (free)', 'shrineRest(\'' + id + '\')', 'primary']; }
  $('screen').innerHTML = topbar() + panel(n.name, sub, [main, ['Party and items', 'showParty()'], ['Save', 'showSaves()'], ['Back to the map', 'showMap()']]);
}
function shrineRest(id) { fullHeal(); sound('heal'); autosave(); toast('The sunlight restores HP and MP.'); showBoss(id); }
function bossFight(id) {
  const n = NODES[id], pre = 'pre' + n.boss.charAt(0).toUpperCase() + n.boss.slice(1), sc = BOSS_SCENES[id] || [];
  const go = () => startBattle({ foes: [n.boss], bg: n.bg, state: G, boss: true, canRun: false, fall: fallText, onLose: fallBack, onWin: () => {
    G.flags[n.boss] = true; autosave();
    if (SCENES[sc[1]]) playScene(sc[1], () => showBoss(id)); else showBoss(id);
  } });
  if (!G.flags[pre] && SCENES[sc[0]]) { G.flags[pre] = true; playScene(sc[0], go); } else go();
}
/* the sun of this land returns. Kai's form is never changed here. */
function doSun(id) {
  const l = landOf(id); if (!G.flags[NODES[id].boss] || G.flags[l.sunFlag]) return showBoss(id);
  G.flags[l.sunFlag] = true; fullHeal(); sound('evolve'); autosave();
  const done = () => { autosave(); showBoss(id); showLandDone(l); };
  const after = () => (l.afterSun ? l.afterSun(done) : done());
  if (SCENES[l.sunScene]) playScene(l.sunScene, after); else after();
}
/* a land is finished: say so, and say what comes next */
function showLandDone(l) {
  const k = lead(), h = Math.floor(G.secs / 3600), m = Math.floor(G.secs / 60) % 60, next = LANDS.find(x => x.chapter === l.chapter + 1), all = !!G.flags.done;
  openModal('<h2>' + (all ? 'Book Two complete: The Four Dark Suns' : esc(l.name) + ' is saved') + '</h2><p>' + (all ? 'All four suns shine again.' : 'Its sun shines again.') + ' Kai is level ' + k.lvl + ' after ' + h + 'h ' + m + 'm. The party is rested: HP and MP are full.</p>' +
    '<p>' + (all ? (Travel.present(3) && !Travel.off() ? '<b>The story goes on in Book Three, The Sixth Element.</b> Your heroes, your dragon and all they have earned go on with you. The ship can also sail there later, and back.' : '<b>The story goes on in Book Three, The Sixth Element.</b> This save will carry over: your heroes, your dragon and all they have earned go on with you. The game has saved it for you.') + '</p><p>' : next ? 'The next land is open: <b>' + esc(next.name) + '</b>. Go back to town and take the ship.' : 'The next land, <b>' + esc(LAND_NAMES[l.chapter + 1] || 'the next land') + '</b>, is not ready yet. Your save will still work when it arrives.') +
    (all ? 'Every place in all four lands stays open: there are people to help, hunts to claim and hidden caches to find. They say that when all four hunts are done, something wakes in the Canyon Kingdom.</p>' : ' Every place here stays open: there are people to help, a hunt to claim and a hidden cache to find.</p>') +
    '<p>' + (all ? Travel.endButton() : '') + '<button class="inline' + (all && Travel.endButton() ? '' : ' primary') + '" onclick="closeModal()">Keep exploring</button><button class="inline" onclick="closeModal();toTitle()">Title screen</button></p>');
}

/* ---------- party, items, help, story ---------- */
/* Up to three heroes fight; the others wait in reserve. With clicks only: each hero in reserve has one button for each
   fighter they can change places with. Kai can wait in reserve too. */
function partySwap(inId, outId) {
  const t = teamOf(G), i = t.indexOf(outId); if (i < 0 || t.includes(inId) || !G.party.some(m => m.id === inId) || stOut(G, inId)) return;
  t[i] = inId; G.team = t; sound('guard'); autosave(); showParty();
  toast(HEROES[inId].name + ' now fights. ' + HEROES[outId].name + ' waits in reserve.');
}
function setGlass(el) { if (!G || !ALL.includes(el)) return; G.glass = el; sound('guard'); autosave(); showParty(); toast('Wick\'s glass is the colour of ' + el + ' now.'); }
function showParty() {
  if (!G) return; const team = teamOf(G), list = stPartyList(), reserve = list.filter(m => !team.includes(m.id));   // list: in a hero's own story, that hero alone
  const rowOf = (m, waits) => {
    const d = HEROES[m.id], st = statsFor(G, m), els = heroEls(m.id, G.form), tier = spellTier(m.lvl), away = stOut(G, m.id);   // away: has gone ahead, and will be back
    return '<tr><td><div class="face" style="' + faceStyle(evoStand(G, m.id), 72, 72) + '"></div></td><td><b>' + d.name + '</b> &middot; ' + d.role + (reserve.length ? ' <span class="tag ' + (waits ? '' : 'good') + '">' + (away ? 'AWAY' : waits ? 'RESERVE' : 'FIGHTS') + '</span>' : '') + '<br>Level ' + m.lvl + ' ' + bar(m.xp, xpNeed(m.lvl), '#ffe14a') + ' <small>' + (m.lvl >= MAX_LEVEL ? 'top level' : (xpNeed(m.lvl) - m.xp) + ' XP to next') + '</small>' +
      (m.id === 'kai' ? '<br><small>Form ' + (G.form + 1) + ': ' + FORMS[G.form].name + '</small>' : evoPartyHtml(m)) + '</td><td>' + (m.hp < 1 ? '<b class="resist">FALLEN</b> ' : 'HP ') + bar(m.hp, st.hp, '#4be06a') + ' ' + m.hp + ' / ' + st.hp + '<br>MP ' + bar(m.mp, st.mp, '#4aa8ff') + ' ' + m.mp + ' / ' + st.mp +
      '</td><td>' + dots(els) + '<br><small>' + els.map(e => SPELLS[e][tier]).join(', ') + (d.cure ? ', Cure' : '') + '<br>Finisher: ' + evoOdName(G, m.id) + '</small></td></tr>' + partyGearRow(m) +
      (d.glass ? '<tr class="sub"><td></td><td colspan="3" class="glassRow"><small>Wick\'s element is the colour of its glass. Change the glass: </small>' + ALL.map(e => '<button class="inline' + (e === glassOf(G) ? ' on' : '') + '" onclick="setGlass(\'' + e + '\')"><span class="dot" style="background:' + EL[e] + '"></span>' + e + '</button>').join('') + '</td></tr>' : '') +
      (waits && !away ? '<tr class="sub"><td></td><td colspan="3" class="swapRow">Let ' + d.name + ' fight in place of: ' + G.party.map(p => p.id).filter(id => team.includes(id)).map(id => '<button class="inline" onclick="partySwap(\'' + m.id + '\',\'' + id + '\')">' + HEROES[id].name + '</button>').join('') + '</td></tr>' : '');
  };
  let h = '<h2>Party</h2>' + stPartyNote();
  if (reserve.length) h += '<h3>The team: these ' + (team.length === 3 ? 'three' : team.length) + ' fight</h3>';
  h += '<table class="list">' + list.filter(m => team.includes(m.id)).map(m => rowOf(m, false)).join('');
  if (reserve.length) h += '</table><h3>In reserve: they wait, and step in if a hero falls</h3><p class="small">Heroes in reserve still gain XP. In battle, SWAP changes a fighter for a hero in reserve.</p><table class="list">' + reserve.map(m => rowOf(m, true)).join('');
  h += dragonPartyHtml();
  h += relicPartyHtml();
  h += '</table><h3>Items</h3><table class="list">';
  Object.keys(ITEMS).forEach(k => {
    const it = ITEMS[k], can = G.items[k] > 0 && !!fieldTarget(k); if (it.far && !G.items[k]) return;      // a thing of another book (js/travel.js): listed when the party holds one
    h += '<tr><td>' + itemPic(k) + '<b>' + it.name + '</b> x' + G.items[k] + '<br><small>' + it.desc + '</small></td><td class="btns"><button ' + (can ? '' : 'disabled ') + 'onclick="useFieldItem(\'' + k + '\')">Use</button></td></tr>';
  });
  const have = Object.keys(MATS).filter(k => G.mats[k] > 0);
  h += '</table><h3>Materials</h3><p>' + (have.length ? have.map(k => MATS[k] + ' x' + G.mats[k]).join(' &nbsp;&middot;&nbsp; ') : '<small>None yet. Monsters drop them. The blacksmith in town forges them into weapons and armour.</small>') + '</p>';
  openModal(h);
}
function fieldTarget(k) {
  const it = ITEMS[k], frac = (m, key) => m[key] / statsFor(G, m)[key], here = stPartyList(), up = here.filter(m => m.hp > 0);   // here: in a hero's own story, that hero alone
  if (it.ki || it.cure) return null;
  if (it.tent) return here.some(m => frac(m, 'hp') < 1 || frac(m, 'mp') < 1) ? here[0] : null;
  if (it.revive) return here.find(m => m.hp < 1) || null;
  if (it.all) return up.some(m => frac(m, 'hp') < 1) ? up[0] : null;
  if (it.full) return up.filter(m => frac(m, 'hp') < 1 || frac(m, 'mp') < 1).sort((a, b) => (frac(a, 'hp') + frac(a, 'mp')) - (frac(b, 'hp') + frac(b, 'mp')))[0] || null;
  const key = it.mp ? 'mp' : 'hp';
  return up.filter(m => frac(m, key) < 1).sort((a, b) => frac(a, key) - frac(b, key))[0] || null;
}
function useFieldItem(k) {
  const it = ITEMS[k], m = fieldTarget(k); if (!m || G.items[k] < 1) return; const st = statsFor(G, m);
  G.items[k]--;
  if (it.tent) fullHeal();
  else if (it.revive) m.hp = Math.max(1, Math.round(st.hp * it.revive));
  else if (it.all) stPartyList().forEach(p => { if (p.hp > 0) p.hp = Math.min(statsFor(G, p).hp, p.hp + it.hp); });
  else if (it.full) { m.hp = st.hp; m.mp = st.mp; }
  else if (it.mp) m.mp = Math.min(st.mp, m.mp + it.mp);
  else m.hp = Math.min(st.hp, m.hp + it.hp);
  sound('heal'); showParty();
}
function showHelp() {
  openModal('<h2>How to play</h2><div class="cols"><div><p><b>Goal.</b> Follow the "Next" line on the map. Clear the roads, beat the Shadow Lord of the land, and set its sun free.</p>' +
    '<p><b>Moving.</b> Click a place on the map to walk there, click it again to go in. Arrow keys and Enter also work. Space moves story text on. In town, click the street to walk and click a person to talk.</p>' +
    '<p><b>Battle.</b> Click a command, click a monster to change target. Nothing is timed. <b>AUTO BATTLE</b> lets the heroes fight by themselves.</p>' +
    '<p><b>Elements.</b> Each element beats the next in the circle: WEAK means 1.5 times damage, RESIST means half.</p>' +
    '<p><b>Monster types.</b> ARMOURED monsters halve sword and arrow hits: use Ren\'s spear or magic. FLYING monsters halve swords and spears: use magic, SPIRIT BURST or Suri\'s bow.</p>' +
    '<p><b>The team.</b> Three heroes fight. The others wait in reserve and step in if a hero falls. Choose who fights on the Party screen, or use SWAP in battle.</p>' +
    '<p><b>KI.</b> Attacking, guarding and being hit give KI. Spend it on SPIRIT BURST, the party CHAIN beam, AWAKEN and the SUPER KILL.</p>' +
    '<p><b>Finisher.</b> The FIN gauge fills as a hero fights and is hurt. Full gauge: a finishing move.</p>' +
    '<p><b>Charging monsters.</b> A boss that is CHARGING will hit everyone next turn. GUARD to halve it.</p>' +
    '<p><b>Training.</b> Monsters get stronger in each land. Hunt on a cleared road for levels, Sol and materials, then have the blacksmith in town forge better weapons and armour.</p>' +
    '<p><b>Helping people.</b> Some people in each town need help with a question: numbers, nature, keeping secrets safe or thinking machines. A right answer is paid in Sol. A wrong one costs nothing: Kai says the right answer, and the question comes round again. When a land\'s own questions are solved, new ones are asked. Sealed doors and some places on the map ask a question too. Some people have quests, and the hunt board posts a bounty.</p>' +
    '<p><b>The ship.</b> In town, The ship takes you to the deck of the Gull\'s Promise. There you can teach your dragon, and sail to another land. When a land\'s sun is back, the next land opens. You can always sail back.</p>' +
    '<p><b>The dragon lessons.</b> On the ship, Train the dragon starts a lesson with Captain Marlo\'s cards. You show the dragon examples, then test what it has learned. Each lesson takes a few minutes and raises the dragon\'s skill. More skill makes its breath stronger when you SUMMON it in battle.</p>' +
    '<p><b>Falling.</b> A hero who falls stays down after the fight until you use a Revive Leaf (30% HP, you can carry 6), Lyra casts Rekindle (half HP, but it costs 30% of her MP), or you rest at an inn (full HP and MP). If the whole party falls, you wake in the last town and the healers take a quarter of your Sol.</p>' +
    '<p><b>Items.</b> Potions restore HP, Tonics restore MP, a Sun Potion heals everyone, an Elixir restores one hero fully, a Ki Crystal fills KI, and a Tent is a full rest anywhere outside battle.</p>' +
    '<p><b>Saving.</b> The game saves by itself at every place. Use Save for three more slots and file backup.</p></div><div class="chart">' + elementChart() + '</div></div>');
}
function showStory() {
  let h = '<h2>The story</h2><p><b>Book One: The Black Sun</b><br>On their island, the swordsman Kai, the flame mage Lyra and the lancer Ren woke five shrines and ended the Eclipse Lord, who was eating the sun. They raised a dragon from an egg. Then, from the top of his tower, they saw four more dark suns across the sea.</p>' +
    '<p><b>Book Two: The Four Dark Suns</b><br>Bram the harbour watchman found them a ship, the Gull\'s Promise, under Captain Marlo. Four lands lie under four dark suns. In each land a Shadow Lord has stolen the light of one element. Beat the lord, and that land\'s sun returns.</p>';
  Object.keys(LAND_NAMES).forEach(k => {
    const l = LANDS.find(x => x.chapter === Number(k)), told = !!(G && l && G.flags[l.sunFlag] && l.story);
    h += '<p><b>' + esc(LAND_NAMES[k]) + '</b><br>' + (told ? esc(l.story) : '<small>' + (l ? 'Play this land to reveal its story.' : 'Not yet. The ship cannot sail there for now.') + '</small>') + '</p>';
  });
  openModal(h);
}

/* ---------- the test tools: two practice modes (local only) ---------- */
function trialState(lvl, form, ids) {
  if (!TEST_LOCAL) return null;
  const s = newState(); s.form = form; s.party = ids.map(id => member(id, lvl, form)); const tier = Math.min(4, Math.floor(lvl / 4)); ids.forEach(id => { s.gear[id] = { w: tier, a: tier, b: null, k: null }; s.own[id] = { w: tier, a: tier }; }); s.party.forEach(m => { const st = statsFor(s, m); m.hp = st.hp; m.mp = st.mp; }); s.items = Object.assign(emptyBag(), { potion: 5, hipotion: 3, megapotion: 1, ether: 3, hiether: 1, revive: 2, kicrystal: 1 }); return s;
}
function showFightSetup() {
  if (!TEST_LOCAL) return;
  const opt = (list, pick) => list.map(o => '<option value="' + o[0] + '"' + (o[0] === pick ? ' selected' : '') + '>' + o[1] + '</option>').join('');
  const foeList = [['', 'None']].concat(Object.keys(ENEMIES).map(k => [k, ENEMIES[k].name + ' (' + (ENEMIES[k].el === 'random' ? 'any' : ENEMIES[k].el) + (ENEMIES[k].boss ? ', boss' : '') + ')']));
  openModal('<h2>Fight Mode</h2><p>Pick your party and up to three monsters. No rewards, nothing saved: this is for practice and fun.</p><table class="list">' +
    '<tr><td>Party level</td><td><select id="fmLvl">' + opt([[10, 'Level 10'], [18, 'Level 18'], [22, 'Level 22'], [26, 'Level 26'], [32, 'Level 32']], 18) + '</select></td></tr>' +
    '<tr><td>Kai\'s form</td><td><select id="fmForm">' + opt(FORMS.map((f, i) => [i, 'Form ' + (i + 1) + ': ' + f.name]), 4) + '</select></td></tr>' +
    '<tr><td>Monster 1</td><td><select id="fmA">' + opt(foeList.slice(1), 'ds_scuttler') + '</select></td></tr>' +
    '<tr><td>Monster 2</td><td><select id="fmB">' + opt(foeList, 'ds_kite') + '</select></td></tr>' +
    '<tr><td>Monster 3</td><td><select id="fmC">' + opt(foeList, '') + '</select></td></tr></table><p><button class="inline primary" onclick="startFight()">Fight</button></p>');
}
function startFight() {
  if (!TEST_LOCAL) return;
  const v = id => $(id).value, group = [v('fmA'), v('fmB'), v('fmC')].filter(k => Object.prototype.hasOwnProperty.call(ENEMIES, k));
  if (!group.length) return;
  const s = trialState(int(v('fmLvl'), 1, MAX_LEVEL), int(v('fmForm'), 0, 4), BOOK_HEROES), home = PATH.map(id => NODES[id]).find(n => n.boss === group[0] || (n.hunt && n.hunt.includes(group[0])));
  closeModal(); G = null;
  const again = () => { showTitle().then(showFightSetup); };
  startBattle({ foes: group, bg: home ? home.bg : NODES[homeTown()].bg, state: s, canRun: true, noReward: true, onWin: again, onLose: again, onRun: again });
}
/* the Shadow Lord of every land that is loaded, one after another */
const BOOK_HEROES = ['kai', 'lyra', 'ren', 'suri', 'vega'];      // the heroes of this book's own story: the test tools fight with them (a party that travels may hold seven)
const RUSH = LANDS.map(l => { const place = PATH.find(id => NODES[id].chapter === l.chapter && NODES[id].type === 'boss'), r = l.rush || {}; return { boss: NODES[place].boss, lvl: r.lvl || 22, form: 4, ids: BOOK_HEROES.slice(0, Math.min(5, l.chapter - 1)), bg: r.bg || NODES[place].bg }; });
function startRush() { if (!TEST_LOCAL) return; G = null; rush = { i: 0, items: Object.assign(emptyBag(), { potion: 6, hipotion: 4, megapotion: 2, ether: 4, hiether: 2, elixir: 1, revive: 3, kicrystal: 2 }) }; rushNext(); }
function rushNext() {
  if (!TEST_LOCAL) return;
  const r = RUSH[rush.i], s = trialState(r.lvl, r.form, r.ids); s.items = rush.items;
  startBattle({ foes: [r.boss], bg: r.bg, state: s, boss: true, canRun: false, noReward: true, onLose: () => showTitle(), onWin: () => {
    rush.items = s.items; rush.i++;
    if (rush.i < RUSH.length) { setMode('title'); screenBg = RUSH[rush.i].bg; $('screen').innerHTML = ''; openModal('<h2>Boss ' + rush.i + ' of ' + RUSH.length + ' down</h2><p>Next: <b>' + ENEMIES[RUSH[rush.i].boss].name + '</b>. Your items carry over; HP and MP are restored.</p><p><button class="inline primary" onclick="closeModal();rushNext()">Next boss</button><button class="inline" onclick="closeModal();showTitle()">Stop</button></p>'); }
    else { showTitle().then(() => openModal('<h2>Boss Rush cleared!</h2><p>Every Shadow Lord fell in a row. Well fought.</p>')); }
  } });
}

/* ---------- drawing outside battle ---------- */
function standing(key, x, baseY, h, flip, alpha) {
  const img = artPic(key); if (!img) return; const w = img.width * h / img.height;
  ctx.save(); ctx.globalAlpha = alpha || 1; ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(x, baseY + 2, w * 0.36, 8, 0, 0, 7); ctx.fill();
  ctx.translate(x, 0); if (flip) ctx.scale(-1, 1); ctx.drawImage(img, -w / 2, baseY - h, w, h); ctx.restore();
}
function drawTitle(t) {
  const bg = pic('ds_bg_harbour') || pic('bg_ruins'); if (bg) drawCover(bg, 0.16); else { ctx.fillStyle = '#0a1040'; ctx.fillRect(0, 0, 960, 540); }
  standing('ren', 70, 520, 250); standing('suri', 160, 530, 232); standing('lyra', 245, 526, 240); standing('kai', 340, 522, 262);
  if (artPic('ds_kite')) standing('ds_kite', 700, 400 + Math.sin(t / 400) * 6, 250); else standing('garg', 720, 505 + Math.sin(t / 400) * 5, 280);
  if (artPic('ds_scuttler')) standing('ds_scuttler', 850, 528, 190); else standing('drake', 860, 525, 215);
  ctx.save(); ctx.textAlign = 'center'; ctx.font = 'bold 78px Georgia, "Times New Roman", serif'; ctx.shadowColor = '#ffb428'; ctx.shadowBlur = 26 + Math.sin(t / 500) * 8;
  ctx.lineWidth = 8; ctx.strokeStyle = '#281400'; ctx.strokeText('ECLIPSE SAGA', 480, 104); ctx.fillStyle = '#ffec96'; ctx.fillText('ECLIPSE SAGA', 480, 104);
  ctx.shadowBlur = 0; ctx.font = 'bold 24px Georgia, serif'; ctx.lineWidth = 5; ctx.strokeStyle = '#0a0e32'; ctx.strokeText('Book Two: The Four Dark Suns', 480, 144); ctx.fillStyle = '#fff'; ctx.fillText('Book Two: The Four Dark Suns', 480, 144); ctx.restore();
}
/* drawMap is in regions.js */
function drawWorld(t) {
  const over3d = typeof Town3D !== 'undefined' && Town3D.active && ((mode === 'town' && townWalkOn(G.town)) || stPlaceOn() || mode === 'dungeon' || (mode === 'story' && story && story.over3d));
  if (typeof Town3D !== 'undefined' && Town3D.ok) Town3D.setVisible(over3d);
  if (over3d && (mode === 'town' || mode === 'dungeon' || mode === 'chapter')) { ctx.clearRect(0, 0, 960, 540); return; }
  if (screenBg === 'title' && mode === 'title') return drawTitle(t);
  if (mode === 'map') return drawMap(t);
  if (mode === 'story' && story) return drawStory(t);
  const img = pic(BACKGROUNDS[screenBg] || BACKGROUNDS[NODES[homeTown()].bg]); if (img) drawCover(img, 0.1); else { ctx.fillStyle = '#0a1040'; ctx.fillRect(0, 0, 960, 540); }
  if (G && (mode === 'town' || mode === 'field' || mode === 'boss' || mode === 'chapter' || mode === 'card')) {
    const w = mode === 'chapter' ? stWalkX(t) : [0, 0];               // the chapter screen of a hero story: they walk on when the big button is pressed
    teamOf(G).forEach((id, i) => standing(evoStand(G, id), 110 + i * 120 + w[0], 500 - (i % 2) * 14 - w[1], 210));   // the three who fight (in a hero's own story: that hero), in the look they have earned
  }
}
function frame() { const t = now(); if (mode === 'battle') { if (typeof Town3D !== 'undefined' && Town3D.ok) Town3D.setVisible(false); drawBattle(t); } else { if (typeof Battle3D !== 'undefined' && Battle3D.on) Battle3D.end(); drawWorld(t); } areaMusicTick(); requestAnimationFrame(frame); }

/* ---------- input ---------- */
cv.addEventListener('click', e => {
  const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) * 960 / r.width, y = (e.clientY - r.top) * 540 / r.height;
  if (mode === 'battle') battleClick(x, y);
});
$('screen').addEventListener('click', e => { if (mode === 'story' && e.target === $('screen')) storyNext(); });
$('dlg').addEventListener('click', storyNext);
addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (modalOpen()) closeModal(); else if (mode === 'battle') back(); return; }
  if (modalOpen()) return;
  if (mode === 'story' && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); storyNext(); }
  else if (mode === 'map' && G) {
    const open = PATH.filter(id => regionOf(id) === regionOf(G.node) && isOpen(id)), i = open.indexOf(G.node);
    if ((e.key === 'ArrowRight' || e.key === 'ArrowUp') && i < open.length - 1) travel(open[i + 1]);
    else if ((e.key === 'ArrowLeft' || e.key === 'ArrowDown') && i > 0) travel(open[i - 1]);
    else if (e.key === 'Enter') travel(G.node);
  } else if (mode === 'battle' && e.key >= '1' && e.key <= '9') {
    const rows = [...$('menu').querySelectorAll('.row')], r = rows[Number(e.key) - 1]; if (r && !r.classList.contains('off') && !r.classList.contains('lock')) r.click();
  }
});
function fit() { const s = Math.min(innerWidth / 960, innerHeight / 540), st = $('stage'); st.style.transform = 'scale(' + s + ')'; st.style.left = (innerWidth - 960 * s) / 2 + 'px'; st.style.top = (innerHeight - 540 * s) / 2 + 'px'; }
addEventListener('resize', fit);
setInterval(() => { if (G && mode !== 'title' && !document.hidden) G.secs++; }, 1000);
onPicLoaded = () => { if (mode === 'battle') renderStack(); };

Object.keys(HEROES).forEach(id => artPic(HEROES[id].art || id));      // the heroes' pictures are asked for now, so their faces are ready for the Party screen
fit(); $('chartBox').innerHTML = elementChart();
Travel.bg = 'ds_harbour';             // the picture behind the travel moment: the ship in the harbour
Store.init().then(() => Travel.boot(showTitle));
frame();
