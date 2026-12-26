// Lilac Lantern: the screen. The main screen (a doorway for each kind of escape), the lantern path of levels,
// and play: the picture, turning, close-ups, the shelf of things you carry, light in the dark, locks, hints,
// the clock, saving, the celebration and the Menu.
(() => {
const TEST = new URLSearchParams(location.search).has('test');
const E = Engine, KEY = 'lilacLantern18', VW = Art.W, VH = Art.H;
const $ = id => document.getElementById(id);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let fast = false;
const still = () => fast || reduced.matches;
const wait = ms => (fast ? Promise.resolve() : new Promise(r => setTimeout(r, ms)));
// waits, or less if the player taps or presses a key first
const waitOrTap = ms => fast ? Promise.resolve() : new Promise(r => { const done = () => { clearTimeout(t); removeEventListener('pointerdown', done, true); removeEventListener('keydown', done, true); r(); };
  const t = setTimeout(done, ms); addEventListener('pointerdown', done, true); addEventListener('keydown', done, true); });
$('defsIn').innerHTML = Art.DEFS;

// ---------- saved state ----------
// v3: the game started over with new levels; saves from before are not carried over
const blank = () => ({ v: 3, sound: true, glint: true, dialSeen: false, screen: 'home', type: 'rooms', cur: null, runs: {}, best: {}, esc: {}, hints: {} });
let S;
function load() {
  try {
    const o = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (!o || o.v !== 3) return { ...blank(), ...(o && typeof o.sound === 'boolean' ? { sound: o.sound } : {}) };
    const s = { ...blank(), ...o };
    for (const id of Object.keys(s.runs)) if (!E.level(id)) delete s.runs[id];
    if (s.cur && !E.level(s.cur)) { s.cur = null; s.screen = 'home'; }
    if (!E.TYPES[s.type]) s.type = 'rooms';
    if (s.screen === 'play' && !s.cur) s.screen = 'home';
    if (s.screen === 'play' && s.runs[s.cur]?.escaped) s.screen = 'levels';   // closed after an escape: back on the map, the next level open, not in a replay
    for (const [id, r] of Object.entries(s.runs)) {
      const L = E.level(id);
      s.runs[id] = !r || typeof r !== 'object' || !Array.isArray(r.items) || !L.views[r.view] ? E.freshRun(L) : mend(L, r);
    }
    // counts and bests that are not numbers (a damaged save) are left out, rather than shown as nonsense
    const num = x => (typeof x === 'number' && Number.isFinite(x) && x >= 0 ? x : null);
    for (const k of ['esc', 'hints']) { s[k] = s[k] && typeof s[k] === 'object' ? s[k] : {}; for (const [id, n] of Object.entries(s[k])) if (!E.level(id) || num(n) === null) delete s[k][id]; }
    s.best = s.best && typeof s.best === 'object' ? s.best : {};
    for (const [id, b] of Object.entries(s.best)) if (!E.level(id) || !b || num(b.t) === null) delete s.best[id]; else b.h = num(b.h) ?? 0;
    return s;
  } catch { return blank(); }
}
// a run read back from a save keeps only what the level still has: a thing, a step or a lock it no longer knows
// (a damaged save, or one from before a level changed) is dropped, not left to break the screen
function mend(L, r) {
  const num = x => (typeof x === 'number' && Number.isFinite(x) && x >= 0 ? x : 0), obj = x => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
  const steps = new Set(L.steps.map(st => st.id));
  r.items = r.items.filter(i => typeof i === 'string' && L.items[i]);
  if (r.held != null && !r.items.includes(r.held)) r.held = null;
  r.done = Object.fromEntries(Object.entries(obj(r.done)).filter(([k, v]) => steps.has(k) && v));
  r.pz = Object.fromEntries(Object.entries(obj(r.pz)).filter(([k, v]) => {
    const st = E.step(L, k), pz = st && st.pz; if (!pz || !v || typeof v !== 'object') return false;
    return pz.type === 'keypad' ? typeof v.v === 'string' && /^\d*$/.test(v.v) && v.v.length <= pz.answer.length : Array.isArray(v.v) && (pz.type === 'order' || (v.v.length === pz.answer.length && v.v.every((x, k) => Number.isInteger(x) && x >= 0 && x < (pz.type === 'dial' ? E.symsOf(pz, k).length : 2))));
  }));
  r.flags = obj(r.flags); r.hints = obj(r.hints);
  r.elapsed = num(r.elapsed); r.hintsUsed = num(r.hintsUsed); r.escaped = !!r.escaped;
  return r;
}
S = load();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };

const LV = () => E.level(S.cur);
const RUN = () => (S.runs[S.cur] ||= E.freshRun(LV()));
const prevOf = L => E.levelsOf(L.type).find(x => x.n === L.n - 1);
const unlocked = L => L.n === 1 || !!S.esc[prevOf(L)?.id];
const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;

// ---------- sound: a few made-up tones, nothing downloaded ----------
let actx = null;
// quiet as soon as the game is out of sight: another tab, another app, the screen off
document.addEventListener('visibilitychange', () => { if (actx) document.hidden ? actx.suspend() : actx.resume(); });
function tone(freqs, { dur = .12, type = 'sine', vol = .12, gap = .07, noise = false, delay = 0 } = {}) {
  if (!S.sound || TEST) return;
  try {
    actx ||= new (window.AudioContext || window.webkitAudioContext)();
    const t0 = actx.currentTime;
    freqs.forEach((fq, i) => {
      const g = actx.createGain(), t = t0 + delay + i * gap;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
      let src;
      if (noise) { const b = actx.createBuffer(1, actx.sampleRate * dur, actx.sampleRate), d = b.getChannelData(0); for (let k = 0; k < d.length; k++) d[k] = (Math.random() * 2 - 1) * (1 - k / d.length); src = actx.createBufferSource(); src.buffer = b; const fl = actx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = fq; src.connect(fl); fl.connect(g); }
      else { src = actx.createOscillator(); src.type = type; src.frequency.value = fq; src.connect(g); }
      g.connect(actx.destination); src.start(t); src.stop(t + dur + .02);
    });
  } catch {}
}
const SND = {
  tap: () => tone([520], { dur: .05, vol: .05, type: 'triangle' }),
  take: () => tone([660, 990], { dur: .14, vol: .1, type: 'triangle' }),
  open: () => tone([900], { dur: .28, vol: .12, noise: true }),
  wrong: () => tone([150, 120], { dur: .16, vol: .1, type: 'square', gap: .1 }),
  click: () => tone([1400], { dur: .04, vol: .08, type: 'square' }),
  solve: () => tone([523, 659, 784, 1047], { dur: .22, vol: .1, type: 'triangle' }),
  win: () => tone([392, 523, 659, 784, 1047, 1319], { dur: .35, vol: .1, type: 'triangle', gap: .09 }),
  tick: () => tone([1200], { dur: .03, vol: .04, type: 'square' }),
  fold: () => tone([300], { dur: .18, vol: .06, noise: true }),
  // the music box: its five teeth, low to high, played in the tune's order twice, as the teeth light (the same times as .pluck in the picture)
  tune: (notes, starts = [.8, 5.8], gap = .8) => { for (const delay of starts) tone(notes.map(n => [523, 587, 659, 784, 880][n - 1]), { dur: .7, vol: .09, type: 'triangle', gap, delay }); },
};
const SOUND_ON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12"/></svg>';
const SOUND_OFF = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M15.5 8.5l6.5 7M22 8.5l-6.5 7" stroke-width="2.8"/></svg>';
function drawSound() {
  $('soundBtn').innerHTML = S.sound ? SOUND_ON : SOUND_OFF;
  $('soundBtn').setAttribute('aria-pressed', S.sound); $('soundBtn').setAttribute('aria-label', S.sound ? 'Sound on' : 'Sound off');
  $('soundBtn').title = (S.sound ? 'Sound on' : 'Sound off') + ' (M)';
  $('optSound').setAttribute('aria-checked', S.sound);
}
function setSound(on) { S.sound = on; drawSound(); save(); if (on) SND.tap(); }

// ---------- small helpers ----------
let capT = 0;
let capN = 0;   // counts captions shown, to tell whether something else was said since
function cap(t, ms = 2800) {
  const c = $('cap'); if (!t) return;
  capN++; c.textContent = t; c.classList.add('on'); clearTimeout(capT); capT = setTimeout(() => c.classList.remove('on'), ms);
}
function shake() { const v = $('view'); v.classList.remove('shake'); void v.offsetWidth; v.classList.add('shake'); }
function fitOne(el, min = 10) {   // one line, smaller if it must: never a word left alone below
  el.style.fontSize = '';
  let fs = parseFloat(getComputedStyle(el).fontSize), k = 0;
  while (el.scrollWidth > el.clientWidth + .5 && fs > min && k++ < 80) { fs -= .5; el.style.fontSize = fs + 'px'; }
}
// the title stays on one line while it can (down to 13px); a long name on a narrow phone goes onto two balanced lines;
// on a phone on its side it gets two lines at most in its column
function fitTitle() {
  const h = $('tTitle'); h.classList.remove('two');
  if (SIDE.matches && S.screen === 'play') {   // on its side the title has a narrow column of its own: two lines at most, above the clock
    h.style.fontSize = ''; let fs = parseFloat(getComputedStyle(h).fontSize), k = 0;
    while ((h.offsetHeight > fs * 2.6 || h.scrollWidth > h.clientWidth + .5) && fs > 10 && k++ < 20) { fs -= .5; h.style.fontSize = fs + 'px'; }
    return;
  }
  fitOne(h, 13);
  if (h.scrollWidth <= h.clientWidth + .5) return;
  h.classList.add('two');
  let fs = parseFloat(getComputedStyle(h).fontSize), k = 0;   // smaller until no word sticks out and it takes two lines at most
  while ((h.scrollWidth > h.clientWidth + .5 || h.offsetHeight > fs * 2.6) && fs > 10 && k++ < 20) { fs -= .5; h.style.fontSize = fs + 'px'; }
}
function setTitle(t, sub = '') { $('tTitle').textContent = t; $('tSub').textContent = sub; $('tSub').hidden = !sub; fitTitle(); fitScene(); }   // the main screen has the name alone, one line like the other games

// the picture fits the space it has. It fills the view where it can, but the header, the clock and the shelf never sit
// over the part of a room you can tap (y 80 to 560): on a short screen it shrinks, with a blur of the room at its sides.
// Upright, the mapping keeps what the levels were drawn for: y 151 just under the clock, y 564 at the top of the shelf.
// On a phone turned on its side the controls move to the sides, and y 80 to 560 fills the height.
const SIDE = matchMedia('(orientation:landscape) and (max-height:620px)');
let vb = [0, 0, VW, VH];
function fitScene() {
  if (S.screen !== 'play') return;
  const v = $('view').getBoundingClientRect(), w = v.width, h = v.height; if (!w || !h) return;
  const cover = Math.max(w / VW, h / VH);
  let s, oy, ox = null, pw;
  if (SIDE.matches) {
    s = Math.min(cover, (h - 2) / 480); oy = (h - 480 * s) / 2 - 80 * s;
    pw = VW * s; $('app').style.setProperty('--pw', pw.toFixed(1) + 'px');   // the side columns are laid out by the whole picture's width
    // a lock close-up on a phone on its side: the lock (and what is to tap there) fills the space between the side controls,
    // so its wheels and keys are big enough for a thumb
    const near = lockBounds();
    if (near) {
      const rr = el => el.getBoundingClientRect(), z = $('zoomOut'), lft = Math.max(rr($('pauseBtn')).right, z.hidden ? 0 : rr(z).right) - v.left + 8;
      const rgt = rr(document.querySelector('.shelf')).left - v.left - 8, top = 8, bot = rr($('viewName')).top - v.top - 4;
      const mid = w / 2, half = Math.min(mid - lft, rgt - mid);   // in the middle of the screen, as everything else: as wide as the narrower side allows
      const zs = Math.min(2 * half / (near[2] - near[0]), (bot - top) / (near[3] - near[1]), s * 1.35);
      if (zs > s * 1.05 && half > 0 && bot > top) { s = zs; ox = mid - (near[0] + near[2]) / 2 * s; oy = (top + bot) / 2 - (near[1] + near[3]) / 2 * s; }
    }
  }
  else {
    const c = $('pauseBtn').getBoundingClientRect().bottom - v.top, sh = document.querySelector('.shelf').getBoundingClientRect().top - v.top;
    s = Math.min(cover, (sh - c) / 413);
    oy = Math.min(Math.max((h - VH * s) / 2, c - 151 * s), sh - 564 * s);
    pw = VW * s;
  }
  if (ox === null) ox = (w - VW * s) / 2;
  vb = [-ox / s, -oy / s, w / s, h / s];
  const box = vb.map(n => +n.toFixed(2)).join(' ');
  for (const id of ['scene', 'tint', 'leaf', 'night', 'warm']) $(id).setAttribute('viewBox', box);
  document.body.classList.toggle('bars', s < cover - .001);
  $('app').style.setProperty('--pw', pw.toFixed(1) + 'px');
  poseLeaf(1);
  if ($('nRect')) { const b = nightBox(); for (const id of ['nRect', 'nMask']) ['x', 'y', 'width', 'height'].forEach((a, i) => $(id).setAttribute(a, b[i])); }
  placeBeam();
}
// in a close-up with a lock: what must be seen and tapped there (the lock's controls and the things to tap), in picture units, with a margin
function lockBounds() {
  const L = LV(), run = RUN();
  if (!L.views[run.view]?.up || !L.steps.some(x => x.kind === 'solve' && x.view === run.view)) return null;
  const bs = [...$('scene').querySelectorAll('[data-pz]')].map(e => { const b = e.getBBox(); return [b.x, b.y, b.width, b.height]; })
    .concat(E.spotsIn(L, run, run.view).map(sp => E.spotHit(L, run, sp))).filter(b => b[2] > 0 && b[3] > 0);
  if (!bs.length) return null;
  // room round the controls: above them sits what they show (a keypad's display, an order lock's lamps), below them
  // the caption that appears over the bottom of the scene
  const st = L.steps.find(x => x.kind === 'solve' && x.view === run.view), m = 12, up = st.pz.type === 'keypad' ? 96 : Array.isArray(st.pz.syms?.[0]) ? 200 : 64, down = 84;   // a clock lock shows its face above the wheels
  return [Math.min(...bs.map(b => b[0])) - m, Math.max(0, Math.min(...bs.map(b => b[1])) - up), Math.max(...bs.map(b => b[0] + b[2])) + m, Math.min(VH, Math.max(...bs.map(b => b[1] + b[3])) + down)];
}
SIDE.addEventListener?.('change', () => { fitTitle(); fitScene(); });
// iPhone Safari ignores user-scalable=no: stop its pinch gestures here (the CSS already stops double-tap zoom)
for (const ev of ['gesturestart', 'gesturechange']) document.addEventListener(ev, e => e.preventDefault(), { passive: false });
const bare = svg => svg.replace(/<\/?svg[^>]*>/g, '');

// ---------- a scene picture: the view, darkness with the light cut out, glints, and the spots to tap ----------
const lightR = (L, run) => E.lightR(L, run);
// the light's colour is the colour of what makes it: a flame (match, candle, lighter, oil lamp, the lamp behind the stencil) is warm,
// a torch or bike lamp a pale white, the UV lamp violet
const lightTint = (L, run) => { if (run.held === 'uv') return 'Uv';
  const src = Object.entries(L.light || {}).filter(([it]) => run.items.includes(it)).sort((a, b) => b[1] - a[1])[0]?.[0] || '';   // the strongest light you carry
  return /match|candle|lighter|lamp|lantern|projector/i.test(src) && !/bike/i.test(src) ? 'Fire' : ''; };
// the open way's door, the shut door's own picture cut to its doorway, set at t of the way open (1: as it stays). It swings
// on its hinge in perspective from the room's vanishing point (slides into the wall; lifts on its far edge, for a hatch)
function leafPose(t) {
  const [dx, dy, dw, dh, how, far, round] = Scenes.exitDoor(LV()), k = $('stage').clientWidth / vb[2], X = x => (x - vb[0]) * k, Y = y => (y - vb[1]) * k;
  const W = $('stage').clientWidth, H = $('stage').clientHeight, x0 = X(dx), y0 = Y(dy), x1 = X(dx + dw), y1 = Y(dy + dh), vx = X(180), vy = Y(250);
  const ins = l => `inset(${y0}px ${W - x1}px ${H - y1}px ${l}px${round ? ` round ${round * k}px ${round * k}px 0 0` : ''})`, P = `perspective(${Math.round(1100 * k)}px) `;
  if (how === 'slide') return { origin: '0 0', clip: ins(x0 + far * k * t), transform: `translateX(${-far * k * t}px)` };
  // a hatch in the floor: cut as the floor draws it, narrowing towards the vanishing point
  const nar = (dw / 2) * (1 - (dy - 250) / (dy + dh - 250)) * k;
  if (how === 'lift') return { origin: `${vx}px ${vy}px`, clip: `polygon(${x0 + nar}px ${y0}px, ${x1 - nar}px ${y0}px, ${x1}px ${y1}px, ${x0}px ${y1}px)`, transform: P + `translateY(${y0 - vy}px) rotateX(${far * t}deg) translateY(${vy - y0}px)` };
  return { origin: `${vx}px ${vy}px`, clip: ins(x0), transform: P + `translateX(${x0 - vx}px) rotateY(${-far * t}deg) translateX(${vx - x0}px)` };
}
function poseLeaf(t) {
  const lf = $('leaf'); if (lf.hasAttribute('hidden')) return;
  const p = leafPose(t); lf.style.transformOrigin = p.origin; lf.style.clipPath = p.clip; lf.style.transform = p.transform;
}
// the darkness with the light in the middle: big enough to cover the whole screen wherever the light is slid to
const nightBox = () => { const ax = Math.max(VW - vb[0], vb[0] + vb[2]) + 24, ay = Math.max(VH - vb[1], vb[1] + vb[3]) + 24; return [VW / 2 - ax, VH / 2 - ay, 2 * ax, 2 * ay].map(n => +n.toFixed(1)); };
// slides the darkness, its glow and the tint to where the light is (in a lit room or without a light they stay put)
function placeBeam() {
  const on = $('scene').classList.contains('beam'), k = $('stage').clientWidth / vb[2], t = on ? `translate(${((beam.x - VW / 2) * k).toFixed(2)}px,${((beam.y - VH / 2) * k).toFixed(2)}px)` : '';
  for (const id of ['night', 'warm', 'tint']) $(id).style.transform = t;
}
function sceneMarkup(L, run, view, { thumb = false, tid = '' } = {}) {
  const dark = E.isDark(L, run, view), r = lightR(L, run);
  const beamOn = !thumb && dark && r > 0;
  const step = L.steps.find(s => s.kind === 'solve' && s.view === view);
  const pz = step ? E.pzState(L, run, step) : null;
  let s = Scenes.view(L, view, { run, beam: beamOn, thumb, pz }); const leaf = Scenes.leaf(L, view, { run, beam: beamOn, thumb, pz });
  // flame light turns what it falls on amber, pale plaster too: a tint multiplied into the room under the light
  const tint = beamOn && lightTint(L, run) === 'Fire' ? `<circle id="bTint" cx="${VW / 2}" cy="${VH / 2}" r="${r * 1.15}" fill="url(#gTintFire)" pointer-events="none"/>` : '';
  if (beamOn) s = `<defs><mask id="mReveal"><rect width="${VW}" height="${VH}" fill="#000"/><circle id="bIn" cx="${beam.x}" cy="${beam.y}" r="${r}" fill="url(#gBeamIn)"/></mask></defs>` + s;
  let night = '', glow = '';
  if (dark) {
    const [bx, by, br] = thumb ? (L.thumbBeam || [180, 300, 110]) : beamOn ? [VW / 2, VH / 2, r] : [-300, -300, 0];
    const mid = thumb ? 'mDarkT' + tid : 'mDark';
    const [rx, ry, rw, rh] = beamOn ? nightBox() : [0, 0, VW, VH];
    night = `<defs><mask id="${mid}"><rect id="${thumb ? '' : 'nMask'}" x="${rx}" y="${ry}" width="${rw}" height="${rh}" fill="#fff"/><circle ${thumb ? '' : 'id="bHole"'} cx="${bx}" cy="${by}" r="${br}" fill="url(#gBeamHole)"/></mask></defs>`
      + `<rect id="${thumb ? '' : 'nRect'}" x="${rx}" y="${ry}" width="${rw}" height="${rh}" fill="#030208" mask="url(#${mid})" pointer-events="none"/>`;
    // a lamp held for its own marks tints the light. In a level the #warm layer screens it over the room; in a picture, the circle itself
    glow = `<circle ${thumb ? '' : 'id="bWarm"'} cx="${bx}" cy="${by}" r="${br * 1.3}" fill="url(#gGlowBeam${thumb ? '' : lightTint(L, run)})" ${thumb ? 'style="mix-blend-mode:screen" ' : ''}pointer-events="none"/>`;
  }
  if (thumb) return s + night + glow;
  // glints on things still to be picked up, now and then
  if (S.glint && !dark) for (const sp of E.spotsIn(L, run, view)) {
    if (!sp.glint) continue;
    const st = L.steps.find(x => x.spot === sp.id && x.kind === 'take');
    if (!st || run.done[st.id] || (st.needs || []).some(n => !run.done[n])) continue;
    const [gx, gy] = sp.glint, delay = ((gx * 7 + gy * 3) % 40) / 10;
    s += `<path class="glint" style="animation-delay:${delay}s" d="M${gx} ${gy - 8}l1.8 6.2 6.2 1.8-6.2 1.8-1.8 6.2-1.8-6.2-6.2-1.8 6.2-1.8z" fill="#fff8e0"/>`;
  }
  // the spots: biggest first, so a small thing on a big one stays tappable
  const spots = E.spotsIn(L, run, view).map(sp => [sp, E.spotHit(L, run, sp)]).sort((a, b) => b[1][2] * b[1][3] - a[1][2] * a[1][3]);
  for (const [sp, [x, y, w, h]] of spots) s += `<rect class="hit" data-spot="${sp.id}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>`;
  return { s, night, glow, leaf, tint };
}
const thumbSvg = (L, tid) => `<svg viewBox="0 0 ${VW} ${VH}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${sceneMarkup(L, E.freshRun(L), L.walls[0], { thumb: true, tid })}</svg>`;

// ---------- screens ----------
// stepping into a kind, and back out: one continuous move. The screen you leave grows towards you (stepping in) or
// draws back (stepping out) as it fades, and the next settles in behind it; the header stays where it is. Snapshots
// moved by the compositor, so nothing is drawn again while it runs. Still, it is skipped: the screen just changes
function move(dir, go) {
  if (still() || !document.startViewTransition) { go(); return; }
  const root = document.documentElement; root.dataset.move = dir;
  document.startViewTransition(go).finished.finally(() => { delete root.dataset.move; });
}
function show(screen) {
  S.screen = screen; document.body.dataset.screen = screen;
  for (const id of ['home', 'levels', 'play']) $(id).hidden = id !== screen;
  // Back, and the ? beside it, only where there is somewhere to go back from: the main screen has the rules in the Menu (and the ? key)
  for (const id of ['backBtn', 'rulesBtn']) $(id).classList.toggle('gone', screen === 'home');
  if (screen !== 'play') stopClock();
  save();
}

// the main screen: a doorway for each kind, swiped between
let door = 0;
function goHome() {
  show('home'); setTitle('LILAC LANTERN');
  $('doors').innerHTML = E.TYPE_ORDER.map((t, i) => {
    const ls = E.levelsOf(t), got = ls.filter(L => S.esc[L.id]).length;
    return `<button class="door" data-type="${t}" data-i="${i}" aria-label="${E.TYPES[t].name}: ${got} of ${ls.length} built ${ls.length === 1 ? 'level' : 'levels'} escaped"><div class="arch">${thumbSvg(ls[0], t)}<i class="shade"></i></div><span class="num">${got} of ${ls.length} escaped</span><b>${E.TYPES[t].name}</b><p>${E.TYPES[t].says}</p></button>`;
  }).join('');
  $('doorDots').innerHTML = E.TYPE_ORDER.map((t, i) => `<button data-i="${i}" aria-label="${E.TYPES[t].name}"></button>`).join('');
  door = Math.max(0, E.TYPE_ORDER.indexOf(S.type));
  requestAnimationFrame(() => { centreDoor(door, false); markDoor(); shapeDoors(); });
  markDoor();
}
// a doorway brought to the middle by a tap or key stays chosen while the row slides there (the scroll on the way passes others)
let aim = null, aimT = 0;
function centreDoor(i, smooth = true) {
  const d = $('doors').children[i]; if (!d) return;
  aim = i; clearTimeout(aimT); aimT = setTimeout(() => { aim = null; followScroll(); }, 900);
  const box = $('doors');
  box.scrollTo({ left: d.offsetLeft - (box.clientWidth - d.offsetWidth) / 2, behavior: smooth && !still() ? 'smooth' : 'auto' });
  door = i; markDoor();
}
// the doorways shrink and fade with their distance from the middle, frame by frame as the row moves, so a swipe has no jumps
let shapeQueued = false;
// on a wide screen all the doorways fit in a row and nothing slides: the chosen one stands forward
const rowFits = () => { const b = $('doors'); return b.scrollWidth <= b.clientWidth + 1; };
function shapeDoors() {
  shapeQueued = false;
  const box = $('doors'), c = box.scrollLeft + box.clientWidth / 2, fits = rowFits();
  // every place is read before anything is set: a read after a write makes the browser restyle and lay out again, once per doorway
  const offs = [...box.children].map(d => fits ? 0 : (d.offsetLeft + d.offsetWidth / 2 - c) / (d.offsetWidth + 16));   // -1 one place left .. +1 one place right
  for (const [i, d] of [...box.children].entries()) {
    const off = offs[i], k = fits ? (i === door ? 0 : .6) : Math.min(1, Math.abs(off));
    d.style.setProperty('--k', k.toFixed(4)); d.style.setProperty('--px', (Math.max(-1, Math.min(1, off)) * -18).toFixed(2));
    const dot = $('doorDots').children[i]; if (dot) dot.style.setProperty('--on', (1 - k).toFixed(4));
  }
}
const queueShape = () => { if (!shapeQueued) { shapeQueued = true; requestAnimationFrame(shapeDoors); } };
function markDoor() {
  [...$('doors').children].forEach((d, i) => { d.classList.toggle('side', i !== door); d.setAttribute('aria-current', i === door); });
  [...$('doorDots').children].forEach((d, i) => d.classList.toggle('on', i === door));
  $('doorPrev').disabled = door === 0; $('doorNext').disabled = door === E.TYPE_ORDER.length - 1;
  S.type = E.TYPE_ORDER[door];
  if (rowFits()) shapeDoors();
}
function nearestDoor() {
  const box = $('doors'), c = box.scrollLeft + box.clientWidth / 2;
  let best = door, bd = 1e9;
  [...box.children].forEach((d, i) => { const k = Math.abs(d.offsetLeft + d.offsetWidth / 2 - c); if (k < bd) { bd = k; best = i; } });
  return best;
}
// only while the main screen shows: hiding it resets the row's scroll, which must not choose a kind
const followScroll = () => { if ($('home').hidden || rowFits()) return; const best = nearestDoor(); if (best !== door) { door = best; markDoor(); } };
$('doors').addEventListener('scroll', () => {
  if ($('home').hidden) return;
  queueShape();
  if (aim !== null) { if (nearestDoor() === aim) { aim = null; clearTimeout(aimT); } return; }
  followScroll();
}, { passive: true });
// when the row comes to rest, the doorway in the middle is the one chosen, whatever moved it
$('doors').addEventListener('scrollend', () => { aim = null; clearTimeout(aimT); followScroll(); });
$('doors').addEventListener('click', e => {
  const d = e.target.closest('.door'); if (!d) return;
  if (+d.dataset.i === door) { SND.tap(); move('in', () => goLevels(d.dataset.type)); } else { SND.tap(); centreDoor(+d.dataset.i); }
});
$('doorPrev').onclick = () => { SND.tap(); centreDoor(Math.max(0, door - 1)); };
$('doorNext').onclick = () => { SND.tap(); centreDoor(Math.min(E.TYPE_ORDER.length - 1, door + 1)); };
$('doorDots').addEventListener('click', e => { const b = e.target.closest('button'); if (b) centreDoor(+b.dataset.i); });
$('enter').onclick = () => { SND.tap(); const t = E.TYPE_ORDER[door]; move('in', () => goLevels(t)); };

// one kind's levels, along a lantern path; the last stop says how many are still to come
// a level escaped has its lantern lit beside it (the words under it already say so: Best, or Escaped)
const LIT = '<span class="lit" aria-hidden="true"><svg viewBox="0 0 22 34" width="22" height="34"><path d="M11 0v5" stroke="#8a6a2a" stroke-width="2"/><path d="M5 6h12l-2 4H7z" fill="#8a6a2a"/><rect x="5" y="10" width="12" height="16" rx="2" fill="#ffd98a"/><path d="M5 10h12v16H5zM11 10v16" fill="none" stroke="#5a3e10" stroke-width="1.6"/><path d="M4 26h14l-2 4H6z" fill="#8a6a2a"/></svg></span>';
// fireflies behind the path: two in the empty side of each level's row (the other column), drifting inside that space,
// so never over a name or its words; on a screen wider than the path, a few more at the sides. Those scrolled out of
// sight are paused
let ffSeen = null;
function fireflies(type, w, n, xs, ys) {
  const bg = $('lvbg'); bg.className = $('path').className = '';
  bg.classList.add(type); $('path').classList.add('path', type);
  let seed = 7; const rnd = (a, b) => { seed = (seed * 9301 + 49297) % 233280; return a + seed / 233280 * (b - a); };
  const one = (x, y, hw, hh) => `<i class="ff" style="left:${x.toFixed(0)}px;top:${y.toFixed(0)}px;--t:${rnd(16, 28).toFixed(1)}s;--d:-${rnd(0, 20).toFixed(1)}s;--o:${rnd(.6, 1).toFixed(2)};--g:${rnd(2.5, 5).toFixed(1)}s;--e:-${rnd(0, 4).toFixed(1)}s;--ax:${rnd(-hw, hw).toFixed(0)}px;--ay:${rnd(-hh, hh).toFixed(0)}px;--bx:${rnd(-hw, hw).toFixed(0)}px;--by:${rnd(-hh, hh).toFixed(0)}px"></i>`;
  // the free side of a row: across, between the level's own words (75 px either side of it) and the screen's edge;
  // down, from the bottom of the words of the level above to the top of the level below, as drawn (a long name or lock line takes two lines)
  const P = $('path').getBoundingClientRect(), nodes = [...$('path').querySelectorAll('.node')], edge = (el, k) => el.getBoundingClientRect()[k] - P.top;
  const bottomOf = n => Math.max(...[...n.children].map(c => edge(c, 'bottom')));
  const topOf = n => Math.min(edge(n, 'top'), ...[...n.children].map(c => edge(c, 'top')));   // its number sits above its window
  let f = '';
  for (let i = 0; i < n; i++) {
    const c = w - xs(i), room = Math.abs(c - xs(i)) - 75 - 16, hw = Math.max(0, Math.min(46, room - 11));
    const top = (i ? bottomOf(nodes[i - 1]) : 0) + 14, bot = (i + 1 < n ? topOf(nodes[i + 1]) : ys(i) + 200) - 14, fly = 18, gap = bot - top - 2 * (fly + 11);
    if (room < 22 || gap < 0) continue;
    // four to a row (fewer where it is short), spread down the free side, each drifting a little way inside it
    const k4 = Math.max(1, Math.min(4, Math.floor(gap / 40) + 1));
    for (let k = 0; k < k4; k++) f += one(c + (k % 2 ? 1 : -1) * hw / 3, top + fly + 11 + (k4 > 1 ? k * gap / (k4 - 1) : gap / 2), hw * .6, fly);
  }
  $('path').insertAdjacentHTML('afterbegin', f);   // first, so the path's line and the levels are drawn over them
  // wide screens: the sides, outside the path's column
  const side = ($('levels').clientWidth - w) / 2; let g = '';
  if (side >= 70) for (let k = 0; k < 6; k++) { const left = k % 2 === 0, x = left ? rnd(20, side - 30) : side + w + rnd(30, side - 20); g += one(x, rnd(80, ($('levels').clientHeight || 600) - 80), 24, 40); }
  bg.innerHTML = g;
  if (ffSeen) ffSeen.disconnect();
  if ('IntersectionObserver' in window) { ffSeen = new IntersectionObserver(es => { for (const e of es) e.target.classList.toggle('off', !e.isIntersecting); }, { root: $('pathwrap') }); for (const el of $('path').querySelectorAll('.ff')) ffSeen.observe(el); }
}
const STEP_Y = 220;
function goLevels(type) {
  S.type = type; show('levels');
  const ls = E.levelsOf(type), got = ls.filter(L => S.esc[L.id]).length;
  setTitle(E.TYPES[type].name.toUpperCase(), `${got} of ${ls.length} escaped`);
  const now = ls.find(L => unlocked(L) && !S.esc[L.id]);
  const nodes = ls.map(L => {
    const open = unlocked(L), b = S.best[L.id], r = S.runs[L.id];
    const cls = !open ? 'lock' : S.esc[L.id] ? 'done' : L === now ? 'now' : '';
    const keep = n => n.replace(/ (\S+)$/, '\u00a0$1');   // no lone last word: "The Clockmaker's / Shop" cannot happen
    const line = !open ? `Escape ${keep(prevOf(L).name)} first` : b ? `Best ${E.fmtTime(b.t)} \u00b7 ${b.h ? plural(b.h, 'hint') : 'no hints'}` : S.esc[L.id] ? 'Escaped' : r && !r.escaped && (r.elapsed || Object.keys(r.done).length) ? `In progress \u00b7 ${E.fmtTime(r.elapsed)}` : 'Next to escape';
    return { html: `<button class="node ${cls}" data-level="${L.id}" ${open ? '' : 'disabled'}>${S.esc[L.id] ? LIT : ''}<span class="win">${thumbSvg(L, L.id)}</span><span class="n">${L.n}</span><b>${keep(L.name)}</b><span class="s">${line}</span></button>` };
  });
  if (ls.length < E.PLANNED) nodes.push({ html: `<div class="node soon" aria-label="More levels coming later: ${ls.length} of ${E.PLANNED} built so far"><span class="win"></span><span class="n">${ls.length + 1}</span><b>Coming later</b><span class="s">${ls.length} of ${E.PLANNED} built so far</span></div>` });
  const w = Math.min(412, $('levels').clientWidth || 412), xs = i => (i % 2 ? .68 : .32) * w, ys = i => 24 + i * STEP_Y, h = ys(nodes.length - 1) + 200;
  // the path runs from under one stop's words to the top of the next window
  let d = '';
  for (let i = 1; i < nodes.length; i++) { const y0 = ys(i - 1) + 172, y1 = ys(i) - 8; d += `M${xs(i - 1)} ${y0} C ${xs(i - 1)} ${y0 + 40}, ${xs(i)} ${y1 - 40}, ${xs(i)} ${y1}`; }
  $('path').style.height = h + 'px';
  $('path').innerHTML = `<svg viewBox="0 0 ${w} ${h}" style="height:${h}px" aria-hidden="true"><path d="${d}" fill="none" stroke="#ffcf7a" stroke-opacity=".38" stroke-width="4" stroke-dasharray="2 12" stroke-linecap="round"/></svg>`
    + nodes.map((n, i) => n.html.replace(/^<(button|div) class="node/, `<$1 style="left:${xs(i)}px;top:${ys(i)}px" class="node`)).join('');
  fireflies(type, w, nodes.length, xs, ys);
  const nowEl = now && $('path').querySelector(`[data-level="${now.id}"]`);
  $('pathwrap').scrollTop = nowEl ? Math.max(0, nowEl.offsetTop - 120) : 0;
}
$('path').addEventListener('click', e => { const b = e.target.closest('[data-level]'); if (b && !b.disabled) { SND.tap(); goPlay(b.dataset.level); } });

function goPlay(id) {
  S.cur = id; const L = LV();
  if (S.runs[id] && S.runs[id].escaped) S.runs[id] = E.freshRun(L);
  const run = RUN();
  $('backdrop').innerHTML = thumbSvg(L, 'bd');
  show('play');
  beam = { x: 180, y: 300 };
  drawAll();
  if (!run.elapsed && !Object.keys(run.done).length) cap(L.intro, 3400);
  startClock();
}

// ---------- playing ----------
let beam = { x: 180, y: 300 };
const isWall = v => LV().walls.includes(v);
let tuneAt = null;   // the music box's tune plays as you come to look through its glass, not again while you stay
function drawScene() {
  const L = LV(), run = RUN();
  const here = L.id + ':' + run.view; if (L.tune && run.view === 'comb' && tuneAt !== here) SND.tune(L.tune); tuneAt = here;
  const m = sceneMarkup(L, run, run.view);
  $('scene').innerHTML = m.s; $('leaf').innerHTML = m.leaf || ''; $('leaf').toggleAttribute('hidden', !m.leaf); $('night').innerHTML = m.night; $('warm').innerHTML = m.glow; $('tint').innerHTML = m.tint || ''; $('tint').toggleAttribute('hidden', !m.tint);
  $('night').toggleAttribute('hidden', !m.night); $('warm').toggleAttribute('hidden', !m.glow);   // no layers, and no blending, in a lit room (an svg has no .hidden)
  $('scene').setAttribute('aria-label', L.views[run.view].name);
  // in the dark with a light, a finger drags the light: the browser must not take the drag as a scroll
  $('scene').classList.toggle('beam', E.isDark(L, run, run.view) && lightR(L, run) > 0);
  $('zoomOut').hidden = isWall(run.view);
  fitScene();
  const wi = L.walls.indexOf(run.view), wall = E.route(L, run.view).wall;
  $('turnL').disabled = $('turnR').disabled = wi < 0;
  $('viewName').textContent = L.views[run.view].name;
  $('dots').innerHTML = L.walls.map(w => `<i class="${w === wall ? 'on' : ''}"></i>`).join('');
}
const SLOTS = 4;
function drawShelf(pop) {
  const L = LV(), run = RUN();
  let h = '';
  for (let i = 0; i < SLOTS; i++) {
    const it = run.items[i];
    h += it ? `<button class="slot${run.held === it ? ' held' : ''}${it === pop ? ' pop' : ''}" data-item="${it}" aria-pressed="${run.held === it}" aria-label="${L.items[it].name}${run.held === it ? ', held' : ''}">${Art.icon(it)}</button>` : '<div class="slot" aria-hidden="true"></div>';
  }
  $('inv').innerHTML = h;
}
function drawTop() {
  const L = LV(), run = RUN();
  setTitle(L.name.toUpperCase(), `${E.TYPES[L.type].name} \u00b7 ${L.n}`);
  $('clock').textContent = E.fmtTime(run.elapsed);
  $('hintN').textContent = run.hintsUsed ? ` \u00b7 ${run.hintsUsed}` : '';
  $('hintBtn').setAttribute('aria-label', `Hint (${plural(run.hintsUsed, 'hint')} opened so far)`);
}
function drawAll(pop) { drawScene(); drawShelf(pop); drawTop(); }

// an animation that never holds the game up: a background tab may slow it to a crawl
const anim = (el, kf, o) => Promise.race([el.animate(kf, o).finished.catch(() => {}), new Promise(r => setTimeout(r, o.duration + 120))]);

// ---------- an item seen going where it is used, and coming off the room onto the shelf ----------
// A copy of the item's own drawing flies between its place on the shelf and the thing in the room, grows or shrinks to
// the size it is drawn there, and does what it does: a key goes in and turns, a rag wipes, scissors snip, a needle pokes.
// Only then does the room show what changed. With reduced motion (or the tests' fast mode) the room just changes.
const ACTS = {
  turn: [[0, ''], [.45, ' scale(.8)'], [1, ' scale(.8) rotate(90deg)'], 460],
  place: [[0, ' translateY(-10px)'], [.6, ' translateY(3px) scale(.96)'], [1, ''], 260],
  wipe: [[0, ''], [.2, ' translateX(-16px) rotate(-10deg)'], [.45, ' translateX(16px) rotate(10deg)'], [.7, ' translateX(-12px) rotate(-6deg)'], [1, ''], 600],
  cut: [[0, ''], [.3, ' rotate(-16deg)'], [.55, ' rotate(6deg)'], [.8, ' rotate(-16deg)'], [1, ''], 400],
  poke: [[0, ''], [.5, ' translate(8px,-8px) scale(.82)'], [1, ''], 320],
  pour: [[0, ''], [.3, ' rotate(-55deg)'], [.8, ' rotate(-55deg)'], [1, ''], 680],
  hook: [[0, ''], [.4, ' translateY(-22px) rotate(-24deg)'], [.7, ' translateY(12px)'], [1, ''], 480],
  hold: [[0, ''], [.5, ' scale(1.08)'], [1, ''], 460],
};
// where a key's tip is in its drawing (48 units): the keys are drawn bow to the left, the bit to the right, tilted up
const KEY_TIP = [.84, .4];
const actOf = (it, act) => act || (/key/i.test(it) ? 'turn' : 'place');
function spotBox(L, run, sp) {
  const [x, y, w, h] = E.spotHit(L, run, sp), m = $('scene').getScreenCTM(), a = new DOMPoint(x, y).matrixTransform(m), b = new DOMPoint(x + w, y + h).matrixTransform(m);
  return { x: a.x, y: a.y, w: b.x - a.x, h: b.y - a.y };
}
const slotOf = it => document.querySelector(`#inv .slot[data-item="${it}"]`);
function flyer(it, x, y, w) {
  const f = document.createElement('div'); f.className = 'flyer'; f.innerHTML = Art.icon(it);
  Object.assign(f.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: w + 'px' }); document.body.append(f); return f;
}
// the size an item is drawn at over a thing in the room: about as big as the thing, within reason
const drawnSize = (b, k = 1) => Math.max(36, Math.min(104, Math.min(b.w, b.h) * .9 * k));
// fly from the shelf to the thing and act there; returns how to finish once the room has changed
// to: where it comes to rest instead, on screen, {x, y, w} (its middle and size)
async function useFx(it, sp, act, keep, to) {
  const slot = slotOf(it); if (still() || !slot) return null;
  const L = LV(), run = RUN(), s = slot.getBoundingClientRect(), w0 = s.width * .76, x0 = s.left + (s.width - w0) / 2, y0 = s.top + (s.height - w0) / 2;
  const how = actOf(it, act), [ox, oy] = how === 'turn' ? (it === 'doorKey' ? [.84, .6] : KEY_TIP) : [.5, .5];   // the inn's key leans the other way   // a key is held by its tip at the hole, and turns about it
  const b = to ? { x: to.x - to.w / 2, y: to.y - to.w / 2, w: to.w, h: to.w } : spotBox(L, run, sp), w1 = to ? to.w : drawnSize(b, how === 'turn' ? 1.35 : 1), k = w1 / w0, dx = b.x + b.w / 2 - (x0 + w0 * ox), dy = b.y + b.h / 2 - (y0 + w0 * oy);
  const f = flyer(it, x0, y0, w0), icon = slot.querySelector('svg'); if (icon) icon.style.visibility = 'hidden'; if (!keep) slot.classList.remove('held');   // the hand is empty as the thing goes
  f.style.transformOrigin = `${ox * 100}% ${oy * 100}%`;
  const at = `translate(${dx}px,${dy}px) scale(${k})`;
  await anim(f, [{ transform: 'none' }, { transform: `translate(${dx * .55}px,${dy * .55 - 46}px) scale(${(1 + k) / 2 * 1.06})`, offset: .55 }, { transform: at }], { duration: 360, easing: 'cubic-bezier(.3,.6,.4,1)', fill: 'forwards' });
  const a = ACTS[how] || ACTS.place, d = a.at(-1);
  await anim(f, a.slice(0, -1).map(([o, t]) => ({ offset: o, transform: at + t })), { duration: d, easing: 'ease-in-out', fill: 'forwards' });
  return async () => {
    if (keep) { f.style.transformOrigin = ''; const s2 = (slotOf(it) || slot).getBoundingClientRect(); await anim(f, [{ transform: at }, { transform: `translate(${s2.left + (s2.width - w0) / 2 - x0}px,${s2.top + (s2.height - w0) / 2 - y0}px)` }], { duration: 380, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' }); }
    else await anim(f, [{ opacity: 1 }, { opacity: 0 }], { duration: 240, fill: 'forwards' });
    f.remove(); const i2 = slotOf(it)?.querySelector('svg'); if (i2) i2.style.visibility = '';
  };
}
// from the thing in the room onto the shelf, at the size it was drawn there
async function takeFx(it, b) {
  const slot = slotOf(it); if (!slot) return;
  if (still()) { slot.classList.add('pop'); return; }
  const s = slot.getBoundingClientRect(), w0 = s.width * .76, x0 = s.left + (s.width - w0) / 2, y0 = s.top + (s.height - w0) / 2, w1 = drawnSize(b);
  const icon = slot.querySelector('svg'); if (icon) icon.style.visibility = 'hidden';
  const f = flyer(it, x0, y0, w0), from = `translate(${b.x + b.w / 2 - (x0 + w0 / 2)}px,${b.y + b.h / 2 - (y0 + w0 / 2)}px) scale(${w1 / w0})`;
  await anim(f, [{ transform: from }, { transform: from + ' translateY(-14px) scale(1.08)', offset: .25 }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' });
  f.remove(); if (icon) icon.style.visibility = ''; slot.classList.add('pop');
}
// a copy of the room as it is now, laid over it, to fade or slide away while the room under it is drawn anew; laid after
// the room, so every url() still finds the room's own patterns and masks
function overOld() { const g = $('stage').cloneNode(true); g.removeAttribute('id'); g.className = 'ghost'; g.setAttribute('aria-hidden', 'true'); $('stage').after(g); return g; }
async function moveTo(view, dir, from, keepCap) {
  const run = RUN(), sc = $('stage');   // the room moves with its darkness and light
  if (!keepCap) $('cap').classList.remove('on');   // a caption about where you were goes; one still true where you go stays
  if (still()) { run.view = view; drawScene(); save(); return; }
  if (dir === 'in' || dir === 'out') {
    const [x, y] = from || [VW / 2, VH / 2], o = `${(x - vb[0]) / vb[2] * 100}% ${(y - vb[1]) / vb[3] * 100}%`;
    // as a turn: the new view is drawn first, never smaller than the screen, and the old one grows (in) or shrinks (out)
    // and fades over it, so no frame shows anything empty or dark around or between them
    const ghost = overOld(); ghost.style.transformOrigin = o; sc.style.transformOrigin = o;
    run.view = view; drawScene(); save();
    try {
      await Promise.all([
        anim(ghost, dir === 'in' ? [{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(2.2)', opacity: 0 }] : [{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(.7)', opacity: 0 }], { duration: 420, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'forwards' }),
        anim(sc, dir === 'in' ? [{ transform: 'scale(1.25)' }, { transform: 'scale(1)' }] : [{ transform: 'scale(1.3)' }, { transform: 'scale(1)' }], { duration: 420, easing: 'cubic-bezier(.2,.6,.4,1)' })]);
    } finally { ghost.remove(); }
  } else {
    const d = dir === 'right' ? -1 : 1;
    // a turn never shows anything empty or dark: the next wall is drawn first, under the old one, and the old one
    // slides off and fades over it while the new one drifts in, a little larger than the screen so its edges never show.
    // The old wall is a copy laid after the room, so the room's own patterns and masks are the ones every url() finds.
    const ghost = overOld();
    run.view = view; drawScene(); save();
    try {
      await Promise.all([
        anim(ghost, [{ transform: 'translateX(0)', opacity: 1 }, { transform: `translateX(${d * 16}%)`, opacity: 0 }], { duration: 300, easing: 'ease-in-out', fill: 'forwards' }),
        anim(sc, [{ transform: `translateX(${-d * 4}%) scale(1.1)` }, { transform: 'translateX(0) scale(1)' }], { duration: 300, easing: 'ease-out' })]);
    } finally { ghost.remove(); }
  }
}
let busy = false;
async function turn(d) {
  const L = LV(), run = RUN(), i = L.walls.indexOf(run.view);
  if (i < 0 || busy || paused) return;
  busy = true; SND.tap();
  await moveTo(L.walls[(i + d + L.walls.length) % L.walls.length], d > 0 ? 'right' : 'left');
  busy = false;
}
let opened = null;   // a lock just opened in this close-up: what it said, to say again on the wall when stepping back
async function zoomOut() {
  const L = LV(), run = RUN(), up = L.views[run.view].up;
  if (!up || busy) return;
  const said = opened && opened.view === run.view && opened.n === capN ? opened.text : null; opened = null;
  busy = true; SND.tap();
  await moveTo(up, 'out', null, !!said);
  busy = false;
  if (said) cap(said, 2400);   // what the lock said stays on through the step back, and a while on the wall
}

// the light covers a spot if the spot comes near enough its middle
function beamCovers(L, run, sp) {
  const [x, y, w, h] = E.spotHit(L, run, sp);
  const cx = Math.max(x, Math.min(beam.x, x + w)), cy = Math.max(y, Math.min(beam.y, y + h));
  return Math.hypot(cx - beam.x, cy - beam.y) < lightR(L, run) * .8;
}
async function tapSpot(id) {
  const L = LV(), run = RUN(), sp = E.spot(L, id);
  if (busy || paused || run.escaped) return;
  const dark = E.isDark(L, run, sp.view);
  const lit = !dark || (lightR(L, run) > 0 && beamCovers(L, run, sp));
  const r = E.tap(L, run, id, { lit });
  const [x, y, w, h] = E.spotHit(L, run, sp), mid = [x + w / 2, y + h / 2];
  switch (r.kind) {
    case 'go': {
      busy = true; SND.tap(); await moveTo(r.go, 'in', mid); busy = false;
      await settleHere();
      // wheels have no wrong answer to give: the first time you meet a set of them, the game says how they work, once
      { const d = L.steps.find(x => x.kind === 'solve' && x.view === run.view && x.pz && x.pz.type === 'dial');
        if (d && !run.done[d.id] && !S.dialSeen) { S.dialSeen = true; save(); cap('Turn the wheels. When they are right, it opens by itself', 4200); } }
      return;
    }
    case 'take': { const b = spotBox(L, run, sp); SND.take(); drawAll(); cap(r.text); busy = true; await takeFx(r.step.item, b); busy = false; break; }
    case 'open': case 'use': {
      let fin = null; if (r.kind === 'use' && r.step.item) { busy = true; fin = await useFx(r.step.item, sp, r.step.act, r.step.keep); }
      SND.open(); drawAll(); busy = false; if (fin) fin();
      // a use that lets you see something takes you close: the clue is in the picture, the caption only repeats it
      if (r.step.show) { busy = true; await moveTo(r.step.show, 'in', mid); busy = false; cap(r.text); save(); return; }
      cap(r.text); break;
    }
    case 'escape': {
      // a ring hooked on comes to rest where, and as big as, it then stays on the hatch
      const ea = Scenes.exitAt(L), m = ea && $('scene').getScreenCTM(), to = ea && { x: new DOMPoint(ea[0], ea[1]).matrixTransform(m).x, y: new DOMPoint(ea[0], ea[1]).matrixTransform(m).y, w: ea[2] * m.a };
      busy = true; const fin = r.step.item ? await useFx(r.step.item, sp, r.step.act, false, to) : null;
      SND.open(); $('cap').classList.remove('on');   // the name of the key you held is no longer true; its own words come once it is open
      // you see the way out open: the door (lid, hatch) you unlocked opens, the key still turned in its lock on it,
      // and stays a moment before the celebration (700 ms after escaped()) comes up over it
      if (still()) { if (fin) fin(); drawAll(); }
      else {
        await wait(250); drawAll(); if (fin) fin();
        // the door you unlocked turns on its hinge as one piece, its lock and key on it, and stays where it stops: the same
        // layer the room keeps while the way stands open
        const p0 = leafPose(0), p1 = leafPose(1);
        if (!$('leaf').hasAttribute('hidden')) await anim($('leaf'), [{ transform: p0.transform, clipPath: p0.clip }, { transform: p1.transform, clipPath: p1.clip }], { duration: 620, easing: 'cubic-bezier(.35,.1,.3,1)' });
        await wait(300);
      }
      if (r.text) cap(r.text);   // "Cool night air. You're out": said once the way stands open
      // the music box: the lid is up and its figure rises and turns once to the tune before the celebration comes over it (a tap
      // skips it; with reduced motion a short pause). The clock stopped as the key turned (run.escaped), so the time is not longer
      if (L.tune && !fast) { SND.tune(L.tune, [.3], .45); await waitOrTap(still() ? 700 : 2700); }
      busy = false; escaped(); break;
    }
    case 'wrong': SND.wrong(); shake(); cap(r.text); break;
    case 'locked': SND.wrong(); cap(r.text); break;
    case 'none': if (dark) cap('Too dark to see. Bring the light closer', 1800); break;
    default: SND.tap(); cap(r.text);
  }
  save();
}
// a press on a lock in a close-up
async function pressLock(key, dir = 1) {
  const L = LV(), run = RUN(), s = L.steps.find(x => x.kind === 'solve' && x.view === run.view);
  if (!s || busy || paused || run.done[s.id]) return;
  const r = E.press(L, run, s.id, s.pz.type === 'dial' || s.pz.type === 'switches' || s.pz.type === 'grid' ? +key : key, dir);
  SND.click();
  drawScene();
  if (r.wrong) { SND.wrong(); shake(); cap(s.pz.type === 'keypad' ? 'Not that number' : 'Wrong order. From the start', 1800); }
  // the answer is set before its clue is found: the lock waits for the clue (the player chose this over lucky guesses)
  if (r.early) { SND.wrong(); cap(s.pz.type === 'keypad' || s.pz.type === 'order' ? 'It won\u2019t open yet. Find its clue first' : 'Nothing gives yet. Find its clue first', 2200); }
  if (r.solved) await lockOpened(L, run, s, r);
  save();
}
async function lockOpened(L, run, s, r) {
  SND.solve(); cap(r.text); save(); drawAll();
  // in the dark, the light glides to what the lock opened, so you see it come out
  const shown = L.spots.find(sp => sp.view === s.view && sp.showAfter === s.id && sp.glint);
  if (shown && beamOn()) { beamAim = [...shown.glint]; if (still()) { setBeam(...beamAim); beamAim = null; } else if (!aimRaf) aimRaf = requestAnimationFrame(stepBeam); }
  // a lock that opened something to take stays open in front of you. Otherwise it steps back to its wall after a
  // moment; taps in that moment still count (Step back goes at once), and if something else was said meanwhile, it stays
  if (!L.spots.some(sp => sp.view === s.view && sp.showAfter === s.id)) {
    const n = capN; opened = { view: s.view, text: r.text, n };
    await wait(700);
    if (RUN() === run && run.view === s.view && opened && opened.n === n && capN === n && !paused) await zoomOut();
    drawAll();
  }
  save();
}
// in a lock's close-up whose wheels were left at its answer before the clue was found: once the clue is found, it opens
async function settleHere() {
  const L = LV(), run = RUN(), s = L.steps.find(x => x.kind === 'solve' && x.view === run.view), o = s && E.settle(L, run, s.id);
  if (o) await lockOpened(L, run, s, o);
}
// a tap on the shelf: hold it; tap it again to look; tap another to put them together
function tapItem(it) {
  const L = LV(), run = RUN(), was = run.held;
  if (paused) return;
  if (run.held && run.held !== it) {
    const r = E.combine(L, run, run.held, it);
    // no match: you simply hold the other thing instead
    if (r.ok) { SND.solve(); drawAll(r.step.make); cap(r.text); setTimeout(settleHere, 900); }
    else { SND.tap(); run.held = it; drawAll(); cap(r.later ? r.text : L.items[it].name); }   // a pair that belongs together, but not yet, says why; else the caption names what you now hold
    save(); return;
  }
  if (run.held === it) { openInspect(it); return; }
  run.held = it; SND.tap(); drawAll(); save();
  if (it !== was) cap(L.items[it].name);   // the caption never names something you no longer hold
}
function openInspect(it) {
  const L = LV(), item = L.items[it];
  $('iTitle').textContent = item.name;
  $('iPic').innerHTML = Art.icon(it) + (item.shows ? `<p>${typeof item.shows === 'string' ? item.shows.split('').join(' ') : item.shows.join(' ')}</p>` : '');
  $('inspect').hidden = false; $('iKeep').focus();
}
$('iDrop').onclick = () => { RUN().held = null; $('inspect').hidden = true; drawAll(); save(); };
$('iKeep').onclick = () => { $('inspect').hidden = true; };
$('inspect').onclick = e => { if (e.target.id === 'inspect') $('inspect').hidden = true; };

// the light follows the pointer (a little above a finger, so the finger doesn't hide it)
let beamT = 0;
// where a finger points in the picture. On a touch screen the light sits a little above the finger, so the finger
// doesn't hide it; near the bottom of the room it comes down to the finger, so the bottom can be lit too
function toView(e) {
  const sc = $('scene'), m = sc.getScreenCTM(); if (!m) return null;
  const v = $('view').getBoundingClientRect(), lift = e.pointerType === 'touch' ? 50 * Math.max(0, Math.min(1, (v.bottom - e.clientY) / 120)) : 0;
  const p = new DOMPoint(e.clientX, e.clientY - lift).matrixTransform(m.inverse());
  // and the light stays on the part of the picture that is on screen
  const a = new DOMPoint(v.left, v.top).matrixTransform(m.inverse()), b = new DOMPoint(v.right, v.bottom).matrixTransform(m.inverse());
  return [Math.max(a.x, Math.min(b.x, p.x)), Math.max(a.y, Math.min(b.y, p.y))];
}
// the light goes where the finger is: it glides there if the finger lands away from it, then follows the finger
// directly; one move a frame however many the finger sends
let beamAim = null, aimRaf = 0, drag = null;
const beamOn = () => { const L = LV(), run = RUN(); return S.screen === 'play' && lightR(L, run) > 0 && E.isDark(L, run, run.view); };
function moveBeam(e) {
  if (!beamOn()) return;
  const p = toView(e); if (!p) return;
  beamAim = p;
  if (still()) { setBeam(...beamAim); return; }
  if (!aimRaf) aimRaf = requestAnimationFrame(stepBeam);
}
function stepBeam() {
  aimRaf = 0; if (!beamAim) return;
  const dx = beamAim[0] - beam.x, dy = beamAim[1] - beam.y, d = Math.hypot(dx, dy);
  if (d < 24) { setBeam(...beamAim); beamAim = null; return; }
  setBeam(beam.x + dx * .4, beam.y + dy * .4); aimRaf = requestAnimationFrame(stepBeam);
}
// a tap acts where the finger is: the light gets there first
const beamThere = () => { if (beamAim) { cancelAnimationFrame(aimRaf); aimRaf = 0; setBeam(...beamAim); beamAim = null; } };
function setBeam(x, y) {
  beam = { x: Math.max(0, Math.min(VW, x)), y: Math.max(0, Math.min(VH, y)) };
  const c = $('bIn'); if (c && $('scene').querySelector('[mask="url(#mReveal)"]')) { c.setAttribute('cx', beam.x); c.setAttribute('cy', beam.y); }   // marks only the light shows, inside the room's picture
  placeBeam();
  // marks that only show in the light are found by holding it on them
  const L = LV(), run = RUN();
  clearTimeout(beamT);
  const s = L.steps.find(x => x.beam && !run.done[x.id] && (!x.lamp || run.held === x.lamp) && E.spot(L, x.spot).view === run.view && E.ready(L, run, x) && beamCovers(L, run, E.spot(L, x.spot)));
  if (s) beamT = setTimeout(() => { if (lightR(L, RUN())) tapSpot(s.spot); }, fast ? 0 : 650);
}
$('scene').addEventListener('pointerdown', e => {
  tappedUp = false;
  if (!beamOn()) { drag = null; return; }
  if (drag && e.pointerId !== drag.id) return;   // a second finger (a thumb resting on the glass) does not take the light
  // a drag never becomes a tap (a finger's moves come here wherever it goes: touch keeps to where it went down)
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false };
  moveBeam(e);
});
window.addEventListener('pointermove', e => {
  if (e.pointerType === 'touch' || drag || S.screen !== 'play' || $('scene').contains(e.target)) return;
  moveBeam(e);   // the header and the shelf cover the top and bottom of the room: over them, the mouse still steers the light
});
$('scene').addEventListener('pointermove', e => {
  if (drag && e.pointerId === drag.id && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 12) drag.moved = true;
  if (drag ? e.pointerId === drag.id : e.pointerType !== 'touch') moveBeam(e);   // only the finger holding the light moves it
});
// a wheel turns by a tap on the symbol wanted, or by a swipe: up brings the one below into the window, down the one above
let swipe = null;
$('scene').addEventListener('pointerdown', e => { const k = e.target.closest('.pzk[data-pz]'); swipe = k && /^Wheel/.test(k.getAttribute('aria-label')) ? { k: k.dataset.pz, y: e.clientY, used: false } : null; });
$('scene').addEventListener('pointermove', e => {
  if (!swipe) return; const dy = e.clientY - swipe.y;
  if (Math.abs(dy) > 22) { swipe.used = true; swipe.y = e.clientY; pressLock(swipe.k, dy < 0 ? 1 : -1); }
});
function sceneTap(t) {
  if (swipe && swipe.used) { swipe = null; return; }
  swipe = null;
  const k = t.closest('[data-pz]'); if (k) { pressLock(k.dataset.pz, +(t.closest('[data-dir]')?.dataset.dir || 1)); return; }
  const sp = t.closest('[data-spot]'); if (sp) tapSpot(sp.dataset.spot);
}
// in the dark a finger taps as it lifts: after a quick flick of the light the browser takes the next tap for one that
// stops a fling and sends no click. A drag lets go of the light and does nothing else
let tappedUp = false;   // the click that follows a finger lifted is that same finger: already done
$('scene').addEventListener('pointerup', e => {
  if (!drag || e.pointerId !== drag.id) return;
  const d = drag; drag = null;
  tappedUp = true; if (d.moved) return;
  beamThere(); sceneTap(e.target);
});
$('scene').addEventListener('pointercancel', () => { drag = null; });
$('scene').addEventListener('click', e => {
  if (tappedUp) { tappedUp = false; return; }   // done as the finger lifted
  sceneTap(e.target);
});
$('inv').addEventListener('click', e => { const b = e.target.closest('[data-item]'); if (b) tapItem(b.dataset.item); });
$('turnL').onclick = () => turn(-1);
$('turnR').onclick = () => turn(1);
$('zoomOut').onclick = zoomOut;

// ---------- hints: a note that unfolds, one fold at a time ----------
const FOLDS = ['Nudge', 'Where to look', 'The answer'];
function drawHints() {
  const L = LV(), run = RUN(), h = E.hint(L, run);
  if (!h) { $('tiers').innerHTML = '<div class="fold">Nothing left to find.</div>'; $('hNote').textContent = ''; return; }
  $('tiers').innerHTML = FOLDS.map((name, i) => i < h.shown ? `<div class="fold"><b>${name}</b>${h.texts[i]}</div>`
    : `<div class="fold shut">${name}<button ${i === h.shown ? 'id="hShow"' : 'disabled'}>Unfold</button></div>`).join('');
  $('hNote').textContent = `Folds opened in this level: ${run.hintsUsed}`;
  const b = $('hShow');
  if (b) b.onclick = () => { E.revealHint(L, run); S.hints[L.id] = (S.hints[L.id] || 0) + 1; SND.fold(); drawHints(); drawTop(); save(); ($('hShow') || $('hintX')).focus(); };
}
function openHints() { if (S.screen !== 'play' || RUN().escaped || paused) return; drawHints(); $('hints').hidden = false; stopClock(); ($('hShow') || $('hintX')).focus(); }
function closeHints() { $('hints').hidden = true; startClock(); }
$('hintBtn').onclick = openHints;
$('hintX').onclick = closeHints;
$('hints').onclick = e => { if (e.target.id === 'hints') closeHints(); };

// ---------- the clock: runs only while the level is on screen and being played ----------
let tick = 0, paused = false;
const clockShouldRun = () => S.screen === 'play' && !paused && !RUN().escaped && !document.hidden && !$('menu').open && $('hints').hidden;
function startClock() {
  stopClock();
  if (!clockShouldRun()) return;
  tick = setInterval(() => { if (!clockShouldRun()) return stopClock(); RUN().elapsed++; $('clock').textContent = E.fmtTime(RUN().elapsed); if (RUN().elapsed % 5 === 0) save(); }, 1000);
}
function stopClock() { clearInterval(tick); tick = 0; }
function setPause(p) { paused = p; $('pauseCover').hidden = !p; if (p) { stopClock(); save(); $('resume').focus(); } else startClock(); }
$('pauseBtn').onclick = () => setPause(true);
$('resume').onclick = () => setPause(false);
document.addEventListener('visibilitychange', () => { document.body.classList.toggle('away', document.hidden); if (document.hidden) { stopClock(); save(); } else startClock(); });

// ---------- escaped ----------
function escaped() {
  const L = LV(), run = RUN();
  stopClock();
  S.esc[L.id] = (S.esc[L.id] || 0) + 1;
  const b = S.best[L.id], isBest = !b || run.elapsed < b.t;
  if (isBest) S.best[L.id] = { t: run.elapsed, h: run.hintsUsed };
  save();
  const nx = E.nextLevel(L), left = E.levelsOf(L.type).length - E.levelsOf(L.type).filter(x => S.esc[x.id]).length;
  setTimeout(() => celebrate(L, run, b, isBest).then(() => {
    $('dLine').textContent = `${E.fmtTime(run.elapsed)} \u00b7 ${run.hintsUsed === 0 ? 'no hints' : plural(run.hintsUsed, 'hint')}`;
    $('dMore').textContent = nx ? `Next: ${nx.name}` : `That was the last ${E.TYPES[L.type].name} level built so far${left ? '' : ', and you have escaped them all'}. More are coming.`;
    $('dNext').textContent = nx ? 'Next level' : 'Other kinds';
    $('done').hidden = false; $('dNext').focus();
  }), fast ? 0 : 700);
}

// ---------- the escape celebration ----------
// Full screen: rays in the colour of the kind, gold keys falling, the title on one line, the time counting up,
// then hints and best time. A tap while the time counts speeds it up (never skips it); once it has shown for a
// moment, a tap closes it and the card with the way on takes over.
const CEL_COL = { rooms: '#c9a0ff', boxes: '#ffc83a', dark: '#7ad8ff' };
const CEL_ART = '<svg viewBox="0 0 100 100"><defs><linearGradient id="celK" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff6c0"/><stop offset=".5" stop-color="#f2c14a"/><stop offset="1" stop-color="#a8680e"/></linearGradient></defs>'
  + '<g transform="rotate(-35 50 50)"><circle cx="30" cy="50" r="17" fill="none" stroke="url(#celK)" stroke-width="9"/><rect x="45" y="45" width="44" height="10" rx="3" fill="url(#celK)"/><rect x="72" y="53" width="7" height="13" rx="1.5" fill="url(#celK)"/><rect x="82" y="53" width="6" height="10" rx="1.5" fill="url(#celK)"/><circle cx="30" cy="50" r="17" fill="none" stroke="#7a4a08" stroke-width="1.5" opacity=".5"/></g></svg>';
// the phone's status bar takes the colour of what fills the top of the screen, so the celebration has no seam above it
const statusBar = c => { const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = c; };
const PAGE_BAR = document.querySelector('meta[name=theme-color]')?.content || '#120b1a';
// with a popup, the pause cover or the Menu open, the top of the screen is the page under a dark layer: the bar follows it
const DIM_BAR = '#060409';   // #120b1a under #000a
const MENU_FULL = matchMedia('(max-width:600px)'), MENU_BAR = '#2c1c3e';   // a full-screen Menu: the bar takes its top colour
function syncBar() {
  const open = !$('cel').hidden ? '#000000' : $('menu').open && MENU_FULL.matches ? MENU_BAR : $('menu').open || [...document.querySelectorAll('.dim')].some(d => !d.hidden) ? DIM_BAR : PAGE_BAR;
  if (document.querySelector('meta[name=theme-color]')?.content !== open) statusBar(open);
}
MENU_FULL.addEventListener?.('change', syncBar);
new MutationObserver(syncBar).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['hidden', 'open'] });
function celebrate(L, run, before, isBest) {
  return new Promise(resolve => {
    const el = $('cel'), t = run.elapsed, calm = still();
    el.style.setProperty('--rc', CEL_COL[L.type] || '#ffc83a');
    const wayOut = L.steps.find(x => x.escape)?.item;   // the level's own way out, as it was drawn on the shelf: the bee key, the star key, the ring
    el.querySelector('.cart').innerHTML = wayOut ? Art.icon(wayOut) : CEL_ART;
    $('celPlace').textContent = `${L.name} \u00b7 level ${L.n}`;
    const hints = run.hintsUsed === 0 ? 'No hints used' : plural(run.hintsUsed, 'hint') + ' used';
    const best = !before ? ['First escape', ''] : isBest ? [`New best time, was ${E.fmtTime(before.t)}`, 'new'] : [`Best ${E.fmtTime(before.t)}`, ''];
    $('celSub').replaceChildren(...[[hints, ''], best].map(([txt, cls]) => Object.assign(document.createElement('span'), { textContent: txt, className: cls })));
    el.hidden = false; el.classList.remove('in', 'pulse'); void el.offsetWidth; el.classList.add('in'); statusBar('#000000');
    fitOne($('celTitle')); fitOne($('celPlace'));
    SND.win();
    // gold keys falling behind the words
    const cv = el.querySelector('canvas'), ctx = cv.getContext('2d'), dpr = Math.min(2, devicePixelRatio || 1);
    const W = cv.width = innerWidth * dpr, H = cv.height = innerHeight * dpr, area = Math.min(1, innerWidth * innerHeight / (1100 * 800));
    const N = fast ? 0 : calm ? 12 : Math.round(60 * (.4 + .6 * area));
    const keys = Array.from({ length: N }, () => ({ x: Math.random() * W, y: calm ? Math.random() * H : -Math.random() * H * 1.2, vx: (Math.random() - .5) * 1.6 * dpr, vy: (1.5 + Math.random() * 3) * dpr, s: (7 + Math.random() * 6) * dpr, a: Math.random() * 6.28, va: (Math.random() - .5) * .12 }));
    let alive = true, lastDraw = 0;
    // the keys that fall are the level's own way out, as on the shelf (the bee key, the star key, the ring), drawn once as a picture
    let keyPic = null;
    if (wayOut) { const im = new Image(); im.onload = () => { keyPic = im; }; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="96" height="96"><defs>${Art.DEFS}</defs>${Art.icon(wayOut).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>`); }
    const drawKey = k => {
      if (keyPic) { ctx.save(); ctx.translate(k.x, k.y); ctx.rotate(k.a); const z = k.s * 5; ctx.drawImage(keyPic, -z / 2, -z / 2, z, z); ctx.restore(); return; }
      ctx.save(); ctx.translate(k.x, k.y); ctx.rotate(k.a);
      let g = k.g;   // a key's gold depends only on its size: made once, not 60 times a frame
      if (!g) { g = k.g = ctx.createLinearGradient(-k.s, -k.s, k.s, k.s); g.addColorStop(0, '#fff6c0'); g.addColorStop(.5, '#f2c14a'); g.addColorStop(1, '#a8680e'); }
      ctx.strokeStyle = g; ctx.fillStyle = g; ctx.lineWidth = k.s * .45;
      ctx.beginPath(); ctx.arc(-k.s * 1.1, 0, k.s * .7, 0, 6.283); ctx.stroke();
      ctx.fillRect(-k.s * .4, -k.s * .22, k.s * 2.2, k.s * .44); ctx.fillRect(k.s * 1.2, k.s * .1, k.s * .35, k.s * .6); ctx.fillRect(k.s * 1.65, k.s * .1, k.s * .3, k.s * .45);
      ctx.restore();
    };
    const draw = ts => {   // ts: a frame's time; none for the first drawing
      if (!alive) return;
      ctx.clearRect(0, 0, W, H);
      const now = performance.now(), f = lastDraw ? Math.min(3, (now - lastDraw) / (1000 / 60)) : 1; if (ts !== undefined) lastDraw = now;   // 1 at 60 Hz, and for the first frame
      for (const k of keys) {
        if (!calm) { k.vy += .05 * dpr * f; k.x += k.vx * f; k.y += k.vy * f; k.a += k.va * f; if (k.y - k.s * 3 > H) { k.y = -k.s * 3; k.vy = (1.5 + Math.random() * 2.5) * dpr; k.x = Math.random() * W; } }
        drawKey(k);
      }
      if (!calm) requestAnimationFrame(draw);
    };
    if (N) draw(); else ctx.clearRect(0, 0, W, H);
    // the time counts up to the escape time, ticking, then holds
    const tEl = $('celTime');
    let counting = !calm && t > 0, pos = 0, rate = 1 / Math.min(2600, 900 + t * 8), last = 0, lastTick = 0, shownAt = 0;
    const showT = v => { tEl.textContent = E.fmtTime(v); };
    const done = () => { counting = false; showT(t); shownAt = performance.now(); el.classList.remove('pulse'); void el.offsetWidth; el.classList.add('pulse'); };
    const step = now => {
      if (!counting || !alive) return;
      pos = Math.min(1, pos + (now - last) * rate); last = now;
      showT(Math.floor(t * (1 - Math.pow(1 - pos, 3))));
      if (now - lastTick > 90) { SND.tick(); lastTick = now; }
      if (pos < 1) requestAnimationFrame(step); else done();
    };
    if (counting) { showT(0); setTimeout(() => { last = performance.now(); requestAnimationFrame(step); }, 450); } else done();
    const tap = () => {
      if (counting) { rate = Math.max(rate, (1 - pos) / 600); return; }
      if (!fast && performance.now() - shownAt < 700) return;   // the time stays up a moment before a tap can close it
      alive = false; el.hidden = true; statusBar(PAGE_BAR); el.onclick = null; removeEventListener('keydown', key, true); resolve();
    };
    const key = e => { if (e.key === 'Enter' || e.key === 'Escape' || e.key === ' ') { e.preventDefault(); e.stopImmediatePropagation(); tap(); } };
    el.onclick = tap; addEventListener('keydown', key, true);
  });
}
$('dLevels').onclick = () => { $('done').hidden = true; goLevels(LV().type); };
$('dNext').onclick = () => { const nx = E.nextLevel(LV()); $('done').hidden = true; if (nx) goPlay(nx.id); else goHome(); };

// ---------- header ----------
$('backBtn').onclick = back;
function back() {
  if (!$('done').hidden || !$('cel').hidden) return;
  if (S.screen === 'play') { if (!isWall(RUN().view)) return zoomOut(); setPause(false); save(); goLevels(LV().type); }
  else if (S.screen === 'levels') move('out', goHome);
}
$('soundBtn').onclick = () => setSound(!S.sound);
$('rulesBtn').onclick = () => openMenu('rules');

// ---------- menu: a drawer from the left ----------
function openMenu(tab = 'play') {
  stopClock();
  $('levelPart').hidden = S.screen !== 'play'; $('nextPart').hidden = S.screen === 'play';
  if (S.screen === 'play') {
    const L = LV(), run = RUN(), n = Object.keys(run.done).length;
    $('levelKind').textContent = `${E.TYPES[L.type].name}, level ${L.n}`; $('levelName').textContent = L.name;
    $('levelTiles').innerHTML = tiles([[E.fmtTime(run.elapsed), 'on the clock'], [`${n}/${L.steps.length}`, 'steps done'], [run.hintsUsed, run.hintsUsed === 1 ? 'hint opened' : 'hints opened']]);
  } else drawNext();
  $('appPart').hidden = !!window.Capacitor;   // the app does not offer itself
  $('restartConfirm').hidden = true; $('restart').hidden = false; $('progConfirm').hidden = true; $('progReset').hidden = false;
  drawSound(); $('optGlint').setAttribute('aria-checked', S.glint);
  drawStats();
  $('progNote').textContent = `Resetting clears every level, time and hint count; settings stay.`;
  selTab(tab);
  $('menu').showModal();
}
function selTab(tab) {
  for (const b of document.querySelectorAll('.tab')) { const on = b.dataset.tab === tab; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; }
  for (const p of document.querySelectorAll('#menu .dbody')) p.hidden = p.id !== 'tab-' + tab;
}
// labelled numbers: a big value with a small label under it
const tiles = list => list.map(([v, l]) => `<div class="tile"><b>${v}</b><span>${l}</span></div>`).join('');
// outside a level: for each kind, the first level not yet escaped and how far it has got
let goOnId = null;
function drawNext() {
  $('playTiles').innerHTML = tiles(E.TYPE_ORDER.map(t => { const ls = E.levelsOf(t); return [`${ls.filter(L => S.esc[L.id]).length}/${ls.length}`, E.TYPES[t].name]; }));
  // Continue: the level you were in, if not yet escaped; else the next level of the kind you last chose; else of any kind
  const nextOf = t => E.levelsOf(t).find(x => !S.esc[x.id]), cur = S.cur && E.level(S.cur);
  const L = cur && !S.esc[cur.id] && unlocked(cur) ? cur : nextOf(S.type) || E.TYPE_ORDER.map(nextOf).find(Boolean);
  goOnId = L ? L.id : null; $('goOn').hidden = !L;
  if (L) { const r = S.runs[L.id], started = r && !r.escaped && (Object.keys(r.done).length || r.elapsed); $('goOn').textContent = `${started ? 'Continue' : 'Play'} ${L.name}`; }
  $('nextRows').innerHTML = E.TYPE_ORDER.map(t => {
    const ls = E.levelsOf(t), L = ls.find(x => !S.esc[x.id]);
    if (!L) return `<div class="srow"><i class="k">${E.TYPES[t].name}</i><span>${ls.length === 1 ? 'The level' : 'All ' + ls.length} escaped</span><span class="t">Done</span></div>`;
    const n = Object.keys(S.runs[L.id]?.done || {}).length;
    return `<div class="srow"><i class="k">${E.TYPES[t].name}</i><span>${L.n}. ${L.name}</span><span class="t${n ? '' : ' no'}">${n ? `${n} of ${plural(L.steps.length, 'step')}` : 'New'}</span></div>`;
  }).join('');
}
// every level: how many escaped, escapes in all, hints opened in all
function allTiles() {
  const got = E.LEVELS.filter(L => S.esc[L.id]).length, times = Object.values(S.esc).reduce((a, b) => a + b, 0), hints = Object.values(S.hints).reduce((a, b) => a + b, 0);
  return tiles([[`${got}/${E.LEVELS.length}`, 'levels escaped'], [times, times === 1 ? 'escape in all' : 'escapes in all'], [hints, hints === 1 ? 'hint opened' : 'hints opened']]);
}
function drawStats() {
  $('allTiles').innerHTML = allTiles();
  $('statCards').innerHTML = E.TYPE_ORDER.map(t => {
    const ls = E.levelsOf(t), got = ls.filter(L => S.esc[L.id]).length;
    const rows = ls.map(L => {
      const b = S.best[L.id], h = S.hints[L.id] || 0;
      return `<div class="srow"><span>${L.n}. ${L.name}</span><span class="t${b ? '' : ' no'}">${b ? E.fmtTime(b.t) : 'Not yet'}</span>${S.esc[L.id] || h ? `<small>Escaped ${plural(S.esc[L.id] || 0, 'time')} \u00b7 ${plural(h, 'hint')} opened</small>` : ''}</div>`;
    }).join('');
    return `<div class="kcard"><div class="kh"><h3>${E.TYPES[t].name}</h3><em>${got} of ${ls.length} escaped</em></div><div class="bar"><i style="width:${ls.length ? got / ls.length * 100 : 0}%"></i></div>${rows}<p class="fine">${ls.length} of ${E.PLANNED} planned levels built so far</p></div>`;
  }).join('');
}
$('menuBtn').onclick = () => openMenu();
$('menuClose').onclick = () => $('menu').close();
$('menu').addEventListener('close', () => { startClock(); if (S.screen === 'play') drawAll(); });
$('menu').addEventListener('click', e => { if (e.target.id === 'menu') $('menu').close(); });
document.querySelector('.tabs').addEventListener('click', e => { const b = e.target.closest('.tab'); if (b) selTab(b.dataset.tab); });
document.querySelector('.tabs').addEventListener('keydown', e => {
  const tabs = [...document.querySelectorAll('.tab')], i = tabs.findIndex(b => b.getAttribute('aria-selected') === 'true');
  const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return;
  e.preventDefault(); const nb = tabs[(i + d + tabs.length) % tabs.length]; selTab(nb.dataset.tab); nb.focus();
});
$('goOn').onclick = () => { const id = goOnId; if (!id) return; $('menu').close(); goPlay(id); };
$('optSound').onclick = () => setSound(!S.sound);
$('optGlint').onclick = () => { S.glint = !S.glint; $('optGlint').setAttribute('aria-checked', S.glint); save(); };
$('restart').onclick = () => { $('restart').hidden = true; $('restartConfirm').hidden = false; $('restartAsk').textContent = `Start ${LV().name} again? What you found and the clock go back to the start.`; $('restartNo').focus(); };
$('restartNo').onclick = () => { $('restartConfirm').hidden = true; $('restart').hidden = false; };
$('restartYes').onclick = () => { S.runs[S.cur] = E.freshRun(LV()); save(); $('menu').close(); goPlay(S.cur); };
$('progReset').onclick = () => { $('progReset').hidden = true; $('progConfirm').hidden = false; $('progAsk').textContent = 'Reset all progress? Every level locks again and all times and counts are cleared.'; $('progNo').focus(); };
$('progNo').onclick = () => { $('progConfirm').hidden = true; $('progReset').hidden = false; };
$('progYes').onclick = () => { const k = { sound: S.sound, glint: S.glint }; S = { ...blank(), ...k }; save(); $('menu').close(); goHome(); };

// ---------- keys ----------
document.addEventListener('keydown', e => {
  if ($('menu').open || e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key, lk = k.toLowerCase();
  if (k === 'Escape') {
    if (!$('hints').hidden) { e.preventDefault(); return closeHints(); }
    if (!$('inspect').hidden) { e.preventDefault(); $('inspect').hidden = true; return; }
    if (paused) { e.preventDefault(); return setPause(false); }
    e.preventDefault(); return back();
  }
  if (!$('done').hidden || !$('cel').hidden) return;
  if (lk === 'm') { e.preventDefault(); return setSound(!S.sound); }
  if (k === '?') { e.preventDefault(); return openMenu('rules'); }
  if (S.screen === 'home' && (k === 'ArrowLeft' || k === 'ArrowRight') && !e.target.closest('input')) { e.preventDefault(); return centreDoor(Math.max(0, Math.min(E.TYPE_ORDER.length - 1, door + (k === 'ArrowRight' ? 1 : -1)))); }
  if (S.screen !== 'play' || !$('hints').hidden || !$('inspect').hidden) return;
  if (k === 'ArrowLeft') { e.preventDefault(); return turn(-1); }
  if (k === 'ArrowRight') { e.preventDefault(); return turn(1); }
  if (lk === 'h') { e.preventDefault(); return openHints(); }
  if (lk === 'p') { e.preventDefault(); return setPause(!paused); }
});
addEventListener('resize', () => { fitTitle(); fitScene(); if (S.screen === 'home') { centreDoor(door, false); shapeDoors(); } });

// ---------- start where the player left off ----------
drawSound();
if (S.screen === 'play' && S.cur) { goPlay(S.cur); const run = RUN(); if (run.elapsed || Object.keys(run.done).length) cap(`Carrying on where you left off, at ${E.fmtTime(run.elapsed)}`, 2600); }
else if (S.screen === 'levels') goLevels(S.type);
else goHome();
document.fonts?.ready.then(() => { fitTitle(); fitScene(); });

if (TEST) window.__ll = {
  pw: () => parseFloat($('app').style.getPropertyValue('--pw')) || 0,
  get S() { return S; }, E, save, load,
  get L() { return LV(); }, get run() { return RUN(); }, get paused() { return paused; }, get busy() { return busy; }, get beam() { return beam; }, get door() { return door; },
  set fast(v) { fast = !!v; document.documentElement.classList.toggle('fast', fast); },
  setBeam, goHome, goLevels, goPlay,
};
try { if ('serviceWorker' in navigator && !TEST && !window.Capacitor &&   // the Android app has every file inside already
    (location.protocol === 'https:' || ['localhost', '127.0.0.1'].includes(location.hostname))) navigator.serviceWorker.register('sw.js').catch(() => {}); } catch {}
})();

showVersion(document.getElementById('ver'));
