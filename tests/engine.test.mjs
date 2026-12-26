// Engine tests. Run with:  npm test
// js/levels.js, js/engine.js, js/art.js and js/scenes.js are the files the page loads, so what is tested is what players get.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const file = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const { E, Scenes, Art } = new Function('module', ['levels', 'engine', 'art', 'scenes'].map(f => file(`js/${f}.js`)).join(';\n') + ';return { E: Engine, Scenes, Art }')(undefined);
// every view is 360 x 640; what you tap stays in the middle 360 x 480 (y 80 to 560), which every screen shape shows
const inSafe = ([x, y, w, h]) => x >= 0 && y >= 80 && w > 0 && h > 0 && x + w <= 360 && y + h <= 560;

test('three kinds of escape, each with levels numbered from 1; every id and name different; no more built than planned', () => {
  assert.deepEqual(E.TYPE_ORDER, ['rooms', 'boxes', 'dark']);
  for (const t of E.TYPE_ORDER) {
    const ls = E.levelsOf(t);
    assert.ok(ls.length >= 1 && ls.length <= E.PLANNED, `${t} has between 1 and ${E.PLANNED} levels`);
    assert.deepEqual(ls.map(L => L.n), ls.map((_, i) => i + 1), `${t}: levels 1, 2, ...`);
  }
  assert.equal(new Set(E.LEVELS.map(L => L.id)).size, E.LEVELS.length);
  assert.equal(new Set(E.LEVELS.map(L => L.name)).size, E.LEVELS.length);
  for (const L of E.LEVELS) assert.ok(L.intro && L.intro.length <= 60, `${L.id}: a short first line`);
});

test('every level is well formed: views, spots, steps and items all refer to real things', () => {
  for (const L of E.LEVELS) {
    assert.ok(L.walls.length >= 3, `${L.id}: at least three walls (or sides) to turn between`);
    for (const w of L.walls) assert.ok(L.views[w] && !L.views[w].up, `${L.id}: wall ${w}`);
    for (const [id, v] of Object.entries(L.views)) {
      assert.ok(v.name, `${L.id}.${id}: a name`);
      if (!v.up) continue;
      assert.ok(L.views[v.up], `${L.id}.${id}: hangs off a real view`);
      assert.equal(L.spots.filter(sp => sp.go === id).length, 1, `${L.id}.${id}: exactly one spot leads into it`);
      assert.doesNotThrow(() => E.route(L, id), `${L.id}.${id}: reachable from a wall`);
    }
    assert.equal(new Set(L.spots.map(s => s.id)).size, L.spots.length, `${L.id}: spot ids differ`);
    for (const sp of L.spots) {
      assert.ok(L.views[sp.view], `${L.id}.${sp.id}: on a real view`);
      assert.ok(inSafe(sp.hit), `${L.id}.${sp.id}: inside the part every screen shows`);
      if (sp.moved) assert.ok(inSafe(sp.moved.hit), `${L.id}.${sp.id}: moved, still inside`);
      for (const k of ['showAfter', 'hideAfter', 'goAfter', 'goUntil']) if (sp[k]) assert.ok(E.step(L, sp[k]), `${L.id}.${sp.id}.${k}`);
      if (sp.glint) {
        assert.ok(L.steps.some(s => s.kind === 'take' && s.spot === sp.id), `${L.id}.${sp.id}: glints only on things to pick up`);
        assert.ok(sp.glint[0] >= sp.hit[0] && sp.glint[0] <= sp.hit[0] + sp.hit[2] && sp.glint[1] >= sp.hit[1] && sp.glint[1] <= sp.hit[1] + sp.hit[3], `${L.id}.${sp.id}: the glint sits on the thing`);
      }
    }
    assert.equal(new Set(L.steps.map(s => s.id)).size, L.steps.length, `${L.id}: step ids differ`);
    for (const s of L.steps) {
      if (s.spot) assert.ok(E.spot(L, s.spot), `${L.id}.${s.id}: real spot`);
      for (const n of s.needs || []) assert.ok(E.step(L, n), `${L.id}.${s.id}: needs a real step`);
      if (s.kind === 'solve') { assert.ok(L.views[s.view] && L.views[s.view].up, `${L.id}.${s.id}: a lock in a close-up`); assert.ok(['dial', 'keypad', 'order', 'switches', 'grid'].includes(s.pz.type)); }
      if (s.beam) assert.ok(L.light && L.dark, `${L.id}.${s.id}: found by light only where there is dark`);
      if (s.lamp) assert.ok(s.beam && L.light[s.lamp] && (s.needs || []).some(n => E.step(L, n).item === s.lamp || E.step(L, n).make === s.lamp), `${L.id}.${s.id}: a mark for one light, which you have first`);
      if (s.pz && s.pz.type === 'switches') assert.ok(s.pz.answer.some(Boolean) && s.pz.answer.every(x => x === 0 || x === 1), `${L.id}.${s.id}: switches start all off, and the answer is not that`);
      for (const it of [s.item, s.make, ...(s.items || [])].filter(Boolean)) assert.ok(L.items[it], `${L.id}.${s.id}: real item ${it}`);
    }
    // every item comes from one place and is used, apart from clues you look at and the lights
    const gets = it => (L.start.items || []).filter(x => x === it).length + L.steps.filter(s => (s.kind === 'take' && s.item === it) || s.make === it).length;
    for (const it of Object.keys(L.items)) {
      assert.equal(gets(it), 1, `${L.id}: ${it} is got exactly once`);
      const used = L.steps.some(s => (s.kind === 'use' && s.item === it) || (s.items || []).includes(it));
      assert.ok(used || L.items[it].shows || (L.light || {})[it], `${L.id}: ${it} is used, read or lights the dark`);
    }
    assert.equal(L.steps.filter(s => s.escape).length, 1, `${L.id}: one way out`);
  }
});

test('every level can be escaped, using every step, with the way out last; the shelf never needs more than four places', () => {
  for (const L of E.LEVELS) {
    const plan = E.plan(L);
    assert.ok(plan, `${L.id}: escapable`);
    assert.deepEqual([...plan].sort(), L.steps.map(s => s.id).sort(), `${L.id}: every step is part of the way out`);
    assert.ok(E.step(L, plan.at(-1)).escape, `${L.id}: the way out comes last`);
    const run = E.freshRun(L);
    for (const id of plan) { E.apply(L, run, E.step(L, id)); assert.ok(run.items.length <= 4, `${L.id}: at most four things carried (after ${id}: ${run.items.join(', ')})`); }
  }
});

// plays a level the way the screen does: the right item in hand, light where it is dark, locks pressed
function play(L) {
  const run = E.freshRun(L);
  for (const id of E.plan(L)) {
    const s = E.step(L, id);
    assert.ok(E.ready(L, run, s), `${L.id}.${id}: ready in turn`);
    if (s.kind === 'combine') { assert.ok(E.combine(L, run, ...s.items).ok, `${L.id}.${id}: combines`); continue; }
    if (s.kind === 'solve') {
      for (const sp of E.route(L, s.view).taps) assert.ok(E.canGo(run, E.spot(L, sp)), `${L.id}.${id}: the way in to the lock is open`);
      const pz = s.pz, st = E.pzState(L, run, s);
      let r;
      if (pz.type === 'dial') for (let k = 0; k < pz.answer.length; k++) while (st.v[k] !== pz.answer[k]) r = E.press(L, run, id, k);
      if (pz.type === 'keypad') { for (const d of pz.answer) E.press(L, run, id, d); r = E.press(L, run, id, 'OK'); }
      if (pz.type === 'order') for (const k of pz.answer) r = E.press(L, run, id, k);
      if (pz.type === 'switches') pz.answer.forEach((x, k) => { if (st.v[k] !== x) r = E.press(L, run, id, k); });
      if (pz.type === 'grid') for (const k of E.gridPresses(pz, st.v)) r = E.press(L, run, id, k);
      assert.ok(r.solved && run.done[id], `${L.id}.${id}: solved`);
      continue;
    }
    const sp = E.spot(L, s.spot);
    for (const t of E.route(L, sp.view).taps) assert.ok(E.canGo(run, E.spot(L, t)), `${L.id}.${id}: can step in to ${sp.view}`);
    if (E.isDark(L, run, sp.view)) assert.ok(E.lightR(L, run) > 0, `${L.id}.${id}: a light to see it by`);
    run.held = s.kind === 'use' ? s.item : s.lamp || null;
    const r = E.tap(L, run, s.spot, { lit: true });
    assert.ok(run.done[id], `${L.id}.${id}: done by a tap (got ${r.kind}: ${r.text})`);
  }
  return run;
}
test('every level can be played to the end by tapping, holding and pressing', () => {
  for (const L of E.LEVELS) assert.ok(play(L).escaped, L.id);
});

test('a wheel turns both ways, and round past either end', () => {
  for (const L of E.LEVELS) for (const st of L.steps.filter(x => x.kind === 'solve' && x.pz.type === 'dial')) {
    const run = E.freshRun(L); for (const n of st.needs || []) run.done[n] = true;
    const n = (Array.isArray(st.pz.syms[0]) ? st.pz.syms[0] : st.pz.syms).length, v0 = st.pz.start[0];
    E.press(L, run, st.id, 0, -1); assert.equal(run.pz[st.id].v[0], (v0 + n - 1) % n, `${L.id}.${st.id}: back one`);
    E.press(L, run, st.id, 0, 1); assert.equal(run.pz[st.id].v[0], v0, `${L.id}.${st.id}: on one`);
  }
});

// sets a lock to its answer with real presses; returns the last press's result
function enterAnswer(L, run, st) {
  const pz = st.pz, v = E.pzState(L, run, st).v; let r = null;
  if (pz.type === 'dial') pz.answer.forEach((a, k) => { const n = E.symsOf(pz, k).length; for (let i = (a - v[k] + n) % n; i > 0; i--) r = E.press(L, run, st.id, k); });
  else if (pz.type === 'switches') pz.answer.forEach((a, k) => { if (a !== v[k]) r = E.press(L, run, st.id, k); });
  else if (pz.type === 'grid') for (const k of E.gridPresses(pz, [...v])) r = E.press(L, run, st.id, k);
  else if (pz.type === 'keypad') { for (const d of pz.answer) E.press(L, run, st.id, d); r = E.press(L, run, st.id, 'OK'); }
  else for (const k of pz.answer) r = E.press(L, run, st.id, k);
  return r;
}

test('a lock waits for its clue: the answer set before the clue is found does not open it', () => {
  let n = 0;
  for (const L of E.LEVELS) for (const st of L.steps.filter(x => x.kind === 'solve' && (x.needs || []).length)) {
    n++;
    const run = E.freshRun(L), r = enterAnswer(L, run, st);
    assert.ok(r && r.early && !r.solved && !run.done[st.id], `${L.id}.${st.id}: a lucky guess does not open it`);
    for (const id of st.needs) run.done[id] = true;
    if (st.pz.type === 'keypad' || st.pz.type === 'order') {
      assert.equal(E.pzState(L, run, st).v.length, 0, `${L.id}.${st.id}: the code starts again`);
      assert.equal(E.settle(L, run, st.id), null, `${L.id}.${st.id}: nothing to settle`);
      assert.ok(enterAnswer(L, run, st).solved, `${L.id}.${st.id}: with the clue found, the answer opens it`);
    } else assert.ok(E.settle(L, run, st.id)?.solved && run.done[st.id], `${L.id}.${st.id}: left at its answer, it opens once the clue is found`);
  }
  assert.equal(n, E.LEVELS.flatMap(L => L.steps.filter(x => x.kind === 'solve')).length, 'every lock names its clue, and was tried');
});

test('the clues add up: what you find is the answer to its lock', () => {
  const inn = E.level('inn'), dial = E.step(inn, 'caddy').pz;
  assert.deepEqual(dial.answer.map(i => dial.syms[i]), inn.word, 'the letters in the window set the tea caddy');
  assert.notDeepEqual(dial.start, dial.answer, 'the caddy does not start open');
  assert.equal(E.step(inn, 'latch').pz.answer, String(inn.clock[0]).padStart(2, '0') + String(inn.clock[1]).padStart(2, '0'), 'the time the clock stops at opens the brass lock');
  assert.ok(E.step(inn, 'pane').say.includes(inn.word.join(' ')), 'the window says the word');
  assert.ok(E.step(inn, 'wind').say.includes('quarter past nine') && inn.clock.join(':') === '9:15', 'the clock says its time');
  const box = E.level('moonbox');
  assert.deepEqual(E.step(box, 'phases').pz.answer, box.shown, 'the moons in the round window open the moon buttons');
  assert.notDeepEqual(E.step(box, 'phases').pz.keys, box.shown, 'the buttons are not already in that order');
  const shop = E.level('lampshop');
  assert.equal(E.step(shop, 'till').pz.answer, shop.tags.join(''), 'the price tags ring up the till');
  assert.equal(shop.items.tags.shows, shop.tags.join(''), 'the tags you carry show the same');
  assert.ok(shop.light.lamp > shop.light.candle, 'the lantern reaches further than the candle');
  const train = E.level('train'), cs = E.step(train, 'caseDial').pz;
  assert.deepEqual(cs.answer.map(i => +cs.syms[i]), train.ticket, 'the ticket’s car, berth and seat open the suitcase');
  assert.equal(train.items.ticket.shows.join(' '), train.ticket.map((n, i) => ['CAR', 'BERTH', 'SEAT'][i] + ' ' + n).join(' '), 'the ticket you carry says the same');
  assert.deepEqual(E.step(train, 'buttons').pz.answer, train.steam, 'the shapes in the steamed mirror work the door buttons');
  assert.notDeepEqual(E.step(train, 'buttons').pz.keys, train.steam, 'the buttons are not already in that order');
  const chest = E.level('compass'), lid = E.step(chest, 'lidDial').pz;
  assert.deepEqual(E.step(chest, 'rose').pz.answer, chest.route, 'the voyage on the chart works the compass');
  assert.deepEqual(lid.answer.map(i => +lid.syms[i]), chest.rim, 'the numbers round the porthole open the lid');
  assert.ok(E.step(chest, 'peepIn').say.includes(chest.rim.join(' ')), 'the spyglass says those numbers');
  const th = E.level('theatre');
  assert.deepEqual(E.step(th, 'board').pz.answer, th.tapes, 'the tape on the stage works the lighting board');
  assert.equal(E.step(th, 'door').pz.answer, th.year, 'the year over the stage opens the stage door');
  assert.ok(E.spot(th, 'sign').say.includes(th.year), 'the sign says the year');
  assert.ok(th.light.lit > th.light.matches, 'the torch reaches further than a match');
  const at = E.level('attic'), pad = E.step(at, 'padlock').pz;
  assert.deepEqual(E.step(at, 'shutters').pz.answer, at.lit, 'the lit windows in the painting set the cabinet shutters');
  assert.deepEqual(pad.answer.map(i => +pad.syms[i]), at.blobs.map(c => at.colours[c]), 'the palette’s colours, read as numbers by the colour tests, open the padlock');
  assert.equal(new Set(Object.values(at.colours)).size, 4, 'every colour has its own number');
  const hv = E.level('hive'), lidH = E.step(hv, 'lidDial').pz;
  assert.deepEqual(lidH.answer.map(i => +lidH.syms[i]), ['right', 'back', 'left'].map(k => hv.bees[k]), 'the bees counted from the right open the lid');
  for (const side of hv.walls) assert.equal((Scenes.view(hv, side, { run: E.freshRun(hv), pz: null }).match(/class="bee"/g) || []).length, hv.bees[side], `the ${side} side shows ${hv.bees[side]} bees`);
  assert.deepEqual(E.step(hv, 'comb').pz.answer, hv.petals, 'the gold petals light the honeycomb');
  const po = E.level('post');
  assert.equal(E.step(po, 'safe').pz.answer, po.glow.map(i => po.stamps[i]).join(''), 'the stamps that glow, read in order, open the safe');
  assert.deepEqual(E.step(po, 'power').pz.answer, po.night, 'the card in the safe sets the switches');
  assert.equal(E.step(po, 'battery').spot, 'h' + po.box, 'the letter’s box holds the battery');
  assert.ok(E.step(po, 'sack').say.includes('Box ' + po.box), 'the letter names that box');
  const pr = E.freshRun(po); pr.items.push('uv', 'bikeLamp'); pr.done.uv = true; pr.held = 'bikeLamp';
  assert.notEqual(E.tap(po, pr, 'stamps', { lit: true }).kind, 'open', 'the stamps keep their secret in ordinary light');
  pr.held = 'uv'; assert.equal(E.tap(po, pr, 'stamps', { lit: true }).kind, 'open', 'and show it under the stamp lamp');
  // the clockmaker's shop
  const ck = E.level('clocks'), dr = E.step(ck, 'drawer').pz, fc = E.step(ck, 'face').pz;
  assert.deepEqual(dr.answer.map(i => +dr.syms[i]), ck.hands, 'the one-handed clocks I, II, III open the drawer');
  assert.deepEqual(fc.answer.map((i, k) => +E.symsOf(fc, k)[i]), ck.time, 'a quarter to four sets the clock lock');
  assert.ok(E.spot(ck, 'words').say.includes('QUARTER TO FOUR') && E.step(ck, 'engrave').say.includes('QUARTER TO FOUR'), 'the plate says the time');
  assert.equal(E.step(ck, 'engrave').show, 'plate', 'the glass takes you close to the plate');
  assert.ok(Scenes.view(ck, 'plate', { run: E.freshRun(ck), pz: null }).includes('A QUARTER') && Scenes.view(ck, 'plate', { run: E.freshRun(ck), pz: null }).includes('TO FOUR'), 'the close-up draws the words');
  for (const [i, n] of ck.hands.entries()) assert.ok(Scenes.view(ck, 'clocks', { run: E.freshRun(ck), pz: null }).length > 0 && n >= 1 && n <= 12, 'clock ' + (i + 1) + ' points at an hour');
  const cr = E.freshRun(ck); assert.equal(E.tap(ck, cr, 'drawerSpot').kind, 'say', 'the drawer stays shut while the gears are gummed');
  // the star box
  const sb = E.level('starbox'), gz = E.step(sb, 'stars').pz;
  assert.deepEqual(gz.answer, sb.sky, 'the stars on the back set the star panel');
  assert.ok(E.gridPresses(gz, gz.answer.map(() => 0)).length >= 3, 'the star panel takes a few presses, not one');
  const v = gz.answer.map(() => 0); E.gridFlip(gz, v, 4); assert.deepEqual(v, [0, 1, 0, 1, 1, 1, 0, 1, 0], 'pressing the middle star flips it and its four neighbours');
  const mz = E.step(sb, 'moons').pz;
  assert.deepEqual(mz.answer, [...mz.keys].sort((a, b) => sb.sizes[mz.keys.indexOf(a)] - sb.sizes[mz.keys.indexOf(b)]), 'the moons wake smallest first');
  assert.ok(E.spot(sb, 'cardWords').say.includes('SMALLEST FIRST') && E.spot(sb, 'card').go === 'note', 'the card says smallest first, close up');
  assert.ok(Scenes.view(sb, 'note', { run: E.freshRun(sb), pz: null }).includes('SMALLEST FIRST'), 'and the close-up draws it');
  // the lighthouse
  const lh = E.level('lighthouse');
  assert.deepEqual(E.step(lh, 'chest').pz.answer, lh.knots, 'the knots on the three ropes open the sea chest');
  assert.equal(E.step(lh, 'bolts').pz.answer, lh.code, 'what the stencil throws opens the bolts');
  assert.ok(E.step(lh, 'shine').say.includes(lh.code.split('').join(' ')), 'the wall shows that code');
  const lr = E.freshRun(lh);
  assert.ok(E.isDark(lh, lr, 'stove') && E.isDark(lh, lr, 'chest'), 'the stove corner starts dark, its close-up too');
  lr.done.stoveLamp = true;
  assert.ok(!E.isDark(lh, lr, 'stove') && !E.isDark(lh, lr, 'chest') && E.isDark(lh, lr, 'door') && E.isDark(lh, lr, 'desk'), 'the stove wall lamp lights that corner only');
  lr.done.doorLamp = true; lr.items.push('lamp'); lr.held = 'lamp';
  assert.ok(E.isDark(lh, lr, 'desk'), 'the desk wall has no lamp and stays dark');
  assert.notEqual(E.tap(lh, lr, 'plaster', { lit: true }).kind, 'open', 'the plain lamp shows only a bare wall');
});

test('taps that cannot work yet say why, and the dark hides things', () => {
  const inn = E.level('inn'), run = E.freshRun(inn);
  assert.equal(E.tap(inn, run, 'keyhole').text, 'Locked. A keyhole, and a brass lock above it');
  assert.equal(E.tap(inn, run, 'coat').text, 'A coat on a high peg, out of reach');
  assert.equal(E.tap(inn, run, 'clock').text, 'Stopped at twelve. A little keyhole in its face');
  assert.equal(E.tap(inn, run, 'caddySpot').kind, 'go', 'the caddy can be looked at closely from the start');
  assert.equal(E.tap(inn, run, 'cushion').kind, 'open');
  assert.equal(E.tap(inn, run, 'cushion').text, 'The seat cushion, tossed on the floor', 'once lifted, it lies on the floor, and says so');
  const box = E.level('moonbox'), br = E.freshRun(box);
  assert.equal(E.tap(box, br, 'drawer').text, 'A drawer, held fast from inside');
  assert.equal(E.tap(box, br, 'plate').text, 'Four little brass moons. They won\u2019t press', 'the buttons wait for the glass');
  br.items.push('lens'); br.held = 'lens';
  assert.equal(E.tap(box, br, 'pinhole').kind, 'wrong', 'the wrong thing in hand');
  const shop = E.level('lampshop'), sr = E.freshRun(shop);
  assert.ok(E.isDark(shop, sr, 'counter') && E.isDark(shop, sr, 'till'), 'dark everywhere at first');
  assert.equal(E.lightR(shop, sr), shop.light.candle, 'a candle to start with');
  assert.equal(E.tap(shop, sr, 'lanternSpot', { lit: false }).kind, 'none', 'nothing found out of the light');
  assert.equal(E.tap(shop, sr, 'under', { lit: true }).text, 'Something glints under the counter. The candle doesn\u2019t reach');
  for (const id of ['oil', 'lantern', 'fill', 'light']) { const s = E.step(shop, id); s.kind === 'combine' ? E.combine(shop, sr, ...s.items) : E.tap(shop, sr, s.spot, { lit: true }); }
  assert.equal(E.lightR(shop, sr), shop.light.lamp, 'the lit lantern now');
  assert.equal(E.tap(shop, sr, 'under', { lit: true }).kind, 'take', 'and it reaches under the counter');
});

test('locks: a wrong code or order starts again; things that do not belong together say so', () => {
  const inn = E.level('inn'), run = E.freshRun(inn);
  for (const d of '1234') E.press(inn, run, 'latch', d);
  const r = E.press(inn, run, 'latch', 'OK');
  assert.ok(r.wrong && !r.solved && r.state.v === '', 'wrong code clears');
  const box = E.level('moonbox'), br = E.freshRun(box);
  E.press(box, br, 'phases', 'half');
  const w = E.press(box, br, 'phases', 'full');
  assert.ok(w.wrong && w.state.v.length === 0, 'wrong moon starts again');
  run.items.push('poker', 'matches');
  assert.equal(E.combine(inn, run, 'poker', 'matches').ok, false);
  assert.equal(E.combine(inn, run, 'poker', 'poker').ok, false);
});

test('hints: three for every step (nudge, where, answer), short, and always about what comes next', () => {
  for (const L of E.LEVELS) {
    for (const s of L.steps) {
      assert.equal(s.hints.length, 3, `${L.id}.${s.id}`);
      assert.equal(new Set(s.hints).size, 3, `${L.id}.${s.id}: three different hints`);
      for (const h of s.hints) assert.ok(h.length > 5 && h.length <= 90, `${L.id}.${s.id}: hint length: ${h}`);
      for (const t of [s.say, s.locked].filter(Boolean)) assert.ok(t.length <= 64, `${L.id}.${s.id}: short text: ${t}`);
    }
    const run = E.freshRun(L), first = E.hint(L, run);
    assert.equal(first.step.id, E.plan(L)[0], `${L.id}: the first hint is about the first step`);
    assert.equal(first.shown, 0);
    E.revealHint(L, run); E.revealHint(L, run); E.revealHint(L, run); E.revealHint(L, run);
    assert.equal(run.hintsUsed, 3, `${L.id}: a step has three hints, counted once each`);
  }
});

test('every view draws in every state on the way out, tall, with no broken numbers or missing pieces', () => {
  for (const L of E.LEVELS) {
    assert.ok(Scenes.ALL[L.id], `${L.id}: has pictures`);
    for (const v of Object.keys(L.views)) assert.ok(Scenes.ALL[L.id][v], `${L.id}.${v}: a picture of its own`);
    const run = E.freshRun(L);
    const check = () => {
      for (const v of Object.keys(L.views)) {
        const step = L.steps.find(s => s.kind === 'solve' && s.view === v);
        const svg = Scenes.view(L, v, { run, beam: true, pz: step ? E.pzState(L, run, step) : null });
        assert.ok(svg.length > 500, `${L.id}.${v}: drawn`);
        assert.ok(!/NaN|undefined|\[object/.test(svg), `${L.id}.${v}: clean SVG`);
        assert.ok(!/--\d/.test(svg), `${L.id}.${v}: no number written as --3 (a minus sign before a negative number)`);
        if (step) assert.equal((svg.match(/data-pz="/g) || []).length, step.pz.type === 'keypad' ? 12 : step.pz.type === 'dial' || step.pz.type === 'switches' || step.pz.type === 'grid' ? step.pz.answer.length : step.pz.keys.length, `${L.id}.${v}: every control of the lock can be pressed`);
      }
    };
    check();
    for (const id of E.plan(L)) { E.apply(L, run, E.step(L, id)); check(); }
    for (const it of Object.keys(L.items)) { const i = Art.icon(it); assert.ok(!/NaN|undefined/.test(i) && !/--\d/.test(i) && i.length > 200, `${L.id}: icon ${it}`); }
  }
});

test('in the dark, each thing to take that a lock opens has a point for the light to glide to, inside the safe area', () => {
  for (const L of E.LEVELS.filter(L => L.type === 'dark')) for (const st of L.steps.filter(s => s.kind === 'solve')) {
    for (const sp of L.spots.filter(sp => sp.view === st.view && sp.showAfter === st.id && L.steps.some(t => t.kind === 'take' && t.spot === sp.id))) {
      assert.ok(sp.glint, `${L.id}.${sp.id}: a glint`);
      assert.ok(inSafe([sp.glint[0], sp.glint[1], 1, 1]), `${L.id}.${sp.id}: its glint in the safe area`);
    }
  }
});

test('no dedication anywhere: the game is about the game', () => {
  for (const f of ['index.html', 'README.md', 'manifest.webmanifest', 'package.json', 'js/levels.js', 'js/app.js', 'js/scenes.js', 'tests/ui.html']) {
    assert.ok(!/lyda/i.test(file(f)), `${f} mentions no dedication`);
    assert.ok(!/made for/i.test(file(f)), `${f}: no "made for"`);
  }
});

test('the browser tests play every built level', () => {
  const m = file('tests/ui.html').match(/const LEVEL_IDS = (\[[^\]]*\])/);
  assert.ok(m, 'tests/ui.html lists its levels');
  assert.deepEqual(JSON.parse(m[1].replace(/'/g, '"')), E.LEVELS.map(L => L.id), 'every level, in order');
});

test('a shared link shows a card: the sharing tags are there and the picture is a 1200 x 630 JPEG', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const meta = k => (html.match(new RegExp(`<meta (?:property|name)="${k}" content="([^"]*)"`)) || [])[1];
  for (const k of ['og:type', 'og:title', 'og:description', 'og:url', 'og:image', 'og:image:alt', 'twitter:card']) assert.ok(meta(k), `${k} is set`);
  assert.equal(meta('og:image'), meta('og:url') + 'og-image.jpg');
  assert.equal(meta('twitter:card'), 'summary_large_image');
  assert.equal(meta('og:image:width'), '1200'); assert.equal(meta('og:image:height'), '630');
  const b = readFileSync(new URL('../og-image.jpg', import.meta.url));
  assert.equal(b.readUInt16BE(0), 0xffd8, 'a JPEG');
  let i = 2, size = null;
  while (i < b.length && !size) { if (b[i] !== 0xff) { i++; continue; } const m = b[i + 1]; if (m >= 0xc0 && m <= 0xc3) size = [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]; else i += 2 + b.readUInt16BE(i + 2); }
  assert.deepEqual(size, [1200, 630]);
  assert.ok(b.length < 150000, `small enough to load fast (${b.length} bytes)`);
});

// A clue a player needs is in the picture, not only in the caption. Each clue made of words or numbers is drawn as
// text in its view (or close-up) once it is found; clues made of shapes and colours (clock hands, moons, the steam
// shapes, the tape, the bees and petals, the knots, the switch card) are drawn too, and are checked by eye on the sheets.
test('the pricked card: the dots on the wall are exactly the pricks that go through, on the card\'s own grid; the card shows every prick alike', () => {
  const L = E.level('lighthouse'), g = E.pinGrid(L.code);
  assert.equal(E.pinRead(g), L.code, 'the grid reads the code');
  assert.ok(g.holes.every(([c, r]) => c >= 0 && c < g.cols && r >= 0 && r < g.rows), 'every hole is on the grid');
  // the card, on the shelf and in the chest: one prick at every grid point, all drawn the same
  const card = Art.icon('stencil'), pricks = [...card.matchAll(/<circle [^>]*class="prick"\/>/g)].map(m => m[0].replace(/c[xy]="[\d.]+"/g, ''));
  assert.equal(pricks.length, g.cols * g.rows, 'the card has a prick at every point of the grid');
  assert.equal(new Set(pricks).size, 1, 'every prick on the card looks the same: the card gives nothing away');
  // the lamp with the card shows the same card, every prick alike, and no dots of light in the shape of the code
  const pj = Art.icon('projector'), pp = [...pj.matchAll(/<circle [^>]*class="prick"\/>/g)];
  assert.equal(pp.length, g.cols * g.rows, 'the lamp with the card shows the same pricked card');
  // on the wall: the same grid, the same proportions, only the pierced pricks
  const r = E.freshRun(L), p = E.plan(L); for (const s of p.slice(0, p.indexOf('shine') + 1)) E.apply(L, r, E.step(L, s));
  const svg = Scenes.view(L, 'desk', { run: r, pz: null }), pins = [...svg.matchAll(/<circle cx="([\d.]+)" cy="([\d.]+)" r="[\d.]+" fill="#ffe9b0" class="pin"/g)].map(m => [+m[1], +m[2]]);
  assert.equal(pins.length, g.holes.length, 'one dot of light for each pierced prick');
  const x0 = Math.min(...pins.map(p => p[0])), y0 = Math.min(...pins.map(p => p[1])), ux = [...new Set(pins.map(p => p[0]))].sort((a, b) => a - b), gap = Math.min(...ux.slice(1).map((x, i) => x - ux[i]).filter(d => d > .5));
  const got = pins.map(([x, y]) => [(x - x0) / gap, (y - y0) / (gap * 1.18)]);
  const minC = Math.min(...g.holes.map(h => h[0])), minR = Math.min(...g.holes.map(h => h[1]));
  const want = g.holes.map(([c, rr]) => [c - minC, rr - minR]);
  assert.deepEqual(got.map(([c, rr]) => [Math.round(c * 10) / 10, Math.round(rr * 10) / 10]), want, 'the wall dots sit on the card\'s grid, in its order and proportions');
  // all four digits inside the plaster panel and inside the lamp's light, aimed at the middle of the digits
  const xs = pins.map(p => p[0]), ys = pins.map(p => p[1]), cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  assert.ok(Math.min(...xs) - 4 >= 40 && Math.max(...xs) + 4 <= 232 && Math.min(...ys) - 4 >= 132 && Math.max(...ys) + 4 <= 284, 'inside the plaster');
  assert.ok(pins.every(([x, y]) => Math.hypot(x - cx, y - cy) + 4 < L.light.projector * .8), 'every dot inside the bright part of the light');
  // the words say what the card is
  assert.match(L.steps.find(s => s.id === 'stencil').say, /pricks/);
});

test('the caption is never the only place for a needed clue: each word and number clue is drawn where it is found', () => {
  const clues = [
    ['inn', 'pane', 'window', ['O', 'W', 'L']],
    ['compass', 'peepIn', 'right', ['3', '1', '8']],
    ['theatre', 'marks', 'stage', ['EST. 1887']],
    ['attic', 'string', 'shelf', ['3', '8', '1', '6']],
    ['post', 'stamps', 'counter', ['8', '2', '7', '5']],
    ['clocks', 'engrave', 'plate', ['TO OPEN,', 'A QUARTER', 'TO FOUR']],
    ['starbox', 'stars', 'note', ['WAKE THE MOONS,', 'SMALLEST FIRST']],
  ];
  for (const [id, upto, view, words] of clues) {
    const L = E.level(id), r = E.freshRun(L), p = E.plan(L);
    for (const s of p.slice(0, p.indexOf(upto) + 1)) E.apply(L, r, E.step(L, s));
    const drawn = [...Scenes.view(L, view, { run: r, pz: null }).matchAll(/>([^<>]+)<\/text>/g)].map(m => m[1]);
    for (const w of words) assert.ok(drawn.includes(w), `${id}: "${w}" is drawn in ${view} (drawn: ${drawn.join(' | ')})`);
    // and the view is one the player can reach then
    assert.ok(E.reachable(L, r, view), `${id}: ${view} can be reached once the clue is found`);
  }
  // the lighthouse code is thrown on the wall as dots of light: they read 4173
  { const L = E.level('lighthouse'), r = E.freshRun(L), p = E.plan(L); for (const s of p.slice(0, p.indexOf('shine') + 1)) E.apply(L, r, E.step(L, s));
    const svg = Scenes.view(L, 'desk', { run: r, pz: null }), pins = [...svg.matchAll(/<circle cx="([\d.]+)" cy="([\d.]+)" r="[\d.]+" fill="#ffe9b0" class="pin"/g)].map(m => [+m[1], +m[2]]);
    const xs = [...new Set(pins.map(p => p[0]))].sort((a, b) => a - b), x0 = xs[0], y0 = Math.min(...pins.map(p => p[1]));
    const gap = Math.min(...xs.slice(1).map((x, i) => x - xs[i]).filter(d => d > .5));
    const g = { cols: E.pinGrid(L.code).cols, rows: 5, holes: pins.map(([x, y]) => [Math.round((x - x0) / gap), Math.round((y - y0) / (gap * 1.18))]) };
    assert.equal(E.pinRead(g), L.code, 'lighthouse: the dots on the wall read the code'); assert.ok(E.reachable(L, r, 'desk')); }
  // the price tags go on the shelf once read: their numbers show on them there, and in their close look
  { const tg = Art.icon('tags'), d = [...tg.matchAll(/>([^<>]+)<\/text>/g)].map(m => m[1]); for (const w of ['2', '6', '0', '4']) assert.ok(d.includes(w), `lampshop: "${w}" is drawn on the price tags (drawn: ${d.join(' | ')})`); }
  // the ticket's numbers show in its close look on the shelf
  assert.deepEqual(E.level('train').items.ticket.shows, ['CAR 4', 'BERTH 7', 'SEAT 2']);
  // writing too small to read is not readable before the glass: the wall of clocks has no words on its plate
  const ck = E.level('clocks'), fresh = Scenes.view(ck, 'clocks', { run: E.freshRun(ck), pz: null });
  assert.ok(!/QUARTER|TO OPEN/.test(fresh), 'the plate on the wall cannot be read without the glass');
});

test('an item that changes shows the change, and a crescent has width', () => {
  // each pair is one thing before and after a step: they must not be drawn alike
  const pairs = [['lantern', 'filled'], ['filled', 'lamp'], ['lampBody', 'lamp'], ['stub', 'candle'], ['torch', 'lit'], ['deadLamp', 'bikeLamp'],
    ['shaft', 'moonKey'], ['bow', 'moonKey'], ['stem', 'blade'], ['keyBit', 'blade'], ['blade', 'hiveKey'], ['body', 'starKey'], ['rag', 'wetRag'], ['bit', 'driver'], ['handle', 'driver']];
  for (const [a, b] of pairs) assert.notEqual(Art.icon(a), Art.icon(b), `${a} and ${b} look the same`);
  // the oil shows: the full fount is amber, the empty one is not
  assert.match(Art.icon('filled'), /#e39a26/); assert.doesNotMatch(Art.icon('lantern'), /#e39a26/);
  // an arc whose radius is less than half its chord is stretched by the browser to a half circle: a crescent drawn that way
  // has its two edges on the same circle and nothing in between
  for (const id of ['bow', 'moonKey']) {
    const d = Art.icon(id).match(/d="(M[^"]*A[^"]*)"/)[1];
    let [x, y] = d.match(/^M([\d.]+) ([\d.]+)/).slice(1).map(Number); const radii = [];
    for (const m of d.matchAll(/A([\d.]+) [\d.]+ 0 [01] [01] ([\d.]+) ([\d.]+)/g)) {
      const r = +m[1], nx = +m[2], ny = +m[3];
      assert.ok(2 * r >= Math.hypot(nx - x, ny - y) - .01, `${id}: an arc of radius ${r} is too small for its chord, so it is drawn as a half circle`);
      radii.push(r); x = nx; y = ny;
    }
    assert.equal(radii.length, 2, `${id}: a crescent is two arcs`);
    assert.notEqual(radii[0], radii[1], `${id}: the crescent's two edges are on the same circle, so it has no width`);
  }
});

test('in the dark, a light held up to a lock lights all of it; no clue to search for by light is in a lock\'s close-up', () => {
  for (const L of E.LEVELS.filter(L => L.type === 'dark')) {
    const lockViews = new Set(L.steps.filter(s => s.kind === 'solve').map(s => s.view));
    for (const v of lockViews) {
      const run = E.freshRun(L); run.view = v; run.items = Object.keys(L.light).slice(0, 1);   // the weakest light the level starts with is enough
      assert.ok(E.lightR(L, run) >= E.LOCK, `${L.id}.${v}: the whole lock is lit`);
    }
    for (const s of L.steps.filter(s => s.beam)) assert.ok(!lockViews.has(E.spot(L, s.spot).view), `${L.id}.${s.id}: a clue found by light is not in a lock's close-up, where all is lit`);
  }
});

test('a lock seen in the room shows what you have entered, as its close-up does', () => {
  const at = (id, view, step, v, want) => { const L = E.level(id), run = E.freshRun(L); run.pz[step] = { v };
    const s = Scenes.view(L, view, { run, pz: null }); for (const w of want) assert.ok(s.includes('>' + w + '<'), `${id}: the ${step} in the ${view} view shows ${w}`); };
  at('inn', 'door', 'latch', '09', ['0 9 _ _']);
  at('lampshop', 'counter', 'till', '26', ['2 6 _ _']);
  at('attic', 'hatch', 'padlock', [8, 3, 0, 0], ['8', '3']);
  at('clocks', 'door', 'face', [3, 9], ['3', '45']);
});

test('a clue that needs a tool is not in the picture before the tool is used: other clue data, the same picture', () => {
  const same = (id, view, key, other, step) => { const L = E.level(id), run = E.freshRun(L), p = E.plan(L);
    for (const s of p.slice(0, p.indexOf(step))) E.apply(L, run, E.step(L, s));
    const a = Scenes.view(L, view, { run, pz: null }), b = Scenes.view({ ...L, [key]: other }, view, { run, pz: null });
    assert.equal(a, b, `${id}: before ${step}, the ${view} view gives nothing of the ${key} away`);
    E.apply(L, run, E.step(L, step));
    assert.notEqual(Scenes.view(L, view, { run, pz: null }), Scenes.view({ ...L, [key]: other }, view, { run, pz: null }), `${id}: after ${step} it shows`); };
  same('compass', 'right', 'rim', ['9', '9', '9'], 'peepIn');
  same('starbox', 'back', 'sky', E.level('starbox').sky.map(v => !v), 'sky');
});

test('the observatory: the stars on the chart set the case, the planets in the telescope set the orrery', () => {
  const L = E.level('observatory'), cs = E.step(L, 'case').pz, or = E.step(L, 'orrery').pz, fresh = E.freshRun(L);
  assert.deepEqual(cs.answer.map(i => +cs.syms[i]), L.stars, 'the case opens at the star counts (crescent, cup, crown)');
  // the chart draws each figure with that many stars: cup, crown, then crescent, each before its name
  const chart = Scenes.view(L, 'chart', { run: fresh, pz: null }), counts = chart.split(/THE CUP|THE CROWN|THE CRESCENT/).slice(0, 3).map(p => (p.match(/class="star"/g) || []).length);
  assert.deepEqual(counts, [L.stars[1], L.stars[2], L.stars[0]], 'the chart has 4 stars in the cup, 7 in the crown, 5 in the crescent');
  assert.deepEqual(or.answer, L.planets, 'the orrery opens in the order the telescope shows the planets');
  assert.notDeepEqual(or.keys, or.answer, 'its buttons are not already in that order');
  const r = E.freshRun(L); for (const id of E.plan(L).slice(0, E.plan(L).indexOf('focus') + 1)) E.apply(L, r, E.step(L, id));
  assert.notEqual(Scenes.view(L, 'eyepiece', { run: r, pz: null }), Scenes.view({ ...L, planets: [...L.planets].reverse() }, 'eyepiece', { run: r, pz: null }), 'the telescope shows the planets in their order');
  // the chart on the wall can't be read until the desk lamp is turned up, and the chart is out of reach till then
  assert.ok(!Scenes.view(L, 'desk', { run: fresh, pz: null }).includes('class="star"') && !E.reachable(L, fresh, 'chart'), 'in the shadow, no stars to count');
  const lit = E.freshRun(L); E.apply(L, lit, E.step(L, 'lampUp'));
  assert.ok(Scenes.view(L, 'desk', { run: lit, pz: null }).includes('class="star"') && E.reachable(L, lit, 'chart'), 'with the lamp up, the chart shows');
});

test('the music box: the teeth light in the tune\'s order, and the keys open in that order', () => {
  const L = E.level('musicbox'), pz = E.step(L, 'keys').pz;
  assert.deepEqual(pz.answer, L.tune.map(n => 'k' + n), 'key n is tooth n: the keys open in the order the teeth play');
  assert.notDeepEqual(pz.keys, pz.answer, 'the keys are not already in that order');
  const r = E.freshRun(L); assert.ok(!E.reachable(L, r, 'comb') || !E.canGo(r, E.spot(L, 'window')), 'before it is wound, the glass shows only still works');
  for (const id of E.plan(L).slice(0, E.plan(L).indexOf('wind') + 1)) E.apply(L, r, E.step(L, id));
  const svg = Scenes.view(L, 'comb', { run: r, pz: null });
  // the flashes: one per note, twice over, each later than the last, over the tooth that plays
  const flashes = [...svg.matchAll(/class="pluck" style="animation-delay:([\d.]+)s"><rect x="([\d.]+)"/g)].map(m => [+m[1], +m[2]]);
  assert.equal(flashes.length, L.tune.length * 2);
  const first = [...flashes].sort((a, b) => a[0] - b[0]).slice(0, L.tune.length), xs = [...new Set(first.map(f => f[1]))].sort((a, b) => a - b);
  assert.deepEqual(first.map(f => xs.indexOf(f[1]) + 1), L.tune, 'the teeth flash 3, 1, 4, 2, 5');
  assert.ok(first.every((f, i) => !i || f[0] > first[i - 1][0]), 'one after another');
  assert.ok(svg.includes('>THE TUNE: ' + L.tune.join(' \u00b7 ') + '<'), 'with reduced motion, the order is written on the glass');
  assert.ok(E.canGo(r, E.spot(L, 'window')), 'once wound, you can look again through the front glass');
});

test('the darkroom: the note reads only in red light, and the key on the frame is found from the photo', () => {
  const L = E.level('darkroom'), run = E.freshRun(L), plan = E.plan(L);
  assert.equal(E.step(L, 'cabinet').pz.answer, L.code, 'the note\'s numbers open the cabinet');
  const note = () => Scenes.view(L, 'note', { run, pz: null }), nums = L.code.split('').join(' ');
  // the pencil numbers are drawn first and the highlighter over them in white light; last, over it, in red light
  const order = svg => svg.indexOf('>' + nums + '<') > svg.lastIndexOf('#ffd25a') ? 'over' : 'under';
  assert.ok(E.isDark(L, run, 'note'), 'pitch dark at the start');
  assert.equal(order(note()), 'under', 'by torchlight the scribble hides the numbers');
  for (const id of plan.slice(0, plan.indexOf('bulb') + 1)) E.apply(L, run, E.step(L, id));
  for (const v of Object.keys(L.views)) assert.ok(!E.isDark(L, run, v), `${v}: lit red once the safelight is in`);
  assert.equal(order(note()), 'over', 'in red light the numbers show');
  assert.ok(!/#2f6fc0|#3c9696/.test(nums) && /#2f6fc0/.test(note()), 'blue pencil: no red in it, so dark under red light');
  // the photo shows the key on the frame; the frame gives nothing until the photo is up
  const at = plan.indexOf('develop');
  for (const id of plan.slice(plan.indexOf('bulb') + 1, at)) E.apply(L, run, E.step(L, id));
  assert.ok(!E.ready(L, run, E.step(L, 'darkKey')), 'the key waits for the photo');
  E.apply(L, run, E.step(L, 'develop'));
  assert.ok(E.ready(L, run, E.step(L, 'darkKey')), 'once developed, the key on the frame can be taken');
  assert.ok(Scenes.view(L, 'tray', { run, pz: null }).includes('class="develop"'), 'the photo in the tray comes up slowly');
});
