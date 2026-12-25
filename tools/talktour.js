/* Talk tour: goes to a town and talks to everybody there, at NORMAL speed, with voices and music, and no fights.
   Each line stays until its voice has finished. Questions are answered with the right answer; "Not now" is picked at
   the inn and the smith, so nothing is bought. Load this file in the game page, then run:
     talkTour()            the first town (with the arrival scene of the land, if it has not been seen)
     talkTour('ic_brasswick')   another town
   It returns { town, talked: [names], lines, silent: [lines that had a voice file name but no sound] }. */
async function talkTour(townId) {
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const speaking = () => typeof voice !== 'undefined' && !voice.paused && !voice.ended;
  const out = { town: '', talked: [], lines: 0, silent: [] };
  let stop = false; window.talkTourStop = () => { stop = true; };
  /* hear the conversation on screen to its end */
  async function hear() {
    let guard = 0;
    while (mode === 'story' && story && !stop && guard++ < 400) {
      const line = story.lines[story.i], at = story.i, lines = story.lines;
      out.lines++;
      await sleep(900);                                              // let the voice start
      let heard = speaking(), waited = 0;
      while (speaking() && waited < 45000 && !stop) { await sleep(150); waited += 150; heard = true; }
      if (line.v && !heard) out.silent.push(line.v);
      await sleep(heard ? 500 : Math.min(4000, 1200 + String(line.t || '').length * 45));   // a line with no voice stays long enough to read
      if (mode !== 'story' || !story || story.lines !== lines || story.i !== at) continue;   // it moved on by itself
      if (line.pick) {
        const texts = line.pick.map(p => p.t), right = typeof quizNow !== 'undefined' && quizNow && quizNow.x ? texts.indexOf(quizNow.x.a[0]) : -1;
        storyPick(right >= 0 ? right : texts.length - 1);
      } else { storyNext(); if (story && story.lines === lines && story.i === at) storyNext(); }
      await sleep(250);
    }
  }
  if (!G) { newGame(); await sleep(600); }
  const town = townId || G.town || homeTown(); out.town = town;
  if (!(mode === 'story' && story)) { if (townId || mode !== 'town') { G.node = G.town = town; showTown(town); await sleep(600); } }
  await hear();                                                      // the arrival scene, if one played
  for (let i = 0; i < 20 && mode !== 'town' && !stop; i++) { if (typeof modalOpen === 'function' && modalOpen()) closeModal(); await hear(); await sleep(500); }
  const people = ((TOWN_WALK[town] || {}).people || []).filter(p => p.role !== 'hunts');
  for (const p of people) {
    if (stop) break;
    if (mode !== 'town') { showTown(town); await sleep(600); }
    townTalk(town, p.id); await sleep(400);
    await hear();
    for (let i = 0; i < 6 && mode !== 'town' && !stop; i++) { if (typeof modalOpen === 'function' && modalOpen()) closeModal(); await hear(); await sleep(400); }
    out.talked.push(p.name);
    await sleep(900);
  }
  return out;
}
