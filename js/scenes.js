// Lilac Lantern: the pictures of every view, level by level. SVG text only, no DOM.
// Each view is a function of the run (what is done, what is lit) and returns its 360 x 640 picture.
// Tall on purpose: a phone shows all of it; a short or wide screen crops ceiling and floor, never what you tap.
// st: { run, L, beam: a light is on screen in the dark, thumb, pz: lock state }
const Scenes = (() => {
  const { W, H, R, P, C, E, L: Ln, T, shadow, glow, vignette, grain, room, wheels, pad, typed, progress, moon, clockFace, flame, boards } = Art;   // flame: the inn's candles
  const done = (st, id) => !!st.run.done[id];
  const lockOf = (st, id) => st.L.steps.find(s => s.id === id);
  // a wheel lock's windows drawn small, as its room shows it: each window shows what its wheel is set to, as close up
  // an order lock seen in the room: the same lights as close up, smaller, lit as far as you have pressed
  const roomDots = (st, id, cx, y, k) => { const pz = lockOf(st, id).pz, n = pz.answer.length, solved = !!st.run.done[id], got = solved ? n : (st.run.pz[id]?.v || []).length;
    return `<g transform="translate(${cx} ${y}) scale(${k}) translate(${-cx} ${-y})">` + progress(n, got, solved, cx, y) + '</g>'; };
  const lockWindows = (st, id, xs, y, w, h, size) => { const pz = lockOf(st, id).pz, v = st.run.done[id] ? pz.answer : (st.run.pz[id]?.v || pz.start);
    return xs.map((x, i) => R(x - w / 2, y, w, h, '#2a1a04', `rx="${w / 7}"`) + R(x - w / 2 + w * .1, y + h * .06, w * .8, h * .88, '#e8d8a8', `rx="${w / 10}"`)
      + T(x, y + h / 2, size, '#2a1a04', pz.syms ? pz.syms[v[i]] : v[i], 'font-family="Georgia,serif" font-weight="700"')).join(''); };
  const item = (id, x, y, s = 1, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s}) translate(-24 -24)">` + Art.icon(id).replace(/<\/?svg[^>]*>/g, '') + '</g>';
  // the key that let you out, left turned in its lock: as big as it flew in (0.8 of its drawn size), its tip in the hole
  const keyIn = (L, x, y) => { const s = L.steps.find(s => s.id === 'out'), sp = Engine.spot(L, s.spot), k = Math.max(36, Math.min(104, Math.min(sp.hit[2], sp.hit[3]) * .9 * 1.35)) * .8 / 48;
    const [tx, ty] = s.item === 'doorKey' ? [40.32, 28.8] : [40.32, 19.2];   // the inn's key leans the other way in its picture, so its tip sits lower
    return `<g transform="translate(${x} ${y}) rotate(90) scale(${k.toFixed(3)}) translate(${-tx} ${-ty})">` + Art.icon(s.item).replace(/<\/?svg[^>]*>/g, '') + '</g>'; };
  const rug = (y, col = '#5a2228', edge = '#d6a94a') => P(`M50 ${y}h260l40 ${H - y}H10z`, col, 'filter="url(#fCloth)"') + P(`M62 ${y + 10}h236l30 ${H - y - 14}H32z`, 'none', `stroke="${edge}" stroke-opacity=".45" stroke-width="2"`);

  // ------------------------------------------------------------------ THE LANTERN INN
  // the brass push-button lock, and the keyhole plate under it; the bolt shows until it is drawn back
  // twelve buttons as in its close-up; once it lets you in, its little window shows green
  const innLock = (bolt, st) => { let s = R(198, 224, 44, 56, 'url(#gBrassBody)', 'rx="6"') + R(204, 230, 32, 10, '#1a1208', 'rx="2"') + (bolt ? R(206, 232, 28, 6, '#4dff88', 'rx="1" opacity=".8"') : '')
      + T(220, 234.4, 6.4, bolt ? '#0a2a14' : '#c8f0d0', bolt ? '0 9 1 5' : typed(st.run.pz.latch || { v: '' }, 4), 'font-family="Georgia,serif"');   // as close up: what is typed, then the code
    for (let i = 0; i < 12; i++) s += C(209 + (i % 3) * 11, 246 + Math.floor(i / 3) * 8.6, 2.7, '#efe6d0');
    if (!bolt) s += R(240, 238, 12, 6, '#8a9098');
    return s + R(208, 294, 36, 52, 'url(#gGold)', 'rx="6"') + E(226, 310, 9, 9, 'url(#gBrassRim)') + C(226, 330, 3.4, '#1a0c04') + P('M224 330h4l1.4 9h-6.8z', '#1a0c04'); };
  // a wall sconce with a lit candle: the room's own light
  const sconce = (x, y) => R(x - 3, y, 6, 26, 'url(#gGold)', 'rx="2"') + E(x, y + 26, 12, 4, 'url(#gGold)') + R(x - 5, y - 22, 10, 22, '#f2e8d0', 'rx="2"') + flame(x, y - 28, 1.2) + glow(x, y - 26, 60, 'Candle', 1);
  // the tea caddy, shut or with its lid up and the clock key inside: the one drawing for the room and the close-up
  const caddyTin = st => { const open = done(st, 'caddy'); let s = '';
    if (open) s += P('M60 214l18-100h204l18 100z', '#2a4a36') + P('M74 204l14-80h184l14 80z', '#0e2018') + R(60, 206, 240, 8, 'url(#gGold)');
    s += R(66, 214, 228, 290, '#1e3a2a', 'rx="8"') + R(66, 214, 228, 290, '#000', 'rx="8" filter="url(#fGrain)"') + R(66, 214, 228, 12, 'url(#gGold)')
      + R(66, 492, 228, 12, 'url(#gGold)') + R(80, 236, 200, 250, 'none', 'rx="6" stroke="#d6a94a" stroke-opacity=".5" stroke-width="2"');
    if (!open) s += R(56, 196, 248, 26, '#2a4a36', 'rx="6"') + R(56, 196, 248, 6, '#4a6a56', 'rx="3"') + R(56, 216, 248, 6, 'url(#gGold)');
    else { s += R(70, 190, 220, 30, '#06100c', 'rx="4"'); if (!done(st, 'winder')) s += '<clipPath id="cadMouth"><rect x="60" y="120" width="240" height="96"/></clipPath><g clip-path="url(#cadMouth)">' + item('winder', 180, 196, 1.3, 110) + '</g>'; }   // standing in the tea, its bow over the rim
    return s + R(96, 262, 168, 156, 'url(#gBrassBody)', 'rx="14"') + R(96, 262, 168, 156, 'none', 'rx="14" stroke="#5a3e10" stroke-width="2"'); };
  const sconceOut = (x, y) => R(x - 3, y, 6, 26, 'url(#gGold)', 'rx="2"') + E(x, y + 26, 12, 4, 'url(#gGold)') + E(x, y - 1, 8, 3, '#efe4c8') + P(`M${x - 7} ${y - 1}c0 5 2 9 3 12M${x + 6} ${y}c1 4 0 7-1 9`, 'none', 'stroke="#efe4c8" stroke-width="2.4" stroke-linecap="round"') + Ln(x, y - 2, x, y - 6, '#1a1208', 1.2);
  const innLight = (x, y) => glow(x, y, 420, 'Warm', .55) + R(0, 0, W, H, '#140a04', 'opacity=".18" pointer-events="none"');

  const inn = {
    window(st) {
      const lit = done(st, 'pane');
      let s = room({ paper: 'url(#pStripe)' });
      // the window: night, rain, a far-off light
      s += R(84, 122, 166, 212, '#2a180c') + R(94, 132, 146, 192, 'url(#gNight)')
        + C(206, 170, 13, '#f4efd8') + C(211, 166, 12, '#16224a', 'opacity=".9"')
        + [[112, 150], [130, 176], [150, 142], [226, 214], [120, 210], [184, 196]].map(([x, y]) => C(x, y, .9, '#fff', 'opacity=".8"')).join('')
        + P('M94 286c20-14 40-18 62-10s40 4 58-6 20-4 26-2v56H94z', '#05081a') + C(132, 292, 3, '#ffcf7a') + glow(132, 292, 26, 'Candle', .9)
        + [...Array(16)].map((_, i) => { const x = 98 + (i * 37) % 140, y = 140 + (i * 53) % 150; return Ln(x, y, x - 3, y + 22, 'url(#gRain)', 1.2); }).join('')
        + R(94, 132, 146, 192, 'url(#gGlass)', 'opacity=".5"')
        + R(164, 132, 6, 192, '#2a180c') + R(94, 224, 146, 6, '#2a180c') + R(78, 330, 178, 12, 'url(#gWoodLt)', 'filter="url(#fWood)"') + R(78, 341, 178, 3, '#0007');
      // the letters scratched in the glass, once a flame is held to it
      // the candle you held to it is left on the sill, still lit; the letters show in the lower panes, in its light
      if (lit) s += glow(150, 290, 100, 'Candle', .85) + '<g filter="url(#fChalk)">' + [['O', 109], ['W', 130], ['L', 151]].map(([c, x]) => T(x, 262, 22, '#fff8e0', c, 'font-family="Georgia,serif" opacity=".85"')).join('') + '</g>';
      if (lit) s += shadow(150, 331, 16, 3, .5) + item('candle', 150, 310, 1);
      // curtains on a brass rod
      s += R(54, 110, 226, 5, 'url(#gGold)', 'rx="2"') + C(54, 112, 5, 'url(#gGold)') + C(280, 112, 5, 'url(#gGold)')
        + P('M58 114h34c-4 70 6 150-2 236H52c8-86-2-166 6-236z', 'url(#gCurt)', 'filter="url(#fCloth)"')
        + P('M242 114h34c6 70-4 150 4 236h-40c-6-86 4-166 2-236z', 'url(#gCurt)', 'filter="url(#fCloth)"');
      // the window seat: lid, panelled front
      s += shadow(146, 470, 110, 10, .6) + P('M48 376h188l8 28H40z', 'url(#gWoodLt)', 'filter="url(#fWood)"') + R(40, 404, 204, 64, 'url(#gWood)', 'filter="url(#fWoodV)"')
        + [52, 116, 180].map(x => R(x, 414, 52, 44, 'none', 'stroke="#1a0c04" stroke-opacity=".5" stroke-width="2"')).join('') + R(40, 404, 204, 3, '#0006');
      if (!done(st, 'cushion')) s += P('M56 352c0-8 6-12 14-12h158c8 0 14 4 14 12v20c0 6-4 8-10 8H66c-6 0-10-2-10-8z', 'url(#gQuilt)', 'filter="url(#fCloth)"')
        + [100, 150, 200].map(x => C(x, 360, 2.4, '#2a1838')).join('') + P('M62 374h176', 'none', 'stroke="#2a1838" stroke-opacity=".6" stroke-width="3"');
      else if (!done(st, 'matches')) s += shadow(163, 408, 22, 3, .5) + item('matches', 163, 396, 1.25, 12);   // the shelf's matchbox, a match standing out of it
      // the writing desk and the tea caddy on it
      s += shadow(304, 470, 50, 8) + R(256, 316, 96, 12, 'url(#gWoodLt)', 'filter="url(#fWood)"') + R(262, 328, 84, 46, 'url(#gWood)', 'filter="url(#fWoodV)"')
        + R(270, 338, 68, 26, 'none', 'stroke="#1a0c04" stroke-opacity=".5" stroke-width="2"') + E(304, 351, 5, 3, 'url(#gGold)')
        + R(264, 374, 8, 94, 'url(#gWoodDk)') + R(336, 374, 8, 94, 'url(#gWoodDk)');
      // the tea caddy: the same tall tin as its close-up, drawn small: lid, gold bands, the brass plate and its three letter wheels
      s += shadow(300, 314, 36, 5) + `<g transform="translate(300 316) scale(.3) translate(-180 -504)">${caddyTin(st)}${lockWindows(st, 'caddy', [128, 180, 232], 308, 40, 64, 36)}${T(180, 452, 13, '#d6a94a', 'FINE TEAS', 'letter-spacing="4" font-family="Georgia,serif"')}</g>`;
      s += rug(520);
      // the cushion, knocked to the floor
      if (done(st, 'cushion')) s += shadow(108, 520, 80, 7, .6) + P('M48 494c2-5 6-7 12-7h108c8 0 12 2 14 7l8 18c2 6-1 9-8 9H38c-7 0-10-3-8-9z', 'url(#gQuilt)', 'filter="url(#fCloth)"')
        + P('M32 512c40 3 120 3 156 0', 'none', 'stroke="#2a1838" stroke-opacity=".6" stroke-width="3"') + [76, 110, 144].map(x => E(x, 502, 2.6, 1.6, '#2a1838')).join('') + P('M54 492c36-3 90-3 120 0', 'none', 'stroke="#fff" stroke-opacity=".15" stroke-width="2"');
      // the window wall's sconce has burnt down to a cold puddle of wax: the light here comes in from the lamp round the corner,
      // so there is no flame to hold to the glass until you light one
      s += sconceOut(26, 200) + innLight(-40, 150) + P('M94 324h146l60 316H40z', 'url(#gMoon)', 'filter="url(#fSoft)" style="mix-blend-mode:screen" pointer-events="none"');
      return s + vignette();
    },
    caddy(st) {
      const open = done(st, 'caddy');
      let s = R(0, 0, W, H, 'url(#gWood)', 'filter="url(#fWood)"') + R(0, 0, W, H, '#000', 'opacity=".3"');
      s += shadow(180, 520, 150, 22, .7) + caddyTin(st);
      s += wheels(lockOf(st, 'caddy').pz, st.pz, 180, 340, { w: 44, gap: 52 });
      s += T(180, 452, 13, '#d6a94a', 'FINE TEAS', 'letter-spacing="4" font-family="Georgia,serif"');
      return s + glow(-30, 120, 420, 'Warm', .6) + vignette(.9);
    },
    hearth(st) {
      const wound = done(st, 'wind'), [ch, cm] = wound ? st.L.clock : [0, 0];
      let s = room({ paper: 'url(#pStripe)' });
      // the chimney breast, the stone surround, the cold grate
      s += R(70, 92, 220, 362, 'url(#gWallCream)') + grain(70, 92, 220, 362) + R(70, 92, 8, 362, '#000', 'opacity=".25"') + R(282, 92, 8, 362, '#000', 'opacity=".25"');
      s += R(86, 262, 188, 208, 'url(#gStone)', 'filter="url(#fStone)"') + R(86, 262, 188, 208, 'url(#pBrick)', 'opacity=".7"')
        + P('M118 466V354c0-24 24-38 62-38s62 14 62 38v112z', '#0a0604') + P('M128 466V360c0-18 20-30 52-30s52 12 52 30v106z', '#140c08')
        + P('M122 460c10-26 30-36 58-36s48 10 58 36z', '#5a5450', 'filter="url(#fFuzz)"') + P('M140 460c8-14 22-20 40-20s32 6 40 20z', '#7a726c', 'filter="url(#fFuzz)" opacity=".7"')
        + [140, 160, 180, 200, 220].map(x => R(x - 2, 430, 4, 34, '#1a1a1a')).join('') + R(130, 428, 100, 5, '#2a2a2a')
        // the stone hearth in front of it, on the floor
        + P('M82 470h196l12 22H70z', 'url(#gStone)', 'filter="url(#fStone)"') + R(70, 492, 220, 4, '#0006') + Ln(82, 470, 278, 470, '#fff', 1, 'stroke-opacity=".15"');
      // the mantelpiece and what stands on it
      s += R(72, 248, 216, 16, 'url(#gWoodLt)', 'filter="url(#fWood)"') + R(72, 262, 216, 4, '#0007') + R(84, 264, 14, 22, 'url(#gWood)') + R(262, 264, 14, 22, 'url(#gWood)');
      s += shadow(180, 248, 40, 5) + P('M146 248v-70c0-24 14-34 34-34s34 10 34 34v70z', 'url(#gWood)', 'filter="url(#fWoodV)"') + R(140, 240, 80, 9, 'url(#gWoodLt)', 'rx="2"')
        + C(180, 190, 28, 'url(#gGold)') + clockFace(180, 190, 24, ch, cm) + C(170, 203, 5.6, '#b68a3a') + C(170, 203, 5.6, 'none', 'stroke="#5a3e10" stroke-width="1"') + C(170, 203, 3.4, '#1a0c04') + R(168.6, 201.6, 2.8, 2.8, '#b68a3a')
          + (wound ? item('winder', 166, 213, .62, 205) : '');   // once wound, the clock key stays in its hole, low on the left, clear of the hands that tell the time
      if (!done(st, 'stub')) s += item('stub', 106, 223, 1.15);   // the short stub on its saucer, as it is on the shelf; it goes with its saucer
      s += E(254, 246, 12, 3, '#0006') + P('M244 246c-4-18 2-30 10-30s14 12 10 30z', 'url(#gVase)') + P('M250 218c0-6 8-6 8 0', 'none', 'stroke="#1f4a4c" stroke-width="3"');
      // the hanging lantern, with no oil in it
      s += Ln(50, 92, 50, 128, '#2a2420', 2) + P('M36 132h28l-4 8H40z', '#2e2a26') + R(38, 140, 24, 60, '#8fa4ae', 'rx="3" opacity=".25"')
        + P('M38 140v60M62 140v60M50 140v8', 'none', 'stroke="#2e2a26" stroke-width="2.4"') + R(34, 200, 32, 12, '#2e2a26', 'rx="3"') + R(38, 140, 24, 60, 'url(#gGlass)', 'rx="3"');
      // the fire irons
      // the stand: its centre post with a ring at the top; the poker stands in it handle up, its hook down at the foot, as on the shelf
      s += shadow(306, 500, 22, 5) + E(306, 496, 16, 5, '#2a2a2a') + R(304, 340, 4, 156, '#3a3e44') + C(306, 338, 5, 'none', 'stroke="#3a3e44" stroke-width="2.4"');
      if (!done(st, 'poker')) s += R(296, 316, 4, 170, '#2e3236') + P('M298 484c-9 0-11 8-3 11', 'none', 'stroke="#2e3236" stroke-width="3.5" stroke-linecap="round"') + R(294, 302, 8, 18, '#b68a3a', 'rx="3"');
      s += R(312, 330, 4, 164, '#2e3236') + R(310, 318, 8, 14, '#b68a3a', 'rx="3"') + P('M312 494l-6 8M316 494l6 8', 'none', 'stroke="#2e3236" stroke-width="3"');
      s += rug(520, '#2a3a5a') + innLight(-40, 220);
      return s + vignette();
    },
    door(st) {
      const out = done(st, 'out'), bolt = done(st, 'latch');
      let s = room({ paper: 'url(#pStripe)' });
      // a little sampler on the wall
      s += R(280, 140, 54, 66, 'url(#gGold)') + R(285, 145, 44, 56, '#ece0c4') + P('M296 186v-18l11-10 11 10v18z', 'none', 'stroke="#8a4a4a" stroke-width="2"') + R(303, 174, 8, 12, '#8a4a4a');
      // the door
      s += R(114, 108, 142, 364, '#2a1a10') + R(122, 116, 126, 354, 'url(#gWood)', 'filter="url(#fWoodV)"');
      for (const [x, y, w, h] of [[134, 130, 44, 118], [192, 130, 44, 118], [134, 268, 44, 186], [192, 268, 44, 186]]) s += R(x, y, w, h, 'url(#gWoodLt)', 'filter="url(#fWoodV)"') + R(x, y, w, h, 'none', 'stroke="#1a0c04" stroke-opacity=".5" stroke-width="2"');
      if (out) {
        // through the doorway: the landing, lit by its own candle, and the top of the stairs going down
        s += '<clipPath id="litInnDoor"><rect x="122" y="116" width="126" height="354"/></clipPath><g clip-path="url(#litInnDoor)">'
          + R(122, 116, 126, 304, 'url(#gWallInn)') + R(122, 116, 126, 304, 'url(#pStripe)') + R(122, 300, 126, 4, '#3e2a22') + R(122, 304, 126, 108, '#2a1810', 'opacity=".4"') + R(122, 404, 126, 10, '#3e2a22')
          + R(122, 414, 126, 56, 'url(#gFloor)', 'filter="url(#fWood)"') + boards(414, 470, 180, 250) + P('M150 414h60l12 56h-84z', '#6a2228') + P('M156 414h48l10 56h-68z', 'none', 'stroke="#d6a94a" stroke-opacity=".4" stroke-width="1.5"')
          + R(136, 190, 40, 32, 'url(#gGold)') + R(140, 194, 32, 24, '#3a4a5a') + P('M140 214l10-10 8 6 6-4 8 8v4h-32z', '#2a3a2a') + sconce(204, 236)
          + Ln(226, 316, 262, 352, '#4a2c16', 6) + R(222, 312, 10, 102, 'url(#gWoodDk)') + R(220, 306, 14, 8, '#5a361d', 'rx="2"') + [238, 250].map(x => Ln(x, 322 + (x - 226), x, 404 + (x - 226) * .6, '#4a2c16', 3)).join('')
          + R(122, 116, 126, 354, '#140a04', 'opacity=".15"') + '</g>'
          + P('M122 470H248L292 566H82z', '#ffcf7a', 'opacity=".1" style="mix-blend-mode:screen" pointer-events="none"') + glow(190, 260, 160, 'Warm', .5);
      }
      else {
        s += shadow(220, 284, 26, 6) + innLock(bolt, st);
      }
      // the coat on its high peg, or on the floor
      s += R(18, 98, 100, 8, 'url(#gWoodLt)', 'rx="2"') + [40, 68, 96].map(x => C(x, 104, 4, 'url(#gGold)')).join('');
      if (!done(st, 'coatDown')) s += shadow(70, 330, 40, 8, .4) + P('M68 106l-6 10M68 106l8 10', 'none', 'stroke="#aab" stroke-width="2"')
        + P('M54 116c-18 30-24 120-24 218h76c0-98-6-188-24-218l-14-6z', 'url(#gCoat)', 'filter="url(#fCloth)"') + P('M60 116l8 54 8-54', 'none', 'stroke="#141a26" stroke-width="3"') + [170, 210, 250].map(y => C(72, y, 3, '#c8a050')).join('')
        + P('M42 250h28l-2 8H44z', '#1c2434');
      // the washstand
      s += shadow(308, 470, 40, 7) + R(274, 330, 70, 10, 'url(#gWoodLt)') + R(280, 340, 58, 34, 'url(#gWood)', 'filter="url(#fWoodV)"') + R(280, 374, 6, 94, 'url(#gWoodDk)') + R(332, 374, 6, 94, 'url(#gWoodDk)')
        + E(309, 330, 30, 7, 'url(#gEnamel)') + P('M296 330c-6-30 2-46 12-48 2-6 10-6 12 0 10 2 16 18 10 48z', 'url(#gEnamel)') + P('M327 290c13 2 13 20 1 25', 'none', 'stroke="#8a8e86" stroke-width="4.5" stroke-linecap="round"')   // a jug: its handle, its open mouth and its lip poured out to a spout
          + E(314, 284, 9, 3, '#6a6e66') + P('M306 283l-14-8 6 12z', 'url(#gEnamel)') + P('M306 283l-14-8', 'none', 'stroke="#8a8e86" stroke-width="1.2"');
      s += rug(520, '#3a2a4a');
      if (done(st, 'coatDown')) {
        // the coat in a heap on the floor: a sleeve flung out, the collar, the pocket the key fell from
        s += shadow(84, 524, 70, 7, .6) + P('M20 514c2-14 18-24 40-24 12-6 32-8 48-2 16 3 30 10 34 20 2 9-4 15-14 15-22 4-46 4-68 2-22-1-40-3-40-11z', 'url(#gCoat)', 'filter="url(#fCloth)"')
          + P('M104 498c16-4 34 2 42 14-8 5-20 5-30 1z', '#2a3446', 'filter="url(#fCloth)"') + P('M30 506c8-8 22-12 34-8l-4 8c-10-2-20 0-26 6z', '#141a26')
          + P('M60 500c4 8 4 16 0 24', 'none', 'stroke="#141a26" stroke-width="2"') + [[68, 504], [70, 516]].map(([x, y]) => E(x, y, 2.6, 1.8, '#c8a050')).join('') + P('M80 512h34l-2 7H82z', '#1c2434');
          // light along the folds, the sleeve's cuff and the turned-up collar, so the heap reads as a coat
          + P('M28 512c14-10 34-14 52-10M70 494c14-2 28 2 38 8M44 520c20 2 46 2 70-2', 'none', 'stroke="#5a6a8a" stroke-opacity=".55" stroke-width="2" stroke-linecap="round"') + P('M138 506c4 2 8 6 8 6l-6 3-7-5z', '#1c2434') + P('M34 504c6-10 16-14 26-12l-6 10z', '#3a4660');
        // the poker you hooked it down with, put down by the heap
        s += shadow(176, 528, 34, 3, .5) + '<g transform="translate(176 520) rotate(28) scale(1.6) translate(-24 -24)">' + Art.icon('poker').replace(/<\/?svg[^>]*>/g, '') + '</g>';
        if (!done(st, 'doorKey')) s += item('doorKey', 98, 512, .66, -10);
      }
      s += innLight(360, 200);
      return s + vignette();
    },
    latch(st) {
      const solved = done(st, 'latch');
      let s = R(0, 0, W, H, 'url(#gWood)', 'filter="url(#fWoodV)"') + R(40, 40, 280, 560, 'url(#gWoodLt)', 'filter="url(#fWoodV)" opacity=".5"') + R(40, 40, 280, 560, 'none', 'stroke="#1a0c04" stroke-opacity=".5" stroke-width="3"');
      s += shadow(180, 548, 130, 16, .7) + R(64, 100, 232, 450, 'url(#gBrassBody)', 'rx="22"') + R(64, 100, 232, 450, '#000', 'rx="22" filter="url(#fGrain)"')
        + R(64, 100, 232, 450, 'none', 'rx="22" stroke="#5a3e10" stroke-width="2"') + [[84, 120], [276, 120], [84, 530], [276, 530]].map(([x, y]) => C(x, y, 6, 'url(#gBrassRim)') + Ln(x - 4, y, x + 4, y, '#5a3e10', 1.5)).join('');
      s += R(96, 136, 168, 60, '#1a1208', 'rx="8"') + T(180, 167, 34, '#f4e8c8', typed(st.pz, 4), 'font-family="Georgia,serif" letter-spacing="2"');
      s += pad(118, 250, { face: 'url(#gEnamel)', rim: '#6a4a14', ink: '#3a2410', ok: '#2a6a2a', clear: '#8a2a1a', round: true });
      s += R(120, 496, 120, 18, '#1a1208', 'rx="9"') + R(solved ? 124 : 180, 499, 56, 12, solved ? '#5ab46a' : '#b84a3a', 'rx="6"');
      return s + glow(-20, 80, 420, 'Warm', .55) + vignette(.85);
    },
  };

  // ------------------------------------------------------------------ THE MOON BOX
  // ---- shared by the four puzzle boxes: each box is one solid box turned in the hands, face on, its lid seen from above
  // the light falls from one side (the candle or the lamp) on every face, so the box reads as the same box as it turns
  const bxDefs = '<defs><linearGradient id="bxShadeL" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".1"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient>'
    + '<linearGradient id="bxShadeR" x1="1" x2="0"><stop offset="0" stop-color="#fff" stop-opacity=".1"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient>'
    + '<linearGradient id="bxDeep" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".75"/><stop offset="1" stop-color="#000" stop-opacity=".15"/></linearGradient></defs>';
  // the face and the lid shaded from the lit side, with a lit edge on that side and a dark one on the other
  const bxShade = (side = 'L') => P('M66 150h228l16 76H50z', `url(#bxShade${side})`, 'opacity=".7" pointer-events="none"') + R(50, 226, 260, 246, `url(#bxShade${side})`, 'pointer-events="none"')
    + R(side === 'L' ? 50 : 307, 226, 3, 246, '#fff', 'opacity=".12" pointer-events="none"') + R(side === 'L' ? 307 : 50, 226, 3, 246, '#000', 'opacity=".3" pointer-events="none"');
  // a box with a flat bottom sits on its cloth: a tight dark line where it touches, a soft shadow away from the light
  const bxRest = (side = 'L') => shadow(side === 'L' ? 196 : 164, 490, 176, 20, .55) + shadow(180, 474, 136, 6, .85);
  // a drawer pulled out towards you, from its hole [x, y, w, h]: the hole's edges run down to the drawer's front, which is
  // the hole's size again a little nearer; what lies in it (inside) is drawn before the front, so it sits in the drawer
  function bxDrawer(x, y, w, h, { deep = 60, front = '#3a2010', fx = '', wall = '#1a0c06', floor = '#3a1a2a', knob = 'url(#gBrassRim)', bar = false, inside = '' } = {}) {
    // pulled out a short way, toward you: its front a little lower and a touch wider, the same height, the hole it came from above it
    deep = Math.min(deep, 30); const fy = y + deep, fh = h;
    return R(x - 2, y - 2, w + 4, 6, '#05040a', 'opacity=".8"')
      + P(`M${x} ${y}h${w}l8 ${deep}H${x - 8}z`, wall) + P(`M${x + 8} ${y + 6}h${w - 16}l6 ${deep - 10}H${x + 2}z`, floor, 'filter="url(#fCloth)"')
      + P(`M${x + 8} ${y + 6}h${w - 16}l6 ${deep - 10}H${x + 2}z`, 'url(#bxDeep)', 'opacity=".6"')
      + P(`M${x} ${y}l-8 ${deep}h6l8-${deep - 4}z`, '#fff', 'opacity=".08"') + P(`M${x + w} ${y}l8 ${deep}h-6l-8-${deep - 4}z`, '#000', 'opacity=".3"')
      + inside
      + shadow(x + w / 2, fy + fh + 4, w / 2 + 6, 5, .6) + R(x - 3, fy, w + 6, fh, front, `rx="3" ${fx}`) + R(x - 3, fy, w + 6, 3, '#fff', 'opacity=".15"') + R(x - 3, fy, w + 6, fh, 'none', 'rx="3" stroke="#000" stroke-opacity=".35" stroke-width="1.5"')
      + (knob ? (bar ? R(x + w / 2 - 12, fy + fh / 2 - 4, 24, 8, knob, 'rx="3"') : C(x + w / 2, fy + fh / 2, 6, knob)) : '');   // the same pull it had shut: a bar or a knob
  }
  // close to the front of a chest whose lid shuts with a hasp: the lock body with its number wheels is fixed on the face,
  // and a brass strap from the lid drops into it. Shut: the lid's top going away above, its thick edge, the seam.
  // Open: the lid has gone up and back, taking its strap; you see over the front edge into the box, where contents lie
  function bxLockUp(st, stepId, { open, top, topFx = '', edge, face, faceFx = '', bands = [], band = 'url(#gGold)', trim = 'url(#gGold)', light = 'L',
    lidIn, lidInFx = '', wall, floor, floorFx = 'filter="url(#fCloth)"', title = '', ink = '#2a1808', contents = '', topOver = '', faceOver = '' }) {
    let s = bxDefs;
    if (!open) {
      s += R(0, 0, W, 196, top, topFx) + topOver + R(0, 0, W, 196, 'url(#bxDeep)', 'opacity=".45"');
      s += bands.map(x => P(`M${x - 16 + (180 - x) * .1} 0h32l${(x - 180) * .1} 196h-32z`, band) + P(`M${x - 16 + (180 - x) * .1} 0h32l${(x - 180) * .1} 196h-32z`, 'url(#bxDeep)', 'opacity=".35"')).join('');
      s += R(0, 196, W, 30, edge, topFx) + R(0, 196, W, 3, '#fff', 'opacity=".2"') + R(0, 220, W, 6, trim) + bands.map(x => R(x - 16, 196, 32, 30, band)).join('');
      if (title) s += T(180, 150, 13, ink, title, 'letter-spacing="3.5" font-family="Georgia,serif" opacity=".8"');
    } else {
      s += R(0, 0, W, 230, '#0a0806');
      // the lid's inside, leaning back on its hinges
      s += P('M30 0h300l-6 118H36z', lidIn, lidInFx) + topOver + P('M30 0h300l-6 118H36z', '#000', 'opacity=".3"') + bands.map(x => P(`M${x - 16 + (x - 180) * .05} 0h32l${-(x - 180) * .05} 118h-32z`, band, 'opacity=".8"')).join('');
      // over the front edge, into the box: the back wall, the floor, the side walls
      s += P('M36 118h288l36 104H0z', '#0a0604') + P('M36 118h288l-8 24H44z', wall) + P('M44 142h272l30 80H14z', floor, floorFx) + P('M44 142h272l30 80H14z', 'url(#bxDeep)', 'opacity=".5"')
        + P('M36 118l8 24-30 80H0z', '#000', 'opacity=".45"') + P('M324 118l-8 24 30 80h14z', '#000', 'opacity=".6"') + R(36, 114, 288, 5, trim) + glow(180, 170, 120, 'Warm', .25);
      s += contents;
      s += R(0, 218, W, 8, edge, topFx) + R(0, 218, W, 2, '#fff', 'opacity=".25"');
    }
    s += R(0, 226, W, 4, '#000', 'opacity=".7"') + R(0, 230, W, 410, face, faceFx) + faceOver + R(0, 230, W, 34, '#000', 'opacity=".3"');
    // the lock body, its slot for the strap, the wheels
    s += shadow(184, 412, 110, 10, .55) + R(96, 248, 168, 152, 'url(#gBrassBody)', 'rx="14"') + R(96, 248, 168, 152, 'none', 'rx="14" stroke="#5a3e10" stroke-width="2"') + R(166, 252, 28, 8, '#1a1208', 'rx="3"');
    s += wheels(lockOf(st, stepId).pz, st.pz, 180, 330, { w: 44, gap: 52 });
    if (!open) s += R(162, 170, 36, 12, 'url(#gGold)', 'rx="5"') + R(168, 176, 24, 80, 'url(#gBrassBody)', 'rx="4"') + R(168, 176, 24, 80, 'none', 'rx="4" stroke="#5a3e10" stroke-width="1.5"') + C(180, 194, 3, '#5a3e10') + shadow(182, 258, 16, 3, .5);
    return s + R(0, 0, W, H, `url(#bxShade${light})`, 'opacity=".5" pointer-events="none"');
  }
  // the same lock seen on the front of the box, small: the lid's strap over the seam into the lock body with three windows;
  // once open, the strap has gone up with the lid and the windows show the numbers it was set to
  function bxFrontLock(open, nums) {
    let s = shadow(182, 272, 40, 4, .5) + R(146, 236, 68, 34, 'url(#gBrassBody)', 'rx="6"') + R(146, 236, 68, 34, 'none', 'rx="6" stroke="#5a3e10" stroke-width="2"');
    [0, 1, 2].forEach(i => { const x = 158 + i * 22;
      s += R(x - 8, 242, 16, 22, '#1a1208', 'rx="3"') + R(x - 6, 244, 12, 18, '#efe2c4', 'rx="2"') + T(x, 253, 11, '#3a2410', nums[i], 'font-family="Georgia,serif"'); });
    if (!open) s += R(170, 206, 20, 34, 'url(#gBrassBody)', 'rx="3"') + R(170, 206, 20, 34, 'none', 'rx="3" stroke="#5a3e10" stroke-width="1.2"') + C(180, 216, 2, '#5a3e10');
    return s;
  }
  // a pin or needle pushed into a hole, seen end on: only its head shows
  const bxPinIn = (x, y, col = '#e8c86a') => C(x, y, 4.4, col) + C(x - 1.2, y - 1.2, 1.4, '#fff', 'opacity=".7"');
  // a lid lifted on its hinges at the back: the inside of the box below, the lid's own inside leaning back above it
  function bxOpenLid({ inner = '#1a0c06', wall = 'url(#gWood)', lid = 'url(#gWoodLt)', lidFx = '', bands = [], glowCol = 'Warm' } = {}) {
    return P('M66 150h228l16 76H50z', inner) + P('M66 150h228l-4 22H70z', wall, 'opacity=".9"') + P('M66 150h228l16 76H50z', 'url(#bxDeep)', 'opacity=".5"')
      + P('M66 150h228l16 76H50z', 'none', 'stroke="#000" stroke-opacity=".5" stroke-width="3"') + glow(180, 196, 90, glowCol, .35)
      + P('M66 150L78 92h204l12 58z', lid, lidFx) + P('M66 150L78 92h204l12 58z', '#000', 'opacity=".35"') + P('M66 150L78 92h204l12 58z', 'none', 'stroke="#000" stroke-opacity=".45" stroke-width="2"')
      + bands.map(x => P(`M${x - 8} 150l${(x - 180) * .06 + 2} -58h12l${(x - 180) * .06 + 2} 58z`, 'url(#gGold)', 'opacity=".85"')).join('')
      + R(66, 148, 228, 4, '#000', 'opacity=".5"')
      // the lid's own thickness along its far edge, and the two hinges that hold it to the back of the box
      + P('M78 92h204l1.4 7H76.6z', '#000', 'opacity=".45"')
      + [104, 256].map(x => R(x - 13, 143, 26, 12, 'url(#gGold)', 'rx="3"') + Ln(x - 13, 149, x + 13, 149, '#5a3e10', 1.2) + C(x - 7, 149, 1.6, '#5a3e10') + C(x + 7, 149, 1.6, '#5a3e10')).join('');
  }

  // the box on a velvet cloth, face on, its lid seen from above; the candle beside it is the only light
  function boxScene(st, face, inner) {
    let s = R(0, 0, W, H, '#0c0814') + glow(180, 280, 360, 'Warm', .25)
      + R(0, 404, W, 236, 'url(#gWoodDk)', 'filter="url(#fWood)"') + R(0, 404, W, 6, '#3a2010')
      + P('M10 448h340l10 192H0z', 'url(#gVelvet)', 'filter="url(#fCloth)"') + P('M10 448h340', 'none', 'stroke="#d6a94a" stroke-opacity=".4" stroke-width="2"');
    s += bxDefs + shadow(196, 500, 160, 22, .75);
    // four ball feet, two seen on each side; the turned one (front right) is the right view's left foot too
    const foot = x => shadow(x + 4, 504, 22, 5, .6) + E(x, 488, 20, 18, 'url(#gBrassRim)') + E(x - 5, 481, 9, 6, '#fff', 'opacity=".25"');
    const gone = done(st, 'foot') && { front: 278, right: 82 }[face];
    // the turned foot lies on its side by its stub, hollow up, as big as the others; the crescent in it till you take it
    if (gone) { const x = face === 'front' ? 314 : 40, cl = 'mbFoot' + face;
      s += shadow(x + 2, 510, 22, 5, .6) + E(x, 494, 20, 18, 'url(#gBrassRim)') + E(x, 481, 12, 5, '#140a02') + E(x - 6, 494, 7, 5, '#fff', 'opacity=".2"')
        + (done(st, 'bow') ? '' : `<clipPath id="${cl}"><rect x="${x - 32}" y="440" width="64" height="42"/></clipPath><g clip-path="url(#${cl})">` + item('bow', x, 473, .55, -10) + '</g>'); }
    s += [82, 278].map(x => x === gone ? R(x - 6, 470, 12, 10, 'url(#gGold)', 'rx="2"') + [473, 476].map(y => Ln(x - 6, y, x + 6, y, '#5a3e10', 1)).join('') : foot(x)).join('');
    // the lid, then the face; once the moons unlock it, the lid stands open on every side, as the other boxes' lids do
    if (done(st, 'phases')) s += bxOpenLid({ inner: '#120a22', wall: 'url(#gLacquer)', lid: 'url(#gLacquerTop)', glowCol: 'Warm' });
    else s += P('M66 150h228l16 76H50z', 'url(#gLacquerTop)') + P('M66 150h228l16 76H50z', '#000', 'filter="url(#fGrain)"') + P('M78 158h204l11 60H67z', 'none', 'stroke="#d6a94a" stroke-opacity=".55" stroke-width="2"')
      + moon('crescent', 180, 188, 16, '#e8c86a', 'transparent');
    s += R(50, 226, 260, 246, 'url(#gLacquer)') + R(50, 226, 260, 246, '#000', 'filter="url(#fGrain)"') + R(50, 226, 260, 8, 'url(#gGold)') + R(50, 464, 260, 8, 'url(#gGold)')
      + R(62, 242, 236, 214, 'none', 'stroke="#d6a94a" stroke-opacity=".5" stroke-width="2" rx="4"');
    // stars painted in gold
    for (const [x, y, r] of [[78, 262, 2], [284, 268, 1.6], [90, 436, 1.4], [272, 440, 2], [70, 350, 1.2], [292, 352, 1.4]]) s += C(x, y, r, '#f3d68a', 'opacity=".8"');
    s += bxShade('L') + inner;
    if (done(st, 'out')) s += glow(180, 470, 260, 'White', .9);
    return s + glow(-60, 300, 420, 'Candle', .9) + vignette(1.1);
  }
  const box = {
    front(st) {
      const glass = done(st, 'eye');
      let s = C(180, 296, 52, 'url(#gBrassRim)') + C(180, 296, 44, glass ? '#1e3a8a' : '#05040a');
      if (glass) s += st.L.shown.map((k, i) => moon(k, 147 + i * 22, 296, 9, '#f4ecd0', '#0a1034')).join('') + C(180, 296, 44, 'url(#gGlass)') + glow(180, 296, 60, 'White', .1);
      else s += C(180, 296, 44, '#000', 'opacity=".6"') + P('M150 276a40 40 0 0 1 30-18', 'none', 'stroke="#fff" stroke-opacity=".12" stroke-width="3"');
      s += R(106, 364, 148, 56, 'url(#gBrassBody)', 'rx="10"') + ['new', 'crescent', 'half', 'full'].map((k, i) => C(128 + i * 35, 392, 13, '#2a1a04') + moon(k, 128 + i * 35, 392, 10, '#f3d68a', '#1a1208')).join('') + roomDots(st, 'phases', 180, 373, .42);
      // the turned foot lies on its side by the box, its hollow showing; the crescent it held beside it
      return boxScene(st, 'front', s);
    },
    right(st) {
      const open = done(st, 'drawer');
      // a little constellation inlaid in gold
      const cs = [[112, 276], [146, 258], [182, 270], [214, 252], [248, 284]];
      let s = cs.slice(1).map(([x, y], i) => Ln(cs[i][0], cs[i][1], x, y, '#d6a94a', 1, 'stroke-opacity=".4"')).join('') + cs.map(([x, y], i) => Art.starPath(x, y, i % 2 ? 4 : 5.5, 2, 5, 0)).join('');
      if (!open) s += R(114, 336, 132, 56, '#0e0a1a', 'rx="4"') + R(118, 340, 124, 48, 'url(#gLacquerSide)', 'rx="3"') + R(118, 340, 124, 2, '#fff', 'opacity=".12"') + C(180, 364, 7, 'url(#gBrassRim)');
      else s += bxDrawer(114, 336, 132, 56, { deep: 58, front: 'url(#gLacquerSide)', wall: '#140a22', floor: '#3a1a2a',
        inside: done(st, 'lens') ? '' : shadow(180, 374, 28, 5, .5) + E(180, 368, 26, 10, '#1e3a8a') + E(180, 368, 26, 10, 'url(#gGlass)') + E(180, 368, 26, 10, 'none', 'stroke="#c99a3e" stroke-width="2"') + E(172, 365, 8, 2.4, '#fff', 'opacity=".5"') });
      return boxScene(st, 'right', s);
    },
    back(st) {
      const poked = done(st, 'poke');
      let s = C(180, 276, 20, 'url(#gBrassRim)') + [0, 60, 120, 180, 240, 300].map(a => { const x = 180 + 22 * Math.cos(a * Math.PI / 180), y = 276 + 22 * Math.sin(a * Math.PI / 180); return E(x, y, 6, 4, '#d6a94a', `transform="rotate(${a} ${x} ${y})" opacity=".7"`); }).join('')
        + C(180, 276, 3, '#05040a') + (poked ? bxPinIn(180, 276) : '');
      // the keyhole: a crescent, and the slot for the key's bit under it
      s += R(156, 372, 48, 64, 'url(#gBrassBody)', 'rx="8"') + P('M191 384A14 14 0 1 0 191 412A17 17 0 0 1 191 384z', '#05040a') + R(174.5, 404, 5, 20, '#05040a', 'rx="1.5"') + P('M191 384A14 14 0 1 0 191 412', 'none', 'stroke="#fff" stroke-opacity=".18" stroke-width="1"');
      s += T(180, 334, 12, '#d6a94a', 'BY MOONLIGHT ONLY', 'letter-spacing="2.5" font-family="Georgia,serif" opacity=".7"');
      return boxScene(st, 'back', s);
    },
    left(st) {
      const slid = done(st, 'slide');
      // a panel of paler wood set in the lacquer, in gold-lipped grooves top and bottom; it slides away into the box
      // through a slit at its right edge, leaving its end in the slit
      let s = R(108, 256, 144, 6, 'url(#gGold)', 'rx="2"') + R(108, 392, 144, 6, 'url(#gGold)', 'rx="2"');
      if (slid) s += R(112, 262, 136, 130, '#05040a') + R(116, 262, 128, 130, 'url(#bxDeep)') + R(116, 266, 4, 122, '#fff', 'opacity=".06"')
        + R(118, 380, 118, 8, '#2a1a3a') + R(118, 380, 118, 2, '#fff', 'opacity=".1"')   // a little ledge at the bottom of the hollow
        + (done(st, 'pin') ? '' : shadow(180, 381, 36, 2.4, .7) + Ln(146, 378, 212, 376, '#d6a94a', 2.6) + C(214, 376, 4, '#e8c86a') + C(146, 378, 1.6, '#fff', 'opacity=".6"'))
        + R(236, 262, 12, 130, 'url(#gWoodLt)', 'filter="url(#fWoodV)"') + R(236, 262, 12, 130, '#000', 'opacity=".25"');
      else s += R(112, 262, 136, 130, 'url(#gWoodLt)', 'filter="url(#fWoodV)"') + R(112, 262, 136, 130, 'none', 'stroke="#1a0c04" stroke-opacity=".5" stroke-width="2"')
        + R(112, 262, 4, 130, '#fff', 'opacity=".12"') + moon('full', 180, 327, 22, '#e8dcb8', '#000');
      s += R(248, 258, 4, 138, '#05040a');   // the slit it slides into
      return boxScene(st, 'left', s);
    },
    phases(st) {
      const pz = lockOf(st, 'phases').pz, solved = done(st, 'phases');
      let s = R(0, 0, W, H, 'url(#gLacquer)') + R(0, 0, W, H, '#000', 'filter="url(#fGrain)"');
      for (let i = 0; i < 40; i++) s += C((i * 89) % 360, (i * 157) % 640, (i % 3) * .6 + .6, '#f3d68a', 'opacity=".5"');
      // the wide brass bar of the box's front, close: the four moons in a row
      s += shadow(180, 430, 170, 16, .7) + R(14, 262, 332, 160, 'url(#gBrassBody)', 'rx="22"') + R(14, 262, 332, 160, '#000', 'rx="22" filter="url(#fGrain)"') + R(14, 262, 332, 160, 'none', 'rx="22" stroke="#5a3e10" stroke-width="2"');
      s += progress(pz.answer.length, st.pz.v.length, solved, 180, 286);
      pz.keys.forEach((k, i) => {
        const x = 72 + i * 72, y = 352, d = solved || st.pz.v.includes(k) ? 4 : 0;
        s += `<g data-pz="${k}" class="pzk" role="button" aria-label="${k} moon">` + shadow(x, y + 30, 32, 8, .6) + C(x, y, 34, 'url(#gBrassRim)') + C(x, y + d, 27, '#2a1a04') + (d ? C(x, y, 30, 'none', 'stroke="#000" stroke-opacity=".5" stroke-width="6"') : '')   // pressed in, it sits down inside its rim and stays there
          + moon(k, x, y + d, d ? 20 : 22, '#f4ecd0', '#141a30') + C(x, y + d, d ? 24 : 27, 'url(#gDome)', `opacity="${d ? .15 : .4}"`) + C(x, y, 36, 'transparent') + '</g>';
      });
      return s + glow(-40, 120, 420, 'Candle', .6) + vignette(.9);
    },
    inside(st) {
      // the lid stands up behind, its starry underside toward you; below it, looking down into the wide, shallow box
      let s = R(0, 0, W, H, '#0c0814') + P('M44 104h272l-10 116H54z', 'url(#gLacquerTop)') + P('M56 114h248l-8 96H64z', '#120a22');
      for (let i = 0; i < 18; i++) s += C(70 + (i * 47) % 220, 128 + (i * 31) % 72, (i % 3) * .6 + .7, '#f3d68a', 'opacity=".7"');
      s += moon('crescent', 262, 150, 13, '#e8c86a', 'transparent');
      // its rim, the four inside walls going down, the velvet floor
      s += bxDefs + shadow(180, 486, 176, 14, .7) + R(16, 220, 328, 256, 'url(#gLacquer)', 'rx="6"') + R(16, 220, 328, 256, '#000', 'rx="6" filter="url(#fGrain)"') + R(16, 220, 328, 5, 'url(#gGold)', 'rx="2"')
        + R(28, 232, 304, 232, '#120a22') + P('M28 232h304l-20 20H48z', '#2a1a40') + P('M28 232l20 20v192l-20 20z', '#1a1030') + P('M332 232l-20 20v192l20 20z', '#0a0614') + P('M28 464l20-20h264l20 20z', '#08040e')
        + R(48, 252, 264, 192, 'url(#gVelvet)', 'filter="url(#fCloth)"') + R(48, 252, 264, 192, 'url(#bxShadeL)', 'opacity=".6"') + R(48, 252, 264, 18, '#000', 'opacity=".35"');
      // the note, folded open
      s += shadow(180, 352, 70, 7, .5) + '<g transform="rotate(-3 180 316)">' + R(105, 274, 150, 84, '#f1e6cc', 'rx="2"') + R(105, 274, 150, 84, '#000', 'filter="url(#fGrain)"')
        + T(180, 304, 13.5, '#4a3020', 'Three feet stand firm.', 'font-family="Georgia,serif" font-style="italic" font-weight="400"') + T(180, 330, 13.5, '#4a3020', 'One turns.', 'font-family="Georgia,serif" font-style="italic" font-weight="400"') + '</g>';
      // the key's groove in the velvet
      s += R(110, 396, 140, 26, '#2a0a18', 'rx="10"');
      if (!done(st, 'shaft')) s += item('shaft', 184, 409, 2.75, 30);   // the same key as on the shelf: threaded end, two teeth
      return s + glow(-60, 300, 460, 'Candle', .8) + vignette(1);
    },
  };

  // ------------------------------------------------------------------ LIGHTS OUT: shared bits for the four dark rooms
  // the rooms share one eye level: room() sends the floorboards to (180, 250), so the horizon outside a door is y 250 too
  const dkPt = ([x, y]) => `${Art.f(x)} ${Art.f(y)}`;
  const dkQuad = (pts, fill, ex = '') => P('M' + pts.map(dkPt).join('L') + 'z', fill, ex);
  // something hung on a wall: a soft shadow just below and right of it (not a floor shadow)
  const dkHung = (x, y, w, h, rx = 4, op = .4) => R(x + 3, y + 5, w, h, '#000', `rx="${rx}" opacity="${op}" filter="url(#fSoft)"`);
  const dkScrews = pts => pts.map(([x, y]) => C(x, y, 2.2, '#c0c6cc') + Ln(x - 1.4, y - 1.4, x + 1.4, y + 1.4, '#3a3e44', .8)).join('');
  // a cable run in a metal conduit, clipped to the wall, from the ceiling down to a box
  const dkConduit = (x, y0, y1) => { let s = R(x - 3.5, y0, 7, y1 - y0, '#4a4e54') + R(x - 2, y0, 2, y1 - y0, '#8a9098', 'opacity=".6"');
    for (let y = y0 + 22; y < y1 - 8; y += 46) s += R(x - 6, y, 12, 5, '#5a5e64', 'rx="1"') + C(x, y + 2.5, 1.2, '#2a2e32');
    return s; };
  // the night outside a doorway, clipped to it. kind: street (the lamp shop), yard (the post office), alley (the theatre)
  const DK_STARS = [[14, 18], [52, 40], [88, 12], [130, 34], [170, 20], [212, 46], [250, 14], [290, 36], [330, 22], [30, 70], [110, 64], [196, 76], [276, 70], [342, 58], [70, 96], [232, 100], [150, 110], [312, 112]];
  function dkNight(x, y, w, h, kind, id) {
    let s = `<defs><clipPath id="dkc${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath></defs><g clip-path="url(#dkc${id})">`;
    s += R(x, y, w, h, 'url(#gSky)') + DK_STARS.map(([sx, sy], i) => C(sx, 100 + sy, i % 3 ? .9 : 1.4, '#f4efd8', `opacity="${.4 + (i % 4) * .15}"`)).join('');
    const gnd = y + h, cob = (y0, col) => { let c = R(x, y0, w, gnd - y0, col); for (let yy = y0 + 6, k = 6; yy < gnd; k *= 1.35, yy += k) c += Ln(x, yy, x + w, yy, '#000', 1, 'stroke-opacity=".22"'); return c + Art.boards(gnd, y0, 180, 250, 26, '#000', .16); };
    if (kind === 'street') {
      // one street, fixed in the world: the doorway and the door's glass look onto the same houses, moon and lamp
      { const x = 100, w = 160;
      // the far pavement at 292; houses across the road, a lit window or two; a street lamp on the kerb
      s += moon('full', x + w * .78, 162, 11) + glow(x + w * .78, 162, 60, 'White', .35);
      s += R(x - 20, 150, w + 40, 142, '#2a2238') + R(x - 20, 150, w + 40, 142, 'url(#pBrick)', 'opacity=".35"') + P(`M${x - 20} 150h${w + 40}l-12-16H${x - 8}z`, '#1a1428');
      for (const [wx, wy, lit] of [[x + 10, 176, 1], [x + 58, 176, 0], [x + 104, 176, 0], [x + 10, 232, 0], [x + 58, 232, 1], [x + 104, 232, 0]]) s += R(wx, wy, 24, 34, lit ? '#ffcf7a' : '#141a2e') + R(wx, wy, 24, 34, 'none', 'stroke="#4a3a4a" stroke-width="2"') + Ln(wx + 12, wy, wx + 12, wy + 34, '#4a3a4a', 1.4) + (lit ? glow(wx + 12, wy + 17, 30, 'Warm', .5) : '');
      s += R(x, 286, w, 8, '#3a3644') + cob(294, '#1e1c28') + R(x, 294, w, 3, '#000', 'opacity=".4"');
      const lx = x + w * .3; s += R(lx - 2, 196, 4, 96, '#14161a') + P(`M${lx - 9} 196h18l-4-16h-10z`, '#ffe9b8') + P(`M${lx - 11} 196h22M${lx - 6} 180h12`, 'none', 'stroke="#14161a" stroke-width="2.4"') + glow(lx, 190, 70, 'Warm', .8) + E(lx, 300, 40, 6, '#ffcf7a', 'opacity=".12"');
      }
    } else if (kind === 'yard') {
      // a cobbled yard; its brick wall across, the iron gate standing open, a lamp over it now the power's on
      s += moon('full', x + w * .74, y + 40, 10) + glow(x + w * .74, y + 40, 56, 'White', .35);
      s += R(x, 222, w, 66, '#3a2420') + R(x, 222, w, 66, 'url(#pBrick)', 'opacity=".6"') + R(x, 218, w, 6, '#4a3a34');
      const gx = x + w * .42; s += R(gx, 234, 40, 54, '#0a0e1a') + [0, 1, 2, 3, 4, 5].map(i => Ln(gx + 3 + i * 6.8, 236, gx + 3 + i * 6.8, 288, '#2a2e34', 2)).join('') + Ln(gx, 244, gx + 40, 244, '#2a2e34', 2) + Ln(gx, 278, gx + 40, 278, '#2a2e34', 2)
        + P(`M${gx - 6} 238l6 -4h40l6 4`, 'none', 'stroke="#2a2e34" stroke-width="3"') + R(gx + 14, 210, 12, 10, '#ffe9b8', 'rx="2"') + glow(gx + 20, 214, 70, 'Warm', .9) + E(gx + 20, 296, 50, 8, '#ffcf7a', 'opacity=".14"');
      s += cob(288, '#24222a');
      s += R(x + 8, 300, 30, 22, '#5a4a30') + R(x + 8, 300, 30, 4, '#6a5a3a') + R(x + 12, 290, 22, 12, '#6a5a3a');   // crates by the wall
    } else {
      // a narrow alley: the back of the next building, close; a drainpipe, a bin, wet cobbles shining under the door lamp
      s += moon('crescent', x + w * .3, y + 22, 8) + R(x, 170, w, 130, '#2e1c18') + R(x, 170, w, 130, 'url(#pBrick)', 'opacity=".55"') + R(x, 170, w, 40, '#000', 'opacity=".3"') + R(x, 164, w, 8, '#1a1c20') + R(x, 172, w, 2, '#000', 'opacity=".5"');
      s += R(x + w * .7, 170, 7, 130, '#1a1c20') + R(x + w * .7 + 1.5, 170, 2, 130, '#4a4e54', 'opacity=".6"');
      s += R(x + w * .18, 196, 34, 40, '#ffcf7a', 'opacity=".75"') + R(x + w * .18, 196, 34, 40, 'none', 'stroke="#3a2a22" stroke-width="3"') + Ln(x + w * .18 + 17, 196, x + w * .18 + 17, 236, '#3a2a22', 2) + glow(x + w * .18 + 17, 216, 40, 'Warm', .5);
      s += cob(300, '#1e1a1e') + E(x + w * .5, 340, 40, 8, '#9fc0ff', 'opacity=".18"');
      s += R(x + w * .74, 262, 26, 38, '#2a3a2e', 'rx="2"') + R(x + w * .72, 258, 30, 6, '#3a4a3e', 'rx="2"');
      s += glow(x + w * .5, y - 10, 160, 'Warm', .35);
    }
    return s + '</g>';
  }
  // ------------------------------------------------------------------ THE LAMP SHOP
  // the shop is drawn as it is; the darkness on top, with your light cut out of it, comes from the screen
  const powered = st => done(st, 'power');
  const shopRoom = () => room({ wall: 'url(#gWallShop)', paper: 'url(#pStripe)', floorY: 500, beams: false }) + R(0, 330, W, 154, 'url(#pPanel)', 'opacity=".9"');
  // the shop door's sign on its string, inside the glass; its lock and handle
  const SHOP_DOOR = { x: 100, y: 116, w: 160, h: 386 };
  const shopSign = () => C(180, 134, 2, '#8a6420') + Ln(180, 134, 138, 156, '#c8b898', 1.2) + Ln(180, 134, 222, 156, '#c8b898', 1.2) + R(122, 159, 120, 46, '#000', 'rx="4" opacity=".3"') + R(120, 156, 120, 46, '#7a1a1a', 'rx="4"') + T(180, 179, 20, '#f4e8c8', 'CLOSED', 'letter-spacing="3" font-family="Georgia,serif"');
  const shopLock = () => R(166, 322, 44, 56, 'url(#gBrassBody)', 'rx="6"') + C(188, 342, 5, '#1a0c04') + P('M185.6 342h4.8l1.6 12h-8z', '#1a0c04') + C(228, 355, 10, '#000', 'opacity=".3" filter="url(#fSoft)"') + C(226, 352, 10, 'url(#gBrassRim)');
  const pendant = (x, on) => E(x, 87, 7, 2.5, '#2a2620') + Ln(x, 86, x, 70 + 2, '#1a1a1a', 2) + R(x - 4, 66, 8, 6, '#2a2620', 'rx="1"') + P(`M${x - 22} 92c0-14 10-22 22-22s22 8 22 22z`, '#2e4a40') + P(`M${x - 18} 88c2-8 8-13 14-14`, 'none', 'stroke="#fff" stroke-opacity=".18" stroke-width="2"') + E(x, 92, 22, 4, on ? '#fff3c8' : '#3a3a30') + (on ? glow(x, 100, 190, 'Warm', 1) : '');
  const shopLight = st => powered(st) ? R(0, 0, W, H, '#ffcf7a', 'opacity=".06" style="mix-blend-mode:screen" pointer-events="none"') : R(0, 0, W, H, '#0a1418', 'opacity=".3" pointer-events="none"');
  // a lantern for the shelves: ring handle, brass top, glass with a wick, a base
  const shopLamp = (x, y, s = 1, col = '#2e2a26') => `<g transform="translate(${x} ${y}) scale(${s})">` + P('M-6 -30c0-9 12-9 12 0', 'none', `stroke="${col}" stroke-width="2"`) + P('M-14 -30h28l-5 8h-18z', col) + R(-13, -22, 26, 34, '#a8c4c8', 'rx="4" opacity=".3"')
    + R(-2, 2, 4, 8, '#e8e0cc', 'opacity=".7"') + P('M-13 -22v34M13 -22v34', 'none', `stroke="${col}" stroke-width="2.4"`) + R(-16, 12, 32, 10, col, 'rx="3"') + R(-13, -22, 26, 34, 'url(#gGlass)', 'rx="4"') + '</g>';
  // a small bracket under a wall shelf
  const shelfBracket = (x, y) => P(`M${x - 2} ${y}h4v14l-14 -14z`, '#3a2414');
  // the shades hanging over the lamp shelves: a globe, a bell, a tulip, a drum; each on its cord from the ceiling
  function shopShade(x, i, on) {
    const glass = on ? '#ffeebb' : '#c8dce0', op = on ? .75 : .2, rim = '#8a6420';
    let s = E(x, 88, 6, 2.2, '#2a2620') + Ln(x, 87, x, 146, '#1a1a1a', 1.6) + R(x - 5, 144, 10, 8, 'url(#gGold)', 'rx="1"');
    const shape = [`M${x - 6} 154c-30 6-34 50-14 60h40c20-10 16-54-14-60z`, `M${x - 30} 214c0-40 12-62 30-62s30 22 30 62z`, `M${x - 6} 152c-16 6-26 24-24 44 2 14 12 20 30 20s28-6 30-20c2-20-8-38-24-44z`, `M${x - 26} 156h52l4 58h-60z`][i];
    s += R(x - 9, 150, 18, 6, 'url(#gGold)', 'rx="1"') + P(shape, glass, `opacity="${op}"`) + C(x, 192, 8, on ? '#fffbe8' : '#d8d0b8', `opacity="${on ? 1 : .45}"`) + (on ? P(`M${x - 3} 193c1-3 5-3 6 0`, 'none', 'stroke="#ff9a3a" stroke-width=".8"') : '')
      + P(shape, 'url(#gGlass)') + P(shape, 'none', `stroke="${rim}" stroke-opacity=".5" stroke-width="1.2"`) + E(x, 214, i === 2 ? 22 : i === 0 ? 12 : 30, 2.4, rim, 'opacity=".8"')
      + P(`M${x - 18} ${[176, 196, 180, 172][i]}c0-10 4-16 10-20`, 'none', 'stroke="#fff" stroke-opacity=".45" stroke-width="2.4" stroke-linecap="round"');
    return s + (on ? glow(x, 190, 90, 'Warm', 1) : '');
  }
  const shop = {
    counter(st) {
      const on = powered(st);
      let s = shopRoom() + pendant(90, on) + pendant(270, on);
      // the shelves behind, with boxes of wicks and mantles
      for (const y of [176, 252]) s += R(20, y, 320, 8, 'url(#gWoodLt)') + R(20, y + 8, 320, 3, '#0007') + shelfBracket(40, y + 8) + shelfBracket(320, y + 8);
      const boxCols = ['#8a3a2a', '#c89a3a', '#3a5a7a', '#5a7a3a', '#7a4a6a'];
      for (let i = 0; i < 9; i++) s += R(28 + i * 35, 140 + (i % 3) * 6, 28, 36 - (i % 3) * 6, boxCols[i % 5], 'rx="2"') + R(28 + i * 35, 150, 28, 6, '#f1e6cc', 'opacity=".6"') + R(28 + i * 35, 140 + (i % 3) * 6, 4, 36 - (i % 3) * 6, '#000', 'opacity=".18"');
      for (let i = 0; i < 6; i++) s += shopLamp(52 + i * 52, 234.4, .8);
      // the counter, and the dark gap under it
      s += shadow(180, 504, 180, 10, .7) + R(14, 328, 332, 18, 'url(#gWoodLt)', 'filter="url(#fWood)"') + R(14, 344, 332, 4, '#0008') + R(22, 348, 316, 122, 'url(#gWood)', 'filter="url(#fWoodV)"')
        + [34, 134, 234].map(x => R(x, 360, 92, 98, 'none', 'stroke="#1a0c04" stroke-opacity=".5" stroke-width="2"')).join('') + R(22, 470, 316, 30, '#050302') + R(22, 470, 316, 3, '#000', 'opacity=".6"');
      if (!done(st, 'shopKey')) s += item('shopKey', 180, 488, .6, -8);
      // the lantern, the bell, the till
      if (!done(st, 'lantern')) s += shadow(76, 334, 28, 5) + item('lantern', 76, 290, 2.1);   // as it looks on the shelf: empty, clear glass

      s += shadow(152, 330, 20, 4) + E(152, 328, 18, 4, '#3a2a18') + P('M138 328c0-14 6-20 14-20s14 6 14 20z', 'url(#gGold)') + C(152, 306, 3, 'url(#gGold)') + P('M142 322c0-7 3-11 7-12', 'none', 'stroke="#fff" stroke-opacity=".5" stroke-width="1.6"');
      s += shadow(254, 332, 56, 6) + P('M208 330l6-58h80l6 58z', 'url(#gBrassBody)') + R(214, 236, 80, 38, 'url(#gBrassBody)', 'rx="6"') + R(222, 244, 64, 22, '#1a1208', 'rx="3"')
        + T(254, 255, 14, '#f4e8c8', done(st, 'till') ? '2 6 0 4' : typed(st.run.pz.till || { v: '' }, 4), 'font-family="Georgia,serif"')
        + [...Array(12)].map((_, i) => C(236 + (i % 3) * 18, 281 + Math.floor(i / 3) * 11, 4, '#efe6d0')).join('')   // 1 to 9, C, 0, OK: as in its close-up + R(206, 326, 96, 8, '#5a3e10', 'rx="2"');
      // the till's drawer, shot out over the edge of the counter
      if (done(st, 'till')) s += shadow(254, 352, 50, 5) + R(208, 328, 92, 10, '#1a0e06') + E(232, 333, 6, 2, 'url(#gGold)') + E(270, 334, 6, 2, 'url(#gGold)') + [0, 1, 2, 3].map(i => R(211 + i * 22, 329, 20, 8, 'none', 'stroke="#5a3e10" stroke-width="1"')).join('') + R(204, 336, 100, 16, 'url(#gBrassBody)', 'rx="3"') + R(244, 341, 20, 5, '#5a3e10', 'rx="2"');   // its four compartments
      return s + shopLight(st) + vignette();
    },
    till(st) {
      const open = done(st, 'till');
      let s = R(0, 0, W, H, '#1a120c') + R(0, 560, W, 80, 'url(#gWoodLt)', 'filter="url(#fWood)"');
      s += shadow(180, 566, 160, 16, .7) + P('M30 560l14-110h272l14 110z', 'url(#gBrassBody)') + R(40, 70, 280, 390, 'url(#gBrassBody)', 'rx="20"') + R(40, 70, 280, 390, '#000', 'rx="20" filter="url(#fGrain)"')
        + R(40, 70, 280, 390, 'none', 'rx="20" stroke="#5a3e10" stroke-width="2"') + P('M60 90c40-30 200-30 240 0', 'none', 'stroke="#f6dc90" stroke-width="3" opacity=".6"');
      s += R(80, 116, 200, 74, '#1a1208', 'rx="10"') + T(180, 154, 40, '#f4e8c8', typed(st.pz, 4), 'font-family="Georgia,serif" letter-spacing="2"');
      s += pad(118, 236, { gap: 62, size: 48, face: 'url(#gEnamel)', rim: '#6a4a14', ink: '#3a2410', ok: '#2a6a2a', clear: '#8a2a1a', round: true });
      // the drawer, shut or out with the coins in it
      if (!open) s += R(56, 476, 248, 52, '#5a3e10', 'rx="6"') + R(62, 482, 236, 40, 'url(#gBrassBody)', 'rx="4"') + R(160, 496, 40, 10, '#3a2410', 'rx="5"');
      else {
        s += R(46, 470, 268, 82, '#3a2410', 'rx="6"') + R(54, 476, 252, 58, '#1a0e06', 'rx="4"') + R(46, 534, 268, 18, 'url(#gBrassBody)', 'rx="4"');
        for (let i = 0; i < 4; i++) s += R(62 + i * 62, 480, 54, 50, 'none', 'stroke="#5a3e10" stroke-width="2"');
        for (const [x, y] of [[78, 506], [90, 500], [204, 510], [262, 504], [276, 512]]) s += E(x, y, 10, 4, 'url(#gGold)');
        if (!done(st, 'fuse')) s += item('fuse', 213, 504, 1);   // in the third compartment, clear of the dividers
      }
      return s + shopLight(st) + vignette(.9);
    },
    shelves(st) {
      const on = powered(st), strong = done(st, 'light');
      let s = shopRoom();
      // hanging lamps for sale, each with a price tag tied to its rim; once taken, only the strings hang there
      const tagsTaken = done(st, 'tags');
      [75, 145, 215, 285].forEach((x, i) => {
        s += shopShade(x, i, on) + Ln(x, 215, x + 4, tagsTaken ? 246 : 256, '#c8b898', 1);
        if (!tagsTaken) s += `<g transform="rotate(${[-8, 6, -4, 9][i]} ${x + 4} 256)">` + P(`M${x - 10} 262l14-8 14 8v32h-28z`, '#efe2c4') + C(x + 4, 262, 2, '#6a5a40') + R(x - 10, 290, 28, 4, '#000', 'opacity=".08"') + '</g>';
      });
      // the pencilled prices: too faint for a candle; the lantern's light shows them
      const nums = st.L.tags.map((n, i) => T([79, 149, 219, 289][i], 280, 16, '#5e5868', n, 'font-family="Georgia,serif" font-style="italic"')).join('');
      if (tagsTaken) { /* on the shelf now */ }
      else if (st.beam && strong) s += `<g mask="url(#mReveal)">${nums}</g>`;
      // the shelving, standing on the floor: lamps for sale, and cans at the bottom
      s += shadow(180, 546, 176, 8, .7) + R(16, 316, 328, 230, 'url(#gWoodDk)', 'filter="url(#fWoodV)"') + R(12, 308, 336, 10, 'url(#gWoodLt)', 'rx="2"') + R(12, 318, 336, 3, '#0008');
      for (const y of [420, 534]) s += R(16, y, 328, 10, 'url(#gWoodLt)', 'filter="url(#fWood)"') + R(16, y + 10, 328, 3, '#0008');
      s += R(16, 316, 10, 230, 'url(#gWood)', 'filter="url(#fWoodV)"') + R(334, 316, 10, 230, 'url(#gWood)', 'filter="url(#fWoodV)"') + R(16, 326, 328, 14, '#000', 'opacity=".25"');
      for (let i = 0; i < 5; i++) s += shadow(56 + i * 62, 420, 20, 3, .5) + shopLamp(56 + i * 62, 394, 1.05, i % 2 ? '#5a3e10' : '#2e2a26');
      for (const [x, col, lab] of [[60, '#7a3a2a', 'WICKS'], [120, '#3a5a2a', 'MANTLES'], [184, '#6a6a6a', 'GLASS']]) s += shadow(x, 534, 24, 3, .5) + R(x - 22, 470, 44, 64, col, 'rx="4"') + R(x - 22, 486, 44, 18, '#efe2c4', 'opacity=".75"') + T(x, 495, 6.5, '#3a2a1a', lab, 'letter-spacing=".5"') + R(x - 22, 470, 6, 64, '#fff', 'opacity=".1" rx="3"');
      if (!done(st, 'oil')) s += shadow(284, 534, 26, 3, .5) + item('oil', 284, 504, 1.75);
      return s + shopLight(st) + vignette();
    },
    door(st) {
      const on = powered(st), out = done(st, 'out');
      // the sign hung inside the glass, the lock and the handle: drawn once, on the door shut or on it open
      let s = shopRoom() + pendant(180, on);
      // a price list pinned by the door
      s += dkHung(30, 120, 50, 80, 1, .3) + R(30, 120, 50, 80, '#efe2c4', 'opacity=".95"') + ['LAMPS', 'OIL', 'WICKS'].map((w, i) => T(55, 140 + i * 20, 9, '#3a3040', w, 'letter-spacing="1"')).join('') + C(55, 125, 2.4, '#c8402a');
      // the doorway; open at the end, the door swung in on its hinges and the night street beyond
      s += R(92, 108, 176, 394, '#1a1410') + R(92, 108, 176, 4, '#3a2a20');
      if (out) {
        s += dkNight(100, 116, 160, 386, 'street', 'ls2') + R(100, 492, 160, 10, '#2a2420');
      } else {
        // the door: glass in the top half; the shutter down outside, or rolled up once the power's back
        s += R(100, 116, 160, 386, 'url(#gWood)', 'filter="url(#fWoodV)"');
        if (on) s += (st.leaf ? R(116, 132, 128, 172, '#141a26') : dkNight(116, 132, 128, 172, 'street', 'ls1')) + R(116, 132, 128, 12, '#4a5058') + R(116, 142, 128, 3, '#2a2e34');
        else { s += R(116, 132, 128, 172, '#2a2e34'); for (let y = 136; y < 304; y += 10) s += R(116, y, 128, 5, '#4a5058'); }
        s += R(116, 132, 128, 172, 'url(#gGlass)') + R(116, 304, 128, 6, '#1a1410') + R(118, 330, 124, 150, 'none', 'stroke="#1a0c04" stroke-opacity=".5" stroke-width="2"');
        s += shopSign() + dkHung(166, 322, 44, 56, 6, .35) + shopLock();
      }
      // the fuse box, its cable running up to the ceiling
      s += dkConduit(318, 92, 202) + dkHung(264, 200, 72, 102) + R(264, 200, 72, 102, 'url(#gGrey)', 'rx="4"') + R(264, 200, 72, 102, '#000', 'rx="4" filter="url(#fGrain)"') + dkScrews([[269, 205], [331, 205], [269, 297], [331, 297]]);
      // three fuse holders, each a pair of clips; the fuses in them are the glass fuse you carry, standing up. The right-hand
      // holder is empty until you put yours in
      const fuseUp = x => R(x - 4, 224, 8, 28, '#bfe3ff', 'rx="2" opacity=".6"') + Ln(x, 225, x, 251, '#c46a3a', 1.2) + R(x - 5, 218, 10, 8, '#c0c6cc', 'rx="1.5"') + R(x - 5, 250, 10, 8, '#c0c6cc', 'rx="1.5"');
      s += R(272, 210, 56, 80, '#1a1c20', 'rx="2"') + [285, 300, 315].map(x => R(x - 6, 216, 12, 4, '#5a5e64') + R(x - 6, 256, 12, 4, '#5a5e64')).join('') + fuseUp(285) + fuseUp(300) + (on ? fuseUp(315) : '')
        + C(300, 274, 4, on ? '#4dff88' : '#5a1a1a') + (on ? glow(300, 274, 20, 'Green', .9) : '');
      return s + shopLight(st) + vignette();
    },
  };

  // ------------------------------------------------------------------ THE NIGHT TRAIN
  // a sleeper compartment: curved cream ceiling, panelled walls, a carpet; one small lamp overhead
  const compartment = () => {
    let s = R(0, 0, W, H, 'url(#gWood)', 'filter="url(#fWoodV)"') + R(0, 0, W, H, '#1a0c06', 'opacity=".35"');
    s += P('M0 0h360v74c-70-26-290-26-360 0z', '#e6d8bc') + P('M0 74c70-26 290-26 360 0', 'none', 'stroke="#b89a5a" stroke-width="3"') + grain(0, 0, W, 74);
    for (const x of [0, 120, 240]) s += R(x + 8, 90, 104, 370, 'none', 'stroke="#120804" stroke-opacity=".45" stroke-width="2" rx="4"');
    s += R(0, 456, W, 14, '#2a1808') + R(0, 456, W, 2, '#6a4a2a');
    s += R(0, 470, W, 170, '#3a1a26', 'filter="url(#fCloth)"') + [...Array(6)].map((_, i) => P(`M${i * 70 - 20} 470l${-40 + i * 16} 170`, 'none', 'stroke="#d6a94a" stroke-opacity=".12" stroke-width="2"')).join('') + R(0, 470, W, 40, '#000', 'opacity=".35"');
    return s;
  };
  const trainLamp = () => E(180, 52, 34, 8, '#2a1a0a') + P('M150 52c0 12 14 18 30 18s30-6 30-18z', '#ffe9b8', 'opacity=".9"') + glow(180, 70, 340, 'Warm', .6);
  const shape = (k, x, y, r, fill, ex = '') => k === 'circle' ? C(x, y, r, fill, ex)
    : k === 'triangle' ? P(`M${x} ${y - r}L${x + r * .95} ${y + r * .72}H${x - r * .95}z`, fill, ex)
    : k === 'diamond' ? P(`M${x} ${y - r * 1.1}L${x + r * .85} ${y}L${x} ${y + r * 1.1}L${x - r * .85} ${y}z`, fill, ex)
    : R(x - r * .8, y - r * .8, r * 1.6, r * 1.6, fill, ex);
  // the suitcase seen from above: straps, the brass dial plate, and the front edge with its two catches. Opened, the catches
  // spring up and the lid lifts off the front edge: the red lining shows, the screwdriver handle in it. One drawing, room and close-up
  function caseFace(st) {
    const open = done(st, 'caseDial');
    let s = R(14, 190, 332, 270, '#6a3a1e', 'rx="18"') + R(14, 190, 332, 270, '#000', 'rx="18" filter="url(#fGrain)"') + R(14, 190, 332, 270, 'none', 'rx="18" stroke="#3a1e0c" stroke-width="4"')
      + R(28, 204, 304, 206, 'none', 'rx="12" stroke="#d6a94a" stroke-opacity=".35" stroke-width="2" stroke-dasharray="6 5"');
    for (const x of [92, 268]) s += R(x - 12, 190, 24, 226, '#3a1e0c');
    s += R(96, 228, 168, 150, 'url(#gBrassBody)', 'rx="14"') + R(96, 228, 168, 150, 'none', 'rx="14" stroke="#5a3e10" stroke-width="2"');
    if (!open) s += R(14, 416, 332, 44, '#4a2814', 'rx="10"') + Ln(30, 422, 330, 422, '#2a1408', 2) + [92, 268].map(x => R(x - 16, 408, 32, 22, 'url(#gGold)', 'rx="3"') + R(x - 4, 424, 8, 4, '#5a3e10')).join('');
    else {
      s += R(14, 416, 332, 44, '#1a0c08', 'rx="10"') + R(24, 424, 312, 30, '#7a2a3a', 'rx="6" filter="url(#fCloth)"') + R(14, 410, 332, 10, '#5a3018', 'rx="4"')
        + [92, 268].map(x => `<g transform="rotate(-40 ${x - 16} 408)">` + R(x - 16, 386, 32, 22, 'url(#gGold)', 'rx="3"') + '</g>' + R(x - 6, 404, 12, 6, '#5a3e10')).join('');
      if (!done(st, 'handle')) s += item('handle', 180, 440, 1.1, 80);
    }
    return s;
  }
  const train = {
    berth(st) {
      let s = compartment();
      // the luggage rack, the suitcase on it
      s += R(14, 132, 332, 5, 'url(#gGold)', 'rx="2"') + R(14, 142, 332, 3, 'url(#gGold)', 'rx="1.5"') + [30, 110, 190, 270, 340].map(x => Ln(x, 132, x - 4, 112, '#b68a3a', 2)).join('');
      // on the right of the rack, clear of the clock chip over the top middle
      // the suitcase: the same case as its close-up, drawn small, its catches up and lid lifted once opened
      s += shadow(290, 132, 40, 4) + '<g transform="translate(290 134) scale(.17) translate(-180 -460)">' + caseFace(st) + lockWindows(st, 'caseDial', [128, 180, 232], 268, 40, 70, 40) + '</g>' + glow(290, 110, 50, 'Warm', .35);
      // the window: night fields, poles, far lights, rain
      s += R(52, 148, 256, 158, '#2a1808', 'rx="16"') + R(62, 158, 236, 138, 'url(#gNight)', 'rx="10"')
        + P('M62 254c40-18 70-14 100-4s60 6 90-8 36-4 46-2v56H62z', '#070a18') + P('M62 270c50-10 110-6 236-14v40H62z', '#04060e')
        + [90, 170, 250].map(x => Ln(x, 206, x + 2, 262, '#04060e', 2.4) + Ln(x - 12, 212, x + 14, 212, '#04060e', 2)).join('')
        + [[120, 250, '#ffcf7a'], [216, 244, '#ffcf7a'], [270, 252, '#fff2d0']].map(([x, y, c]) => C(x, y, 2, c) + glow(x, y, 14, 'Candle', .8)).join('')
        + [...Array(18)].map((_, i) => { const x = 68 + (i * 41) % 224, y = 164 + (i * 53) % 120; return Ln(x, y, x - 10, y + 14, 'url(#gRain)', 1.1); }).join('')
        + R(62, 158, 236, 138, 'url(#gGlass)', 'rx="10" opacity=".55"') + R(62, 158, 236, 12, '#c8b48a', 'rx="4"') + R(62, 168, 236, 3, '#0006');
      // the fold-down table under the window, and the little recess behind it
      if (!done(st, 'tray')) s += R(116, 302, 128, 36, 'url(#gWoodLt)', 'rx="3" filter="url(#fWoodV)"') + R(116, 302, 128, 36, 'none', 'rx="3" stroke="#1a0c04" stroke-opacity=".5" stroke-width="2"') + R(170, 330, 20, 5, 'url(#gGold)', 'rx="2"');
      else {
        // folded down level: the wall it was stowed against, the hinge, and the table top coming out toward you
        s += R(116, 302, 128, 36, '#3a2414', 'rx="3"') + R(116, 302, 128, 8, '#000', 'opacity=".3"') + R(116, 334, 128, 4, '#8a929c')
          + shadow(180, 362, 80, 4, .6) + P('M116 338h128l9 16H107z', 'url(#gWoodLt)', 'filter="url(#fWood)"') + R(107, 354, 146, 5, '#6a4026') + R(107, 354, 146, 1.5, '#fff', 'opacity=".15"');
        if (!done(st, 'bit')) s += shadow(180, 349, 26, 2.4, .5) + item('bit', 180, 345, .95, 80);
      }
      // the berth: mattress, blanket over the front, pillow
      s += shadow(180, 470, 180, 10, .6) + R(14, 366, 332, 28, '#d8ccb0', 'rx="8"') + R(14, 366, 332, 28, '#000', 'rx="8" filter="url(#fCloth)" opacity=".4"')
        + P('M140 380h206v76c-40 8-160 8-206 0z', '#2a3a6a', 'filter="url(#fCloth)"') + P('M140 392h206', 'none', 'stroke="#d6a94a" stroke-opacity=".5" stroke-width="3"') + R(14, 392, 126, 64, '#3a2414', 'filter="url(#fWoodV)"');
      if (!done(st, 'pillow')) s += P('M30 378c0-8 6-12 14-12h76c8 0 14 4 14 12v20c0 6-4 10-10 10H40c-6 0-10-4-10-10z', 'url(#gPillow)', 'filter="url(#fCloth)"');
      else {
        s += '<g transform="rotate(-6 286 390)">' + P('M236 378c0-8 6-12 14-12h76c8 0 14 4 14 12v20c0 6-4 10-10 10h-84c-6 0-10-4-10-10z', 'url(#gPillow)', 'filter="url(#fCloth)"') + '</g>';
        if (!done(st, 'ticket')) s += shadow(76, 410, 30, 3, .5) + item('ticket', 76, 398, 1.2, -8);   // the same ticket as on the shelf
      }
      return s + trainLamp() + vignette();
    },
    case(st) {
      let s = R(0, 0, W, H, '#2a3a6a', 'filter="url(#fCloth)"') + R(0, 0, W, H, '#000', 'opacity=".35"');
      s += shadow(180, 470, 170, 20, .7) + caseFace(st) + wheels(lockOf(st, 'caseDial').pz, st.pz, 180, 303, { w: 44, gap: 52 });
      return s + glow(180, 40, 360, 'Warm', .55) + vignette(.9);
    },
    basin(st) {
      const fog = done(st, 'steam'), open = done(st, 'cupboard');
      let s = compartment();
      // a towel on its rail
      s += R(26, 196, 72, 5, 'url(#gSteel)', 'rx="2"') + P('M32 200h60v110c-10 6-50 6-60 0z', '#e8e0d0', 'filter="url(#fCloth)"') + P('M32 290h60', 'none', 'stroke="#8a3a3a" stroke-width="4"');
      // the mirror, clear or fogged, with what the steam shows
      s += R(104, 120, 152, 152, 'url(#gSteel)', 'rx="10"') + R(112, 128, 136, 136, 'url(#gMirror)', 'rx="6"') + P('M120 250l40-110M150 254l50-120', 'none', 'stroke="#fff" stroke-opacity=".12" stroke-width="8"');
      if (fog) s += R(112, 128, 136, 136, '#f2f2ee', 'rx="6" opacity=".62" filter="url(#fFuzz)"')
        // drawn with a fingertip: wide soft strokes wiped clear through the fog, a little wobbly, a drip running from each
        + '<g filter="url(#fChalk)">' + st.L.steam.map((k, i) => shape(k, 140 + i * 27, 196, 10, 'none', 'stroke="#7a8a96" stroke-width="4.6" stroke-linejoin="round" stroke-linecap="round" opacity=".85"')
          + Ln(140 + i * 27 + (i % 2 ? 3 : -2), 208, 140 + i * 27 + (i % 2 ? 3 : -2), 220 + (i * 5) % 12, '#7a8a96', 1.6, 'stroke-linecap="round" opacity=".6"')).join('') + '</g>';
      // the basin and its taps
      // a little washstand cabinet: an enamel top with the bowl set into it, a fixed panel, the cupboard below
      s += shadow(180, 462, 90, 6, .6) + R(104, 300, 152, 158, 'url(#gWood)', 'filter="url(#fWoodV)"') + R(104, 300, 152, 158, 'none', 'stroke="#1a0c04" stroke-opacity=".5" stroke-width="2"')
        + R(118, 312, 124, 34, 'url(#gWoodLt)', 'filter="url(#fWoodV)"') + R(118, 312, 124, 34, 'none', 'stroke="#1a0c04" stroke-opacity=".45" stroke-width="1.5"')
        + P('M104 288h152l8 10H96z', '#eceae4') + R(96, 298, 168, 8, 'url(#gEnamel)') + R(96, 306, 168, 3, '#0007') + E(180, 293, 54, 4.6, '#9aa09a') + E(180, 294, 44, 3, '#7a807a')
        + R(176, 270, 8, 22, 'url(#gSteel)', 'rx="3"') + P('M184 274h14v6h-8v6h-6z', 'url(#gSteel)') + C(166, 280, 6, '#c84a3a') + C(166, 280, 2, '#fff', 'opacity=".4"');
      if (fog) s += [0, 1, 2].map(i => P(`M${172 + i * 8} ${270 - i * 4}c-6-12 6-18 0-30`, 'none', 'stroke="#fff" stroke-opacity=".35" stroke-width="4" stroke-linecap="round" filter="url(#fSoft)"')).join('');
      // the cupboard under it
      s += R(118, 354, 124, 104, '#0e0704', 'rx="3"');
      if (!open) s += R(120, 356, 59, 100, 'url(#gWoodLt)', 'filter="url(#fWoodV)"') + R(181, 356, 59, 100, 'url(#gWoodLt)', 'filter="url(#fWoodV)"') + R(173, 396, 14, 18, 'url(#gGold)', 'rx="2"') + C(180, 402, 2, '#1a0c04') + R(179, 402, 2, 6, '#1a0c04');
      else {
        s += R(122, 420, 116, 4, '#3a2414') + P('M120 356L94 348V466L120 456z', 'url(#gWoodLt)', 'filter="url(#fWoodV)"') + P('M240 356L266 348V466L240 456z', 'url(#gWoodLt)', 'filter="url(#fWoodV)"')
          + P('M120 356L94 348V466L120 456zM240 356L266 348V466L240 456z', 'none', 'stroke="#1a0c04" stroke-opacity=".5" stroke-width="1.5"');
        s += R(244, 396, 14, 18, 'url(#gGold)', 'rx="2" transform="skewY(-17) translate(0 74)"') + item('cupKey', 251, 404, .42, 90);   // the little key, left in the lock on the open door
        if (!done(st, 'squareKey')) s += item('squareKey', 180, 410, .9);
      }
      // the reading lamp
      s += R(304, 228, 16, 26, 'url(#gGold)', 'rx="4"') + C(312, 234, 1.6, '#5a3e10') + C(312, 248, 1.6, '#5a3e10') + R(309, 208, 6, 22, 'url(#gGold)') + E(312, 210, 24, 4, '#2a1a12')
        + P('M290 152h44l8 58h-60z', '#7a2a2a') + P('M290 152h44l8 58h-60z', '#000', 'filter="url(#fCloth)" opacity=".4"') + E(312, 152, 22, 3, '#5a1a1a');
      return s + trainLamp() + vignette();
    },
    door(st) {
      const out = done(st, 'out'), vent = done(st, 'vent');
      let s = compartment();
      // the vent above the door
      if (!vent) s += R(30, 96, 88, 36, 'url(#gSteel)', 'rx="3"') + [0, 1, 2, 3, 4].map(i => R(36, 101 + i * 6, 76, 3, '#3a4048')).join('') + [[35, 101], [113, 101], [35, 127], [113, 127]].map(([x, y]) => C(x, y, 2, '#1a1e22')).join('');
      else {
        s += R(30, 96, 88, 36, '#05040a', 'rx="3"');
        if (!done(st, 'cupKey')) s += item('cupKey', 74, 114, .7, 10);
        s += shadow(84, 508, 54, 6, .5) + P('M40 494L124 490L136 516L46 522z', 'url(#gSteel)') + [0, 1, 2, 3].map(i => Ln(46 + i * 1.6, 498 + i * 5.6, 126 + i * 2.4, 494 + i * 5.6, '#3a4048', 2.4)).join('') + P('M46 522L136 516v3L46 525z', '#3a4048')
          + shadow(168, 522, 30, 3, .5) + item('driver', 168, 514, .75, -6);   // the screwdriver, put down by the fallen grille
      }
      // the sliding door and its corridor window
      s += R(86, 118, 188, 354, '#1a0e06');
      if (out) {
        // slid back into the wall: the corridor, its windows on the night, a brass rail, the carpet running along
        s += '<clipPath id="litTrainDoor"><rect x="94" y="126" width="172" height="340"/></clipPath><g clip-path="url(#litTrainDoor)">'
          + R(94, 126, 172, 340, 'url(#gWood)', 'filter="url(#fWoodV)"') + R(94, 126, 172, 22, '#e6d8bc') + R(94, 148, 172, 3, '#b89a5a')
          + [[100, 172], [186, 172]].map(([x, y]) => R(x - 4, y - 4, 82, 104, '#2a1808', 'rx="10"') + R(x, y, 74, 96, 'url(#gNight)', 'rx="8"') + P(`M${x} ${y + 76}c20-8 40-6 74-12v32H${x}z`, '#05081a')
            + [0, 1, 2, 3, 4].map(i => Ln(x + 8 + i * 15, y + 10 + (i * 23) % 50, x + 2 + i * 15, y + 22 + (i * 23) % 50, 'url(#gRain)', 1.1)).join('') + R(x, y, 74, 96, 'url(#gGlass)', 'rx="8" opacity=".5"')).join('')
          + R(94, 300, 172, 5, 'url(#gGold)', 'rx="2"') + [120, 240].map(x => R(x - 2, 304, 4, 10, '#8a6420')).join('') + R(94, 318, 172, 112, '#000', 'opacity=".18"')
          + R(94, 430, 172, 36, '#5a2236', 'filter="url(#fCloth)"') + R(94, 430, 172, 4, '#000', 'opacity=".4"') + Ln(94, 440, 266, 440, '#d6a94a', 1.5, 'stroke-opacity=".3"')
          + glow(180, 140, 120, 'Warm', .7) + '</g>'
          + P('M94 472H266L300 570H60z', '#ffcf7a', 'opacity=".08" style="mix-blend-mode:screen" pointer-events="none"');
      }
      else s += '<g>' + R(94, 126, 172, 340, 'url(#gWood)', 'filter="url(#fWoodV)"') + R(120, 144, 120, 116, '#0a0c14') + R(120, 144, 120, 116, 'url(#gGlass)')
        + [...Array(7)].map((_, i) => R(120, 146 + i * 16, 120, 9, '#c8b48a', 'opacity=".85"')).join('') + R(120, 274, 120, 170, 'none', 'stroke="#1a0c04" stroke-opacity=".5" stroke-width="2" rx="3"')
        + R(218, 286, 44, 62, 'url(#gSteel)', 'rx="5"') + R(231, 308, 18, 18, '#1a1e22', 'rx="2"') + R(236, 313, 8, 8, '#5a626c') + R(224, 330, 32, 8, '#3a4048', 'rx="4"') + '</g>';
      // the button panel by the door
      const solved = done(st, 'buttons');
      const bpz = lockOf(st, 'buttons').pz, lit = solved ? bpz.answer.length : (st.run.pz.buttons?.v || []).length;   // as close up: four lights over four buttons, two by two
      s += R(280, 244, 60, 96, 'url(#gBrassBody)', 'rx="8"') + [0, 1, 2, 3].map(i => C(298 + i * 8, 256, 2.6, i < lit ? '#ffe08a' : '#2a1c10', 'stroke="#000" stroke-opacity=".5" stroke-width=".5"')).join('') + (lit ? glow(310, 256, 18, 'Warm', .9) : '');
      bpz.keys.forEach((k, i) => { const x = 296 + (i % 2) * 28, y = 280 + Math.floor(i / 2) * 32; s += C(x, y, 11, 'url(#gEnamel)') + shape(k, x, y, 5, '#3a2410'); });
      // your coat on a hook
      s += C(52, 156, 5, 'url(#gGold)') + P('M40 162c-16 30-20 100-18 164h62c2-64-2-134-18-164z', '#3a3046', 'filter="url(#fCloth)"') + P('M58 200c6 40 10 90 10 126h16c2-64-2-134-18-164z', '#000', 'opacity=".28"') + P('M32 220c-2 30-4 70-4 104M44 210c-2 40-2 80 0 114M72 214c2 40 4 80 4 110', 'none', 'stroke="#1a1622" stroke-opacity=".55" stroke-width="2"') + P('M22 326h62', 'none', 'stroke="#1a1622" stroke-width="3"') + P('M46 160l6 40 6-40', 'none', 'stroke="#1a1622" stroke-width="3"');   // folds and a shaded side: cloth, not a flat shape
      return s + trainLamp() + vignette();
    },
    buttons(st) {
      const pz = lockOf(st, 'buttons').pz, solved = done(st, 'buttons');
      let s = R(0, 0, W, H, 'url(#gWood)', 'filter="url(#fWoodV)"') + R(0, 0, W, H, '#000', 'opacity=".3"');
      s += shadow(180, 472, 160, 18, .7) + R(24, 200, 312, 260, 'url(#gBrassBody)', 'rx="26"') + R(24, 200, 312, 260, '#000', 'rx="26" filter="url(#fGrain)"') + R(24, 200, 312, 260, 'none', 'rx="26" stroke="#5a3e10" stroke-width="2"');
      s += progress(pz.answer.length, st.pz.v.length, solved, 180, 244);
      pz.keys.forEach((k, i) => {
        const x = 124 + (i % 2) * 112, y = 314 + Math.floor(i / 2) * 92, d = solved || st.pz.v.includes(k) ? 4 : 0;
        s += `<g data-pz="${k}" class="pzk" role="button" aria-label="${k} button">` + shadow(x, y + 30, 32, 8, .6) + C(x, y + d, 32, 'url(#gBrassRim)') + C(x, y + d, 26, 'url(#gEnamel)')
          + shape(k, x, y + d, 12, '#3a2410') + C(x, y + d, 26, 'url(#gDome)', 'opacity=".35"') + C(x, y, 36, 'transparent') + '</g>';
      });
      return s + glow(180, 40, 380, 'Warm', .5) + vignette(.9);
    },
  };

  // ------------------------------------------------------------------ THE COMPASS BOX
  // an old sea chest on a chart table; a ship's lamp to one side
  function chestScene(st, inner) {
    let s = R(0, 0, W, H, '#0a0c14') + glow(180, 280, 360, 'Warm', .22)
      + R(0, 404, W, 236, 'url(#gWoodDk)', 'filter="url(#fWood)"') + R(0, 404, W, 6, '#3a2010')
      + P('M14 452h332l14 188H0z', '#d8c8a0') + P('M14 452h332l14 188H0z', '#000', 'filter="url(#fGrain)" opacity=".7"')
      + P('M40 500c40-20 80 10 120-6s70-14 110 4 40 30 60 20', 'none', 'stroke="#6a5a40" stroke-opacity=".5" stroke-width="2"') + P('M60 560c50-10 90 8 150-2s90 4 130-6', 'none', 'stroke="#6a5a40" stroke-opacity=".4" stroke-width="2" stroke-dasharray="4 4"');
    s += bxDefs + bxRest('R');
    // the chest: lid seen from above (lifted once its lock is open), then the face; brass corners and bands
    if (done(st, 'lidDial')) s += bxOpenLid({ inner: '#2a1208', wall: 'url(#gWoodLt)', lid: 'url(#gWood)', lidFx: 'filter="url(#fWood)"', bands: [118, 242] });
    else s += P('M66 150h228l16 76H50z', 'url(#gWoodLt)', 'filter="url(#fWood)"') + P('M66 150h228l16 76H50z', '#000', 'opacity=".2"') + [118, 242].map(x => P(`M${x - 8} 150h16l3 76h-22z`, 'url(#gGold)')).join('');
    s += R(50, 226, 260, 246, 'url(#gWood)', 'filter="url(#fWoodV)"') + R(50, 226, 260, 246, '#000', 'opacity=".15"') + R(50, 226, 260, 8, 'url(#gGold)') + R(50, 464, 260, 8, 'url(#gGold)');
    for (const [x, y] of [[50, 226], [278, 226], [50, 440], [278, 440]]) s += R(x, y, 32, 32, 'url(#gGold)', 'rx="3"') + C(x + 16, y + 16, 3, '#6a4a10');
    s += bxShade('R') + inner;
    if (done(st, 'out')) s += glow(180, 230, 260, 'White', .9);
    return s + glow(400, 180, 460, 'Candle', .8) + vignette(1.1);
  }
  const rosePts = (cx, cy, r) => [0, 90, 180, 270].map(a => { const t = a * Math.PI / 180, x = Math.sin(t), y = -Math.cos(t); return P(`M${cx} ${cy}L${cx + x * r - y * r * .18} ${cy + y * r + x * r * .18}L${cx + x * r} ${cy + y * r}z`, '#efe2c4') + P(`M${cx} ${cy}L${cx + x * r + y * r * .18} ${cy + y * r - x * r * .18}L${cx + x * r} ${cy + y * r}z`, '#8a3a2a'); }).join('');
  // the chest's keyhole is an anchor cut through the brass, like the anchor key's bow: ring, stock, shank and arms, with a dark lip round it
  const anchorHole = (x, y) => { const d = `M${x} ${y + 10}v24M${x - 8} ${y + 15}h16M${x - 12} ${y + 28}c5 8 19 8 24 0`, ring = w => C(x, y + 5, 4.5, 'none', `stroke-width="${w}"`);
    return '<g stroke="#5a3a0a" fill="none" stroke-linecap="round">' + P(d, 'none', 'stroke-width="8"') + ring(6) + '</g><g stroke="#05040a" fill="none" stroke-linecap="round">' + P(d, 'none', 'stroke-width="5"') + ring(3.4) + '</g>'; };
  const chest = {
    front(st) {
      const open = done(st, 'rose');
      let s = C(180, 330, 54, 'url(#gBrassRim)') + C(180, 330, 46, '#efe2c4') + C(180, 330, 46, '#000', 'filter="url(#fGrain)" opacity=".5"') + rosePts(180, 330, 40) + C(180, 330, 4, 'url(#gGold)') + roomDots(st, 'rose', 180, 393, .45)
        + [['N', 180, 280], ['E', 230, 330], ['S', 180, 380], ['W', 130, 330]].map(([t, x, y]) => T(x, y, 10, '#3a2410', t, 'font-family="Georgia,serif"')).join('');
      // a drawer with no handle, flush in the face; the compass springs it out towards you
      if (!open) s += R(92, 404, 176, 52, '#2a1608', 'rx="3"') + R(96, 408, 168, 44, 'url(#gWoodLt)', 'rx="2" filter="url(#fWood)"') + R(96, 408, 168, 2, '#fff', 'opacity=".12"');
      else s += bxDrawer(92, 404, 176, 52, { deep: 62, front: 'url(#gWoodLt)', fx: 'filter="url(#fWood)"', wall: '#2a1408', floor: '#5a2a1a', knob: '',
        inside: (done(st, 'spyglass') ? '' : item('spyglass', 134, 434, 1.1, 10)) + (done(st, 'corkscrew') ? '' : item('corkscrew', 226, 434, 1)) });
      // the lid's lock: a strap from the lid into a lock body with three number wheels, just under the seam
      s += bxFrontLock(done(st, 'lidDial'), done(st, 'lidDial') ? st.L.rim : (st.run.pz.lidDial?.v || lockOf(st, 'lidDial').pz.start));   // the windows show what the wheels are set to
      return chestScene(st, s);
    },
    right(st) {
      const seen = done(st, 'peepIn');
      let s = C(180, 322, 60, 'url(#gBrassRim)') + C(180, 322, 48, '#123a3a') + C(180, 322, 48, 'url(#gGlass)') + P('M146 296a40 40 0 0 1 30-16', 'none', 'stroke="#fff" stroke-opacity=".25" stroke-width="4"');
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; s += C(180 + 54 * Math.cos(a), 322 + 54 * Math.sin(a), 3, '#6a4a10'); }
      st.L.rim.forEach((n, i) => { const a = (-120 + i * 30) * Math.PI / 180, x = 180 + 54 * Math.cos(a), y = 322 + 54 * Math.sin(a);
        // once seen through the glass, the tiny engraving catches the light and reads a little larger, still cut in the rim
        s += seen ? C(x, y, 8, '#ffe39a', 'opacity=".28"') + T(x, y, 10, '#3a2410', n, 'font-family="Georgia,serif" font-weight="700"') : Ln(x - 3, y - 1.2, x + 3, y + 1, '#3a2410', .9, 'stroke-opacity=".55"') + Ln(x - 1.4, y + 2.4, x + 1.8, y - 2.2, '#3a2410', .9, 'stroke-opacity=".55"'); });   // unseen: the same two scratches at every mark, nothing to read without the glass
      s += [[96, 260], [264, 260], [96, 420], [264, 420]].map(([x, y]) => C(x, y, 3, '#f3d68a', 'opacity=".5"')).join('');
      return chestScene(st, s);
    },
    back(st) {
      const open = done(st, 'plate');
      let s = '';
      if (open) {
        s += R(100, 252, 160, 160, '#e8dcbc') + R(100, 252, 160, 160, '#000', 'filter="url(#fGrain)" opacity=".6"') + R(100, 252, 160, 160, 'none', 'stroke="#8a6a3a" stroke-width="2"');
        // the voyage: four legs from the anchor, numbered
        const pts = [[140, 284], [140, 372], [222, 372], [222, 288], [168, 288]], dir = { S: [0, 1], E: [1, 0], N: [0, -1], W: [-1, 0] };
        for (let i = 0; i < 4; i++) {
          const [x1, y1] = pts[i], [x2, y2] = pts[i + 1], [dx, dy] = dir[st.L.route[i]];
          s += Ln(x1, y1, x2, y2, '#8a3a2a', 2.4, 'stroke-dasharray="5 4"') + P(`M${x2} ${y2}l${-dx * 9 - dy * 5} ${-dy * 9 + dx * 5}l${dy * 10} ${-dx * 10}z`, '#8a3a2a')
            + T((x1 + x2) / 2 + (dy ? 12 : 0), (y1 + y2) / 2 + (dx ? -11 : 0), 11, '#3a2410', i + 1, 'font-family="Georgia,serif"');
        }
        s += P('M140 262v16M135 266h10M133 274c2 5 12 5 14 0', 'none', 'stroke="#3a2410" stroke-width="1.6" stroke-linecap="round"') + C(140, 260, 2.2, 'none', 'stroke="#3a2410" stroke-width="1.4"')   // the start, an anchor in the chart's own ink
           + P('M244 262l5 14h-10z', '#3a2410') + T(244, 284, 9, '#3a2410', 'N', 'font-family="Georgia,serif"');
        // the plate, swung open on its hinge: seen edge-on at the side
        s += shadow(96, 420, 14, 4, .5) + P('M84 246l16 6v160l-16 8z', 'url(#gBrassBody)') + P('M84 246l16 6v160l-16 8z', 'none', 'stroke="#5a3e10" stroke-width="1.5"');
      } else {
        s += shadow(180, 418, 80, 6, .5) + R(100, 252, 160, 160, 'url(#gBrassBody)', 'rx="6"') + R(100, 252, 160, 160, '#000', 'rx="6" filter="url(#fGrain)"') + R(108, 260, 144, 144, 'none', 'rx="4" stroke="#5a3e10" stroke-width="2"')
          + C(180, 332, 14, 'url(#gBrassRim)') + R(168, 330, 24, 4, '#3a2410', 'rx="2"') + T(180, 290, 11, '#5a3e10', 'SHIP\u2019S CHART', 'letter-spacing="2.5" font-family="Georgia,serif"');
      }
      return chestScene(st, s);
    },
    left(st) {
      const pulled = done(st, 'rope');
      let s = R(166, 252, 28, 6, '#1a0c04', 'rx="2"') + [140, 220].map(x => C(x, 290, 10, 'none', 'stroke="url(#gGold)" stroke-width="5"')).join('');
      // pulled: one end drawn right out of its ring, the rope hanging long and slack, its frayed end loose
      s += pulled ? C(220, 298, 4, '#1a0c04') + P('M140 298c-8 40-16 86-10 116s14 26 2 34', 'none', 'stroke="#c8a86a" stroke-width="9" stroke-linecap="round"') + P('M140 298c-8 40-16 86-10 116s14 26 2 34', 'none', 'stroke="#8a6a3a" stroke-width="9" stroke-dasharray="3 5" stroke-linecap="round"') + P('M132 448l-8 4M132 448l-6 7M132 448l-1 9', 'none', 'stroke="#c8a86a" stroke-width="2" stroke-linecap="round"')
        : P('M140 298c0 20 80 20 80 0', 'none', 'stroke="#c8a86a" stroke-width="9" stroke-linecap="round"') + P('M140 298c0 20 80 20 80 0', 'none', 'stroke="#8a6a3a" stroke-width="9" stroke-dasharray="3 5" stroke-linecap="round"');
      if (pulled && !done(st, 'coin')) s += item('coin', 180, 502, .75);
      // and on its shank, where the anchor key's tip goes in, the keyhole itself
      s += R(156, 360, 48, 64, 'url(#gBrassBody)', 'rx="8"') + anchorHole(180, 366) + C(180, 387, 3.6, '#140a02', 'stroke="#f0c86a" stroke-width=".8"') + P('M178.4 388.5h3.2l1 8.5h-5.2z', '#140a02');
      return chestScene(st, s);
    },
    rose(st) {
      const pz = lockOf(st, 'rose').pz, solved = done(st, 'rose');
      let s = R(0, 0, W, H, 'url(#gWood)', 'filter="url(#fWoodV)"') + R(0, 0, W, H, '#000', 'opacity=".3"');
      s += shadow(180, 470, 160, 18, .7) + C(180, 330, 142, 'url(#gBrassRim)') + C(180, 330, 127, '#efe2c4') + C(180, 330, 127, '#000', 'filter="url(#fGrain)" opacity=".5"') + rosePts(180, 330, 92);
      s += progress(pz.answer.length, st.pz.v.length, solved, 180, 146);
      const at = { N: [180, 222], E: [288, 330], S: [180, 438], W: [72, 330] };
      for (const k of pz.keys) {
        const [x, y] = at[k], d = solved || st.pz.v.includes(k) ? 3 : 0;
        s += `<g data-pz="${k}" class="pzk" role="button" aria-label="${k}">` + shadow(x, y + 26, 26, 6, .5) + C(x, y + d, 28, 'url(#gBrassRim)') + C(x, y + d, 22, '#3a2410')
          + T(x, y + d, 22, '#f4e8c8', k, 'font-family="Georgia,serif"') + C(x, y + d, 22, 'url(#gDome)', 'opacity=".35"') + C(x, y, 32, 'transparent') + '</g>';
      }
      return s + glow(380, 120, 420, 'Candle', .6) + vignette(.9);
    },
    lid(st) {
      // the lock on the chest's front, under the lid's edge; once open, the lid is up and you see into the chest
      const open = done(st, 'lidDial');
      // inside: the bottle, and nothing else that looks as if it could be taken
      const contents = (done(st, 'bottle') ? '' : shadow(184, 204, 64, 6, .6) + item('bottle', 182, 184, 1.6, -80));
      let s = bxLockUp(st, 'lidDial', { open, top: 'url(#gWoodLt)', topFx: 'filter="url(#fWood)"', edge: 'url(#gWood)', face: 'url(#gWood)', faceFx: 'filter="url(#fWoodV)"', bands: [94, 266], light: 'R',
        lidIn: 'url(#gWood)', lidInFx: 'filter="url(#fWood)"', wall: 'url(#gWoodLt)', floor: '#5a2a1a', title: 'CAPTAIN\u2019S CHEST', contents });
      // brass corners where the lid meets the face
      s += R(0, 230, 40, 48, 'url(#gGold)', 'rx="3"') + R(320, 230, 40, 48, 'url(#gGold)', 'rx="3"') + C(20, 254, 4, '#6a4a10') + C(340, 254, 4, '#6a4a10');
      if (!open) s += [94, 266].map(x => [40, 110].map(y => C(x + (180 - x) * .1 * (1 - y / 196), y, 4, '#6a4a10')).join('')).join('');
      return s + glow(380, 120, 420, 'Candle', .5) + vignette(.9);
    },
  };

  // ------------------------------------------------------------------ THE LITTLE THEATRE
  // drawn as it is; the dark on top comes from the screen until the house lights are up
  const houseUp = st => done(st, 'board');
  const theatreLight = st => houseUp(st) ? glow(180, 140, 420, 'Warm', .6) + R(0, 0, W, H, '#ffcf7a', 'opacity=".05" style="mix-blend-mode:screen" pointer-events="none"') : R(0, 0, W, H, '#0a0612', 'opacity=".3" pointer-events="none"');
  const brickWall = () => R(0, 0, W, 470, 'url(#gBrick)') + R(0, 0, W, 470, 'url(#pBrick)', 'opacity=".8"') + R(0, 0, W, 470, '#000', 'opacity=".35"')
    + R(0, 470, W, 170, 'url(#gFloor)', 'filter="url(#fWood)"') + boards(470, H, 180, 250) + R(0, 470, W, 40, '#000', 'opacity=".4"') + R(0, 462, W, 8, '#1a0e0a') + R(0, 462, W, 1.5, '#3a2a22');
  // a drawer pulled out toward you: the dark hole it came from, its floor seen from above, its front lower and nearer
  const dkDrawerOut = (x, y, w, h, d, wood = 'url(#gWoodLt)') => R(x, y, w, h, '#0a0604', 'rx="2"')
    // its floor in plain wood and its two sides, so it reads as a box come out toward you
    + dkQuad([[x + 2, y + 2], [x + w - 2, y + 2], [x + w + 4, y + d], [x - 4, y + d]], 'url(#gWood)', 'filter="url(#fWood)"') + dkQuad([[x + 2, y + 2], [x + w - 2, y + 2], [x + w + 4, y + d], [x - 4, y + d]], '#000', 'opacity=".3"')
    + dkQuad([[x + 2, y + 2], [x + 8, y + 2], [x + 2, y + d], [x - 6, y + d]], wood) + dkQuad([[x + w - 8, y + 2], [x + w - 2, y + 2], [x + w + 6, y + d], [x + w - 2, y + d]], wood) + dkQuad([[x + w - 8, y + 2], [x + w - 2, y + 2], [x + w + 6, y + d], [x + w - 2, y + d]], '#000', 'opacity=".35"')
    + R(x - 6, y + d, w + 12, h + 2, wood, 'rx="2" filter="url(#fWood)"') + R(x - 6, y + d, w + 12, 2, '#fff', 'opacity=".12"') + shadow(x + w / 2, y + d + h + 6, w / 2 + 6, 4, .5);
  const theatre = {
    stage(st) {
      const up = houseUp(st);
      let s = R(0, 0, W, H, '#120810');
      // the stage floor, its footlights, and the tape marks only a strong light shows
      s += P('M0 380h360v110H0z', 'url(#gFloor)', 'filter="url(#fWood)"') + boards(380, 490, 180, 200, 30) + R(0, 380, W, 8, '#2a1408') + R(0, 486, W, 6, '#1a0a06');
      for (let i = 0; i < 9; i++) s += P(`M${28 + i * 38} 390a10 6 0 0 1 20 0z`, '#3a3030') + (up ? glow(38 + i * 38, 386, 26, 'Warm', .9) : '');
      const tapes = st.L.tapes.map((c, i) => { const x = 117 + i * 42,   // close enough together that one torch beam shows all four
        col = { red: '#d83a2a', blue: '#3a6ad8', amber: '#f0a020', green: '#3aa84a' }[c];
        return P(`M${x - 14} 446l28 16M${x + 14} 446l-28 16`, 'none', `stroke="${col}" stroke-width="6" stroke-linecap="round"`); }).join('');
      if (done(st, 'marks')) s += tapes;
      else if (st.beam && done(st, 'torchOn')) s += `<g mask="url(#mReveal)">${tapes}</g>`;
      // the stalls, seat backs in the dark
      s += R(0, 492, W, 148, '#0c0608');
      for (let r = 0; r < 3; r++) for (let i = 0; i < 8; i++) s += P(`M${8 + i * 46 + r * 10} ${640 - r * 44}v-26c0-8 30-8 30 0v26z`, '#4a1622', `opacity="${.9 - r * .2}"`);
      // the arch, its gold sign, the curtain
      s += P('M0 0h360v380h-30V130c0-30-40-50-150-50S30 100 30 130v250H0z', '#5a1a24') + P('M30 380V130c0-30 40-50 150-50s150 20 150 50v250', 'none', 'stroke="url(#gGold)" stroke-width="8"');
      s += P('M40 196h280v184H40z', 'url(#gCurt)', 'filter="url(#fCloth)"') + [70, 110, 150, 190, 230, 270, 300].map(x => P(`M${x} 196v184`, 'none', 'stroke="#000" stroke-opacity=".3" stroke-width="6"')).join('') + P('M40 196h280v16H40z', '#3a0a14') + P('M40 140h280v56H40z', '#2a0a12')
        + P('M40 374c40 6 240 6 280 0v8H40z', '#000', 'opacity=".35"');
      s += R(104, 150, 152, 38, '#2a1008', 'rx="6"') + R(104, 150, 152, 38, 'none', 'rx="6" stroke="url(#gGold)" stroke-width="3"') + T(180, 170, 17, '#e8c86a', 'EST. 1887', 'letter-spacing="3" font-family="Georgia,serif"');
      // the prompter's desk at the side of the stage: a sloped top, the prompt book, the scissors left on it
      s += shadow(56, 400, 40, 5, .6) + R(26, 350, 60, 48, 'url(#gWoodDk)', 'filter="url(#fWoodV)"') + R(26, 350, 60, 48, 'none', 'stroke="#1a0a06" stroke-width="2"')
        + P('M20 352l4-18h64l4 18z', 'url(#gWood)', 'filter="url(#fWood)"') + P('M20 352h72v4H20z', '#1a0a06') + R(46, 360, 20, 4, 'url(#gGold)', 'rx="1" opacity=".7"')
        + P('M30 346l2-9h22l-1 9z', '#efe2c4') + P('M54 346l1-9h5l-1 9z', '#7a1a1a');
      if (!done(st, 'scissors')) s += item('scissors', 68, 342, .6, 10);
      return s + theatreLight(st) + vignette();
    },
    wings(st) {
      const up = houseUp(st);
      let s = brickWall();
      // ropes from the fly gallery, tied off on the pin rail
      s += R(0, 300, 42, 8, 'url(#gWoodDk)') + R(0, 308, 42, 2, '#000', 'opacity=".5"') + P('M34 310l-6 10h12z', '#2a1408');
      for (const [i, x] of [8, 18, 28].entries()) s += C(x, 296, 3, '#3a2414') + R(x - 2, 290, 4, 22, '#6a4a2a', 'rx="1.5"') + Ln(x, 0, x, 300, '#a89070', 2) + P(`M${x - 3} 300c-4 4-2 8 3 8s7-4 3-8`, 'none', 'stroke="#a89070" stroke-width="2"') + P(`M${x} 308c-2 14 ${i * 2} 28 -4 ${40 + i * 6}`, 'none', 'stroke="#a89070" stroke-width="2"');
      // the sandbag, or the cut sack and its sand
      s += Ln(62, 0, 62, 200, '#a89070', 2.4);
      if (!done(st, 'sandbag')) s += P('M40 204c-10 20-14 60-10 92 10 8 54 8 64 0 4-32 0-72-10-92z', '#8a7a5a', 'filter="url(#fCloth)"') + P('M44 204h36', 'none', 'stroke="#5a4a30" stroke-width="4"');
      else {
        s += P('M48 204c-6 20-6 40 0 60 8 4 22 4 28 0 6-20 6-40 0-60z', '#8a7a5a', 'filter="url(#fCloth)"') + P('M50 262l6 8 6-6 6 6 6-8', 'none', 'stroke="#5a4a30" stroke-width="1.4"') 
          // the sack's worth of sand, poured straight down: a low heap under the cut, grains still dropping from it, a few spilled wide
          + Ln(62, 268, 62, 330, '#d8c08a', 1.6, 'stroke-dasharray="1.5 7" opacity=".7"') + shadow(62, 470, 40, 4, .5)
          + P('M24 470c4-10 14-20 26-24 8-3 16-2 24 2 12 6 20 14 24 22z', '#b89a62') + P('M30 468c6-10 16-16 30-18 12 0 22 6 30 18z', '#c8b07a', 'filter="url(#fGrain)"')
          + P('M44 452c8-5 18-6 28-2', 'none', 'stroke="#e4d2a2" stroke-width="2" stroke-linecap="round" opacity=".8"')
          + [[18, 468], [106, 467], [100, 470], [22, 471], [112, 471], [12, 470]].map(([x, y]) => C(x, y, 1.3, '#c8b07a')).join('');
        if (!done(st, 'boardKey')) s += item('boardKey', 62, 446, .75);
        s += shadow(132, 478, 20, 3, .5) + item('scissors', 132, 470, .7, -20);   // the scissors, put down by the heap after the cut
      }
      // the lighting board, fixed to the wall, its cable up to the grid; a locked cover over it until the key opens it
      s += dkConduit(222, 0, 196) + dkHung(116, 196, 118, 90, 6) + R(116, 196, 118, 90, '#1a1c20', 'rx="6"') + R(116, 196, 118, 90, 'none', 'rx="6" stroke="#4a5058" stroke-width="2"');
      if (!done(st, 'cover')) s += R(116, 196, 118, 90, 'url(#gGrey)', 'rx="6"') + R(116, 196, 118, 90, '#000', 'rx="6" filter="url(#fGrain)"') + [204, 278].map(y => R(112, y, 6, 10, '#3a3e44', 'rx="1"')).join('') + T(175, 214, 8, '#2a2e32', 'HOUSE LIGHTS', 'letter-spacing="1.5"')
        + R(164, 240, 22, 26, 'url(#gGold)', 'rx="3"') + P('M168 240v-8a7 7 0 0 1 14 0v8', 'none', 'stroke="#9aa4ae" stroke-width="3"') + C(175, 253, 2.4, '#3a2410');
      else {
        // the panel as in close-up: four coloured buttons, the faders below; the cover hangs open on its hinges
        s += T(175, 252, 5.5, '#9aa4ae', 'HOUSE LIGHTS', 'letter-spacing="1"') + [0, 1, 2, 3].map(i => C(140 + i * 23, 230, 8, '#0a0c0e') + C(140 + i * 23, 230, 6.4, ['#d83a2a', '#3aa84a', '#3a6ad8', '#f0a020'][i], `opacity="${up ? 1 : .7}"`)).join('')
          + [...Array(8)].map((_, i) => R(129 + i * 11.5, 260, 3, 18, '#0a0c0e', 'rx="1"') + R(126 + i * 11.5, 264 + (i * 13) % 12, 9, 4, '#9aa4ae', 'rx="1"')).join('')
          + C(140, 212, 2.2, up ? '#ffe08a' : '#3a3020') + C(163, 212, 2.2, up ? '#ffe08a' : '#3a3020') + C(186, 212, 2.2, up ? '#ffe08a' : '#3a3020') + C(209, 212, 2.2, up ? '#ffe08a' : '#3a3020')
          + dkQuad([[116, 198], [96, 190], [96, 296], [116, 284]], 'url(#gGrey)') + dkQuad([[116, 198], [96, 190], [96, 296], [116, 284]], '#000', 'opacity=".3"')
          // the padlock, opened, left hanging from the staple of the hasp on the cover's edge, its key still in it
          + dkQuad([[96, 232], [104, 234], [104, 252], [96, 251]], '#5a6068') + P('M96 238h-6v9h6', 'none', 'stroke="#3a3e44" stroke-width="2.2"')
          + P('M86 258v-8a5 5 0 0 1 10 0v2', 'none', 'stroke="#9aa4ae" stroke-width="2.4"') + shadow(88, 279, 8, 1.6, .4) + R(80, 258, 16, 18, 'url(#gGold)', 'rx="3"') + C(88, 266, 1.8, '#3a2410')
          // its small key, still in the keyhole, hanging down by its bow
          + R(87.2, 266, 1.6, 7, '#c8a04a') + C(88, 276.5, 3.2, 'none', 'stroke="#c8a04a" stroke-width="1.6"');
      }
      // the prop table: a crown for the play, and the torch
      s += shadow(165, 470, 64, 6) + R(108, 352, 114, 10, 'url(#gWoodLt)', 'filter="url(#fWood)"') + R(114, 362, 8, 106, 'url(#gWoodDk)') + R(208, 362, 8, 106, 'url(#gWoodDk)') + R(122, 380, 86, 4, 'url(#gWoodDk)')
        + shadow(138, 352, 16, 3, .5) + P('M124 350l-2-16 8 8 8-12 8 12 8-8-2 16z', 'url(#gGold)') + C(138, 344, 2, '#c8302a') + C(130, 334, 1.6, '#3a6ad8') + C(146, 334, 1.6, '#3a6ad8');
      if (!done(st, 'torch')) s += item('torch', 172, 338, 1.1, 30);
      // the dressing table: a mirror standing on it, ringed with bulbs; a drawer
      s += dkHung(244, 168, 92, 156, 4, .45) + R(244, 168, 92, 158, '#2a1a10', 'rx="4"') + R(252, 176, 76, 140, 'url(#gMirror)', 'rx="2"') + P('M262 186l20-8M262 200l34-14', 'none', 'stroke="#fff" stroke-opacity=".25" stroke-width="3"');
      for (let i = 0; i < 6; i++) for (const x of [248, 332]) s += C(x, 180 + i * 26, 4.5, up ? '#fff3c8' : '#5a5040') + (up ? glow(x, 180 + i * 26, 16, 'Warm', .8) : '');
      s += shadow(290, 470, 54, 6) + R(238, 324, 104, 10, 'url(#gWoodLt)', 'filter="url(#fWood)"') + R(244, 334, 92, 132, 'url(#gWood)', 'filter="url(#fWoodV)"') + R(244, 334, 92, 4, '#000', 'opacity=".4"')
        + E(262, 322, 8, 3, '#c8a0a0') + R(258, 312, 8, 10, '#e8d0d8', 'rx="2"') + R(310, 316, 18, 7, '#3a2a40', 'rx="2"');
      if (!done(st, 'drawer')) s += R(250, 340, 80, 30, 'url(#gWoodLt)', 'rx="2"') + C(290, 355, 3, 'url(#gGold)');
      else {
        s += dkDrawerOut(250, 340, 80, 30, 34) + C(290, 391, 3, 'url(#gGold)');
        if (!done(st, 'battery')) s += item('battery', 290, 358, .62, 80);
      }
      return s + theatreLight(st) + vignette();
    },
    exit(st) {
      const up = houseUp(st), out = done(st, 'out'), free = done(st, 'door');
      const pushBar = () => R(124, 304, 8, 14, '#3a4048') + R(228, 304, 8, 14, '#3a4048') + R(120, 292, 120, 14, 'url(#gSteel)', 'rx="5"') + R(126, 318, 112, 3, '#000', 'opacity=".25"');
      let s = brickWall();
      // the EXIT sign beside the door, pointing to it
      s += dkHung(264, 186, 72, 24, 3) + R(264, 186, 72, 24, '#0e1a12', 'rx="3"') + R(264, 186, 72, 24, 'none', 'rx="3" stroke="#3a4a3e" stroke-width="1.5"') + T(300, 198, 14, up ? '#7dffa0' : '#2a5a3a', 'EXIT', 'letter-spacing="3"') + P('M270 198l8-5v10z', up ? '#7dffa0' : '#2a5a3a') + (up ? glow(300, 198, 56, 'Green', .9) : '');
      // the stage door: steel, a push bar; it swings out into the alley
      s += R(104, 126, 152, 344, '#1a1e1c');
      if (out) {
        s += dkNight(112, 132, 136, 338, 'alley', 'th1');
      } else s += R(112, 132, 136, 338, '#2e4a40') + R(112, 132, 136, 338, '#000', 'filter="url(#fGrain)"') + R(112, 132, 4, 338, '#000', 'opacity=".3"') + [150, 440].map(y => R(108, y, 6, 18, '#3a4048', 'rx="1"')).join('')
        + pushBar();
      // the keypad beside it
      s += dkHung(266, 240, 64, 96, 6) + R(266, 240, 64, 96, 'url(#gGrey)', 'rx="6"') + R(274, 248, 48, 14, '#0a1410', 'rx="2"')
        // the same light as close up: a bar under the keys, red to the right while locked, green to the left once open
        + R(280, 328, 36, 6, '#0a1410', 'rx="3"') + R(free ? 281 : 298, 329, 17, 4, free ? '#5ab46a' : '#b84a3a', 'rx="2"') + (free ? glow(290, 331, 14, 'Green', .9) : '');
      for (let i = 0; i < 12; i++) s += R(276 + (i % 3) * 15, 270 + Math.floor(i / 3) * 15, 11, 11, '#c0c6cc', 'rx="2"');
      // the fire bucket, full of sand, standing by the wall
      s += shadow(56, 470, 32, 5, .6) + P('M28 396h56l-6 70H34z', '#c8302a') + P('M28 396h10l-2 70h-2z', '#fff', 'opacity=".12"') + E(56, 396, 28, 6, '#8a2018') + E(56, 397, 24, 4, '#c8b07a') + T(56, 432, 10, '#f4e8c8', 'FIRE', 'letter-spacing="1"')
        + P('M30 398c4 20 48 20 52 0', 'none', 'stroke="#3a3a3a" stroke-width="2"');
      return s + theatreLight(st) + vignette();
    },
    board(st) {
      const pz = lockOf(st, 'board').pz, solved = done(st, 'board');
      const col = { red: '#d83a2a', green: '#3aa84a', blue: '#3a6ad8', amber: '#f0a020' };
      let s = R(0, 0, W, H, '#14161a') + R(0, 0, W, H, '#000', 'filter="url(#fGrain)"');
      s += shadow(180, 500, 170, 18, .7) + R(16, 160, 328, 330, '#2a2e34', 'rx="16"') + R(16, 160, 328, 330, 'none', 'rx="16" stroke="#4a5058" stroke-width="2"');
      for (let i = 0; i < 8; i++) s += R(42 + i * 38, 400, 8, 70, '#14161a', 'rx="3"') + R(36 + i * 38, 420 + (i * 13) % 40, 20, 12, '#9aa4ae', 'rx="2"');
      s += progress(pz.answer.length, st.pz.v.length, solved, 180, 204);
      pz.keys.forEach((k, i) => {
        const x = 66 + i * 76, y = 310, on = solved || st.pz.v.includes(k), d = on ? 4 : 0;
        s += `<g data-pz="${k}" class="pzk" role="button" aria-label="${k} button">` + shadow(x, y + 30, 30, 8, .6) + C(x, y + d, 32, '#0a0c0e') + C(x, y + d, 26, col[k], `opacity="${on ? 1 : .55}"`)
          + (on ? glow(x, y + d, 50, 'White', .4) : '') + C(x, y + d, 26, 'url(#gDome)', 'opacity=".4"') + C(x, y, 36, 'transparent') + '</g>';
      });
      s += T(180, 380, 11, '#9aa4ae', 'HOUSE LIGHTS', 'letter-spacing="3"');
      return s + theatreLight(st) + vignette(.9);
    },
    pad(st) {
      const solved = done(st, 'door');
      let s = brickWall() + R(0, 0, W, H, '#000', 'opacity=".25"');
      s += shadow(180, 548, 130, 16, .7) + R(64, 100, 232, 450, 'url(#gGrey)', 'rx="22"') + R(64, 100, 232, 450, '#000', 'rx="22" filter="url(#fGrain)"') + R(64, 100, 232, 450, 'none', 'rx="22" stroke="#3a3e44" stroke-width="2"');
      s += R(96, 136, 168, 60, '#0a1410', 'rx="8"') + T(180, 167, 34, '#7dffa0', typed(st.pz, 4), 'letter-spacing="2"');
      s += pad(118, 250, { face: 'url(#gSteel)', rim: '#3a3e44', ink: '#1a1e22', ok: '#2a6a2a', clear: '#8a2a1a', round: false });
      s += R(120, 496, 120, 18, '#0a1410', 'rx="9"') + R(solved ? 124 : 180, 499, 56, 12, solved ? '#5ab46a' : '#b84a3a', 'rx="6"');
      return s + theatreLight(st) + vignette(.85);
    },
  };

  // ------------------------------------------------------------------ THE PAINTER'S ATTIC
  // a room right under the roof, all seen from one eye height (the floorboards run to 180,250). The easel stands
  // under the long slope of the roof, lit by a skylight; the shelf and the trapdoor walls are the two gable ends,
  // their walls rising to a point under the ridge beam. A lamp on the paint shelf gives the warm light.
  const paint = { red: '#d83a2a', blue: '#3a6ad8', yellow: '#f0c020', green: '#3aa84a' };
  const ATK = 232;                                                  // where the slope meets the low wall, easel side
  const slopeX = (xk, y) => 180 + (xk - 180) * (709 - y) / (709 - ATK);   // rafters on the slope fan out toward you
  const gableY = x => 44 + .8 * Math.abs(x - 180);                 // the gable's two roof edges
  const toVP = (x, y, k) => [180 + (x - 180) * k, 250 + (y - 250) * k];  // a point slid toward you, along the boards
  const atticFloor = (splats = [[60, 530], [214, 560], [312, 548], [140, 546], [246, 512]]) => {
    let s = '<g clip-path="url(#cFloor470)">' + R(0, 470, W, H - 470, 'url(#gFloor)', 'filter="url(#fWood)"') + boards(470, H, 180, 250) + R(0, 470, W, 50, '#000', 'opacity=".35"') + '</g>';
    const cols = ['red', 'blue', 'yellow', 'green', 'red'];
    splats.forEach(([x, y], i) => { s += E(x, y, 8 + (y - 470) * .05, 2.4 + (y - 470) * .02, paint[cols[i]], 'opacity=".45"'); });
    return s + R(0, 454, W, 18, '#3e2a22') + R(0, 454, W, 2.5, '#6a5046') + R(0, 471, W, 3, '#0006');
  };
  // a gable end: plaster wall up to a point, the roof's underside on both sides, rafters and boards running at you
  function atticGable() {
    const wall = `M-20 ${gableY(-20)}L180 44L380 ${gableY(380)}V470H-20z`;
    let s = R(0, 0, W, 470, 'url(#gWood)', 'filter="url(#fWood)"') + R(0, 0, W, 470, '#1a0c04', 'opacity=".35"');
    // roof boards, running toward you from the gable edge
    for (let x = -40; x <= 400; x += 22) { if (Math.abs(x - 180) < 14) continue; const y = gableY(x), [x2, y2] = toVP(x, y, 4); s += Ln(x, y, x2, y2, '#140a04', 1.2, 'stroke-opacity=".55"'); }
    // rafters: the same slope as the gable edge, each one nearer, so higher and wider
    [1.2, 1.55, 2.05, 2.8].forEach((k, i) => {
      const a = toVP(-200, gableY(-200), k), b = toVP(180, 44, k), c = toVP(560, gableY(560), k);
      s += P(`M${a[0]} ${a[1]}L${b[0]} ${b[1]}L${c[0]} ${c[1]}`, 'none', `stroke="#2a1608" stroke-width="${8 + i * 5}" stroke-linejoin="bevel"`)
        + P(`M${a[0]} ${a[1] + 4 + i * 2}L${b[0]} ${b[1] + 4 + i * 2}L${c[0]} ${c[1] + 4 + i * 2}`, 'none', 'stroke="#7a4a2a" stroke-opacity=".35" stroke-width="2"');
    });
    // the ridge beam, running away over your head
    s += P('M168 44h24l6-44h-36z', 'url(#gWoodDk)', 'filter="url(#fWood)"') + Ln(169, 44, 163, 0, '#7a4a2a', 1.5, 'stroke-opacity=".5"');
    // the plaster wall, darker up under the roof, with a trim along the edge
    s += P(wall, 'url(#gWallCream)') + P(wall, '#000', 'filter="url(#fGrain)"') + P(`M-20 ${gableY(-20)}L180 44L380 ${gableY(380)}`, 'none', 'stroke="#000" stroke-opacity=".28" stroke-width="26" filter="url(#fSoft)"')
      + P(`M-20 ${gableY(-20)}L180 44L380 ${gableY(380)}`, 'none', 'stroke="#5a3a22" stroke-width="7" stroke-linejoin="round"') + R(166, 32, 28, 16, '#3a2010', 'rx="2"');
    return s;
  }
  // the long side: a low wall, then the slope of the roof coming over you, a skylight in it
  function atticSlope() {
    let s = R(0, 0, W, ATK, 'url(#gWood)', 'filter="url(#fWood)"') + R(0, 0, W, ATK, '#1a0c04', 'opacity=".3"');
    for (let y = ATK - 16, d = 16; y > -10; d *= 1.18, y -= d) s += Ln(0, y, W, y, '#140a04', 1.2, 'stroke-opacity=".5"');   // boards, wider apart as they come nearer
    // the skylight well, between two rafters
    const q = (xk, y) => slopeX(xk, y);
    s += P(`M${q(124, 150)} 150L${q(124, 26)} 26L${q(236, 26)} 26L${q(236, 150)} 150z`, '#3a2a20') + P(`M${q(132, 142)} 142L${q(132, 34)} 34L${q(228, 34)} 34L${q(228, 142)} 142z`, 'url(#gNight)');
    for (let i = 0; i < 12; i++) { const x = q(140 + (i * 37) % 84, 40), y = 44 + (i * 29) % 92; s += Ln(x, y, x - 3, y + 12, 'url(#gRain)', 1.1); }
    [[150, 70], [200, 112], [172, 128], [214, 58]].forEach(([x, y]) => { s += E(x, y, 2, 2.6, '#cfe0ff', 'opacity=".5"'); });
    s += P(`M${q(132, 142)} 142L${q(132, 34)} 34L${q(228, 34)} 34L${q(228, 142)} 142z`, 'url(#gGlass)') + Ln(q(180, 142), 142, q(180, 34), 34, '#3a2a20', 4) + Ln(q(132, 88), 88, q(228, 88), 88, '#3a2a20', 4)
      + P(`M${q(124, 150)} 150L${q(236, 150)} 150L${q(232, 156)} 156L${q(128, 156)} 156z`, '#5a3a22');
    // rafters, thick near you, the skylight between two of them
    for (const xk of [-70, 24, 118, 242, 336, 430]) s += P(`M${xk - 7} ${ATK}L${q(xk - 7, 0) - 4} 0H${q(xk + 7, 0) + 4}L${xk + 7} ${ATK}z`, 'url(#gWoodDk)', 'filter="url(#fWoodV)"') + Ln(xk + 7, ATK, q(xk + 7, 0) + 4, 0, '#7a4a2a', 1.4, 'stroke-opacity=".4"');
    // the low wall under the slope, and the wall plate
    s += R(0, ATK, W, 470 - ATK, 'url(#gWallCream)') + grain(0, ATK, W, 470 - ATK) + R(0, ATK, W, 40, '#000', 'opacity=".22"') + R(0, ATK - 8, W, 12, 'url(#gWoodDk)', 'filter="url(#fWood)"') + R(0, ATK + 4, W, 3, '#0006');
    return s;
  }
  // light: the lamp on the paint shelf (lx: where it is from this side), cool night light from above
  const atticLight = lx => glow(lx, 300, 440, 'Warm', .42) + glow(180, 60, 340, 'White', .16) + R(0, 0, W, H, '#1a1020', 'opacity=".14" pointer-events="none"');
  // the painting: a house at dusk with five windows in a row; lit: which glow
  function housePic(lit, x, y, w, h) {
    let s = R(x, y, w, h, 'url(#gDusk)') + C(x + w * .8, y + h * .2, 11, '#fff0c8', 'opacity=".9"') + glow(x + w * .8, y + h * .2, 40, 'Warm', .7)
      + P(`M${x} ${y + h * .8}c50-16 ${w - 70} -12 ${w} -6V${y + h}H${x}z`, '#2a3a2a')
      + R(x + 12, y + 84, w - 24, 76, '#6a3e3a') + R(x + 12, y + 84, w - 24, 76, '#000', 'filter="url(#fGrain)"')
      + P(`M${x + 2} ${y + 86}L${x + w / 2} ${y + 40}L${x + w - 2} ${y + 86}z`, '#3a2228') + R(x + w * .66, y + 46, 14, 26, '#3a2228');
    lit.forEach((on, i) => { const wx = x + 20 + i * 32, wy = y + 102;
      s += R(wx, wy, 24, 30, on ? '#ffd36a' : '#1a2238') + (on ? glow(wx + 12, wy + 15, 22, 'Candle', .9) : '') + Ln(wx + 12, wy, wx + 12, wy + 30, '#3a2228', 2) + Ln(wx, wy + 15, wx + 24, wy + 15, '#3a2228', 2); });
    return s + R(x, y, w, h, '#000', 'filter="url(#fCloth)" opacity=".22"') + R(x - 3, y - 3, w + 6, h + 6, 'none', 'stroke="#efe6d0" stroke-width="4"') + R(x - 5, y - 5, w + 10, h + 10, 'none', 'stroke="#7a5a3a" stroke-width="1.5"');
  }
  // the paint shelf's lamp: a little oil lamp with a glass chimney
  const oilLamp = (x, y) => shadow(x, y + 2, 16, 3, .5) + E(x, y - 2, 13, 4, 'url(#gGold)') + P(`M${x - 10} ${y - 4}c0-14 20-14 20 0z`, 'url(#gGold)') + R(x - 3, y - 20, 6, 6, '#6a4a10')
    + P(`M${x - 7} ${y - 16}c-4-10 0-18 3-24h8c3 6 7 14 3 24z`, '#fff6e0', 'opacity=".35"') + flame(x, y - 26, 1.1) + glow(x, y - 26, 90, 'Candle', .9);
  // the palette: kidney-shaped, hung on a nail through its thumb hole
  const palettePath = 'M42 214c0-30 26-48 62-48 32 0 58 16 58 40 0 14-10 18-22 22-9 3-9 13-3 19 7 8-3 19-27 19-40 0-68-20-68-52z';
  // the house-shaped cabinet on the shelf: the close-up's own drawing, small. Five shutters, a door below; v: which shutters are open;
  // open, the door stands open, and what is still inside shows
  // one shutter, shut (louvres) or open (its two leaves folded back, light inside), and its number on a brass plate under it
  const shutter = (o, x, i) => R(x, 236, 44, 84, '#140a04', 'rx="3"')
    + (o ? R(x + 4, 240, 36, 76, '#ffd36a', 'opacity=".85"') + glow(x + 22, 278, 40, 'Candle', .7) + R(x - 9, 238, 9, 80, 'url(#gWoodLt)') + R(x + 44, 238, 9, 80, 'url(#gWoodLt)') + C(x - 5, 278, 1.6, '#2a1608') + C(x + 49, 278, 1.6, '#2a1608')
      : R(x, 236, 44, 84, 'url(#gWoodLt)', 'rx="3" filter="url(#fWoodV)"') + [250, 264, 278, 292, 306].map(y => Ln(x + 4, y, x + 40, y, '#3a2010', 1.4, 'stroke-opacity=".7"')).join('') + Ln(x + 22, 238, x + 22, 318, '#3a2010', 1.4))
    + R(x + 10, 324, 24, 20, 'url(#gGold)', 'rx="3"') + T(x + 22, 334.5, 15, '#3a2208', i + 1, 'font-family="Georgia,serif" font-weight="700"');
  // the lower door: shut, or swung open toward you on its left hinges, the tin and the knife inside
  function cabDoor(open, st) {
    let s = '';
    if (!open) s += R(56, 380, 248, 140, 'url(#gWoodLt)', 'rx="4" filter="url(#fWoodV)"') + R(68, 392, 224, 116, 'none', 'stroke="#1a0c04" stroke-opacity=".5" stroke-width="2"') + C(280, 450, 6, 'url(#gGold)') + [400, 500].map(y => R(52, y, 8, 14, '#3a3e44', 'rx="1"')).join('');
    else {
      s += R(56, 380, 248, 140, '#120804', 'rx="4"') + R(60, 384, 240, 20, '#000', 'opacity=".4"') + R(56, 500, 248, 20, '#2a1608') + R(56, 500, 248, 2, '#5a3a22')
        + P('M56 380L18 368V534L56 520z', 'url(#gWoodLt)', 'filter="url(#fWoodV)"') + P('M56 380L18 368V534L56 520z', 'none', 'stroke="#1a0c04" stroke-opacity=".5" stroke-width="2"') + C(28, 450, 6, 'url(#gGold)');
      if (!done(st, 'turps')) s += shadow(120, 504, 30, 5, .6) + item('turps', 120, 466, 1.9);
      if (!done(st, 'knife')) s += shadow(244, 504, 40, 4, .5) + item('knife', 244, 488, 1.6, 30);
    }
    return s;
  }
  function cabinetSmall(v, open, st) {
    let s = shadow(266, 298, 62, 4, .55) + '<g transform="translate(266 296) scale(.387) translate(-180 -540)">'
      + P('M24 206L180 112L336 206z', 'url(#gWoodDk)', 'filter="url(#fWood)"') + Ln(24, 206, 180, 112, '#7a4a2a', 3) + R(30, 204, 300, 336, 'url(#gWood)', 'filter="url(#fWoodV)"') + R(30, 204, 300, 336, 'none', 'stroke="#1a0c04" stroke-opacity=".6" stroke-width="3"');
    v.forEach((o, i) => { s += shutter(o, 46 + i * 56, i); });
    s += cabDoor(open, st);
    return s + '</g>';
  }
  // the canvases leaning on the wall, backs out: stretcher bars, a cross bar
  const canvasBack = (x0, x1, top, bot, lean) => P(`M${x0} ${bot}L${x0 + lean} ${top}H${x1 - lean}L${x1} ${bot}z`, '#5a361d') + P(`M${x0 + 8} ${bot - 6}L${x0 + lean + 7} ${top + 7}H${x1 - lean - 7}L${x1 - 8} ${bot - 6}z`, '#d8ccb0', 'filter="url(#fCloth)"');
  const attic = {
    easel(st) {
      const bare = done(st, 'sheet');
      let s = atticSlope() + atticFloor([[40, 520], [214, 552], [312, 536], [134, 530], [246, 506]]);
      // moonlight from the skylight, falling across the easel
      s += P('M132 140L232 140L300 520L60 520z', 'url(#gGlowWhite)', 'opacity=".22" style="mix-blend-mode:screen" pointer-events="none"');
      // the easel: two front legs, a back leg behind, the mast; the canvas stands on its ledge, held by a clamp
      s += shadow(180, 520, 112, 9, .55) + Ln(180, 150, 182, 494, '#4a2c16', 6) + Ln(152, 98, 98, 522, '#7a4a2a', 7) + Ln(208, 98, 262, 522, '#7a4a2a', 7)
        + Ln(180, 86, 180, 500, '#6a3e20', 8) + Ln(108, 446, 252, 446, '#6a3e20', 5);
      if (bare) s += housePic(st.L.lit, 84, 136, 192, 200);
      else {
        s += R(84, 136, 192, 200, '#efe6d0') + P('M78 150c0-14 6-18 20-18h164c14 0 20 4 20 18l4 190c-10 4-18-4-26 2-10 6-18-2-30 2-10 4-20-4-30 0-12 4-22-2-34 2-12 4-22-6-34-2-10 4-20-2-30-2z', '#e8e0cc', 'filter="url(#fCloth)"')
          + [104, 142, 186, 226, 262].map((x, i) => P(`M${x} 140c${i % 2 ? 4 : -4} 60 ${i % 2 ? -6 : 6} 130 ${i % 2 ? 2 : -2} 198`, 'none', 'stroke="#a89a7c" stroke-opacity=".45" stroke-width="3"')).join('')
          + P('M86 146c40-10 150-10 188 0', 'none', 'stroke="#fff" stroke-opacity=".4" stroke-width="3"');
      }
      s += R(170, 124, 20, 22, '#5a361d', 'rx="3"') + R(170, 124, 20, 4, '#8a5a34', 'rx="2"') + C(180, 136, 2.4, '#2a1608');
      // the ledge: a tray on the front legs, its top and its front
      s += R(70, 334, 220, 6, '#b07a48') + R(70, 340, 220, 10, 'url(#gWoodLt)', 'filter="url(#fWood)"') + R(70, 350, 220, 4, '#0006') + R(70, 334, 220, 1.5, '#e8c89a', 'opacity=".5"');
      // the rag, hung over the front of the ledge
      if (!done(st, 'rag')) s += item('rag', 132, 350, 1.5, -6);   // the same crumpled cloth as on the shelf
      // the stool, spattered
      s += shadow(54, 502, 42, 6) + Ln(54, 410, 54, 490, '#4a2c16', 5) + Ln(24, 410, 16, 500, '#5a361d', 5) + Ln(84, 410, 92, 502, '#5a361d', 5) + Ln(22, 466, 88, 466, '#5a361d', 3)
        + E(54, 410, 40, 7, '#4a2c16') + E(54, 406, 40, 9, 'url(#gWoodLt)') + [['red', 42, 404], ['blue', 66, 408], ['yellow', 52, 402]].map(([c, x, y]) => E(x, y, 3.4, 1.6, paint[c], 'opacity=".85"')).join('');
      // a crate turned over, a jar of brushes and two tubes of paint on it
      s += shadow(306, 514, 46, 6) + R(266, 452, 80, 60, 'url(#gWood)', 'filter="url(#fWoodV)"') + P('M266 452l8-8h66l6 8z', '#8a5a34') + Ln(268, 472, 344, 472, '#1a0c04', 1.5, 'stroke-opacity=".6"') + Ln(268, 492, 344, 492, '#1a0c04', 1.5, 'stroke-opacity=".6"')
        + ['#c8402a', '#3a6ad8', '#e0b04a', '#7a4a2a'].map((c, i) => Ln(292 + i * 6, 430, 284 + i * 10, 372 + (i % 2) * 10, c, 4)).join('')
        + R(286, 404, 36, 46, '#a8c4c8', 'rx="5" opacity=".4"') + R(286, 404, 36, 46, 'url(#gGlass)', 'rx="5"') + R(286, 430, 36, 20, '#6a8a8a', 'rx="4" opacity=".35"')
        + '<g transform="rotate(-8 334 444)">' + R(326, 438, 18, 6, '#efe6d0', 'rx="2"') + R(326, 438, 5, 6, paint.blue) + '</g>' + R(272, 442, 16, 5, '#efe6d0', 'rx="2"') + R(285, 442, 4, 5, paint.red);
      // the sheet, pulled off, in a heap on the floor
      if (bare) s += shadow(180, 532, 64, 6, .5) + P('M120 530c4-16 22-24 44-22 14-10 36-8 48 2 16 0 30 8 28 20-30 8-90 8-120 0z', '#e8e0cc', 'filter="url(#fCloth)"') + P('M140 520c14-6 30-4 44 2M180 512c10 4 20 10 24 18', 'none', 'stroke="#a89a7c" stroke-opacity=".6" stroke-width="2"');
      return s + atticLight(420) + vignette();
    },
    shelf(st) {
      const clean = done(st, 'palette');
      let s = atticGable() + atticFloor();
      // the palette, hung on a nail through its thumb hole
      s += P(palettePath, '#000', 'opacity=".35" filter="url(#fSoft2)" transform="translate(4 6)"') + P(palettePath, 'url(#gWoodLt)', 'filter="url(#fWood)"') + P(palettePath, 'none', 'stroke="#3a2010" stroke-opacity=".5"')
        + C(132, 186, 7, '#a89a7e') + C(132, 186, 7, '#000', 'opacity=".25"') + C(132, 181, 2.6, '#3a3e44') + Ln(132, 181, 132, 186, '#2a2e34', 2);
      if (clean) st.L.blobs.forEach((c, i) => { s += E(64 + i * 22, 210, 9, 7, paint[c]) + E(61 + i * 22, 207, 3, 2, '#fff', 'opacity=".4"'); });
      else s += E(96, 214, 46, 22, '#4a3a26', 'filter="url(#fFuzz)" opacity=".9"') + E(84, 208, 20, 10, '#3a2a1a', 'opacity=".6"');
      // the shelf on two brackets: the lamp, the jars, the little cabinet
      s += R(22, 290, 316, 6, '#a07048') + R(22, 296, 316, 9, 'url(#gWoodLt)', 'filter="url(#fWood)"') + R(22, 305, 316, 3, '#0007')
        + [52, 308].map(x => P(`M${x - 3} 305h6l-1 30h-4z`, '#2a2e34') + C(x, 326, 1.4, '#8a929c')).join('');
      ['#d83a2a', '#e0b04a', '#3a6ad8', '#7a3a8a', '#3aa84a', '#f0f0e0'].forEach((c, i) => { const x = 66 + i * 22, h = 22 + (i % 3) * 3;
        s += R(x, 290 - h, 17, h, c, 'rx="3"') + R(x, 290 - h, 17, h, 'url(#gGlass)', 'rx="3"') + R(x - 1, 286 - h, 19, 5, '#5a5048', 'rx="1.5"') + R(x + 2, 290 - h + 6, 3, h - 10, '#fff', 'opacity=".25"'); });
      s += oilLamp(42, 290);
      const sp = st.run.pz.shutters, v = done(st, 'shutters') ? st.L.lit : sp ? sp.v : [0, 0, 0, 0, 0];
      s += cabinetSmall(v, done(st, 'shutters'), st);
      // the canvases, leaning on the wall: tied with string, or untied, the front one's back covered in colour tests
      s += shadow(118, 502, 92, 7, .6) + canvasBack(34, 196, 368, 500, 12) + canvasBack(40, 192, 360, 500, 14);
      // the front canvas from behind: the cloth wrapped round a raw-wood stretcher and tacked along its edge, a cross bar of the same pale wood
      s += P('M46 500L58 376H178L190 500z', '#e2d6ba', 'filter="url(#fCloth)"') + P('M56 492L66 386H170L180 492z', '#d6c8a8', 'filter="url(#fCloth)"') + P('M56 492L66 386H170L180 492z', 'none', 'stroke="#b08a5a" stroke-width="7"')
        + [...Array(9)].map((_, i) => C(66 + i * 13, 381, 1.3, '#5a5048')).join('') + [...Array(9)].map((_, i) => C(60 + i * 15, 496, 1.3, '#5a5048')).join('');
      if (!done(st, 'string')) s += P('M60 438h116', 'none', 'stroke="#b08a5a" stroke-width="6"') + P('M118 388v102', 'none', 'stroke="#b08a5a" stroke-width="6"')
        + P('M44 440c30 4 110 4 150-2M118 372c2 40 2 90 2 130', 'none', 'stroke="#6a3a1e" stroke-width="3"') + P('M112 434c4 8 10 8 14 0M118 438l-8 14M120 438l9 12', 'none', 'stroke="#6a3a1e" stroke-width="2.4"');
      else {
        s += P('M60 438h116', 'none', 'stroke="#b08a5a" stroke-width="6"') + P('M118 388v102', 'none', 'stroke="#b08a5a" stroke-width="6"');
        Object.entries(st.L.colours).forEach(([c, n], i) => { const x = 70 + (i % 2) * 54, y = 398 + Math.floor(i / 2) * 50; s += R(x, y, 26, 24, paint[c], 'filter="url(#fChalk)"') + T(x + 38, y + 12, 17, '#3a2410', n, 'font-family="Georgia,serif"'); });
        s += P('M70 506c16-6 30 4 44-2s20 2 30-2', 'none', 'stroke="#6a3a1e" stroke-width="2.4"');
      }
      // a roll of canvas on the floor
      s += shadow(288, 512, 54, 5) + R(236, 476, 102, 32, '#e8e0cc', 'rx="16" filter="url(#fCloth)"') + R(244, 478, 90, 8, '#fff', 'rx="4" opacity=".25"') + E(238, 492, 9, 16, '#d0c6ae') + E(238, 492, 4, 7, '#8a7a5a');
      return s + atticLight(40) + vignette();
    },
    hatch(st) {
      const out = done(st, 'out'), free = done(st, 'padlock');
      let s = atticGable() + atticFloor([[40, 520], [300, 548], [332, 512], [70, 552], [96, 498]]);
      // the round window up in the gable: rooftops in the rain
      s += '<clipPath id="litRoundWin"><circle cx="180" cy="172" r="33"/></clipPath>' + shadow(182, 178, 44, 44, .3) + C(180, 172, 42, 'url(#gWoodLt)', 'filter="url(#fWood)"') + C(180, 172, 42, 'none', 'stroke="#2a1608" stroke-width="2"') + C(180, 172, 33, 'url(#gNight)')
        + '<g clip-path="url(#litRoundWin)">' + P('M142 194h12v-14h8v8h14v-12l10-8 10 8v6h8v-10h6v12h18v40H142z', '#05081a') + R(186, 178, 4, 6, '#ffd36a', 'opacity=".7"') + R(160, 188, 3, 4, '#ffd36a', 'opacity=".5"') + '</g>'
        + [...Array(10)].map((_, i) => { const x = 156 + (i * 17) % 48, y = 146 + (i * 23) % 44; return Ln(x, y, x - 3, y + 12, 'url(#gRain)', 1.1); }).join('')
        + C(180, 172, 33, 'url(#gGlass)') + Ln(147, 172, 213, 172, '#5a361d', 4) + Ln(180, 139, 180, 205, '#5a361d', 4) + C(180, 172, 33, 'none', 'stroke="#1a0c04" stroke-width="2"') + glow(180, 172, 70, 'White', .2);
      // a charcoal sketch pinned up: a jug and an apple
      s += '<g transform="rotate(-3 88 270)">' + R(56, 226, 64, 84, '#efe6d0') + R(56, 226, 64, 84, '#000', 'filter="url(#fGrain)"')
        + P('M76 296c-10-4-10-30-2-40h-2v-6h20v6h-2c8 10 8 36-2 40z', 'none', 'stroke="#3a3040" stroke-width="1.8"') + P('M94 262c8 0 8 16 0 18', 'none', 'stroke="#3a3040" stroke-width="1.8"')
        + C(104, 292, 7, 'none', 'stroke="#3a3040" stroke-width="1.6"') + P('M104 285c0-4 2-6 4-6', 'none', 'stroke="#3a3040" stroke-width="1.4"') + Ln(66, 300, 112, 300, '#3a3040', 1.2) + P('M70 288l6 6M70 282l8 8M84 296l8-6M98 298l10-2', 'none', 'stroke="#3a3040" stroke-opacity=".5"') + C(88, 230, 3, '#d83a2a') + '</g>';
      // a painter's smock on a peg
      s += R(258, 206, 80, 8, 'url(#gWoodDk)', 'rx="2"') + C(298, 214, 4, '#3a2010') + C(318, 214, 3, '#3a2010') + P('M298 216c-8 0-20 6-28 14l-8 72 11 2 5-52 2 112h36l2-112 5 52 11-2-8-72c-8-8-20-14-28-14z', '#cfc6b0', 'filter="url(#fCloth)"') + P('M304 236l-2 126h14l2-112 5 52 11-2-8-72c-6-6-14-10-22-12z', '#5a4a30', 'opacity=".22"') + P('M280 362h36', 'none', 'stroke="#8a7a5a" stroke-width="2"')
        + P('M290 218l8 16 8-16', 'none', 'stroke="#8a7a5a" stroke-width="2"') + P('M298 236v126M280 250l2 56M316 250l-2 56', 'none', 'stroke="#a89a7c" stroke-opacity=".55" stroke-width="2"') + R(286, 300, 14, 12, 'none', 'stroke="#a89a7c" stroke-opacity=".6"')
        + [['blue', 284, 300], ['red', 306, 332], ['yellow', 292, 344], ['green', 312, 290]].map(([c, x, y]) => E(x, y, 3.4, 2.4, paint[c], 'opacity=".7"')).join('') + shadow(300, 368, 24, 4, .25);
      // the trapdoor, hinged at its far edge; the lid, when open, lies back flat on the boards
      const T0 = 500, T1 = 542, hw = y => 58 * (y - 250) / (T0 - 250), quad = (y0, y1, k = 1) => `M${180 - hw(y0) * k} ${y0}H${180 + hw(y0) * k}L${180 + hw(y1) * k} ${y1}H${180 - hw(y1) * k}z`;
      s += P(quad(T0 - 3, T1 + 3, 1.06), '#1a0c04');
      if (out) {
        s += P(quad(T0, T1), '#f0d49a') + P(quad(T0, T0 + 14), '#3a2414') + P(quad(T0 + 14, T0 + 20), '#a07a4a', 'opacity=".6"') + glow(180, 530, 120, 'Warm', 1)
          + [0, 1, 2].map(i => Ln(168, T0 + 12 + i * 11, 192, T0 + 12 + i * 11, '#5a361d', 3)).join('') + Ln(166, T0 + 2, 163, T1, '#5a361d', 4) + Ln(194, T0 + 2, 197, T1, '#5a361d', 4);
      } else {
        s += P(quad(T0, T1), 'url(#gWoodLt)', 'filter="url(#fWood)"') + [-33, -11, 11, 33].map(d => Ln(180 + d, T0, 180 + d * hw(T1) / hw(T0), T1, '#1a0c04', 1.4, 'stroke-opacity=".6"')).join('')
          + [134, 226].map(x => R(x - 7, T0 - 2, 14, 6, '#3a3e44', 'rx="1"')).join('')
          // the hasp over the near edge, its staple, the padlock through it, or lying open beside
          + R(172, 520, 16, 22, '#3a3e44', 'rx="2"') + C(180, 538, 1.6, '#8a929c');
        s += free ? '<g transform="rotate(70 214 532)">' + R(204, 524, 20, 18, 'url(#gIron)', 'rx="4"') + P('M208 524v-8a6 6 0 0 1 12 0', 'none', 'stroke="#8a929c" stroke-width="3"') + '</g>' + shadow(214, 542, 16, 3, .4)
          : P('M172 528v-8a8 8 0 0 1 16 0v8', 'none', 'stroke="#8a929c" stroke-width="3.4"') + R(166, 526, 28, 24, 'url(#gIron)', 'rx="5"') + R(166, 526, 28, 4, '#fff', 'rx="2" opacity=".15"') + (pp => { const v = st.run.pz.padlock?.v || pp.start; return [0, 1, 2, 3].map(i => R(169.5 + i * 5.6, 535, 4, 8, '#d8dee4', 'rx="1"') + T(171.5 + i * 5.6, 539.4, 5, '#1a1e22', pp.syms ? pp.syms[v[i]] : v[i], 'font-family="Georgia,serif" font-weight="700"')).join(''); })(lockOf(st, 'padlock').pz);   // as close up: the wheels' digits
      }
      // the loose board, one of the floorboards; lifted, the gap below it and the joist
      const bx = (xw, y) => 180 + (xw - 180) * (y - 250) / 220;
      if (!done(st, 'board')) s += P(`M${bx(248, 480)} 480L${bx(282, 480)} 480L${bx(282, 534)} 534L${bx(248, 534)} 534z`, 'url(#gFloor)', 'filter="url(#fWood)"') + Ln(bx(248, 480), 480, bx(282, 480), 480, '#0c0604', 2) + Ln(bx(248, 534), 534, bx(282, 534), 534, '#0c0604', 2) + Ln(bx(265, 482), 482, bx(267, 534), 534, '#0c0604', 1, 'stroke-opacity=".3"') + C(bx(265, 528), 528, 1.4, '#3a3e44') + C(bx(265, 486), 486, 1.2, '#3a3e44');
      else {
        s += P(`M${bx(248, 480)} 480L${bx(282, 480)} 480L${bx(282, 534)} 534L${bx(248, 534)} 534z`, '#0c0604') + Ln(bx(252, 508), 508, bx(278, 508), 508, '#3a2414', 3);
        if (!done(st, 'ring')) s += E(bx(265, 522), 522, 11, 4.6, 'none', 'stroke="#3a3e44" stroke-width="3.4"') + E(bx(265, 522), 521, 11, 4.6, 'none', 'stroke="#8a929c" stroke-width="1" stroke-opacity=".7"') + P(`M${bx(265, 522) + 10} 523l5 2.4c3.4 1.6 3 5-.6 5`, 'none', 'stroke="#3a3e44" stroke-width="2.6" stroke-linecap="round"');   // the ring and its hook, lying flat
        // the board, prised up and leant on the wall in the corner
        s += shadow(318, 490, 14, 3, .5) + P('M302 490L322 488L330 384L316 382z', 'url(#gFloor)', 'filter="url(#fWoodV)"') + P('M302 490L322 488L323 494L303 496z', '#2a1608') + Ln(316, 382, 302, 490, '#0c0604', 1.4, 'stroke-opacity=".5"');
      }
      // the trunk, on the floor
      s += shadow(74, 492, 66, 7) + R(14, 414, 118, 76, 'url(#gWood)', 'rx="5" filter="url(#fWoodV)"') + P('M14 420c0-22 26-32 59-32s59 10 59 32z', 'url(#gWoodLt)', 'filter="url(#fWood)"') + R(14, 418, 118, 3, '#1a0c04', 'opacity=".6"')
        + [36, 110].map(x => R(x - 5, 392, 10, 98, 'url(#gGold)', 'opacity=".8"')).join('') + R(65, 418, 16, 18, 'url(#gGold)', 'rx="2"') + C(73, 428, 2, '#2a1a04');
      // the palette knife, put down on the trunk: you are done with it
      if (done(st, 'board')) s += shadow(78, 410, 30, 2.6, .5) + item('knife', 78, 404, 1.05, 31);
      return s + atticLight(-60) + vignette();
    },
    cabinet(st) {
      const pz = lockOf(st, 'shutters').pz, open = done(st, 'shutters'), v = open ? pz.answer : st.pz.v;
      let s = R(0, 0, W, H, 'url(#gWallCream)') + grain(0, 0, W, H) + R(0, 0, W, H, '#000', 'opacity=".3"');
      // the shelf board it stands on, and the house-shaped cabinet, near
      s += R(0, 540, W, 14, '#a07048') + R(0, 554, W, 22, 'url(#gWoodLt)', 'filter="url(#fWood)"') + R(0, 576, W, 6, '#0007');
      s += shadow(180, 544, 160, 10, .7) + P('M24 206L180 112L336 206z', 'url(#gWoodDk)', 'filter="url(#fWood)"') + Ln(24, 206, 180, 112, '#7a4a2a', 3) + R(30, 204, 300, 336, 'url(#gWood)', 'filter="url(#fWoodV)"') + R(30, 204, 300, 336, 'none', 'stroke="#1a0c04" stroke-opacity=".6" stroke-width="3"');
      // five shutters, like the windows of a house
      v.forEach((o, i) => {
        const x = 46 + i * 56;
        s += `<g data-pz="${i}" class="pzk" role="button" aria-label="Shutter ${i + 1}: ${o ? 'open' : 'shut'}">` + shutter(o, x, i) + R(x - 6, 230, 56, 116, 'transparent') + '</g>';
      });
      // the lower door: shut, or swung open toward you on its left hinges, the tin and the knife inside
      s += cabDoor(open, st);
      return s + glow(-30, 300, 420, 'Warm', .5) + vignette(.9);
    },
    padlock(st) {
      // close to the trapdoor: its planks, the hasp, the padlock hanging through the staple
      let s = R(0, 0, W, H, 'url(#gWoodLt)', 'filter="url(#fWoodV)"') + [60, 150, 240, 330].map(x => R(x - 2, 0, 4, H, '#1a0c04', 'opacity=".55"')).join('') + R(0, 0, W, H, '#000', 'opacity=".35"');
      s += '<g transform="translate(0 36)">';   // the lock, set lower, clear of the buttons at the top
      s += R(118, 0, 124, 150, 'url(#gIron)', 'rx="6"') + [28, 120].map(y => C(140, y, 6, '#2a2e34') + C(220, y, 6, '#2a2e34')).join('') + R(140, 52, 80, 70, '#000', 'opacity=".25" rx="6"');
      // the shackle; once the number is right the body drops on it: the shackle stands up, its free leg out of the body
      const sh = done(st, 'padlock') ? 'M100 250V140a80 80 0 0 1 160 0v34' : 'M100 250V170a80 80 0 0 1 160 0v80';
      s += P(sh, 'none', 'stroke="url(#gSteel)" stroke-width="26"') + P(sh, 'none', 'stroke="#000" stroke-opacity=".25" stroke-width="4"') + (done(st, 'padlock') ? E(260, 244, 13, 5, '#05060a') : '')
        + P('M162 122V92a18 18 0 0 1 36 0v30', 'none', 'stroke="#2a2e34" stroke-width="10"') + P('M162 122V92a18 18 0 0 1 36 0v30', 'none', 'stroke="#8a929c" stroke-width="3" stroke-opacity=".6"');
      s += shadow(180, 540, 140, 16, .7) + R(44, 240, 272, 290, 'url(#gIron)', 'rx="28"') + R(44, 240, 272, 290, '#000', 'rx="28" filter="url(#fGrain)"') + R(44, 240, 272, 290, 'none', 'rx="28" stroke="#1a1c1e" stroke-width="3"')
        + R(60, 256, 240, 10, '#fff', 'rx="5" opacity=".12"');
      s += wheels(lockOf(st, 'padlock').pz, st.pz, 180, 390, { w: 44, gap: 56, face: 'url(#gSteel)', ink: '#1a1e22', dim: '#3a4048' });
      return s + '</g>' + glow(-60, 300, 440, 'Warm', .35) + vignette(.9);
    },
  };

  // ------------------------------------------------------------------ THE BEEHIVE BOX
  // a honey-gold box on green baize, carved with a honeycomb and with bees; count them as you turn
  function hiveScene(st, inner) {
    let s = R(0, 0, W, H, '#120c06') + glow(180, 280, 360, 'Warm', .3)
      + R(0, 404, W, 236, 'url(#gWoodDk)', 'filter="url(#fWood)"') + R(0, 404, W, 6, '#3a2010')
      + P('M10 448h340l10 192H0z', '#24442a', 'filter="url(#fCloth)"') + P('M10 448h340', 'none', 'stroke="#d6a94a" stroke-opacity=".4" stroke-width="2"');
    s += bxDefs + bxRest('L');
    // the lid seen from above, lifted on its hinges once its lock is open
    if (done(st, 'lidDial')) s += bxOpenLid({ inner: '#2a1804', wall: 'url(#gHoney)', lid: 'url(#gHoneyTop)', glowCol: 'Warm' }) + P('M66 150L78 92h204l12 58z', 'url(#pHex)', 'opacity=".6"');
    else s += P('M66 150h228l16 76H50z', 'url(#gHoneyTop)') + P('M66 150h228l16 76H50z', 'url(#pHex)') + P('M78 158h204l11 60H67z', 'none', 'stroke="#5a3a0a" stroke-opacity=".5" stroke-width="2"');
    s += R(50, 226, 260, 246, 'url(#gHoney)') + R(50, 226, 260, 246, 'url(#pHex)') + R(50, 226, 260, 246, '#000', 'filter="url(#fGrain)"') + R(50, 226, 260, 8, '#6a4210') + R(50, 464, 260, 8, '#6a4210');
    // wax run down from under the lid's lip
    for (const [x, h] of [[74, 14], [132, 22], [220, 12], [286, 18]]) s += P(`M${x - 5} 234c0 ${h} 10 ${h} 10 0z`, '#c8861a') + C(x - 1.5, 236 + h * .4, 1.6, '#fff', 'opacity=".35"');
    s += bxShade('L') + inner;
    if (done(st, 'out')) s += glow(180, 320, 260, 'White', .9);
    return s + glow(-60, 300, 420, 'Candle', .9) + vignette(1.1);
  }
  // a carved bee: striped body, two wings
  const bee = (x, y, k = 1.2, rot = 0) => `<g class="bee" transform="translate(${x} ${y}) rotate(${rot}) scale(${k})">` + E(-4, -7, 6, 4, '#f4ecd0', 'opacity=".85" transform="rotate(-30 -4 -7)"') + E(4, -7, 6, 4, '#f4ecd0', 'opacity=".85" transform="rotate(30 4 -7)"')
    + E(0, 0, 9, 6, '#f0b020') + R(-4, -5.6, 2.6, 11.2, '#2a1a04') + R(1.6, -5.6, 2.6, 11.2, '#2a1a04') + C(-9, 0, 3.4, '#2a1a04') + E(0, 0, 9, 6, 'none', 'stroke="#2a1a04" stroke-width="1"') + '</g>';
  const bees = (st, side) => ({ right: [[96, 268, 10], [262, 262, -15], [180, 304, 0], [104, 366, 20], [252, 372, -10]], back: [[104, 262, 15], [256, 382, -20]], left: [[86, 262, -10], [276, 270, 25], [84, 404, 5], [182, 432, -15]], front: [] })[side]
    .slice(0, st.L.bees[side]).map(([x, y, r]) => bee(x, y, 1.3, r)).join('');
  // a flat-topped hexagon, and the ring of six round a middle one (clockwise from the top)
  const hex = (x, y, r, fill, ex = '') => P('M' + [0, 60, 120, 180, 240, 300].map(a => `${f(x + r * Math.cos(a * Math.PI / 180))} ${f(y + r * Math.sin(a * Math.PI / 180))}`).join('L') + 'z', fill, ex);
  const ring6 = (x, y, d) => [-90, -30, 30, 90, 150, 210].map(a => [x + d * Math.cos(a * Math.PI / 180), y + d * Math.sin(a * Math.PI / 180)]);
  const { f } = Art;
  // the hive's keyhole is a bee, like the bee key's bow: wings, head and body, and the slot for the bit under it; a gold lip round it all
  const beeHole = (x, y) => { const parts = f => E(x - 13, y - 12, 10, 6, f, `transform="rotate(-35 ${x - 13} ${y - 12})"`) + E(x + 13, y - 12, 10, 6, f, `transform="rotate(35 ${x + 13} ${y - 12})"`) + C(x, y - 15, 6, f) + E(x, y, 10, 13, f) + R(x - 3, y + 10, 6, 24, f, 'rx="1.5"');
    // two bars of brass left across the body, the bee's stripes, so the hole reads as a bee and not a blob
    return '<g stroke="#d6a94a" stroke-width="3">' + parts('#d6a94a') + '</g>' + parts('#000') + R(x - 10, y - 4, 20, 3, '#d6a94a') + R(x - 9, y + 3, 18, 3, '#d6a94a'); };
  const hive = {
    front(st) {
      const pz = lockOf(st, 'comb').pz, sp = st.run.pz.comb, v = done(st, 'comb') ? pz.answer : sp ? sp.v : pz.answer.map(() => 0);
      // the honeycomb lock, set in the face: the same seven cells as its close-up, the middle one plain
      let s = R(110, 276, 140, 126, '#3a2408', 'rx="12"') + R(110, 276, 140, 126, 'none', 'rx="12" stroke="#6a4210" stroke-width="3"') + R(114, 280, 132, 10, '#000', 'opacity=".3"') + hex(180, 339, 16, '#5a3a0a') + hex(180, 339, 10, '#4a2e08');
      ring6(180, 339, 30).forEach(([x, y], i) => { s += hex(x, y, 16, v[i] ? '#ffc840' : '#2a1804', 'stroke="#6a4210" stroke-width="2"') + (v[i] ? glow(x, y, 24, 'Warm', .6) : ''); });
      // a thin drawer with no handle; the comb pops it out towards you
      if (!done(st, 'comb')) s += R(110, 410, 140, 42, '#5a3a0a', 'rx="4"') + R(114, 414, 132, 34, 'url(#gHoneyTop)', 'rx="3"') + R(114, 414, 132, 2, '#fff', 'opacity=".2"');
      else s += bxDrawer(110, 410, 140, 42, { deep: 56, front: 'url(#gHoneyTop)', wall: '#3a2408', floor: '#5a3a0a', knob: '', inside: done(st, 'bit') ? '' : item('keyBit', 180, 438, .9) });
      // the lid's lock: a strap from the lid into a lock body with three number wheels, just under the seam
      s += bxFrontLock(done(st, 'lidDial'), done(st, 'lidDial') ? lockOf(st, 'lidDial').pz.answer : (st.run.pz.lidDial?.v || lockOf(st, 'lidDial').pz.start));
      return hiveScene(st, s);
    },
    right(st) {
      // a slip of paper in a slot; pulled, it hangs out of the slot and curls
      let s = bees(st, 'right') + R(146, 418, 68, 10, '#140a02', 'rx="3"') + R(146, 426, 68, 2, '#fff', 'opacity=".2"');
      if (!done(st, 'tab')) s += R(168, 404, 24, 18, '#efe2c4', 'rx="2"') + Ln(172, 410, 188, 410, '#8a7a5a', 1);
      else s += shadow(182, 458, 40, 4, .45) + P('M150 422h60c2 12 0 22-4 32H154c-4-10-6-20-4-32z', '#efe2c4') + P('M150 422h60c2 12 0 22-4 32H154c-4-10-6-20-4-32z', '#000', 'filter="url(#fGrain)" opacity=".4"')
        + [432, 442].map(y => Ln(158, y, 202, y, '#6a5a40', 1.4)).join('') + R(146, 418, 68, 6, '#140a02', 'rx="3"');
      return hiveScene(st, s);
    },
    back(st) {
      let s = bees(st, 'back') + hex(180, 300, 30, 'none', 'stroke="#6a4210" stroke-width="4"') + C(180, 300, 3.4, '#140a02');
      if (done(st, 'poke')) s += bxPinIn(180, 300, '#c8ccd0');
      // the slot the bee head dropped into: it sticks out of it, ready to pull
      s += R(140, 416, 80, 10, '#140a02', 'rx="3"') + R(140, 424, 80, 2, '#fff', 'opacity=".2"');
      // it stands up out of the slot, its lower half down inside it
      if (done(st, 'poke') && !done(st, 'bow')) s += '<clipPath id="hvSlotTop"><rect x="0" y="0" width="360" height="421"/></clipPath><g clip-path="url(#hvSlotTop)">' + item('beeHead', 180, 412, .85) + '</g>' + R(140, 421, 80, 5, '#140a02') + R(140, 424, 80, 2, '#fff', 'opacity=".2"');
      return hiveScene(st, s);
    },
    left(st) {
      const slid = done(st, 'slider');
      let s = bees(st, 'left') + P('M232 424l20-6 14 8 20-10 22 4', 'none', 'stroke="#3a2408" stroke-width="3"');
      if (!done(st, 'needle')) s += Ln(242, 428, 302, 414, '#d8dee4', 2.2) + C(300, 414, 2.4, 'none', 'stroke="#5a626c" stroke-width="1"') + P('M301 415c7 5 4 13-3 15', 'none', 'stroke="#d83a2a" stroke-width="1.4"');   // threaded red, as on the shelf
      // the honey plate runs in grooves; it slides away into the box through a slit at its right edge, leaving its end showing
      s += R(126, 264, 108, 5, '#6a4210', 'rx="2"') + R(126, 371, 108, 5, '#6a4210', 'rx="2"');
      if (slid) s += R(130, 270, 100, 100, '#140a02', 'rx="4"') + R(130, 270, 100, 100, 'url(#bxDeep)', 'opacity=".5"') + beeHole(180, 306)
        + R(218, 270, 12, 100, 'url(#gHoneyTop)') + R(218, 270, 12, 100, '#000', 'opacity=".3"');
      else s += R(130, 270, 100, 100, 'url(#gHoneyTop)', 'rx="4"') + R(130, 270, 100, 100, 'none', 'rx="4" stroke="#6a4210" stroke-width="3"') + R(132, 272, 96, 3, '#fff', 'opacity=".25"')
        // a drop of honey carved in it, in a cell of the comb (not a bee: the bees on the sides are for counting)
        + hex(180, 320, 30, 'none', 'stroke="#6a4210" stroke-width="2.4"')
        + P('M180 298c-10 14-16 22-16 30a16 16 0 0 0 32 0c0-8-6-16-16-30z', '#c8861a', 'stroke="#6a4210" stroke-width="2.4"') + P('M173 326a8 8 0 0 0 5 9', 'none', 'stroke="#fff3c0" stroke-width="2.4" stroke-linecap="round" opacity=".7"');
      s += R(230, 266, 4, 108, '#140a02');   // the slit it slides into
      return hiveScene(st, s);
    },
    lid(st) {
      const open = done(st, 'lidDial');
      // the lock on the box's front, under the lid's edge; once open, the lid is up and you see into the box:
      // a bit of old comb, the key stem, and the pressed flower (six petals clockwise from the top, some dyed gold)
      let contents = [[70, 160], [84, 152], [84, 168], [98, 160]].map(([x, y]) => hex(x, y, 8, '#c8861a', 'stroke="#6a4210" stroke-width="1.5"')).join('')
        + (done(st, 'stem') ? '' : shadow(150, 200, 40, 5, .5) + item('stem', 146, 186, 1.5, -10))
        + shadow(254, 214, 36, 4, .5) + R(220, 150, 68, 60, '#efe6d0', 'rx="2" transform="rotate(4 254 180)"');
      // long petals pointing out from the middle, so it reads as a flower, not a ring of dots
      ring6(254, 180, 12).forEach(([x, y], i) => { const ang = Math.atan2(y - 180, x - 254) * 180 / Math.PI + 90; contents += E(x, y, 5, 9.5, st.L.petals[i] ? '#e8b020' : '#d8d0e0', `stroke="#8a7a5a" stroke-width="1" transform="rotate(${ang.toFixed(1)} ${x} ${y})"`) + Ln(254 + (x - 254) * .5, 180 + (y - 180) * .5, 254 + (x - 254) * 1.45, 180 + (y - 180) * 1.45, '#8a7a5a', .7, 'stroke-opacity=".6"'); });
      contents += C(254, 180, 5.5, '#8a5a14');
      let s = bxLockUp(st, 'lidDial', { open, top: 'url(#gHoneyTop)', edge: 'url(#gHoney)', face: 'url(#gHoney)', trim: '#6a4210', light: 'L',
        lidIn: 'url(#gHoneyTop)', wall: 'url(#gHoney)', floor: '#3a2a10', title: 'THE HIVE', ink: '#3a2410', contents,
        topOver: open ? P('M30 0h300l-6 118H36z', 'url(#pHex)', 'opacity=".6"') : R(0, 0, W, 196, 'url(#pHex)', 'opacity=".8"'),
        faceOver: R(0, 230, W, 410, 'url(#pHex)', 'opacity=".9"') + [[60, 14], [132, 24], [236, 12], [300, 20]].map(([x, h]) => P(`M${x - 7} 230c0 ${h} 14 ${h} 14 0z`, '#c8861a')).join('') });
      return s + glow(-40, 120, 420, 'Candle', .6) + vignette(.9);
    },
    comb(st) {
      const pz = lockOf(st, 'comb').pz, solved = done(st, 'comb'), v = solved ? pz.answer : st.pz.v;
      let s = R(0, 0, W, H, 'url(#gHoney)') + R(0, 0, W, H, 'url(#pHex)') + R(0, 0, W, H, '#000', 'opacity=".35"');
      s += shadow(180, 490, 150, 18, .7) + R(30, 204, 300, 272, '#3a2408', 'rx="26"') + R(30, 204, 300, 272, 'none', 'rx="26" stroke="#6a4210" stroke-width="5"');   // the same rounded window as on the box
      // the middle cell is plain, as on the box: a bee carved here would be one more bee to count on the front, which has none
      s += hex(180, 340, 46, '#5a3a0a', 'stroke="#2a1804" stroke-width="3"') + hex(180, 340, 30, '#4a2e08');
      ring6(180, 340, 80).forEach(([x, y], i) => {
        s += `<g data-pz="${i}" class="pzk" role="button" aria-label="Cell ${i + 1}: ${v[i] ? 'lit' : 'dark'}">` + hex(x, y, 44, v[i] ? '#ffc840' : '#2a1804', 'stroke="#6a4210" stroke-width="3"')
          + (v[i] ? hex(x, y, 30, '#fff0a0', 'opacity=".5"') + glow(x, y, 60, 'Warm', .7) : hex(x, y, 30, '#000', 'opacity=".25"')) + hex(x, y, 44, 'transparent') + '</g>';
      });
      return s + glow(-40, 120, 420, 'Candle', .6) + vignette(.9);
    },
  };

  // ------------------------------------------------------------------ THE POST OFFICE
  // drawn as it is; the dark on top comes from the screen until the main switches are set
  const postOn = st => done(st, 'power');
  const postRoom = () => room({ wall: 'url(#gWallPost)', paper: 'url(#pStripe)', floorY: 500, beams: false }) + R(0, 330, W, 154, 'url(#pPanel)', 'opacity=".8"');
  const postLight = st => postOn(st) ? R(0, 0, W, H, '#ffcf7a', 'opacity=".06" style="mix-blend-mode:screen" pointer-events="none"') : R(0, 0, W, H, '#0a0c18', 'opacity=".3" pointer-events="none"');
  const postStamp = (x, y, n, i) => R(x, y, 26, 29, '#f8f2e2', 'stroke="#d8ccb0" stroke-dasharray="2 2"') + R(x + 3, y + 3, 20, 15, ['#c8402a', '#3a6a8a', '#5a8a3a', '#8a5a2a'][i % 4]) + T(x + 13, y + 23, 9, '#3a2410', n);
  // what is in each pigeonhole, drawn in a cell w wide whose floor is at y + h; k scales it (1 in close-up)
  const holeThing = {
    12: (x, y, w, h, k) => C(x + w / 2, y + h - 13 * k, 13 * k, '#c8b898') + P(`M${x + w / 2 - 11 * k} ${y + h - 18 * k}c8 ${6 * k} 16 ${6 * k} 22 ${-2 * k}M${x + w / 2 - 12 * k} ${y + h - 10 * k}c8 ${6 * k} 18 ${4 * k} 24 ${-4 * k}M${x + w / 2 - 4 * k} ${y + h - 26 * k}c-4 ${8 * k} -2 ${18 * k} 4 ${24 * k}`, 'none', `stroke="#8a7a5a" stroke-width="${1.4 * k}"`)
      + P(`M${x + w / 2 + 12 * k} ${y + h - 8 * k}c${8 * k} ${2 * k} ${14 * k} ${6 * k} ${22 * k} ${8 * k}`, 'none', `stroke="#c8b898" stroke-width="${1.6 * k}"`),
    13: (x, y, w, h, k) => `<g transform="rotate(-8 ${x + w / 2} ${y + h})">` + R(x + w / 2 - 24 * k, y + h - 36 * k, 48 * k, 34 * k, '#e8e0cc') + R(x + w / 2 + 10 * k, y + h - 32 * k, 10 * k, 12 * k, '#c8402a') + Ln(x + w / 2 - 20 * k, y + h - 24 * k, x + w / 2 + 4 * k, y + h - 24 * k, '#6a5a40', k) + Ln(x + w / 2 - 20 * k, y + h - 16 * k, x + w / 2 + 6 * k, y + h - 16 * k, '#6a5a40', k) + Ln(x + w / 2 - 20 * k, y + h - 9 * k, x + w / 2, y + h - 9 * k, '#6a5a40', k) + '</g>',
    15: (x, y, w, h, k) => [[-10, -4, -20, '#c8602a'], [2, -3, 15, '#a8402a'], [10, -5, -5, '#c8802a'], [-2, -7, 40, '#b8502a']].map(([dx, dy, a, c]) => E(x + w / 2 + dx * k, y + h + dy * k, 10 * k, 4 * k, 'none', `stroke="${c}" stroke-width="${1.8 * k}" transform="rotate(${a} ${x + w / 2 + dx * k} ${y + h + dy * k})"`)).join(''),
    17: (x, y, w, h, k) => `<g transform="rotate(-14 ${x + w / 2} ${y + h - 6 * k})">` + R(x + w / 2 - 26 * k, y + h - 8 * k, 34 * k, 3.4 * k, '#9aa4ae', `rx="${1.6 * k}"`) + E(x + w / 2 + 16 * k, y + h - 6.4 * k, 10 * k, 6 * k, '#b8c0c8') + E(x + w / 2 + 17 * k, y + h - 7.4 * k, 6 * k, 3 * k, '#e8eef2', 'opacity=".6"') + '</g>',
    18: (x, y, w, h, k) => P(`M${x} ${y + 2}l${18 * k} 0M${x} ${y + 2}l0 ${18 * k}M${x} ${y + 2}l${14 * k} ${12 * k}M${x + 6 * k} ${y + 2}c0 ${5 * k} ${-1 * k} ${6 * k} ${-6 * k} ${6 * k}M${x + 12 * k} ${y + 2}c0 ${9 * k} ${-3 * k} ${12 * k} ${-12 * k} ${12 * k}`, 'none', `stroke="#c8c0b0" stroke-opacity=".45" stroke-width="${.7 * k}"`)
      + [[-14, -2], [-4, -1], [8, -2], [16, -1], [2, -3]].map(([dx, dy]) => E(x + w / 2 + dx * k, y + h + dy * k, 3 * k, 1 * k, '#6a5e50', 'opacity=".7"')).join(''),
    19: (x, y, w, h, k) => P(`M${x + w / 2 - 22 * k} ${y + h}c${-2 * k} ${-10 * k} 0 ${-16 * k} ${6 * k} ${-18 * k}l${2 * k} ${-12 * k}c0 ${-4 * k} ${5 * k} ${-4 * k} ${5 * k} 0l0 ${10 * k}l${2 * k} ${-14 * k}c0 ${-4 * k} ${5 * k} ${-4 * k} ${5 * k} 0l0 ${14 * k}l${3 * k} ${-12 * k}c${1 * k} ${-4 * k} ${6 * k} ${-3 * k} ${5 * k} ${1 * k}l${-2 * k} ${14 * k}l${6 * k} ${-6 * k}c${3 * k} ${-3 * k} ${7 * k} 0 ${4 * k} ${3 * k}l${-8 * k} ${12 * k}c${-2 * k} ${4 * k} ${-2 * k} ${6 * k} ${-2 * k} ${8 * k}z`, '#5a3a6a') + R(x + w / 2 - 22 * k, y + h - 4 * k, 22 * k, 4 * k, '#3a2448'),
  };
  // the stamp safe as seen across the room: the same face as in close-up, a third the size
  const safeFace = (st, x, y) => {
    let s = dkHung(x, y, 100, 163, 5, .3) + shadow(x + 50, y + 164, 56, 5) + R(x, y, 100, 163, 'url(#gIron)', 'rx="5"') + R(x, y, 100, 163, '#000', 'rx="5" filter="url(#fGrain)"') + R(x, y, 100, 163, 'none', 'rx="5" stroke="#1a1c1e" stroke-width="1.5"')
      + [[6, 6], [94, 6], [6, 157], [94, 157]].map(([dx, dy]) => C(x + dx, y + dy, 2, 'url(#gSteel)')).join('') + R(x + 17, y + 15, 66, 25, '#0a1410', 'rx="3"') + [0, 1, 2, 3].map(i => R(x + 26 + i * 13, y + 27, 8, 2, '#2a6a3a')).join('');
    for (let i = 0; i < 12; i++) s += R(x + 21 + (i % 3) * 20.7, y + 47 + Math.floor(i / 3) * 20.7, 16, 16, 'url(#gSteel)', 'rx="3"') + R(x + 21 + (i % 3) * 20.7, y + 47 + Math.floor(i / 3) * 20.7, 16, 16, 'none', 'rx="3" stroke="#3a3e44"');
    if (!done(st, 'safe')) s += R(x + 7, y + 131, 86, 28, '#2a2e32', 'rx="2"') + R(x + 10, y + 134, 80, 22, 'none', 'stroke="#4a5058" rx="2"') + R(x + 43, y + 143, 14, 4, '#8a929c', 'rx="2"');
    else {
      s += R(x + 7, y + 131, 86, 28, '#0a0806', 'rx="2"') + dkQuad([[x + 7, y + 159], [x + 93, y + 159], [x + 97, y + 172], [x + 3, y + 172]], '#2a2e32');
      if (!done(st, 'yardKey')) s += item('yardKey', x + 29, y + 145, .5);
      s += `<g transform="rotate(3 ${x + 70} ${y + 145})">` + R(x + 54, y + 134, 36, 23, '#efe2c4') + st.L.night.map((u, i) => R(x + 59 + i * 6, y + 139 + (u ? 0 : 7), 3.4, 6, '#c8302a')).join('') + '</g>';
    }
    return s;
  };
  const post = {
    counter(st) {
      const on = postOn(st);
      let s = postRoom() + pendant(180, on);
      s += dkHung(124, 96, 112, 28) + R(124, 96, 112, 28, '#7a1a1a', 'rx="4"') + R(126, 98, 108, 24, 'none', 'stroke="#d6a94a" stroke-opacity=".5" rx="3"') + T(180, 110, 12, '#f4e8c8', 'POST OFFICE', 'letter-spacing="3" font-family="Georgia,serif"');
      // the sheet of stamps, framed under glass on the wall; the stamp lamp makes some glow
      s += Ln(56, 157, 100, 134, '#2a1a10', 1.2) + Ln(144, 157, 100, 134, '#2a1a10', 1.2) + C(100, 134, 2.4, '#8a6420') + dkHung(30, 156, 140, 116, 3) + R(30, 156, 140, 116, '#3a2414', 'rx="3"') + R(36, 162, 128, 104, '#efe6d0');
      const at = i => [40 + (i % 4) * 31, 166 + Math.floor(i / 4) * 33];
      st.L.stamps.forEach((n, i) => { s += postStamp(...at(i), n, i); });
      const marks = st.L.glow.map(i => { const [x, y] = at(i); // the stamp itself fluoresces under the lamp: its paper glows violet-white and its own printed value shines
        return C(x + 13, y + 14, 30, 'url(#gGlowUv)', 'opacity=".9" style="mix-blend-mode:screen"') + R(x, y, 26, 29, '#b89aff', 'opacity=".55"') + R(x + 3, y + 3, 20, 15, '#d8c4ff', 'opacity=".75"') + T(x + 13, y + 23, 11, '#ffffff', st.L.stamps[i], 'stroke="#4a1ab8" stroke-width="1.4" paint-order="stroke"'); }).join('');
      if (done(st, 'stamps')) s += marks;
      else if (st.beam && st.run.held === 'uv') s += `<g mask="url(#mReveal)">${marks}</g>`;
      s += R(36, 162, 128, 104, 'url(#gGlass)') + P('M44 262l52-96h14l-52 96z', '#fff', 'opacity=".07"');   // the glass over them, a streak of glare
      // the parcel scale on the counter, and the stamp safe
      s += shadow(78, 340, 36, 4) + R(48, 326, 60, 14, '#3a3e44', 'rx="3"') + R(64, 306, 28, 22, '#e8e0cc', 'rx="3"') + Ln(78, 312, 84, 320, '#c8302a', 1.6) + R(76, 300, 4, 7, '#5a5e64') + E(78, 300, 34, 6, 'url(#gSteel)') + E(78, 299, 30, 4, '#fff', 'opacity=".15"')
        + R(98, 318, 22, 16, '#c8a878', 'rx="1"') + Ln(98, 326, 120, 326, '#6a4a2a', 1.2) + Ln(109, 318, 109, 334, '#6a4a2a', 1.2);
      s += safeFace(st, 214, 174);
      // the counter and its drawer
      s += shadow(180, 504, 180, 10, .7) + R(14, 336, 332, 16, 'url(#gWoodLt)', 'filter="url(#fWood)"') + R(14, 350, 332, 4, '#0008') + R(22, 354, 316, 146, 'url(#gWood)', 'filter="url(#fWoodV)"');
      s += R(196, 368, 128, 116, 'none', 'stroke="#1a0c04" stroke-opacity=".5" stroke-width="2"') + R(22, 470, 316, 30, '#000', 'opacity=".25"');
      if (!done(st, 'drawer')) s += R(58, 360, 116, 38, 'url(#gWoodLt)', 'rx="3" filter="url(#fWoodV)"') + R(108, 374, 16, 10, 'url(#gGold)', 'rx="2"') + C(116, 379, 1.6, '#1a0c04');
      else {
        s += dkDrawerOut(58, 360, 116, 38, 32) + R(108, 406, 16, 10, 'url(#gGold)', 'rx="2"') + E(84, 384, 12, 3, '#efe2c4', 'opacity=".6"');
        if (!done(st, 'uv')) s += item('uv', 122, 376, .62, 80);
      }
      return s + postLight(st) + vignette();
    },
    sorting(st) {
      const on = postOn(st);
      let s = postRoom() + pendant(120, on);
      // the sorting table, the pigeonhole case standing on it, parcels on the shelf below
      s += shadow(120, 502, 104, 8, .6) + R(20, 312, 200, 10, 'url(#gWoodLt)', 'filter="url(#fWood)"') + R(20, 322, 200, 3, '#0008') + [26, 206].map(x => R(x, 322, 8, 178, 'url(#gWoodDk)')).join('') + R(26, 440, 188, 6, 'url(#gWoodDk)')
        + [[44, 408, 46, 32, '#b08a5a'], [94, 418, 36, 22, '#c8a070'], [150, 412, 40, 28, '#a07848']].map(([x, y, w, h, c]) => R(x, y, w, h, c, 'rx="1"') + Ln(x + w / 2, y, x + w / 2, y + h, '#5a3a1a', 1.2) + Ln(x, y + h / 2, x + w, y + h / 2, '#5a3a1a', 1.2) + R(x + 4, y + 4, 12, 8, '#efe2c4', 'opacity=".8"')).join('');
      s += R(28, 136, 184, 176, 'url(#gWood)', 'filter="url(#fWoodV)"') + R(24, 130, 192, 8, 'url(#gWoodLt)', 'rx="1"');
      for (let i = 0; i < 9; i++) {
        const n = 11 + i, x = 36 + (i % 3) * 60, y = 144 + Math.floor(i / 3) * 56;
        s += R(x, y, 52, 40, '#140a04') + R(x, y, 52, 10, '#000', 'opacity=".4"') + R(x - 2, y + 40, 56, 8, 'url(#gWoodLt)') + R(x + 16, y + 40.6, 20, 7, '#d6a94a', 'rx="1"') + T(x + 26, y + 44.3, 5.8, '#2a1a08', n, 'font-weight="700"');   // the box numbers, readable from the room
        if (holeThing[n]) s += holeThing[n](x, y, 52, 40, .5);
        if (n === st.L.box) s += R(x + 12, y + 24, 28, 15, '#efe2c4', `transform="rotate(4 ${x + 26} ${y + 32})"`);
      }
      // the post bike against the wall, its lamp on the handlebars
      const wh = (x, y) => C(x, y, 30, 'none', 'stroke="#1a1a1a" stroke-width="5"') + C(x, y, 3, '#8a929c') + [0, 30, 60, 90, 120, 150].map(a => { const c = Math.cos(a * Math.PI / 180) * 27, d = Math.sin(a * Math.PI / 180) * 27; return Ln(x - c, y - d, x + c, y + d, '#8a929c', .8); }).join('');
      s += '<g transform="translate(-14 0)">' + shadow(272, 500, 84, 6, .6) + wh(232, 468) + wh(318, 468)
        + P('M232 468l34 0 -8-52M266 468l42-46M258 416h50M232 468l26-52M308 418l10 50', 'none', 'stroke="#c8302a" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"')
        + R(248, 404, 22, 7, '#2a2a2a', 'rx="3"') + Ln(258, 411, 258, 418, '#3a3e44', 3) + Ln(308, 418, 304, 396, '#3a3e44', 3.4) + Ln(292, 394, 314, 398, '#2a2a2a', 4) + C(266, 468, 7, 'none', 'stroke="#3a3e44" stroke-width="2"')
        + R(302, 404, 44, 30, '#5a4a30', 'rx="2" opacity=".25"') + R(302, 404, 44, 30, 'none', 'stroke="#6a5a3a" stroke-width="2.4" rx="2"') + [313, 324, 335].map(x => Ln(x, 404, x, 434, '#6a5a3a', 1.6)).join('') + Ln(302, 419, 346, 419, '#6a5a3a', 1.4) + Ln(318, 434, 318, 448, '#3a3e44', 2);
      if (!done(st, 'deadLamp')) s += Ln(310, 398, 306, 394, '#3a3e44', 2.4) + R(300, 384, 22, 15, '#c8302a', 'rx="5"') + R(302, 386, 14, 3, '#fff', 'rx="1.5" opacity=".3"') + E(322, 391.5, 3.4, 7.4, '#3a3e44') + E(323, 391.5, 2, 5.6, '#e8e0c8', 'opacity=".6"');
      s += '</g>';
      // the mail sack on the floor, or lying tipped over with the letters spilled out of it
      if (!done(st, 'sack')) s += shadow(104, 512, 64, 6) + P('M48 512c-10-50 0-90 30-104h52c30 14 40 54 30 104z', '#8a7a5a', 'filter="url(#fCloth)"') + P('M78 408c-4-10 4-16 8-10 6-8 16-8 20 0 6-8 14-4 12 10', '#7a6a4a') + P('M76 410c12-6 44-6 56 0', 'none', 'stroke="#5a4a30" stroke-width="5"') + T(104, 466, 18, '#5a4a30', 'MAIL', 'letter-spacing="3"') + P('M60 440c4 30 4 50 0 66', 'none', 'stroke="#000" stroke-opacity=".15" stroke-width="6"');
      else {
        s += shadow(92, 516, 66, 6) + P('M30 512c-6-20 0-40 22-48 30-8 60-6 76 2l8 46c-24 8-70 10-106 0z', '#8a7a5a', 'filter="url(#fCloth)"') + E(132, 490, 9, 24, '#2a2014') + P('M52 470c10 8 10 30 4 40', 'none', 'stroke="#000" stroke-opacity=".15" stroke-width="5"') + T(80, 494, 12, '#5a4a30', 'MAIL', 'letter-spacing="2" transform="rotate(-4 80 494)"');
        for (const [x, y, a] of [[140, 506, -10], [166, 516, 14], [192, 508, -24], [150, 530, 30], [200, 530, 8], [128, 518, -4]]) s += R(x - 14, y - 9, 28, 18, '#efe2c4', `transform="rotate(${a} ${x} ${y})"`) + R(x - 10, y - 5, 10, 2, '#6a5a40', `transform="rotate(${a} ${x} ${y})"`) + R(x + 5, y - 7, 7, 8, '#c8402a', `opacity=".8" transform="rotate(${a} ${x} ${y})"`);
        if (!done(st, 'drawerKey')) s += item('drawerKey', 172, 528, .6, 20);
      }
      return s + postLight(st) + vignette();
    },
    door(st) {
      const on = postOn(st), out = done(st, 'out');
      const postLock = () => R(204, 300, 40, 56, 'url(#gBrassBody)', 'rx="6"') + C(224, 318, 5, '#1a0c04') + P('M221.6 318h4.8l1.6 14h-8z', '#1a0c04');   // on the door shut or open
      let s = postRoom() + pendant(180, on);
      s += dkHung(22, 156, 76, 104, 1, .3) + R(22, 156, 76, 104, '#efe2c4') + R(22, 156, 76, 104, '#000', 'filter="url(#fGrain)"') + T(60, 184, 10, '#7a1a1a', 'KEEP', 'letter-spacing="1"') + T(60, 202, 10, '#7a1a1a', 'LETTERS', 'letter-spacing="1"') + T(60, 220, 10, '#7a1a1a', 'DRY', 'letter-spacing="1"') + P('M48 236h24l-12 12z', '#3a6a8a')
        + C(27, 161, 2, '#c8402a') + C(93, 161, 2, '#c8402a');
      // the yard door; at the end it stands open, swung in on its hinges, the lit yard beyond
      s += R(108, 120, 144, 380, '#1a1410') + R(108, 120, 144, 4, '#3a2a20');
      if (out) {
        s += dkNight(116, 128, 128, 372, 'yard', 'po1') + R(116, 492, 128, 8, '#2a2420');
      } else {
        s += R(116, 128, 128, 372, 'url(#gWood)', 'filter="url(#fWoodV)"') + R(116, 128, 4, 372, '#000', 'opacity=".3"') + [[130, 144, 100, 140], [130, 304, 100, 180]].map(([x, y, w, h]) => R(x, y, w, h, 'none', 'stroke="#1a0c04" stroke-opacity=".5" stroke-width="2"')).join('')
          + [150, 450].map(y => R(112, y, 8, 22, '#2a2a2a', 'rx="1"')).join('') + dkHung(204, 300, 40, 56, 6, .35) + postLock();
      }
      // the main switches in their box, the cable up to the ceiling
      const sp = st.run.pz.power, v = done(st, 'power') ? st.L.night : sp ? sp.v : [0, 0, 0, 0, 0];
      s += dkConduit(301, 92, 196) + dkHung(262, 196, 78, 116, 5) + R(262, 196, 78, 116, 'url(#gGrey)', 'rx="5"') + R(262, 196, 78, 116, '#000', 'rx="5" filter="url(#fGrain)"') + dkScrews([[267, 201], [335, 201], [267, 307], [335, 307]]);
      v.forEach((u, i) => { const x = 272 + i * 14; s += R(x, 226, 8, 50, '#1a1c20', 'rx="3"') + R(x - 2, u ? 228 : 258, 12, 16, '#c8302a', 'rx="3"'); });
      s += C(326, 211, 3.6, on ? '#4dff88' : '#5a1a1a') + (on ? glow(326, 211, 20, 'Green', .9) : '');   // the lamp top right, as close up
      return s + postLight(st) + vignette();
    },
    safe(st) {
      const open = done(st, 'safe');
      let s = R(0, 0, W, H, '#1a1410') + R(0, 560, W, 80, 'url(#gWoodLt)', 'filter="url(#fWood)"');
      s += shadow(180, 566, 160, 16, .7) + R(30, 70, 300, 490, 'url(#gIron)', 'rx="16"') + R(30, 70, 300, 490, '#000', 'rx="16" filter="url(#fGrain)"') + R(30, 70, 300, 490, 'none', 'rx="16" stroke="#1a1c1e" stroke-width="3"')
        + [[48, 88], [312, 88], [48, 542], [312, 542]].map(([x, y]) => C(x, y, 6, 'url(#gSteel)')).join('');
      s += R(80, 116, 200, 74, '#0a1410', 'rx="10"') + T(180, 154, 40, '#7dffa0', typed(st.pz, 4), 'letter-spacing="2"');
      s += pad(118, 236, { gap: 62, size: 48, face: 'url(#gSteel)', rim: '#3a3e44', ink: '#1a1e22', ok: '#2a6a2a', clear: '#8a2a1a' });
      if (!open) s += R(52, 464, 256, 84, '#2a2e32', 'rx="6"') + R(60, 472, 240, 68, 'none', 'stroke="#4a5058" stroke-width="2" rx="4"') + R(160, 500, 40, 12, '#8a929c', 'rx="6"');
      else {
        // the little door has dropped open on its hinge: the compartment behind it
        s += R(52, 464, 256, 84, '#0a0806', 'rx="6"') + R(52, 464, 256, 12, '#000', 'opacity=".5"') + dkQuad([[52, 548], [308, 548], [320, 586], [40, 586]], '#2a2e32') + R(166, 566, 28, 8, '#8a929c', 'rx="4"');
        if (!done(st, 'yardKey')) s += item('yardKey', 118, 505, 1.4);
        // the card: which switches stay on at night
        s += '<g transform="rotate(3 248 506)">' + R(194, 472, 108, 68, '#efe2c4') + T(248, 484, 9, '#7a1a1a', 'AT NIGHT', 'letter-spacing="2"')
          + st.L.night.map((u, i) => { const x = 210 + i * 19; return R(x - 3, 494, 6, 34, '#3a3040', 'rx="2"') + R(x - 6, u ? 494 : 516, 12, 12, '#c8302a', 'rx="2"'); }).join('') + '</g>';
      }
      return s + postLight(st) + vignette(.9);
    },
    holes(st) {
      let s = R(0, 0, W, H, '#1a120c') + R(24, 140, 312, 380, 'url(#gWood)', 'filter="url(#fWoodV)"') + R(24, 140, 312, 380, '#000', 'opacity=".2"') + R(18, 132, 324, 12, 'url(#gWoodLt)', 'rx="2"');
      for (let i = 0; i < 9; i++) {
        const n = 11 + i, x = 40 + (i % 3) * 96, y = 168 + Math.floor(i / 3) * 112;
        s += R(x, y - 12, 88, 90, '#0c0604', 'rx="2"') + R(x, y - 12, 88, 26, '#000', 'opacity=".45"') + R(x, y - 12, 6, 90, '#000', 'opacity=".3"');
        if (holeThing[n]) s += holeThing[n](x, y - 12, 88, 88, 1);
        s += R(x - 6, y + 76, 100, 18, 'url(#gWoodLt)', 'filter="url(#fWood)"') + R(x - 6, y + 76, 100, 2, '#fff', 'opacity=".12"') + R(x + 28, y + 79, 32, 13, 'url(#gBrassBody)', 'rx="2"') + T(x + 44, y + 85.5, 10, '#3a2410', n);
        if (n === st.L.box) s += R(x + 14, y + 30, 60, 40, '#efe2c4', 'transform="rotate(4 ' + (x + 44) + ' ' + (y + 50) + ')"') + P(`M${x + 14} ${y + 30}l30 20 30-20`, 'none', 'stroke="#c8b898" stroke-width="1.4" transform="rotate(4 ' + (x + 44) + ' ' + (y + 50) + ')"') + (done(st, 'battery') ? '' : item('battery', x + 44, y + 48, .8));   // the envelope stays; only the battery goes
      }
      return s + postLight(st) + vignette(.9);
    },
    board(st) {
      const pz = lockOf(st, 'power').pz, solved = done(st, 'power'), v = solved ? pz.answer : st.pz.v;
      let s = R(0, 0, W, H, 'url(#gWallPost)') + R(0, 0, W, H, '#000', 'opacity=".35"');
      s += shadow(180, 520, 160, 18, .7) + R(20, 170, 320, 330, 'url(#gGrey)', 'rx="14"') + R(20, 170, 320, 330, '#000', 'rx="14" filter="url(#fGrain)"') + R(20, 170, 320, 330, 'none', 'rx="14" stroke="#2a2e32" stroke-width="3"');
      s += T(180, 202, 12, '#1a1e22', 'MAIN SWITCHES', 'letter-spacing="3"') + C(300, 202, 5, solved ? '#4dff88' : '#5a1a1a') + (solved ? glow(300, 202, 26, 'Green', .9) : '');
      // left on at night: the lamps, the yard (its gate runs on power) and the sign; the sorting room and the heater off
      ['LAMPS', 'YARD', 'SORTING', 'SIGN', 'HEATER'].forEach((lab, i) => {
        const x = 60 + i * 60, ky = v[i] ? 286 : 356;
        s += `<g data-pz="${i}" class="pzk" role="button" aria-label="Switch ${i + 1}: ${v[i] ? 'up' : 'down'}">` + T(x, 238, 10, '#1a1e22', 'ON', 'font-weight="700"') + T(x, 404, 10, '#1a1e22', 'OFF', 'font-weight="700"')
          + R(x - 9, 252, 18, 138, '#1a1c20', 'rx="9"') + shadow(x, ky + 18, 18, 5, .5) + R(x - 17, ky - 16, 34, 32, v[i] ? '#c8302a' : '#7a2a24', 'rx="7"') + R(x - 13, ky - 13, 26, 8, '#fff', 'rx="4" opacity=".2"')
          + R(x - 28, 420, 56, 20, '#1a1e22', 'rx="4"') + T(x, 430.5, 10.5, '#f4ecd8', lab, 'font-weight="700" letter-spacing=".3"')   // a name plate, light on dark: read by a lighter's light
          + R(x - 26, 228, 52, 214, 'transparent') + '</g>';
      });
      return s + postLight(st) + vignette(.9);
    },
  };

  // ------------------------------------------------------------------ THE CLOCKMAKER'S SHOP
  // olive walls, every clock stopped; the bench lamp and a street lamp through the door glass are the light
  const clockRoom = () => room({ wall: 'url(#gWallClock)', paper: 'url(#pStripe)', floorY: 500, beams: false });
  const clockLight = (x, y) => glow(x, y, 400, 'Warm', .5) + R(0, 0, W, H, '#140e04', 'opacity=".16" pointer-events="none"');
  // a wall clock with a single hand, pointing at hour n; its Roman number on a plaque below
  function oneHand(cx, cy, r, n, label) {
    let s = shadow(cx + 4, cy + 6, r, r * .9, .45) + C(cx, cy, r + 6, 'url(#gWood)', 'filter="url(#fWoodV)"') + C(cx, cy, r + 6, 'none', 'stroke="#1a0c04" stroke-opacity=".6" stroke-width="2"') + C(cx, cy, r, '#f4ecd8');
    for (let k = 1; k <= 12; k++) { const a = k * Math.PI / 6; s += T(cx + r * .76 * Math.sin(a), cy - r * .76 * Math.cos(a), r * .22, '#3a2410', k, 'font-family="Georgia,serif" font-weight="400"'); }
    const a = n * Math.PI / 6;
    s += Ln(cx, cy, cx + r * .58 * Math.sin(a), cy - r * .58 * Math.cos(a), '#1a1a1a', r * .07) + P(`M${f(cx + r * .62 * Math.sin(a))} ${f(cy - r * .62 * Math.cos(a))}l${f(-5 * Math.cos(a) - 4 * Math.sin(a))} ${f(-5 * Math.sin(a) + 4 * Math.cos(a))}l${f(10 * Math.cos(a))} ${f(10 * Math.sin(a))}z`, '#1a1a1a')
      + C(cx, cy, r * .08, '#b68a3a') + C(cx, cy, r, 'url(#gDome)', 'opacity=".3"');
    return s + R(cx - 18, cy + r + 10, 36, 18, 'url(#gBrassBody)', 'rx="3"') + T(cx, cy + r + 19, 11, '#3a2410', label, 'font-family="Georgia,serif"');
  }
  // a gear: a wheel with teeth round it
  function gear(cx, cy, r, teeth, fill, rot = 0) {
    let d = '';
    for (let i = 0; i < teeth * 2; i++) { const a = (rot + i * 180 / teeth) * Math.PI / 180, q = i % 2 ? r : r + r * .16; d += (i ? 'L' : 'M') + f(cx + q * Math.cos(a)) + ' ' + f(cy + q * Math.sin(a)); }
    return P(d + 'z', fill, 'stroke="#5a3e10" stroke-width="1.2"') + C(cx, cy, r * .62, '#00000040') + C(cx, cy, r * .5, fill) + C(cx, cy, r * .14, '#2a1a04');
  }
  // the shop door open: the wet street at night, the lamp that showed through the glass, the houses across the way;
  // the door itself swung in on its hinges
  const clockStreet = () => '<clipPath id="litClockDoor"><rect x="116" y="124" width="128" height="380"/></clipPath><g clip-path="url(#litClockDoor)">'
    + R(116, 124, 128, 380, 'url(#gNight)') + C(150, 150, 1, '#fff', 'opacity=".6"') + C(226, 140, .9, '#fff', 'opacity=".5"')
    + P('M116 250h22v-18h10v18h26l14-22 14 22h42v170H116z', '#0a0e1c') + [[124, 270], [150, 300], [196, 262], [222, 300], [130, 340], [206, 344]].map(([x, y], i) => R(x, y, 12, 16, i % 3 ? '#ffcf7a' : '#2a3048', 'opacity=".85"')).join('')
    + R(116, 420, 128, 84, '#1c2230') + [432, 448, 468, 494].map(y => Ln(116, y, 244, y, '#000', 1.2, 'stroke-opacity=".45"')).join('') + R(116, 416, 128, 6, '#4a4e56')
    + E(204, 470, 10, 30, '#ffe8a8', 'opacity=".18" filter="url(#fSoft)"') + Ln(204, 176, 204, 418, '#14161c', 4) + R(198, 414, 12, 6, '#14161c') + P('M194 156h20l-3 20h-14z', '#14161c') + C(204, 166, 6, '#ffe8a8') + glow(204, 166, 70, 'Warm', .9)
    + [...Array(10)].map((_, i) => { const x = 122 + (i * 29) % 118, y = 140 + (i * 47) % 260; return Ln(x, y, x - 3, y + 14, 'url(#gRain)', 1.1); }).join('') + '</g>'
    + R(110, 496, 140, 10, '#5a5650') + P('M116 504H244L272 600H88z', '#9fc0ff', 'opacity=".05" style="mix-blend-mode:screen" pointer-events="none"');
  const clocks = {
    bench(st) {
      const oiled = done(st, 'gears');
      let s = clockRoom();
      // shelves of clock parts high on the wall
      s += R(20, 112, 200, 8, 'url(#gWoodLt)') + R(20, 119, 200, 3, '#0007') + [[40, 100], [78, 104], [118, 98], [160, 102], [196, 100]].map(([x, y], i) => C(x, y, 10 - i % 2 * 3, 'url(#gGold)') + C(x, y, 4, '#5a3e10')).join('');
      // the bench top, seen from above at the back and its front edge, and the drawer under it
      s += P('M14 306h332l14 64H0z', 'url(#gWoodLt)', 'filter="url(#fWood)"') + R(0, 370, W, 18, 'url(#gWood)', 'filter="url(#fWood)"') + R(0, 387, W, 4, '#0008')
        + R(20, 391, 320, 109, 'url(#gWood)', 'filter="url(#fWoodV)"') + R(20, 391, 320, 109, '#000', 'opacity=".25"');
      // the gear train in its brass frame, standing on the bench on a foot of its own
      s += shadow(112, 334, 80, 6) + R(44, 200, 136, 4, 'url(#gGold)') + R(44, 200, 4, 130, 'url(#gGold)') + R(176, 200, 4, 130, 'url(#gGold)') + R(38, 326, 148, 7, 'url(#gBrassBody)', 'rx="2"');
      const t = oiled ? 14 : 0;
      s += gear(84, 252, 28, 12, 'url(#gGold)', t) + gear(132, 236, 20, 9, 'url(#gBrassBody)', -t) + gear(146, 290, 24, 10, 'url(#gGold)', t * 1.5) + gear(98, 304, 16, 8, 'url(#gBrassBody)', -t);
      if (!oiled) s += [[66, 236], [118, 250], [150, 278], [92, 296]].map(([x, y]) => E(x, y, 10, 6, '#3a2a10', 'opacity=".75" filter="url(#fFuzz)"')).join('');
      else s += glow(112, 268, 60, 'Warm', .35);
      // the bench lamp, bent low
      s += E(318, 334, 22, 6, '#1e2226') + E(318, 331, 18, 4.6, '#3a3e44') + Ln(318, 330, 318, 210, '#2a2e34', 5) + Ln(318, 212, 291, 160, '#2a2e34', 5) + C(318, 212, 6, '#3a3e44') + P('M240 176l40-30 22 28-26 26z', '#2e4a40') + P('M280 146l22 28', 'none', 'stroke="#4e7a68" stroke-width="2"') + C(291, 160, 6, '#3a3e44') + C(291, 160, 2.4, '#7a828c') + E(262, 196, 22, 7, '#fff3c8', 'transform="rotate(-38 262 196)"') + glow(250, 214, 120, 'Warm', 1);
      // the drawer: its front carries the same PARTS label and three-wheel brass plate as its close-up; opened, it is pulled out
      // toward you with the cloth bundle inside, as the close-up shows it
      const plate = (y) => T(180, y + 10, 6, '#3a2410', 'PARTS', 'letter-spacing="2" font-family="Georgia,serif"') + R(150, y + 18, 60, 38, 'url(#gBrassBody)', 'rx="5"') + lockWindows(st, 'drawer', [164, 180, 196], y + 22, 12, 30, 11);
      if (done(st, 'drawer')) s += bxDrawer(104, 404, 152, 70, { deep: 30, front: 'url(#gWoodLt)', fx: 'filter="url(#fWoodV)"', wall: '#140a04', floor: '#2a1a10', knob: '',
        inside: R(140, 414, 80, 16, '#c8b48a', 'rx="5" filter="url(#fCloth)"') + (done(st, 'pendulum') ? '' : R(170, 418, 20, 8, 'url(#gGold)', 'rx="3"')) }) + plate(434);
      else s += `<g${oiled ? ' transform="translate(0 6)"' : ''}>` + R(104, 404, 152, 70, 'url(#gWoodLt)', 'rx="3" filter="url(#fWoodV)"') + R(104, 404, 152, 70, 'none', 'rx="3" stroke="#1a0c04" stroke-opacity=".6" stroke-width="2"') + plate(404) + '</g>';
      // the tray of tiny screws, and the loupe
      // the tray of screws at the front edge of the bench, in front of the gear frame's foot and clear of it
      s += shadow(94, 368, 64, 3) + R(30, 340, 128, 27, '#2a2e34', 'rx="3"') + R(30, 340, 128, 3, '#4a5058', 'rx="1.5"') // four compartments, screws by size: each a round head with its slot
        + [62, 94, 126].map(x => R(x - 1, 343, 2, 22, '#4a5058')).join('') + [...Array(16)].map((_, i) => { const c = Math.floor(i / 4), r = 1.8 + c * .7, x = 38 + c * 32 + (i % 2) * 11 + (i % 4 > 1 ? 4 : 0), y = 350 + (i % 4 > 1 ? 9 : 0); return C(x, y, r, '#c0c6cc') + Ln(x - r * .7, y + r * .3, x + r * .7, y - r * .3, '#5a6068', .9); }).join('');
      if (!done(st, 'loupe')) s += shadow(256, 340, 34, 5) + item('loupe', 256, 322, 1.45, -30);
      return s + clockLight(250, 214) + vignette();
    },
    drawer(st) {
      // the drawer front, as on the bench: the PARTS label and the brass plate with its wheels. It stays where you look;
      // opened, the drawer comes out toward you, so its inside shows above the front, the bench edge further back
      const open = done(st, 'drawer');
      let s = R(0, 0, W, H, 'url(#gWood)', 'filter="url(#fWoodV)"') + R(0, 0, W, H, '#000', 'opacity=".35"');
      if (!open) s += R(0, 150, W, 24, 'url(#gWoodLt)', 'filter="url(#fWood)"') + R(0, 173, W, 4, '#0008');
      else {
        s += R(0, 70, W, 24, 'url(#gWoodLt)', 'filter="url(#fWood)"') + R(0, 93, W, 4, '#0008') + R(22, 97, 316, 30, '#0a0602')
          + P('M30 214L44 118H316L330 214z', '#2a1a10', 'filter="url(#fCloth)"') + P('M30 214L44 118h10L42 214z', '#5a3a20') + P('M330 214L316 118h-10L318 214z', '#3a2410');
        s += shadow(180, 186, 90, 6, .5) + R(96, 150, 168, 34, '#c8b48a', 'rx="6" filter="url(#fCloth)"');   // the cloth stays; the pendulum on it goes
        if (!done(st, 'pendulum')) s += '<g transform="translate(180 167) rotate(90) scale(1.6) translate(-24 -24)">' + Art.icon('pendulum').replace(/<\/?svg[^>]*>/g, '') + '</g>';
      }
      s += shadow(180, 454, 160, 8, .5) + R(30, 214, 300, 236, 'url(#gWoodLt)', 'rx="6" filter="url(#fWoodV)"') + R(30, 214, 300, 236, 'none', 'rx="6" stroke="#1a0c04" stroke-opacity=".6" stroke-width="3"')
        + T(180, 244, 12, '#3a2410', 'PARTS', 'letter-spacing="5" font-family="Georgia,serif"') + R(84, 264, 192, 150, 'url(#gBrassBody)', 'rx="12"') + R(84, 264, 192, 150, 'none', 'rx="12" stroke="#5a3e10" stroke-width="2"');
      s += wheels(lockOf(st, 'drawer').pz, st.pz, 180, 339, { w: 44, gap: 54 });
      return s + glow(320, 140, 380, 'Warm', .5) + vignette(.9);
    },
    clocks(st) {
      const going = done(st, 'hang');
      let s = clockRoom();
      [['I', 70, 198], ['II', 180, 194], ['III', 290, 198]].forEach(([lab, x, y], i) => { s += oneHand(x, y, 40, st.L.hands[i], lab); });
      // the tall clock: hood and face, the engraved plate, the case with its glass and door
      s += shadow(180, 548, 70, 8) + P('M124 290c0-14 24-22 56-22s56 8 56 22v62H124z', 'url(#gWood)', 'filter="url(#fWoodV)"') + C(180, 314, 30, 'url(#gGold)') + clockFace(180, 314, 25, going ? 10 : 12, going ? 10 : 0)
        + R(130, 350, 100, 190, 'url(#gWood)', 'filter="url(#fWoodV)"') + R(124, 536, 112, 8, 'url(#gWoodDk)');
      // the engraved plate: three lines of writing, far too small to read without a glass
      s += R(146, 356, 68, 30, 'url(#gBrassBody)', 'rx="3"') + R(146, 356, 68, 30, 'none', 'rx="3" stroke="#5a3e10" stroke-width="1"')
        + [[363, 34], [371, 44], [379, 36]].map(([y, w]) => Ln(180 - w / 2, y, 180 + w / 2, y, '#3a2410', 1.6, 'stroke-dasharray="1.2 .8 2.4 .8 1.6 1.6 2 .8 .9 .8"')).join('');
      s += R(146, 402, 68, 80, '#0e0804', 'rx="4"');
      if (going) s += R(176, 398, 8, 6, '#8a6420', 'rx="1.4"') + Ln(180, 404, 172, 460, 'url(#gGold)', 3.4) + C(171, 468, 12, 'url(#gGold)') + C(171, 468, 12, 'none', 'stroke="#6a4a10" stroke-width="2"') + E(167, 464, 4, 3, '#fff', 'opacity=".45"') + glow(171, 468, 30, 'Warm', .5);   // as on the shelf: its hook, rim and shine
      s += R(146, 402, 68, 80, 'url(#gGlass)', 'rx="4"') + R(146, 402, 68, 80, 'none', 'rx="4" stroke="#b68a3a" stroke-width="2"');
      if (!going) s += R(146, 490, 68, 44, 'url(#gWoodLt)', 'rx="2" filter="url(#fWoodV)"') + C(204, 512, 3, 'url(#gGold)');
      else {
        s += R(146, 490, 68, 44, '#0e0804', 'rx="2"') + P('M146 490l-24-6v56l24-6z', 'url(#gWoodLt)', 'filter="url(#fWoodV)"') + C(128, 512, 2.6, 'url(#gGold)');
        if (!done(st, 'windKey')) s += item('windKey', 180, 514, .9, -10);
      }
      // watch cases on hooks; the cuckoo clock, its bird asleep
      s += R(30, 336, 74, 6, 'url(#gWoodLt)') + [42, 66, 90].map((x, i) => Ln(x, 342, x, 360 + i * 8, '#8a929c', 1.2) + C(x, 359 + i * 8, 2.2, 'none', 'stroke="#8a929c" stroke-width="1.2"') + R(x - 2, 360 + i * 8, 4, 3, '#8a929c') + C(x, 372 + i * 8, 11, 'url(#gSteel)') + C(x, 372 + i * 8, 8, '#f4ecd8') + Ln(x, 372 + i * 8, x, 367 + i * 8, '#2a2e34', 1.2) + Ln(x, 372 + i * 8, x + 3.5, 373 + i * 8, '#2a2e34', 1.2)).join('')   // pocket watches: a crown at the top, a white face and hands
        + R(34, 410, 74, 44, '#2a1a10', 'rx="3"') + [48, 70, 92].map(x => C(x, 432, 8, 'url(#gGold)')).join('');
      s += P('M254 352l42-24 42 24v86h-84z', 'url(#gWood)', 'filter="url(#fWoodV)"') + P('M248 354l48-30 48 30', 'none', 'stroke="#3a2010" stroke-width="6" stroke-linejoin="round"') + C(296, 404, 18, '#f4ecd8') + clockFace(296, 404, 16, 5, 20)
        + R(284, 360, 24, 22, '#0e0804', 'rx="2"') + Ln(280, 436, 280, 471, '#9aa2ac', 2.2, 'stroke-dasharray="2.4 1.4"') + Ln(312, 436, 312, 487, '#9aa2ac', 2.2, 'stroke-dasharray="2.4 1.4"') + R(274, 434, 44, 4, '#3a2010') + P('M276 470h8l-1 12h-6zM308 486h8l-1 12h-6z', 'url(#gGold)');
      return s + clockLight(-20, 160) + vignette();
    },
    door(st) {
      const out = done(st, 'out'), free = done(st, 'face');
      let s = clockRoom();
      s += R(20, 150, 82, 92, '#efe2c4', 'transform="rotate(-3 61 196)"') + R(20, 150, 82, 92, '#000', 'filter="url(#fGrain)" transform="rotate(-3 61 196)"')
        + T(61, 180, 11, '#7a1a1a', 'SORRY', 'letter-spacing="1" transform="rotate(-3 61 196)"') + T(61, 198, 9, '#3a2410', 'WE ARE', 'transform="rotate(-3 61 196)"') + T(61, 216, 11, '#7a1a1a', 'CLOSED', 'letter-spacing="1" transform="rotate(-3 61 196)"') + Ln(46, 140, 61, 126, '#3a2410', 1.2) + Ln(76, 140, 61, 126, '#3a2410', 1.2);
      // the shelf by the door, with the oil can
      s += R(256, 226, 88, 8, 'url(#gWoodLt)') + R(256, 233, 88, 3, '#0007') + P('M264 234l6 20M336 234l-6 20', 'none', 'stroke="#3a2010" stroke-width="3"');
      if (!done(st, 'oil')) s += shadow(300, 228, 22, 3) + item('oilcan', 300, 204, 1.05);
      s += shadow(320, 227, 14, 2, .5) + R(309, 204, 22, 22, 'url(#gBrassBody)', 'rx="3"') + R(313, 200, 14, 5, '#8a6420', 'rx="2"') + C(320, 215, 7, '#f4ecd8') + Ln(320, 215, 320, 210, '#1a1a1a', 1.2) + Ln(320, 215, 324, 215, '#1a1a1a', 1.2);
      // the door, with glass at the top and the street lamp beyond
      s += R(108, 116, 144, 388, '#1a1008');
      // the clock lock and its keyhole plate: on the door shut, or carried on it open, the hands where they were set
      // the brass panel of its close-up, small: the clock face, the HOURS and MINUTES wheels, the light that turns green
      const fp = lockOf(st, 'face').pz, fv = free ? fp.answer : (st.run.pz.face?.v || fp.start), fs = [fp.syms[0][fv[0]], fp.syms[1][fv[1]]];   // as close up: the hands and the windows follow the wheels
      const clockLock = () => R(150, 228, 60, 98, 'url(#gBrassBody)', 'rx="9"') + R(150, 228, 60, 98, 'none', 'rx="9" stroke="#5a3e10" stroke-width="1.5"') + C(180, 254, 21, 'url(#gGold)') + clockFace(180, 254, 17, +fs[0] % 12, +fs[1])
        + [166, 194].map((x, i) => R(x - 7, 284, 14, 20, '#2a1a04', 'rx="2"') + T(x, 296.5, 7, '#f3d68a', fs[i], 'font-family="Georgia,serif"')).join('') + R(173, 310, 14, 8, '#1a1208', 'rx="3"') + C(180, 314, 2.4, free ? '#4dff88' : '#c8302a') + R(158, 334, 44, 52, 'url(#gBrassBody)', 'rx="6"') + C(180, 360, 14, '#1a0c04') + C(180, 360, 11, 'url(#gBrassRim)') + R(175, 355, 10, 10, '#1a0c04', 'rx="1"') + R(177, 357, 6, 6, '#6a4a10');   // a winding hole: a brass boss round a square arbor, for the winding key
      if (out) s += clockStreet();
      else s += '<g>' + R(116, 124, 128, 380, 'url(#gWood)', 'filter="url(#fWoodV)"')
        + R(132, 138, 96, 84, '#0e1a30') + (st.leaf ? '' : C(204, 162, 6, '#ffe8a8') + glow(204, 162, 40, 'Warm', .8)) + R(132, 138, 96, 84, 'url(#gGlass)') + R(178, 138, 4, 84, '#1a1008') + R(132, 178, 96, 4, '#1a1008')
        + R(132, 396, 96, 92, 'none', 'stroke="#1a0c04" stroke-opacity=".5" stroke-width="2"');
      // the clock lock on the door, and the winding hole under it
      if (!out) s += shadow(180, 304, 30, 4) + clockLock() + '</g>';
      // the umbrella stand
      s += shadow(300, 500, 36, 5) + R(270, 410, 60, 90, '#3a4a5a', 'rx="4"') + R(270, 410, 60, 8, '#5a6a7a', 'rx="3"') + Ln(284, 410, 278, 360, '#1a1a1a', 4) + P('M270 360c4-10 14-10 16 0', 'none', 'stroke="#1a1a1a" stroke-width="4"') + Ln(312, 410, 320, 380, '#7a1a1a', 4) + C(320, 378, 4, '#c99a3e');
      return s + clockLight(204, 162) + vignette();
    },
    face(st) {
      const pz = lockOf(st, 'face').pz, v = done(st, 'face') ? pz.answer : st.pz.v, h = +pz.syms[0][v[0]] % 12, m = +pz.syms[1][v[1]];
      let s = R(0, 0, W, H, 'url(#gWood)', 'filter="url(#fWoodV)"') + R(0, 0, W, H, '#000', 'opacity=".25"');
      s += shadow(180, 548, 130, 14, .7) + R(50, 76, 260, 474, 'url(#gBrassBody)', 'rx="24"') + R(50, 76, 260, 474, '#000', 'rx="24" filter="url(#fGrain)"') + R(50, 76, 260, 474, 'none', 'rx="24" stroke="#5a3e10" stroke-width="2"');
      s += C(180, 200, 84, 'url(#gGold)') + clockFace(180, 200, 74, h, m);
      s += T(124, 312, 11, '#3a2410', 'HOURS', 'letter-spacing="3" font-family="Georgia,serif"') + T(236, 312, 11, '#3a2410', 'MINUTES', 'letter-spacing="3" font-family="Georgia,serif"');
      s += wheels(pz, st.pz || { v }, 180, 400, { w: 70, gap: 112 });
      s += R(150, 494, 60, 30, '#1a1208', 'rx="8"') + C(180, 509, 7, done(st, 'face') ? '#5ab46a' : '#b84a3a');
      return s + glow(-30, 100, 420, 'Warm', .5) + vignette(.85);
    },
    // the engraved plate close up, seen through the magnifying glass: the words large, the rest dim round the rim
    plate() {
      let s = R(0, 0, W, H, 'url(#gWood)', 'filter="url(#fWoodV)"') + R(0, 0, W, H, '#000', 'opacity=".3"');
      s += shadow(180, 418, 150, 10, .6) + R(20, 226, 320, 184, 'url(#gBrassBody)', 'rx="10"') + R(20, 226, 320, 184, '#000', 'rx="10" filter="url(#fGrain)" opacity=".6"') + R(20, 226, 320, 184, 'none', 'rx="10" stroke="#5a3e10" stroke-width="2"')
        + [[36, 242], [324, 242], [36, 394], [324, 394]].map(([x, y]) => C(x, y, 5, 'url(#gGold)') + Ln(x - 3, y, x + 3, y, '#5a3e10', 1.2)).join('');
      // cut into the brass: a light edge under each line, the cut itself dark
      const cut = (y, sz, t) => T(180, y + 1.4, sz, '#ffe9a8', t, 'font-family="Georgia,serif" letter-spacing="2" opacity=".55"') + T(180, y, sz, '#3a2410', t, 'font-family="Georgia,serif" letter-spacing="2"');
      s += cut(272, 30, 'TO OPEN,') + cut(318, 34, 'A QUARTER') + cut(362, 34, 'TO FOUR');
      // the glass: the room dims outside it; a brass rim, a wooden handle, a gleam on the glass
      s += P('M0 0H360V640H0zM180 168a152 152 0 1 0 .1 0z', '#000', 'fill-rule="evenodd" opacity=".55"')
        + Ln(290, 430, 334, 600, '#3a2010', 26, 'stroke-linecap="round"') + Ln(290, 430, 334, 600, '#7a4a24', 16, 'stroke-linecap="round"') + Ln(284, 412, 294, 446, 'url(#gGold)', 24)
        + C(180, 320, 152, 'url(#gGlass)', 'opacity=".5"') + C(180, 320, 152, 'none', 'stroke="#5a3e10" stroke-width="18"') + C(180, 320, 152, 'none', 'stroke="url(#gGold)" stroke-width="11"')
        + P('M70 268a122 122 0 0 1 78-82', 'none', 'stroke="#fff" stroke-opacity=".35" stroke-width="8" stroke-linecap="round"');
      return s + glow(-30, 100, 420, 'Warm', .4) + vignette(.85);
    },
  };

  // ------------------------------------------------------------------ THE STAR BOX
  // a blue lacquered box painted with gold stars, on a dark cloth, a candle to one side
  const deco = [[72, 246], [286, 260], [64, 452], [300, 444], [120, 236], [250, 236]];
  function starScene(st, inner, plain) {
    let s = R(0, 0, W, H, '#0a0a16') + glow(180, 280, 360, 'Warm', .22)
      + R(0, 404, W, 236, 'url(#gWoodDk)', 'filter="url(#fWood)"') + R(0, 404, W, 6, '#2a1a10')
      + P('M10 448h340l10 192H0z', '#3a2244', 'filter="url(#fCloth)"') + P('M10 448h340', 'none', 'stroke="#d6a94a" stroke-opacity=".4" stroke-width="2"');
    s += bxDefs + shadow(196, 500, 160, 22, .75);
    s += P('M66 150h228l16 76H50z', 'url(#gStarTop)') + P('M78 158h204l11 60H67z', 'none', 'stroke="#d6a94a" stroke-opacity=".5" stroke-width="2"')
      + [[110, 180], [180, 172], [250, 186], [146, 204], [222, 206]].map(([x, y]) => Art.starPath(x, y, 5, 2.2, 5, 0)).join('');
    s += R(50, 226, 260, 246, 'url(#gStarBox)') + R(50, 226, 260, 246, '#000', 'filter="url(#fGrain)"') + R(50, 226, 260, 6, 'url(#gGold)') + R(50, 466, 260, 6, 'url(#gGold)');
    if (!plain) s += deco.map(([x, y]) => Art.starPath(x, y, 6, 2.6, 5, 0)).join('');
    // two brass feet on each side, shaped like comets: a round head on the cloth, the tail sweeping up into the box
    s += [70, 290].map(x => shadow(x + 4, 502, 18, 4, .6) + P(`M${x - 14} 472h28c-2 8-4 12-6 15a11 11 0 1 1-16 0c-2-3-4-7-6-15z`, 'url(#gGold)') + C(x - 3, 490, 3, '#fff', 'opacity=".35"')).join('');
    s += bxShade('L') + inner;
    if (done(st, 'out')) s += glow(180, 320, 260, 'White', .9);
    return s + glow(-60, 300, 420, 'Candle', .9) + vignette(1.1);
  }
  // a star of the grid lock, lit or dark
  const gridStar = (x, y, r, on) => P(Art.starPath(x, y, r, r * .45, 5, 0).match(/d="([^"]+)"/)[1], on ? '#ffd84a' : '#141a3a', `stroke="${on ? '#fff0a0' : '#3a4a8a'}" stroke-width="2"`) + (on ? glow(x, y, r * 1.4, 'Warm', .7) : '');
  const starbox = {
    front(st) {
      const pz = lockOf(st, 'stars').pz, sp = st.run.pz.stars, v = done(st, 'stars') ? pz.answer : sp ? sp.v : pz.answer.map(() => 0);
      let s = R(80, 238, 200, 160, '#0a0e24', 'rx="10"') + R(80, 238, 200, 160, 'none', 'rx="10" stroke="url(#gGold)" stroke-width="3"');
      // as close up: each star on a dark disc, the words under them
      v.forEach((on, i) => { s += C(130 + (i % 3) * 50, 268 + Math.floor(i / 3) * 50, 21, '#161c40') + gridStar(130 + (i % 3) * 50, 268 + Math.floor(i / 3) * 50, 15, on); });
      s += T(180, 392, 6.4, '#d6a94a', 'EACH STAR WAKES ITS NEIGHBOURS', 'letter-spacing=".8" font-family="Georgia,serif"');
      if (!done(st, 'stars')) s += R(92, 410, 176, 54, 'url(#gStarTop)', 'rx="4"') + R(92, 410, 176, 54, 'none', 'rx="4" stroke="#d6a94a" stroke-opacity=".6" stroke-width="2"') + R(168, 432, 24, 8, 'url(#gGold)', 'rx="3"');
      else s += bxDrawer(92, 410, 176, 54, { deep: 58, front: 'url(#gStarTop)', wall: '#0a0e24', floor: '#3a2244', knob: 'url(#gGold)', bar: true,
        inside: (done(st, 'tip') ? '' : item('tip', 132, 438, .9, 12)) + shadow(224, 460, 36, 4, .5) + '<g transform="rotate(-4 224 438)">' + R(186, 420, 76, 36, '#efe2c4') + T(224, 431, 6.4, '#3a2410', 'WAKE THE MOONS,', 'font-family="Georgia,serif"') + T(224, 445, 6.4, '#3a2410', 'SMALLEST FIRST', 'font-family="Georgia,serif"') + '</g>' });
      return starScene(st, s, true);
    },
    // the card from the drawer, close up and readable
    note() {
      let s = R(0, 0, W, H, '#0a0a16') + R(0, 0, W, H, '#3a2244', 'filter="url(#fCloth)" opacity=".8"');
      // inside the drawer: its velvet floor, the back wall above and the front below, gold lipped
      s += R(0, 0, W, 150, '#0a0e24') + R(0, 146, W, 6, '#000', 'opacity=".5"') + R(0, 500, W, 140, 'url(#gStarTop)') + R(0, 500, W, 4, 'url(#gGold)') + R(0, 504, W, 10, '#000', 'opacity=".3"');
      s += '<g transform="rotate(-3 180 320)">' + shadow(184, 420, 140, 12, .6) + R(36, 226, 288, 184, '#efe2c4', 'rx="4"') + R(36, 226, 288, 184, '#000', 'rx="4" filter="url(#fGrain)" opacity=".35"')
        + R(48, 238, 264, 160, 'none', 'stroke="#b8a070" stroke-width="1.5" rx="2"')
        + T(180, 292, 22, '#3a2410', 'WAKE THE MOONS,', 'font-family="Georgia,serif" letter-spacing="1"') + T(180, 340, 22, '#3a2410', 'SMALLEST FIRST', 'font-family="Georgia,serif" letter-spacing="1"') + '</g>';
      return s + glow(-60, 300, 420, 'Candle', .8) + vignette(.9);
    },
    right(st) {
      const slid = done(st, 'slat');
      let s = R(84, 246, 192, 4, 'url(#gGold)', 'rx="2"') + R(84, 306, 192, 4, 'url(#gGold)', 'rx="2"');
      if (slid) {
        s += R(88, 250, 184, 56, '#05060e') + R(88, 250, 184, 56, 'url(#bxDeep)', 'opacity=".6"');
        if (!done(st, 'cloth')) s += shadow(170, 305, 30, 2.4, .6) + '<g transform="translate(168 286) rotate(-3) scale(1.15) translate(-24 -24)">' + Art.icon('cloth').replace(/<\/?svg[^>]*>/g, '') + '</g>';
        s += R(258, 250, 14, 56, 'url(#gStarTop)') + [264].map(x => Ln(x, 258, x, 298, '#0a0e24', 1.4, 'stroke-opacity=".7"')).join('') + R(258, 250, 14, 56, '#000', 'opacity=".3"');
      } else s += R(88, 250, 184, 56, 'url(#gStarTop)') + R(88, 250, 184, 56, 'none', 'stroke="#d6a94a" stroke-opacity=".7" stroke-width="2"') + R(88, 250, 184, 2, '#fff', 'opacity=".15"')
        + [120, 150, 180, 210, 240].map(x => Ln(x, 258, x, 298, '#0a0e24', 1.4, 'stroke-opacity=".7"')).join('');
      s += R(272, 246, 4, 64, '#05060e');   // the slit it slides into
      // a comet painted below, its tail streaming back
      s += P('M120 380c40-10 80-30 118-52', 'none', 'stroke="#d6a94a" stroke-opacity=".35" stroke-width="6" stroke-linecap="round"') + P('M130 382c36-8 70-26 108-54', 'none', 'stroke="#f3d68a" stroke-opacity=".5" stroke-width="2"') + Art.starPath(244, 326, 9, 4, 5, 0);
      return starScene(st, s);
    },
    back(st) {
      const clean = done(st, 'sky');
      let s = R(66, 238, 228, 158, 'url(#gGold)', 'rx="6"') + R(72, 244, 216, 146, '#04050c', 'rx="4"');
      // under the soot nothing of the pattern is drawn at all: only the wipe shows it
      if (clean) st.L.sky.forEach((on, i) => { if (on) s += Art.starPath(124 + (i % 3) * 56, 270 + Math.floor(i / 3) * 46, 16, 7, 5, 0) + glow(124 + (i % 3) * 56, 270 + Math.floor(i / 3) * 46, 26, 'Warm', .5); });
      if (clean) s += Ln(124, 270, 236, 270, '#ffe08a', 1, 'stroke-opacity=".35" stroke-dasharray="3 4"') + Ln(124, 362, 180, 270, '#ffe08a', 1, 'stroke-opacity=".3" stroke-dasharray="3 4"') + Ln(236, 362, 180, 270, '#ffe08a', 1, 'stroke-opacity=".3" stroke-dasharray="3 4"');
      if (!clean) s += R(72, 244, 216, 146, '#1a1410', 'rx="4" filter="url(#fFuzz)" opacity=".96"') + R(72, 244, 216, 146, '#2a2418', 'rx="4" filter="url(#fGrain)"');
      s += R(72, 244, 216, 146, 'url(#gGlass)', 'rx="4"');
      // the star-shaped keyhole
      s += C(180, 434, 26, 'url(#gGold)') + C(180, 434, 22, '#2a1a04') + P(Art.starPath(180, 434, 15, 6.4, 5, 0).match(/d="([^"]+)"/)[1], '#05060e');
      // once turned, the key's star head sits in the hole, seen end-on, and it glows
      if (done(st, 'out')) s += P(Art.starPath(180, 434, 15, 6.4, 5, 0).match(/d="([^"]+)"/)[1], 'url(#gGold)', 'stroke="#6a4a10" stroke-width="1"') + glow(180, 434, 60, 'Warm', .7);
      return starScene(st, s, true);
    },
    left(st) {
      const open = done(st, 'moons');
      let s = R(60, 250, 240, 120, '#0a0e24', 'rx="60"') + R(60, 250, 240, 120, 'none', 'rx="60" stroke="url(#gGold)" stroke-width="3"');
      const pz = lockOf(st, 'moons').pz;
      // the same moons as close up, smaller: asleep dim, awake shining
      pz.keys.forEach((k, i) => { const r = (6 + st.L.sizes[i] * 8) * .7, x = 96 + i * 56, awake = done(st, 'moons') || (st.run.pz.moons?.v || []).includes(k);
        s += awake ? moon('full', x, 310, r, '#f4ecd0', '#1a2238') : C(x, 310, r, '#3a4058') + C(x - r * .3, 310 - r * .3, r * .35, '#4a5068', 'opacity=".6"'); });
      s += roomDots(st, 'moons', 180, 382, .6);
      if (!open) s += R(124, 396, 112, 60, 'url(#gStarTop)', 'rx="4"') + R(124, 396, 112, 60, 'none', 'rx="4" stroke="#d6a94a" stroke-opacity=".6" stroke-width="2"') + R(126, 398, 108, 2, '#fff', 'opacity=".15"');
      else s += bxDrawer(124, 396, 112, 60, { deep: 52, front: 'url(#gStarTop)', wall: '#0a0e24', floor: '#3a2244', knob: '', inside: done(st, 'body') ? '' : item('body', 180, 424, 1) });
      return starScene(st, s);
    },
    stars(st) {
      const pz = lockOf(st, 'stars').pz, solved = done(st, 'stars'), v = solved ? pz.answer : st.pz.v;
      let s = R(0, 0, W, H, 'url(#gStarBox)') + R(0, 0, W, H, '#000', 'filter="url(#fGrain)"');
      s += shadow(180, 500, 150, 16, .7) + R(36, 186, 288, 288, '#0a0e24', 'rx="18"') + R(36, 186, 288, 288, 'none', 'rx="18" stroke="url(#gGold)" stroke-width="4"');
      v.forEach((on, i) => {
        const x = 88 + (i % 3) * 92, y = 238 + Math.floor(i / 3) * 92;
        s += `<g data-pz="${i}" class="pzk" role="button" aria-label="Star ${i + 1}: ${on ? 'lit' : 'dark'}">` + C(x, y, 40, '#141a3a') + gridStar(x, y, 32, on) + C(x, y, 44, 'transparent') + '</g>';
      });
      s += T(180, 516, 12, '#d6a94a', 'EACH STAR WAKES ITS NEIGHBOURS', 'letter-spacing="2" font-family="Georgia,serif"');
      return s + glow(-40, 120, 420, 'Candle', .5) + vignette(.9);
    },
    moons(st) {
      const pz = lockOf(st, 'moons').pz, solved = done(st, 'moons'), got = solved ? pz.answer.length : (st.pz.v || []).length;
      let s = R(0, 0, W, H, 'url(#gStarBox)') + R(0, 0, W, H, '#000', 'filter="url(#fGrain)"');
      s += shadow(180, 470, 160, 16, .7) + R(36, 230, 288, 200, '#0a0e24', 'rx="100"') + R(36, 230, 288, 200, 'none', 'rx="100" stroke="url(#gGold)" stroke-width="4"');
      pz.keys.forEach((k, i) => {
        const r = 6 + st.L.sizes[i] * 8, x = 76 + i * 69;   // sizes far enough apart to tell by eye
        // asleep, a moon is a dim grey disc; pressed awake, it shines and glows
        const awake = solved || (st.pz.v || []).includes(k);
        // the glow goes outside the button, so what you tap is the moon, not its light
        s += (awake ? glow(x, 330, r * 2.4, 'Candle', .7) : '') + `<g data-pz="${k}" class="pzk" role="button" aria-label="Moon ${i + 1}: ${awake ? 'awake' : 'asleep'}">` + (awake ? moon('full', x, 330, r, '#f4ecd0', '#1a2238') : C(x, 330, r, '#3a4058') + C(x - r * .3, 330 - r * .3, r * .35, '#4a5068', 'opacity=".6"'))
          + C(x, 330, r, 'url(#gDome)', 'opacity=".3"') + C(x, 330, 38, 'transparent') + '</g>';
      });
      s += progress(4, got, solved, 180, 470);
      return s + glow(-40, 120, 420, 'Candle', .5) + vignette(.9);
    },
  };

  // ------------------------------------------------------------------ THE LIGHTHOUSE
  // a round whitewashed room at the foot of the tower; drawn as it is, the dark comes from the screen
  const lightRoom = () => room({ wall: 'url(#gWhitewash)', paper: '', floorY: 500, beams: true }) + R(0, 0, W, H, '#000', 'opacity=".12" filter="url(#fGrain)"');
  // a wall lamp on its bracket; lit, it throws a warm pool round itself
  // one small wall lamp lights its corner most: the wall falls off into shadow away from it
  const lampFall = (x, y) => `<defs><radialGradient id="lf${x}" gradientUnits="userSpaceOnUse" cx="${x}" cy="${y}" r="420"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset=".3" stop-color="#000" stop-opacity=".05"/><stop offset="1" stop-color="#05030a" stop-opacity=".72"/></radialGradient></defs>` + R(0, 0, W, H, `url(#lf${x})`, 'pointer-events="none"') + glow(x, y - 10, 140, 'Warm', .6);
  const wallLamp = (x, y, lit) => R(x - 6, y + 58, 12, 22, '#2a2e34', 'rx="2"') + R(x - 3, y + 60, 6, 3, '#000', 'opacity=".2" filter="url(#fSoft)"') + Ln(x, y + 40, x, y + 64, '#2a2e34', 4) + R(x - 16, y + 52, 32, 6, '#2a2e34', 'rx="2"') + P(`M${x - 13} ${y + 6}h26l-4 34h-18z`, lit ? '#fff3c8' : '#3a3e44', 'opacity=".8"')
    + R(x - 15, y, 30, 6, '#2a2e34', 'rx="2"') + P(`M${x - 6} ${y}c0-8 12-8 12 0`, 'none', 'stroke="#2a2e34" stroke-width="2"') + R(x - 13, y + 6, 26, 34, 'url(#gGlass)') + (lit ? E(x, y + 26, 4, 8, '#ffd070') + glow(x, y + 26, 150, 'Warm', 1) : '');
  // a knot in a hanging rope: a fat twist with the strand crossing it
  const ropeKnot = (x, y) => E(x, y, 5, 8, '#b8955a') + P(`M${x - 4.6} ${y - 4}c3 0 7 4 9 9`, 'none', 'stroke="#6a4a20" stroke-width="1.4"') + P(`M${x - 2} ${y - 7}c3 1 5 3 6 6`, 'none', 'stroke="#f0d8a0" stroke-opacity=".6" stroke-width="1"');
  // the pricks that go right through the card, thrown on the plaster as dots of warm light: the card's grid, 10 apart, rows 1.18 apart, centred at 136 210
  const PIN_GAP = 7.5;   // close enough that all four sit well inside the lamp's light
  const pinWall = code => { const g = Engine.pinGrid(code), x0 = 136 - (g.cols - 1) * PIN_GAP / 2, y0 = 210 - (g.rows - 1) * PIN_GAP * 1.18 / 2;
    return g.holes.map(([c, r]) => glow(x0 + c * PIN_GAP, y0 + r * PIN_GAP * 1.18, 9, 'Warm', .5) + C(x0 + c * PIN_GAP, y0 + r * PIN_GAP * 1.18, 2.8, '#ffe9b0', 'class="pin"')).join(''); };
  const lighthouse = {
    desk(st) {
      let s = lightRoom();
      // the bare plaster panel; what the stencil throws on it
      s += R(36, 128, 200, 160, '#d2cec2', 'filter="url(#fSoft)" opacity=".6"') + R(40, 132, 192, 152, '#d2cec2', 'opacity=".85"') + R(40, 132, 192, 152, '#000', 'opacity=".06" filter="url(#fGrain)"');
      // what the card throws on the wall, in warm lamplight, small enough to sit inside the lamp's light
      const nums = R(36, 128, 200, 160, '#1a1408', 'opacity=".55"') + glow(136, 210, 100, 'Warm', .55) + pinWall(st.L.code);
      if (done(st, 'shine')) s += `<g opacity=".85">${nums}</g>`;
      else if (st.beam && st.run.held === 'projector') s += `<g mask="url(#mReveal)">${nums}</g>`;
      // the round window with the night sea, and a chart of the coast pinned under it
      s += C(298, 176, 34, '#2a2e34') + C(298, 176, 28, '#0a1426') + P('M270 186c10-4 18 2 28-2s18-4 28 0v14h-56z', '#081020') + C(306, 166, 2, '#f4efd8') + C(284, 160, 1, '#f4efd8') + Ln(298, 148, 298, 204, '#2a2e34', 3) + Ln(270, 176, 326, 176, '#2a2e34', 3) + C(298, 176, 34, 'none', 'stroke="#4a4e54" stroke-width="2"');
      s += dkHung(262, 222, 72, 54, 1, .3) + R(262, 222, 72, 54, '#e8dcc0') + P('M262 236c14 4 18 14 30 12s14 10 18 22l-48 0z', '#c8b890') + P('M262 236c14 4 18 14 30 12s14 10 18 22', 'none', 'stroke="#6a5a40" stroke-width="1"') + C(316, 240, 2, '#c8302a') + Ln(300, 230, 326, 262, '#6a5a40', .6, 'stroke-dasharray="2 2"') + C(266, 226, 1.6, '#8a6420') + C(330, 226, 1.6, '#8a6420');
      // the desk, the log book and the oil lamp
      s += shadow(180, 504, 170, 8, .6) + R(20, 326, 320, 14, 'url(#gWoodLt)', 'filter="url(#fWood)"') + R(20, 339, 320, 4, '#0008') + R(32, 343, 22, 160, 'url(#gWood)') + R(306, 343, 22, 160, 'url(#gWood)') + R(54, 343, 120, 40, 'url(#gWood)', 'filter="url(#fWoodV)"') + R(104, 360, 20, 6, 'url(#gGold)', 'rx="2"');
      s += '<g transform="rotate(-4 122 346)">' + R(52, 330, 140, 16, '#efe6d0') + R(52, 330, 70, 16, '#e6dcc4') + Ln(122, 330, 122, 346, '#8a7a5a', 1) + [60, 128].map(x => Ln(x, 336, x + 54, 336, '#6a5a40', 1) + Ln(x, 341, x + 40, 341, '#6a5a40', 1)).join('') + '</g>'
        + R(204, 318, 6, 10, '#2a3a5a', 'rx="1"') + Ln(214, 326, 236, 312, '#3a2a1a', 1.6) + E(207, 318, 4, 1.6, '#1a1a2a');
      if (!done(st, 'lampBody')) s += shadow(291, 330, 24, 4) + item('lampBody', 291, 300, 1.4);
      // the chair, pushed in at the desk, its back to you
      s += shadow(270, 512, 56, 6) + R(220, 432, 100, 12, 'url(#gWoodLt)', 'rx="3"') + R(224, 444, 8, 66, 'url(#gWood)') + R(308, 444, 8, 66, 'url(#gWood)') + R(232, 444, 76, 4, '#000', 'opacity=".3"')
        + R(224, 352, 8, 80, 'url(#gWood)') + R(308, 352, 8, 80, 'url(#gWood)') + R(220, 348, 100, 12, 'url(#gWood)', 'rx="4"') + [248, 264, 280, 296].map(x => R(x - 2, 360, 4, 72, 'url(#gWoodDk)')).join('');
      return s + vignette();
    },
    stove(st) {
      const lit = done(st, 'stoveLamp');
      let s = lightRoom() + wallLamp(66, 160, lit);
      // the shelf with the wick tin
      s += dkHung(24, 352, 86, 8, 1, .3) + R(24, 352, 86, 8, 'url(#gWoodLt)') + R(24, 359, 86, 3, '#0007') + [36, 98].map(x => P(`M${x - 2} 360h4v12l-12-12z`, '#3a2414')).join('');
      if (!done(st, 'wick')) s += item('wick', 67, 334, 1);
      // the iron stove standing on the floor, its pipe up through the ceiling
      s += R(176, 80, 28, 240, 'url(#gIron)') + R(172, 150, 36, 6, '#2a2e34') + shadow(190, 506, 70, 7) + R(136, 322, 108, 172, 'url(#gIron)', 'rx="8"') + R(136, 322, 108, 172, '#000', 'rx="8" filter="url(#fGrain)"') + R(128, 314, 124, 14, '#2a2e34', 'rx="4"')
        + R(156, 366, 68, 56, '#14161a', 'rx="4"') + [166, 182, 198, 214].map(x => Ln(x, 370, x, 418, '#3a3e44', 3)).join('') + R(218, 390, 10, 6, '#5a5e64', 'rx="2"') + R(146, 494, 12, 10, '#2a2e34') + R(222, 494, 12, 10, '#2a2e34')
        + R(140, 326, 6, 160, '#fff', 'opacity=".06"');
      // three ropes on a peg board, knotted
      s += dkHung(270, 150, 64, 10, 2, .3) + R(270, 150, 64, 10, 'url(#gWoodDk)', 'rx="2"');
      [282, 302, 322].forEach((x, i) => {
        s += R(x - 2.5, 154, 5, 10, '#5a3a1a', 'rx="2"') + Ln(x, 160, x + (i - 1) * 3, 336, '#c8a86a', 4) + P(`M${x + (i - 1) * 3 - 2} 336l-2 7M${x + (i - 1) * 3} 336v8M${x + (i - 1) * 3 + 2} 336l2 7`, 'none', 'stroke="#c8a86a" stroke-width="1.4"');
        for (let k = 0; k < st.L.knots[i]; k++) s += ropeKnot(x + (i - 1) * 3 * ((184 + k * 32) - 160) / 176, 184 + k * 32);
      });
      // the sea chest on the floor, front left
      s += shadow(92, 548, 76, 6);
      if (done(st, 'chest')) s += dkQuad([[24, 470], [160, 470], [154, 424], [30, 424]], 'url(#gWood)', 'filter="url(#fWoodV)"') + dkQuad([[30, 428], [154, 428], [158, 466], [26, 466]], '#2a1a0c') + [44, 140].map(x => dkQuad([[x - 4, 470], [x + 4, 470], [x + 4, 425], [x - 4, 425]], '#2a2e34')).join('');
      s += R(22, 466, 140, 76, 'url(#gWood)', 'rx="5" filter="url(#fWoodV)"') + R(22, 466, 140, 16, 'url(#gWoodLt)', 'rx="5"') + R(22, 466, 140, 76, 'none', 'rx="5" stroke="#1a0c04" stroke-opacity=".6" stroke-width="2"')
        + [40, 144].map(x => R(x - 4, 466, 8, 76, '#2a2e34')).join('') + R(76, 486, 32, 24, 'url(#gBrassBody)', 'rx="3"') + [84, 92, 100].map(x => R(x - 2, 492, 4, 10, '#2a1a04', 'rx="1"')).join('');
      if (done(st, 'chest')) s += R(22, 462, 140, 6, '#0a0604');
      return s + (lit ? lampFall(66, 190) : '') + vignette();
    },
    door(st) {
      const lit = done(st, 'doorLamp'), out = done(st, 'out'), free = done(st, 'bolts');
      // the iron bands, the two bolts and the ring: on the door shut or carried on it open. keepers: the staples the bolts shoot into, on the frame
      const lhFit = (free, keepers) => [200, 330, 450].map(y => R(122, y, 124, 10, '#2a2e34') + C(132, y + 5, 2, '#5a5e64') + C(236, y + 5, 2, '#5a5e64')).join('')
        + [240, 400].map(y => R(free ? 210 : 230, y, 44, 10, 'url(#gSteel)', 'rx="3"') + R(free ? 228 : 248, y - 6, 8, 16, '#3a3e44', 'rx="2"') + (keepers ? R(244, y - 4, 16, 18, '#2a2e34') : '')).join('') + C(140, 340, 7, 'none', 'stroke="#2a2e34" stroke-width="3"');
      let s = lightRoom() + wallLamp(298, 160, lit);
      // the bolt box beside the door, the same face as in close-up
      s += dkHung(38, 254, 66, 86, 5) + R(38, 254, 66, 86, 'url(#gIron)', 'rx="5"') + R(46, 262, 50, 14, '#0a1410', 'rx="2"') + [...Array(12)].map((_, i) => R(52 + (i % 3) * 14, 282 + Math.floor(i / 3) * 12, 10, 9, '#c0c6cc', 'rx="2"')).join('')
        + C(71, 334, 2.4, free ? '#4dff88' : '#5a1a1a') + dkScrews([[42, 258], [100, 258], [42, 336], [100, 336]]);
      // the door to the lamp stairs, banded with iron, and its two bolts; open at the end on the stone stair going up
      s += P('M114 494V180c0-36 32-54 70-54s70 18 70 54v314z', '#1a1410');
      if (out) {
        s += `<defs><clipPath id="dkcLh"><path d="M122 494V180c0-30 28-46 62-46s62 16 62 46v314z"/></clipPath></defs><g clip-path="url(#dkcLh)">` + R(114, 126, 140, 368, '#3a3632') + R(114, 126, 140, 368, 'url(#pBrick)', 'opacity=".25"') + R(114, 126, 140, 368, '#000', 'opacity=".25"');
        for (let i = 0; i < 9; i++) { const y = 486 - i * 40, x0 = 122 + i * 6, x1 = 246 - (i % 2) * 20 - i * 4; s += P(`M${x0} ${y}h${x1 - x0}l-8 -10h${-(x1 - x0) + 16}z`, '#8a8478') + R(x0, y, x1 - x0, 8, '#5a5650') + R(x0, y + 8, x1 - x0, 32, '#000', 'opacity=".25"'); }
        s += R(204, 126, 10, 368, '#4a4640') + P('M240 494c-10-100-10-260-30-368', 'none', 'stroke="#6a4a2a" stroke-width="3"') + glow(190, 120, 220, 'Warm', .7) + '</g>'
          + [240, 400].map(y => R(244, y - 4, 16, 18, '#2a2e34')).join('');   // the keepers stay on the frame
      } else s += P('M122 494V180c0-30 28-46 62-46s62 16 62 46v314z', 'url(#gWood)', 'filter="url(#fWoodV)"') + [150, 184, 218].map(x => Ln(x, x === 184 ? 134 : 142, x, 494, '#000', 1.4, 'stroke-opacity=".3"')).join('')
        + lhFit(free, true);
      // an oilskin coat on a peg, the sea boots under it, hung clear of the door's lower bolt
      s += '<g transform="translate(312 506) scale(.9) translate(-300 -506)">' + R(296, 286, 8, 8, '#5a3a1a', 'rx="2"') + P('M300 292c-12 0-16 8-16 18l-18 8c-10 6-12 20-12 40l-2 60c4 4 12 4 16 0l2-44 2 98h56l2-98 2 44c4 4 12 4 16 0l-2-60c0-20-2-34-12-40l-18-8c0-10-4-18-16-18z', '#d8a820', 'filter="url(#fCloth)"')
        + P('M300 300v176M284 318c8 6 24 6 32 0', 'none', 'stroke="#8a6a10" stroke-width="2"') + P('M270 330l-2 80M330 330l2 80', 'none', 'stroke="#8a6a10" stroke-width="1.4" opacity=".6"') + [326, 356, 386, 416].map(y => C(304, y, 2, '#6a5010')).join('')
        + shadow(300, 506, 40, 4) + P('M276 470h18v30c0 4-2 6-6 6h-18c-4 0-4-6 0-8l6-2z', '#2a2e2a') + P('M306 470h18v28l10 2c4 2 4 6 0 6h-22c-4 0-6-2-6-6z', '#2a2e2a') + R(276, 470, 18, 5, '#3a403a') + R(306, 470, 18, 5, '#3a403a') + '</g>';
      return s + (lit ? lampFall(298, 190) : '') + vignette();
    },
    chest(st) {
      const open = done(st, 'chest');
      // looking down at the chest on the floorboards: its lid, the front with the lock, the iron bands
      let s = R(0, 0, W, H, 'url(#gFloor)', 'filter="url(#fWood)"') + R(0, 0, W, H, '#000', 'opacity=".35"') + boards(0, H, 180, -400, 40);
      s += shadow(180, 556, 170, 14, .7);
      // the same low, wide chest as on the floor: the lid seen from above, the front with its two bands and the brass plate
      if (!open) s += P('M34 220h292l10 80H24z', 'url(#gWoodLt)', 'filter="url(#fWood)"') + [70, 290].map(x => P(`M${x - 7} 220h14l${x < 180 ? -2 : 2} 80h-14z`, '#2a2e34')).join('') + P('M34 220h292', 'none', 'stroke="#fff" stroke-opacity=".15" stroke-width="2"');
      else {
        // the lid thrown back, its inside towards you; the chest open, the card lying inside
        s += P('M34 220l-10-110h312l-10 110z', 'url(#gWood)', 'filter="url(#fWoodV)"') + P('M34 220l-10-110h312l-10 110z', '#000', 'opacity=".35"') + R(60, 130, 240, 70, 'none', 'stroke="#1a0c04" stroke-opacity=".5" stroke-width="2"')
          + [70, 290].map(x => P(`M${x - 7} 220l${x < 180 ? -3 : 3} -110h14l${x < 180 ? 3 : -3} 110z`, '#2a2e34')).join('')
          + P('M34 220h292l10 80H24z', '#1a0e06') + P('M40 226h280l6 68H34z', '#3a2a1c', 'filter="url(#fCloth)"') + P('M34 220h292l-4 10H38z', '#000', 'opacity=".5"');
        if (!done(st, 'stencil')) s += item('stencil', 180, 266, 2.4, 4);
      }
      s += R(24, 300, 312, 170, 'url(#gWood)', 'rx="6" filter="url(#fWoodV)"') + R(24, 300, 312, 14, '#000', 'opacity=".25"') + R(24, 300, 312, 170, 'none', 'rx="6" stroke="#1a0c04" stroke-opacity=".6" stroke-width="3"')
        + [70, 290].map(x => R(x - 7, 300, 14, 170, '#2a2e34') + [320, 400, 450].map(y => C(x, y, 2.4, '#5a5e64')).join('')).join('') + R(28, 448, 304, 22, '#000', 'opacity=".15"');
      s += T(180, 318, 10, '#efe2c4', 'KEEPER', 'letter-spacing="5" font-family="Georgia,serif"');
      s += R(84, 330, 192, 128, 'url(#gBrassBody)', 'rx="12"') + R(84, 330, 192, 128, 'none', 'rx="12" stroke="#5a3e10" stroke-width="2"') + [[94, 340], [266, 340], [94, 448], [266, 448]].map(([x, y]) => C(x, y, 3, '#5a3e10')).join('');
      s += wheels(lockOf(st, 'chest').pz, st.pz, 180, 394, { w: 44, gap: 54 });
      return s + vignette(.9);
    },
    bolts(st) {
      const open = done(st, 'bolts');
      let s = R(0, 0, W, H, 'url(#gWhitewash)') + R(0, 0, W, H, '#000', 'opacity=".3"');
      s += shadow(180, 566, 150, 14, .7) + R(40, 84, 280, 476, 'url(#gIron)', 'rx="14"') + R(40, 84, 280, 476, '#000', 'rx="14" filter="url(#fGrain)"') + R(40, 84, 280, 476, 'none', 'rx="14" stroke="#1a1c1e" stroke-width="3"');
      s += R(80, 116, 200, 74, '#0a1410', 'rx="10"') + T(180, 154, 40, '#7dffa0', typed(st.pz, 4), 'letter-spacing="2"');
      s += pad(118, 236, { gap: 62, size: 48, face: 'url(#gSteel)', rim: '#3a3e44', ink: '#1a1e22', ok: '#2a6a2a', clear: '#8a2a1a' });
      s += C(180, 516, 6, open ? '#4dff88' : '#5a1a1a') + (open ? glow(180, 516, 24, 'Green', .9) : '');
      return s + vignette(.9);
    },
  };

  // ------------------------------------------------------------------ THE OBSERVATORY
  // a round stone room under a wooden dome; a green desk lamp is the light, and the moon once the dome's slit is open
  const obsRoom = () => room({ wall: 'url(#gWallObs)', paper: '', floorY: 500, beams: false });
  const obsLight = (x, y) => glow(x, y, 380, 'Warm', .45) + R(0, 0, W, H, '#080a18', 'opacity=".2" pointer-events="none"');
  // the three figures on the star chart, as stars joined by lines: [points, closed]. How many stars each has is the case's code
  const OBS_FIG = {
    crescent: [[[30, -40], [-8, -36], [-34, -6], [-22, 30], [18, 44]], false],
    cup: [[[-50, -30], [-32, 36], [32, 36], [50, -30]], false],
    crown: [[[-55, 30], [-62, -30], [-30, -2], [0, -42], [30, -2], [62, -30], [55, 30]], true],
  };
  const OBS_ORDER = ['crescent', 'cup', 'crown'];   // the case's wheels, left to right
  function obsFigure(kind, cx, cy, k = 1) {
    const [pts, closed] = OBS_FIG[kind], at = pts.map(([x, y]) => [cx + x * k, cy + y * k]);
    return P('M' + at.map(([x, y]) => f(x) + ' ' + f(y)).join('L') + (closed ? 'z' : ''), 'none', 'stroke="#4a5a8a" stroke-width="' + f(1.6 * k) + '" stroke-dasharray="' + f(4 * k) + ' ' + f(3 * k) + '" stroke-opacity=".8"')
      + at.map(([x, y]) => C(x, y, 5.5 * k, '#1a2a5a', 'class="star"') + C(x - 1.6 * k, y - 1.6 * k, 1.6 * k, '#fff', 'opacity=".5"')).join('');
  }
  // the same figures engraved on the case as plain outlines, not stars: you match them by their shape
  function obsSymbol(kind, cx, cy, s, col = '#3a2410') {
    const st = 'fill="none" stroke="' + col + '" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"';
    if (kind === 'crescent') return P('M' + f(cx + s * .3) + ' ' + f(cy - s) + 'A' + f(s) + ' ' + f(s) + ' 0 1 0 ' + f(cx + s * .3) + ' ' + f(cy + s) + 'A' + f(s * .78) + ' ' + f(s * .78) + ' 0 1 1 ' + f(cx + s * .3) + ' ' + f(cy - s) + 'z', 'none', st);
    if (kind === 'cup') return P('M' + f(cx - s) + ' ' + f(cy - s * .8) + 'Q' + f(cx - s) + ' ' + f(cy + s * .4) + ' ' + f(cx) + ' ' + f(cy + s * .35) + 'Q' + f(cx + s) + ' ' + f(cy + s * .4) + ' ' + f(cx + s) + ' ' + f(cy - s * .8) + 'z' + 'M' + f(cx) + ' ' + f(cy + s * .35) + 'V' + f(cy + s) + 'M' + f(cx - s * .55) + ' ' + f(cy + s) + 'H' + f(cx + s * .55), 'none', st);
    return P('M' + f(cx - s) + ' ' + f(cy + s * .6) + 'L' + f(cx - s * 1.1) + ' ' + f(cy - s * .6) + 'L' + f(cx - s * .5) + ' ' + f(cy) + 'L' + f(cx) + ' ' + f(cy - s * .9) + 'L' + f(cx + s * .5) + ' ' + f(cy) + 'L' + f(cx + s * 1.1) + ' ' + f(cy - s * .6) + 'L' + f(cx + s) + ' ' + f(cy + s * .6) + 'z', 'none', st);
  }
  // a planet, told apart by more than its colour: the red one plain with craters, the ringed one, the blue one with a white cap, the striped one
  function obsPlanet(kind, x, y, r) {
    if (kind === 'red') return C(x, y, r, '#c4502e') + E(x - r * .3, y - r * .2, r * .22, r * .16, '#8a2e18') + E(x + r * .35, y + r * .3, r * .18, r * .13, '#8a2e18') + C(x - r * .35, y - r * .35, r * .3, '#fff', 'opacity=".2"');
    if (kind === 'blue') return C(x, y, r, '#3a72d0') + E(x, y - r * .72, r * .55, r * .26, '#eef4ff') + C(x - r * .35, y - r * .3, r * .3, '#fff', 'opacity=".2"');
    if (kind === 'striped') return C(x, y, r, '#d89a5a') + [-.55, -.2, .15, .5].map((dy, i) => E(x, y + dy * r, r * Math.sqrt(1 - dy * dy) * .97, r * .09, i % 2 ? '#a8602a' : '#f0d0a0')).join('') + C(x - r * .35, y - r * .35, r * .3, '#fff', 'opacity=".15"');
    // ringed: the back of the ring, the planet, then the front of the ring over it
    return P('M' + f(x - r * 1.75) + ' ' + f(y) + 'A' + f(r * 1.75) + ' ' + f(r * .5) + ' 0 0 1 ' + f(x + r * 1.75) + ' ' + f(y), 'none', 'stroke="#e8d8a8" stroke-width="' + f(r * .22) + '"')
      + C(x, y, r, '#d8c08a') + E(x, y - r * .3, r * .9, r * .12, '#c0a060', 'opacity=".6"')
      + P('M' + f(x - r * 1.75) + ' ' + f(y) + 'A' + f(r * 1.75) + ' ' + f(r * .5) + ' 0 0 0 ' + f(x + r * 1.75) + ' ' + f(y), 'none', 'stroke="#f4e8c0" stroke-width="' + f(r * .22) + '"');
  }
  // the chart: drawn in close-up units (x 24..336, y 112..532); the desk shows it small
  function obsChart() {
    let s = R(24, 112, 312, 420, '#e9dfc4', 'rx="3"') + R(24, 112, 312, 420, '#000', 'rx="3" filter="url(#fGrain)"') + R(36, 124, 288, 396, 'none', 'stroke="#8a7650" stroke-width="1.4" stroke-opacity=".7"')
      + [180, 300, 420].map(y => P('M36 ' + (y + 20) + 'Q180 ' + (y - 16) + ' 324 ' + (y + 20), 'none', 'stroke="#8a7650" stroke-width="1" stroke-opacity=".35"')).join('')
      + T(180, 146, 14, '#3a2a1a', 'STAR CHART', 'letter-spacing="4" font-family="Georgia,serif"');
    [['cup', 220, 'THE CUP'], ['crown', 340, 'THE CROWN'], ['crescent', 452, 'THE CRESCENT']].forEach(([k, y, name]) => { s += obsFigure(k, 180, y) + T(180, y + (k === 'crescent' ? 62 : 54), 11, '#5a4a30', name, 'letter-spacing="2" font-family="Georgia,serif"'); });
    return s;
  }
  // the brass sun on top of the orrery: down in its collar, sprung up on its rod, or gone
  function obsSun(st, x, y, r, up) {
    if (done(st, 'sunKey')) return R(x - r * .1, y - up, r * .2, up, 'url(#gGold)') + E(x, y - up, r * .5, r * .2, '#6a4a10');
    const sy = done(st, 'orrery') ? y - up : y;
    let s = done(st, 'orrery') ? R(x - r * .1, sy, r * .2, up, 'url(#gGold)') : '';
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; s += P('M' + f(x + r * .8 * Math.cos(a - .25)) + ' ' + f(sy + r * .8 * Math.sin(a - .25)) + 'L' + f(x + r * 1.45 * Math.cos(a)) + ' ' + f(sy + r * 1.45 * Math.sin(a)) + 'L' + f(x + r * .8 * Math.cos(a + .25)) + ' ' + f(sy + r * .8 * Math.sin(a + .25)) + 'z', 'url(#gGold)', 'stroke="#6a4a10" stroke-width="' + f(r * .05) + '"'); }
    return s + C(x, sy, r, 'url(#gGold)') + C(x, sy, r, 'none', 'stroke="#6a4a10" stroke-width="' + f(r * .07) + '"') + C(x - r * .3, sy - r * .3, r * .3, '#fff', 'opacity=".45"') + (done(st, 'orrery') ? glow(x, sy, r * 3, 'Warm', .7) : '');
  }
  // the orrery's arms, each holding a planet round the sun; they stand at one place shut, and swing round once it opens
  // each arm: its planet, its length, where it points before and after the orrery turns (never near upright, where the pillar would hide it)
  const OBS_ARMS = [['red', 1, -150, 200], ['ringed', 1.5, -30, -14], ['blue', 2, 160, 168], ['striped', 2.5, 20, 12]];
  function obsArms(st, x, y, k) {
    const on = done(st, 'orrery');
    return OBS_ARMS.map(([p, rr, a0, a1]) => { const ang = (on ? a1 : a0) * Math.PI / 180, px = x + 30 * rr * k * Math.cos(ang), py = y + 12 * rr * k * Math.sin(ang);
      return Ln(x, y, px, py, '#5a3e10', 3.4 * k, 'stroke-linecap="round"') + Ln(x, y, px, py, '#d8b058', 2 * k, 'stroke-linecap="round"') + obsPlanet(p, px, py, 7 * k); }).join('');
  }
  const obsOutside = () => '<clipPath id="litObsDoor"><rect x="116" y="124" width="128" height="380"/></clipPath><g clip-path="url(#litObsDoor)">'
    + R(116, 124, 128, 380, 'url(#gNight)') + [...Array(22)].map((_, i) => C(120 + (i * 53) % 120, 132 + (i * 37) % 200, (i % 3) * .4 + .6, '#fff', 'opacity=".75"')).join('')
    + P('M116 360c30-30 60-36 90-24s30 10 38 4v164H116z', '#0a0e1c') + P('M116 400c40-16 80-18 128-4v108H116z', '#141a2a')
    + [[150, 372], [158, 378], [228, 352]].map(([x, y]) => C(x, y, 1.6, '#ffcf7a')).join('')
    + P('M170 504l10-104h4l22 104z', '#2a3040') + '</g>' + R(110, 496, 140, 10, '#5a5650')
    + P('M116 504H244L272 600H88z', '#9fc0ff', 'opacity=".06" style="mix-blend-mode:screen" pointer-events="none"');
  // the keyhole plate: a brass sun with rays, the keyhole in it
  const obsLock = () => { let s = shadow(182, 352, 26, 4, .4);
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; s += Ln(180 + 18 * Math.cos(a), 348 + 18 * Math.sin(a), 180 + 28 * Math.cos(a), 348 + 28 * Math.sin(a), 'url(#gGold)', 3); }
    return s + C(180, 348, 19, 'url(#gBrassBody)') + C(180, 348, 19, 'none', 'stroke="#5a3e10" stroke-width="1.5"') + C(180, 343, 4.2, '#1a0c04') + P('M177.6 344h4.8l1.6 11h-8z', '#1a0c04'); };

  const observatory = {
    scope(st) {
      const open = done(st, 'dome'), focused = done(st, 'focus');
      let s = obsRoom();
      // the dome: curved wooden panels over the room, an iron rail at its foot; the slit up the middle
      s += R(0, 0, W, 210, 'url(#gWoodDk)', 'filter="url(#fWoodV)"') + R(0, 0, W, 210, '#000', 'opacity=".35"')
        + [-80, 20, 96, 264, 340, 440].map(x => P('M' + x + ' 210Q' + f(180 + (x - 180) * .7) + ' 90 ' + f(180 + (x - 180) * .45) + ' 0', 'none', 'stroke="#120a06" stroke-width="3" stroke-opacity=".8"')).join('');
      if (open) s += R(18, 0, 110, 204, 'url(#gNight)') + [[30, 96], [64, 104], [110, 92], [44, 140], [98, 128], [116, 176], [30, 186], [74, 188]].map(([x, y]) => C(x, y, 1.2, '#fff', 'opacity=".9"')).join('')
        + moon('crescent', 72, 152, 16, '#f4efd8', '#0e1636') + R(-60, 0, 76, 204, 'url(#gWoodLt)', 'filter="url(#fWoodV)"') + R(-60, 0, 76, 204, '#000', 'opacity=".45"');   // the shutter, slid aside
      else s += R(18, 0, 110, 204, 'url(#gWoodLt)', 'filter="url(#fWoodV)"') + R(18, 0, 110, 204, '#000', 'opacity=".3"') + [60, 110, 160].map(y => Ln(18, y, 128, y, '#120a06', 2)).join('');
      s += R(14, 0, 5, 206, 'url(#gGold)') + R(127, 0, 5, 206, 'url(#gGold)') + R(0, 204, W, 10, 'url(#gIron)') + R(0, 213, W, 3, '#0008');
      // the dome wheel on the wall, its chain up to the rail; the square socket at its hub takes a crank
      s += Ln(68, 258, 68, 214, '#4a4e56', 3, 'stroke-dasharray="4 2"') + shadow(72, 300, 38, 36, .4) + C(68, 294, 34, 'none', 'stroke="#2a2e34" stroke-width="9"') + C(68, 294, 34, 'none', 'stroke="#6a7078" stroke-width="3"')
        + [0, 60, 120].map(a => { const c = Math.cos(a * Math.PI / 180) * 32, n = Math.sin(a * Math.PI / 180) * 32; return Ln(68 - c, 294 - n, 68 + c, 294 + n, '#3a3e44', 4); }).join('')
        + C(68, 294, 12, 'url(#gSteel)') + R(62, 288, 12, 12, '#14161a', 'rx="1"');
      if (open) s += item('crank', 84.8, 279.6, 1.2);
      // the telescope on its iron pier, aimed up at the slit
      s += shadow(226, 500, 48, 7) + E(226, 497, 40, 7, '#1a1c20') + P('M212 300h28l10 196h-48z', 'url(#gIron)') + P('M212 300h6l-6 196h-10z', '#fff', 'opacity=".08"') + C(226, 296, 15, 'url(#gIron)');
      s += '<g transform="translate(225 295) rotate(-128)">' + R(-100, -6, 26, 12, '#2a2e34', 'rx="2"') + R(-104, -8, 6, 16, '#14161a', 'rx="2"')
        + R(-78, -17, 156, 34, 'url(#gBrassBody)', 'rx="6"') + R(-78, -12, 156, 5, '#fff', 'opacity=".22"') + [-44, 0, 40].map(x => R(x, -18, 6, 36, 'url(#gGold)')).join('')
        + R(62, -21, 26, 42, 'url(#gBrassBody)', 'rx="3"') + R(86, -19, 4, 38, '#1e2a48')
        + R(-62, 15, 8, 9, '#3a3e44') + (focused ? C(-58, 28, 9, 'url(#gGold)') + C(-58, 28, 9, 'none', 'stroke="#6a4a10" stroke-width="1.6" stroke-dasharray="1.4 1.4"') : '') + '</g>';
      // the stool, and the little table with the logbook
      s += shadow(86, 506, 38, 6) + Ln(66, 448, 54, 504, '#3a2414', 5) + Ln(106, 448, 118, 504, '#3a2414', 5) + Ln(86, 450, 86, 506, '#2a180c', 5) + E(86, 446, 36, 10, 'url(#gWood)') + E(86, 443, 36, 9, 'url(#gWoodLt)', 'filter="url(#fWood)"');
      s += shadow(306, 504, 34, 5) + R(302, 454, 8, 48, 'url(#gWoodDk)') + E(306, 502, 22, 5, 'url(#gWoodDk)') + E(306, 452, 42, 9, 'url(#gWoodLt)', 'filter="url(#fWood)"')
        + P('M276 446l29 3v-12l-29-3z', '#efe6d0') + P('M305 449l29-3v-12l-29 3z', '#e6dcc4') + [438, 442].map(y => Ln(281, y, 300, y + 2, '#5a4a30', .8) + Ln(310, y + 2, 329, y, '#5a4a30', .8)).join('');
      s += obsLight(-40, 300);
      if (open) s += P('M18 204h110l140 296H-40z', 'url(#gMoon)', 'filter="url(#fSoft)" style="mix-blend-mode:screen" pointer-events="none"') + glow(72, 152, 100, 'White', .35);
      return s + vignette();
    },
    desk(st) {
      const open = done(st, 'case'), bright = done(st, 'lampUp');
      let s = obsRoom();
      // the star chart pinned to the wall, as close up but small; in the shadow until the lamp is turned up, too dim to make out
      s += shadow(124, 318, 84, 6, .4) + '<g transform="translate(40 116) scale(.5333) translate(-24 -112)">' + (bright ? obsChart() : R(24, 112, 312, 420, '#6a6250', 'rx="3"') + R(24, 112, 312, 420, '#000', 'rx="3" filter="url(#fGrain)"')) + '</g>' + [[46, 122], [196, 122], [46, 334], [196, 334]].map(([x, y]) => C(x, y, 2.4, '#b8302a')).join('');
      // the desk: its top, the drawer pulled out a little on the left, a shut one on the right
      s += P('M14 340h332l14 30H0z', 'url(#gWoodLt)', 'filter="url(#fWood)"') + R(0, 370, W, 12, 'url(#gWood)') + R(0, 381, W, 3, '#0008') + R(24, 384, 312, 116, 'url(#gWood)', 'filter="url(#fWoodV)"') + R(24, 384, 312, 116, '#000', 'opacity=".2"');
      s += bxDrawer(60, 388, 120, 40, { deep: 22, front: 'url(#gWoodLt)', fx: 'filter="url(#fWoodV)"', wall: '#140a04', floor: '#2a1a10', inside: done(st, 'arm') ? '' : item('arm', 118, 402, .95, 42) });
      s += R(198, 390, 120, 40, 'url(#gWoodLt)', 'rx="3" filter="url(#fWoodV)"') + R(198, 390, 120, 40, 'none', 'rx="3" stroke="#000" stroke-opacity=".35" stroke-width="1.5"') + C(258, 410, 5, 'url(#gBrassRim)');
      // the green desk lamp, its foot behind the case
      s += P('M330 336c10 2 14 8 14 20s-4 30-2 60', 'none', 'stroke="#1a1410" stroke-width="2.4" stroke-linecap="round"') + R(268, 326, 32, 10, 'url(#gBrassBody)', 'rx="4"') + R(282, 204, 5, 124, 'url(#gBrassBody)') + C(284.5, 206, 5, 'url(#gBrassBody)') + P('M246 202h76l-12-34h-52z', '#1e5a3a') + P('M258 168h52l4 8h-60z', '#3a8a5a', 'opacity=".6"') + E(284, 202, 38, 5, bright ? '#fff3c8' : '#8a7a50') + glow(284, 214, bright ? 140 : 60, 'Warm', bright ? 1 : .6);
      // the instrument case on the desk: rosewood, a brass plate with its three wheels and the three figures over them
      if (open) s += P('M232 292h96l-6-42h-84z', '#3a1a14') + P('M240 288h80l-5-32h-70z', 'url(#gVelvet)', 'filter="url(#fCloth)"');
      s += shadow(280, 346, 58, 5) + R(228, 296, 104, 48, 'url(#gRosewood)', 'rx="4"') + R(228, 296, 104, 4, '#fff', 'opacity=".15"') + R(248, 304, 64, 34, 'url(#gBrassBody)', 'rx="3"')
        + OBS_ORDER.map((k, i) => obsSymbol(k, 262 + i * 18, 310, 3.4, '#3a2410')).join('') + lockWindows(st, 'case', [262, 280, 298], 316, 13, 18, 10);
      if (!open) s += P('M226 296h108l-6-8h-96z', 'url(#gRosewood)');
      return s + (bright ? obsLight(284, 214) : R(0, 0, W, H, '#05060e', 'opacity=".45" pointer-events="none"')) + vignette();
    },
    chart() {
      let s = R(0, 0, W, H, 'url(#gWallObs)') + R(0, 0, W, H, '#000', 'filter="url(#fGrain)"');
      // a little smaller than the wall, hung from its top edge, so the view's name line under it leaves THE CRESCENT clear when the phone is sideways
      s += '<g transform="translate(180 112) scale(.92) translate(-180 -112)">' + shadow(184, 540, 150, 10, .5) + obsChart() + [[34, 122], [326, 122], [34, 522], [326, 522]].map(([x, y]) => C(x, y, 4, '#b8302a') + C(x - 1, y - 1, 1.4, '#fff', 'opacity=".6"')).join('') + '</g>';
      return s + glow(320, 80, 420, 'Warm', .45) + vignette(.85);
    },
    case(st) {
      const open = done(st, 'case');
      let s = R(0, 0, W, H, 'url(#gWood)', 'filter="url(#fWood)"') + R(0, 0, W, H, '#000', 'opacity=".3"');
      if (open) s += P('M52 176h256l-6-110H58z', '#3a1a14') + P('M66 170h228l-5-92H71z', 'url(#gVelvet)', 'filter="url(#fCloth)"') + R(52, 172, 256, 8, 'url(#gGold)')
        + P('M44 180h272l12 100H32z', '#1a0c10') + P('M58 190h244l8 80H50z', 'url(#gVelvet)', 'filter="url(#fCloth)"') + E(180, 214, 34, 16, '#0a0406')
        + (done(st, 'knob') ? '' : item('knob', 180, 210, 1.3));
      else s += P('M44 180h272l12 100H32z', 'url(#gRosewood)') + P('M44 180h272l12 100H32z', '#000', 'filter="url(#fGrain)" opacity=".6"') + R(150, 270, 60, 10, 'url(#gGold)', 'rx="2"');
      s += shadow(180, 528, 160, 14, .7) + R(32, 280, 296, 240, 'url(#gRosewood)', 'rx="8"') + R(32, 280, 296, 240, '#000', 'rx="8" filter="url(#fGrain)" opacity=".6"') + R(32, 280, 296, 5, '#fff', 'opacity=".12"')
        + [[32, 280], [308, 280], [32, 500], [308, 500]].map(([x, y]) => R(x, y, 20, 20, 'url(#gGold)', 'rx="2"')).join('');
      s += R(64, 312, 232, 178, 'url(#gBrassBody)', 'rx="12"') + R(64, 312, 232, 178, 'none', 'rx="12" stroke="#5a3e10" stroke-width="2"');
      s += OBS_ORDER.map((k, i) => obsSymbol(k, 114 + i * 66, 346, 17)).join('');
      s += wheels(lockOf(st, 'case').pz, st.pz, 180, 420, { w: 50, gap: 66 });
      return s + glow(320, 80, 420, 'Warm', .5) + vignette(.85);
    },
    eyepiece(st) {
      let s = R(0, 0, W, H, '#020208') + C(180, 320, 150, 'url(#gNight)');
      for (let i = 0; i < 26; i++) { const x = 50 + (i * 97) % 260, y = 190 + (i * 61) % 260; if (Math.abs(y - 320) > 40) s += C(x, y, (i % 3) * .3 + .5, '#fff', 'opacity=".55"'); }
      const r = { red: 13, ringed: 15, blue: 14, striped: 21 };
      const sharp = done(st, 'focus');
      s += (sharp ? '<g>' : '<filter id="fObsBlur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="9"/></filter><g filter="url(#fObsBlur)" opacity=".8">') + st.L.planets.map((p, i) => obsPlanet(p, 72 + i * 72, 320, r[p])).join('') + '</g>';
      if (!st.thumb && sharp) s += '<g class="shoot" pointer-events="none">' + Ln(196, 226, 250, 206, '#fff', 1.4, 'stroke-opacity=".35"') + Ln(232, 213, 250, 206, '#fff', 2.2) + C(251, 205.6, 2.4, '#fff') + '</g>';   // once, as you first look
      s += P('M0 0H360V640H0zM180 170a150 150 0 1 0 .1 0z', '#020208', 'fill-rule="evenodd"') + C(180, 320, 150, 'none', 'stroke="#14161c" stroke-width="22"') + C(180, 320, 162, 'none', 'stroke="url(#gBrassBody)" stroke-width="6"')
        + P('M84 236a120 120 0 0 1 60-50', 'none', 'stroke="#fff" stroke-opacity=".12" stroke-width="8" stroke-linecap="round"');
      return s;
    },
    orrery(st) {
      const pz = lockOf(st, 'orrery').pz, solved = done(st, 'orrery'), v = (st.pz && st.pz.v) || [];
      let s = R(0, 0, W, H, 'url(#gWallObs)') + R(0, 0, W, H, '#000', 'filter="url(#fGrain)"') + R(0, 470, W, 170, 'url(#gWood)', 'filter="url(#fWood)"') + R(0, 470, W, 4, '#fff', 'opacity=".12"');
      // the pillar, the arms and their planets, the sun on top
      s += R(174, 230, 12, 150, 'url(#gGold)') + obsArms(st, 180, 300, 1.8) + obsSun(st, 180, 236, 28, 46);
      // the base: a wide brass drum, its four planet buttons along the front
      s += shadow(180, 474, 170, 12, .7) + R(20, 380, 320, 92, 'url(#gBrassBody)', 'rx="16"') + R(20, 380, 320, 92, '#000', 'rx="16" filter="url(#fGrain)" opacity=".5"') + R(20, 380, 320, 6, '#fff', 'rx="3" opacity=".2"');
      s += progress(pz.answer.length, solved ? pz.answer.length : v.length, solved, 180, 520);
      const rr = { red: 11, ringed: 10, blue: 12, striped: 15 };
      pz.keys.forEach((k, i) => { const x = 66 + i * 76, y = 426, d = solved || v.includes(k) ? 4 : 0;
        s += '<g data-pz="' + k + '" class="pzk" role="button" aria-label="The ' + k + ' planet">' + C(x, y, 32, 'url(#gBrassRim)') + C(x, y + d, 25, '#120e14') + (d ? C(x, y, 28, 'none', 'stroke="#000" stroke-opacity=".5" stroke-width="5"') : '')
          + obsPlanet(k, x, y + d, rr[k]) + C(x, y, 34, 'transparent') + '</g>'; });
      return s + glow(-40, 120, 420, 'Warm', .5) + vignette(.9);
    },
    door(st) {
      const out = done(st, 'out');
      let s = obsRoom();
      // a thick coat on a peg
      s += C(62, 142, 4, 'url(#gGold)') + shadow(66, 282, 34, 5, .4) + P('M46 150c-10 6-22 40-24 128h80c-2-88-14-122-24-128c-6 4-26 4-32 0z', 'url(#gCoat)', 'filter="url(#fCloth)"') + P('M62 150v128', 'none', 'stroke="#000" stroke-opacity=".35" stroke-width="2"') + [190, 220, 250].map(y => C(66, y, 2.2, '#2a2420')).join('');
      // the shelf by the door, and the tin of spare parts on it: a wooden handle stands up out of it
      s += R(16, 362, 92, 8, 'url(#gWoodLt)') + R(16, 369, 92, 3, '#0007') + P('M24 372l6 14M100 372l-6 14', 'none', 'stroke="#2a180c" stroke-width="3"');
      if (!done(st, 'grip')) s += item('grip', 64, 312, 1.05, -55);
      s += shadow(62, 362, 30, 3) + R(36, 326, 52, 36, 'url(#gSteel)', 'rx="3"') + R(36, 326, 52, 5, '#5a626c', 'rx="2"') + R(36, 340, 52, 9, '#2a5a7a') + T(62, 344.5, 6, '#e8e0c8', 'PARTS', 'letter-spacing="1"');
      // the doorway; the door itself, with a round window and the brass sun round its keyhole
      s += R(108, 116, 144, 388, '#1a1008');
      if (out) s += obsOutside();
      else s += '<g>' + R(116, 124, 128, 380, 'url(#gWood)', 'filter="url(#fWoodV)"') + C(180, 182, 28, '#1a1008') + C(180, 182, 24, 'url(#gNight)') + (st.leaf ? '' : C(172, 176, 1.2, '#fff') + C(190, 190, .9, '#fff')) + C(180, 182, 24, 'url(#gGlass)') + C(180, 182, 26, 'none', 'stroke="url(#gGold)" stroke-width="3"')
        + R(132, 236, 96, 60, 'none', 'stroke="#1a0c04" stroke-opacity=".5" stroke-width="2"') + R(132, 396, 96, 92, 'none', 'stroke="#1a0c04" stroke-opacity=".5" stroke-width="2"') + obsLock() + '</g>';
      // the cabinet, and the orrery on it
      s += shadow(300, 502, 52, 6) + R(254, 374, 92, 126, 'url(#gWood)', 'filter="url(#fWoodV)"') + R(250, 368, 100, 8, 'url(#gWoodLt)') + R(264, 392, 72, 92, 'none', 'stroke="#000" stroke-opacity=".35" stroke-width="2"');
      s += shadow(300, 368, 44, 4) + R(262, 340, 76, 26, 'url(#gBrassBody)', 'rx="5"') + R(297, 282, 6, 60, 'url(#gGold)') + obsArms(st, 300, 304, .68) + obsSun(st, 300, 280, 12, 22)
        + lockOf(st, 'orrery').pz.keys.map((k, i) => C(273 + i * 18, 353, 5, done(st, 'orrery') ? '#8a6a2a' : 'url(#gBrassRim)')).join('');
      return s + obsLight(-30, 220) + vignette();
    },
  };

  // ------------------------------------------------------------------ THE MUSIC BOX
  // a walnut box with brass corners on a dark cloth; a glass window on its works, a candle to one side
  function mbScene(st, inner) {
    let s = R(0, 0, W, H, '#0e0a10') + glow(180, 280, 360, 'Warm', .22)
      + R(0, 404, W, 236, 'url(#gWoodDk)', 'filter="url(#fWood)"') + R(0, 404, W, 6, '#2a1a10')
      + P('M10 448h340l10 192H0z', '#2a3a2e', 'filter="url(#fCloth)"') + P('M10 448h340', 'none', 'stroke="#d6a94a" stroke-opacity=".4" stroke-width="2"');
    s += bxDefs + shadow(196, 500, 160, 22, .75);
    const out = done(st, 'out');
    if (out) s += mbOpen();   // the lid up on its back hinge, the figure rising out of the box
    else s += P('M66 150h228l16 76H50z', 'url(#gWood)', 'filter="url(#fWood)"') + P('M66 150h228l16 76H50z', '#1a0c04', 'opacity=".35"') + P('M80 160h200l10 56H70z', 'none', 'stroke="#d6a94a" stroke-opacity=".45" stroke-width="2"');
    s += R(50, 226, 260, 246, 'url(#gWood)', 'filter="url(#fWoodV)"') + R(50, 226, 260, 246, '#1a0c04', 'opacity=".3"') + R(50, 226, 260, 6, 'url(#gGold)') + R(50, 466, 260, 6, 'url(#gGold)')
      + [[50, 226], [290, 226], [50, 452], [290, 452]].map(([x, y]) => R(x, y, 20, 20, 'url(#gGold)', 'rx="2"') + C(x + 10, y + 10, 2, '#6a4a10')).join('');
    s += [76, 284].map(x => shadow(x + 4, 502, 20, 4, .6) + E(x, 486, 18, 14, 'url(#gBrassRim)') + E(x - 5, 481, 7, 4, '#fff', 'opacity=".25"')).join('');
    s += bxShade('L') + inner;
    if (out) s += glow(180, 420, 260, 'White', .9);
    return s + glow(-60, 300, 420, 'Candle', .9) + vignette(1.1);
  }
  // escaped: the lid stands open, its velvet face to you, and the little lantern carrier rises out of the box and turns to the tune.
  // The figure is its own layer and moves only by transform and opacity (css .mbFig, .mbArm, .mbLamp); with reduced motion it just stands there
  const mbOpen = () => P('M66 150L84 34h192l18 116z', 'url(#gWood)', 'filter="url(#fWood)"') + P('M76 144L91 44h178l15 100z', 'url(#gVelvet)', 'filter="url(#fCloth)"') + P('M76 144L91 44h178l15 100z', '#000', 'opacity=".2"')
    + P('M66 150L84 34h192l18 116', 'none', 'stroke="url(#gGold)" stroke-width="3"') + P('M66 150h228l16 76H50z', '#140a06') + P('M78 158h204l11 60H67z', 'url(#gVelvet)', 'filter="url(#fCloth)"') + P('M78 158h204l11 60H67z', '#000', 'opacity=".45"')
    + '<clipPath id="mbAbove"><path d="M0 0H360V221H0z"/></clipPath><g clip-path="url(#mbAbove)"><g transform="translate(252 262) scale(1.35) translate(-180 -196)"><g class="mbFig">'
    + R(177, 150, 6, 60, 'url(#gBrassBody)') + E(180, 150, 18, 5, 'url(#gGold)')
    // the cloaked figure is round, so it looks the same from every side: it stays put over the stand's middle (x 180) while its raised
    // arm swings round that upright line (scaleX about it) and the lantern travels with the arm's hand, right to left and back
    + P('M168 148l6-34h12l6 34z', '#9a7ac8') + P('M174 114h12l-2 10h-8z', '#7a5aa8') + P('M171 148l5-30', 'none', 'stroke="#fff" stroke-opacity=".25" stroke-width="2"') + C(180, 106, 7, '#f0d8c0') + P('M172 104c2-8 14-8 16 0l-2-1c-3-4-9-4-12 0z', '#5a3a2a')
    + '<g transform="translate(180 0)"><g class="mbArm"><g transform="translate(-180 0)">' + P('M186 118l12-14', 'none', 'stroke="#9a7ac8" stroke-width="4" stroke-linecap="round"') + '</g></g></g>'
    + '<g class="mbLamp">' + Ln(198, 104, 198, 98, '#3a2a10', 1.2) + R(194, 98, 8, 11, '#ffd27a', 'rx="2"') + R(194, 98, 8, 11, 'none', 'rx="2" stroke="#6a4a10" stroke-width="1.4"') + glow(198, 104, 24, 'Warm', .9) + '</g>'
    + '</g></g></g>' + R(50, 222, 260, 6, 'url(#gGold)');

  // the works seen through the glass: a pinned brass cylinder over a steel comb of five numbered teeth.
  // [x0, y0, w]: where the window is and how wide; k: how big. Once wound, the teeth light one after another in the tune's order
  function mbWorks(st, x0, y0, w, k, play) {
    const tx = i => x0 + w * (.14 + i * .18), tw = w * .11;
    let s = R(x0, y0 + 12 * k, w, 34 * k, 'url(#gGold)', 'rx="' + f(16 * k) + '"') + R(x0, y0 + 14 * k, w, 6 * k, '#fff', 'opacity=".25"');
    for (let i = 0; i < 28; i++) s += C(x0 + w * (.06 + (i * .37) % .88), y0 + 16 * k + ((i * 7) % 26) * k, 1.5 * k, '#5a3e10');
    s += R(x0 + 4 * k, y0 + 96 * k, w - 8 * k, 12 * k, 'url(#gSteel)') + R(x0 + 4 * k, y0 + 96 * k, w - 8 * k, 2 * k, '#fff', 'opacity=".4"');
    for (let i = 0; i < 5; i++) {
      s += R(tx(i) - tw / 2, y0 + 44 * k, tw, 54 * k, 'url(#gSteel)', 'rx="' + f(2 * k) + '"') + R(tx(i) - tw / 2, y0 + 44 * k, tw * .3, 54 * k, '#fff', 'opacity=".25"');
      s += R(tx(i) - tw * .8, y0 + 112 * k, tw * 1.6, 20 * k, 'url(#gBrassBody)', 'rx="' + f(3 * k) + '"') + T(tx(i), y0 + 122.5 * k, 13 * k, '#3a2410', i + 1, 'font-family="Georgia,serif" font-weight="700"');
    }
    if (play) {
      // each plucked tooth flashes gold in turn, twice over; with reduced motion they don't, and the order is written on the glass instead
      st.L.tune.forEach((n, j) => { for (const pass of [0, 5]) s += '<g class="pluck" style="animation-delay:' + (.8 + j * .8 + pass).toFixed(1) + 's">' + R(tx(n - 1) - tw / 2 - 2 * k, y0 + 42 * k, tw + 4 * k, 58 * k, '#ffe680', 'rx="' + f(3 * k) + '"') + glow(tx(n - 1), y0 + 46 * k, 26 * k, 'Warm', 1) + '</g>'; });
      s += '<g class="tuneNum">' + R(x0 + w * .08, y0 - 4 * k, w * .84, 14 * k, '#140c08', 'rx="' + f(4 * k) + '" opacity=".85"') + T(x0 + w / 2, y0 + 3 * k, 9 * k, '#ffd84a', 'THE TUNE: ' + st.L.tune.join(' \u00b7 '), 'font-weight="700" letter-spacing="1"') + '</g>';
    }
    return s;
  }
  const mbKey = (x, y, k, n, down) => R(x - 18 * k, y + (down ? 5 : 0) * k, 36 * k, 80 * k, down ? '#d8ccb0' : '#f4ecd8', 'rx="' + f(6 * k) + '"') + R(x - 18 * k, y + (down ? 5 : 0) * k, 36 * k, 6 * k, '#fff', 'opacity=".5" rx="' + f(3 * k) + '"')
    + T(x, y + (62 + (down ? 5 : 0)) * k, 15 * k, '#6a5a40', n, 'font-family="Georgia,serif" font-weight="700"');
  const musicbox = {
    front(st) {
      let s = R(86, 244, 188, 132, 'url(#gBrassBody)', 'rx="8"') + R(96, 254, 168, 112, '#140c08', 'rx="4"') + mbWorks(st, 104, 250, 152, .78, false)
        + R(96, 254, 168, 112, 'url(#gGlass)', 'rx="4" opacity=".7"') + P('M104 264l30-6M104 276l50-12', 'none', 'stroke="#fff" stroke-opacity=".2" stroke-width="2"');
      s += R(150, 396, 60, 60, 'url(#gBrassBody)', 'rx="10"') + R(150, 396, 60, 60, 'none', 'rx="10" stroke="#5a3e10" stroke-width="1.5"')
        + E(176, 438, 8, 6, '#05040a', 'transform="rotate(-20 176 438)"') + R(181, 410, 3.6, 28, '#05040a') + P('M183 410c7 3 10 7 9 13', 'none', 'stroke="#05040a" stroke-width="3.4" stroke-linecap="round"');
      return mbScene(st, s);
    },
    right(st) {
      const slid = done(st, 'slide');
      let s = R(94, 250, 172, 6, 'url(#gGold)', 'rx="2"') + R(94, 342, 172, 6, 'url(#gGold)', 'rx="2"');
      if (slid) s += R(98, 256, 150, 86, '#05040a') + R(104, 258, 140, 82, 'url(#bxDeep)') + (done(st, 'mbStem') ? '' : item('mbStem', 172, 300, 1.5, 35))
        + R(244, 256, 18, 86, 'url(#gWoodLt)', 'filter="url(#fWoodV)"') + R(244, 256, 18, 86, '#000', 'opacity=".3"');
      else s += R(98, 256, 164, 86, 'url(#gWoodLt)', 'filter="url(#fWoodV)"') + R(98, 256, 164, 86, '#000', 'opacity=".15"') + [130, 160, 190, 220].map(x => Ln(x, 266, x, 332, '#1a0c04', 1.2, 'stroke-opacity=".35"')).join('');
      s += R(262, 252, 4, 94, '#05040a');
      s += shadow(182, 444, 30, 4, .5) + C(180, 417, 28, 'url(#gBrassRim)') + C(180, 417, 20, 'url(#gBrassBody)') + R(173, 410, 14, 14, '#05040a', 'rx="1"');
      if (done(st, 'wind')) s += item('mbWings', 180, 412, 1.6);
      return mbScene(st, s);
    },
    back(st) {
      const open = done(st, 'flap');
      let s = '<g fill="none" stroke="#e8d8b0" stroke-opacity=".7" stroke-width="2.2">' + P('M160 284c-14-10-14-36 2-44M200 284c14-10 14-36-2-44', 'none') + Ln(156, 284, 204, 284, '#e8d8b0', 2.2) + Ln(160, 244, 200, 244, '#e8d8b0', 2.2)
        + [168, 176, 184, 192].map(x => Ln(x, 246, x, 282, '#e8d8b0', 1)).join('') + '</g>';
      if (open) s += R(116, 296, 128, 92, '#05040a', 'rx="4"') + R(122, 300, 116, 84, 'url(#bxDeep)') + (done(st, 'mbWings') ? '' : item('mbWings', 180, 340, 1.5))
        + P('M116 388h128l6 46H110z', 'url(#gWoodLt)', 'filter="url(#fWoodV)"') + P('M116 388h128l6 46H110z', '#000', 'opacity=".25"') + C(180, 428, 3.4, 'url(#gGold)');
      else s += R(116, 296, 128, 92, 'url(#gWoodLt)', 'rx="4" filter="url(#fWoodV)"') + R(116, 296, 128, 92, 'none', 'rx="4" stroke="#1a0c04" stroke-opacity=".5" stroke-width="2"') + C(180, 304, 4, 'url(#gGold)')
        + R(124, 384, 14, 6, 'url(#gGold)') + R(222, 384, 14, 6, 'url(#gGold)');
      return mbScene(st, s);
    },
    left(st) {
      const pz = lockOf(st, 'keys').pz, solved = done(st, 'keys'), v = st.run.pz.keys?.v || [];
      let s = R(56, 256, 248, 116, 'url(#gBrassBody)', 'rx="10"') + R(56, 256, 248, 116, 'none', 'rx="10" stroke="#5a3e10" stroke-width="2"');
      pz.keys.forEach((k, i) => { s += mbKey(84 + i * 48, 270, 1, i + 1, solved || v.includes(k)); });
      if (solved) s += R(128, 392, 104, 60, '#05040a', 'rx="4"') + R(132, 396, 96, 52, 'url(#bxDeep)') + (done(st, 'noteKey') ? '' : item('noteKey', 180, 420, 1.1)) + P('M128 392l-18 -4v68l18-4z', 'url(#gWoodLt)', 'filter="url(#fWoodV)"');
      else s += R(128, 392, 104, 60, 'none', 'rx="4" stroke="#1a0c04" stroke-opacity=".55" stroke-width="2"');
      return mbScene(st, s);
    },
    comb(st) {
      let s = R(0, 0, W, H, 'url(#gWood)', 'filter="url(#fWoodV)"') + R(0, 0, W, H, '#1a0c04', 'opacity=".45"');
      s += shadow(180, 520, 170, 14, .6) + R(14, 150, 332, 360, 'url(#gBrassBody)', 'rx="18"') + R(30, 166, 300, 328, '#140c08', 'rx="8"') + mbWorks(st, 44, 186, 272, 2.2, true)
        + R(30, 166, 300, 328, 'url(#gGlass)', 'rx="8" opacity=".35"');
      return s + glow(-30, 120, 420, 'Candle', .6) + vignette(.85);
    },
    keys(st) {
      const pz = lockOf(st, 'keys').pz, solved = done(st, 'keys'), v = (st.pz && st.pz.v) || [];
      let s = R(0, 0, W, H, 'url(#gWood)', 'filter="url(#fWoodV)"') + R(0, 0, W, H, '#1a0c04', 'opacity=".4"');
      s += shadow(180, 520, 170, 14, .6) + R(16, 190, 328, 330, 'url(#gBrassBody)', 'rx="20"') + R(16, 190, 328, 330, '#000', 'rx="20" filter="url(#fGrain)" opacity=".5"');
      s += progress(pz.answer.length, solved ? pz.answer.length : v.length, solved, 180, 222);
      pz.keys.forEach((k, i) => { const x = 60 + i * 60;
        s += '<g data-pz="' + k + '" class="pzk" role="button" aria-label="Key ' + (i + 1) + '">' + R(x - 25, 250, 50, 240, '#2a1a04', 'rx="8"') + mbKey(x, 256, 1.25, i + 1, solved || v.includes(k)) + R(x - 28, 246, 56, 250, 'transparent') + '</g>'; });
      return s + glow(-30, 120, 420, 'Candle', .6) + vignette(.85);
    },
  };

  // ------------------------------------------------------------------ THE DARKROOM
  // black walls, three trays, an enlarger. Pitch dark till the red safelight is in; then the whole room is seen in its red light:
  // the picture is drawn as in white light and the red light multiplies over it, so bright red ink vanishes into the paper
  const drRoom = () => room({ wall: 'url(#gDarkWall)', paper: '', floorY: 500, beams: false }) + R(0, 0, W, H, '#000', 'opacity=".12" filter="url(#fGrain)"');
  // a safelight is pure red: only the red in each colour comes back, so paper and anything full red (the scribble) look alike
  const drRed = st => done(st, 'bulb') ? R(0, 0, W, H, '#ff0000', 'style="mix-blend-mode:multiply" pointer-events="none"') + R(0, 0, W, H, '#000', 'opacity=".22" pointer-events="none"') + glow(292, 156, 300, 'Red', .3) : '';
  // the note's four pale numbers, and the bright scribble over them that only white light shows
  // (the highlighter is see-through: in white light its bright zigzags drown the pencil; in red light they are as pale as the paper and
  // the pencil stands out dark, so then the numbers are drawn over it)
  function drNote(code, x, y, k, red) {
    // the numbers in blue pencil, which has no red in it: dark under a red light
    const nums = T(x, y, 58 * k, '#2f6fc0', code.split('').join(' '), 'font-family="Georgia,serif" font-weight="700" letter-spacing="' + f(4 * k) + '"');
    let s = red ? '' : nums;
    // over them, close zigzags in warm highlighter: full of red, so under red light the same as the paper, and gone
    const cols = ['#ff9f6a', '#ff8fb0', '#ffd25a', '#ff7a5a'];
    for (let i = 0; i < 9; i++) { const yy = y - 40 * k + i * 9 * k;
      let d = 'M' + f(x - 124 * k) + ' ' + f(yy);
      for (let j = 0; j < 12; j++) d += 'l' + f(10 * k) + ' ' + f((j % 2 ? 1 : -1) * 9 * k) + 'l' + f(10.6 * k) + ' ' + f((j % 2 ? -1 : 1) * 9 * k);
      s += P(d, 'none', 'stroke="' + cols[i % 4] + '" stroke-width="' + f(7.5 * k) + '" stroke-linecap="round" stroke-linejoin="round"'); }
    return s + (red ? nums : '');
  }

  // the photo in the tray: this door in grey, its frame, and a key lying on top of the frame at its right end
  const drPhoto = (x, y, w, h) => R(x, y, w, h, '#d8d4cc') + R(x + w * .2, y + h * .2, w * .6, h * .76, '#5a5650') + R(x + w * .14, y + h * .14, w * .72, h * .07, '#3a3632')
    + R(x + w * .28, y + h * .3, w * .44, h * .2, 'none', 'stroke="#46423c" stroke-width="2"') + C(x + w * .62, y + h * .62, w * .02, '#2a2622')
    + '<g transform="translate(' + f(x + w * .74) + ' ' + f(y + h * .115) + ') rotate(-8)">' + C(-w * .05, 0, w * .025, 'none', 'stroke="#1a1816" stroke-width="2.4"') + R(-w * .025, -w * .008, w * .07, w * .016, '#1a1816') + '</g>'
    + C(x + w * .74, y + h * .14, w * .09, 'none', 'stroke="#fff" stroke-width="2" stroke-dasharray="3 3" opacity=".7"');
  const drTray = (x, y, w, lab, fill) => P('M' + (x + 6) + ' ' + y + 'h' + (w - 12) + 'l6 34H' + x + 'z', '#e8e4dc') + P('M' + (x + 12) + ' ' + (y + 4) + 'h' + (w - 24) + 'l4 24H' + (x + 8) + 'z', fill || '#bab6ae')
    + R(x, y + 34, w, 8, '#c8c4bc') + R(x + w / 2 - 19, y + 33, 38, 11, '#fff', 'rx="2"') + T(x + w / 2, y + 38.8, 9, '#000', lab, 'font-weight="800" letter-spacing="1"');
  const drOutside = () => '<clipPath id="litDrDoor"><rect x="116" y="124" width="128" height="380"/></clipPath><g clip-path="url(#litDrDoor)">'
    + R(116, 124, 128, 380, '#d8cfb8') + R(116, 124, 128, 380, '#000', 'filter="url(#fGrain)" opacity=".3"') + P('M116 420h128v84H116z', '#8a7050') + R(150, 170, 60, 80, '#3a3028') + R(154, 174, 52, 72, '#f4ecd8') + glow(180, 130, 160, 'Warm', .9) + '</g>'
    + R(110, 496, 140, 10, '#5a5650') + P('M116 504H244L272 600H88z', '#ffe8a8', 'opacity=".08" style="mix-blend-mode:screen" pointer-events="none"');

  const darkroom = {
    sink(st) {
      const open = done(st, 'cabinet');
      let s = drRoom();
      // a drying line with pegs, nothing on it yet
      s += Ln(24, 140, 184, 140, '#8a8070', 1.4) + [48, 88, 128, 168].map(x => R(x - 2, 135, 4, 13, '#c8b090', 'rx="1"')).join('') + C(24, 140, 3, '#5a5650') + C(184, 140, 3, '#5a5650');
      // the chemicals cabinet: shut, a keypad on its door; open, its shelf of brown bottles
      s += dkHung(200, 128, 128, 142) + R(200, 128, 128, 142, 'url(#gGrey)', 'rx="4"') + R(200, 128, 128, 142, '#000', 'rx="4" filter="url(#fGrain)"');
      if (open) s += R(206, 134, 116, 130, '#1a1c20') + R(206, 196, 116, 4, '#5a5e64') + (done(st, 'developer') ? '' : item('developer', 230, 172, .85)) + [262, 296].map((x, i) => item('developer', x, 172, .85).replace('>DEV<', i ? '>FIX<' : '>STOP<')).join('')
        + P('M200 128l-26 8v130l26 4z', 'url(#gGrey)');
      else s += T(244, 146, 8, '#1a1c20', 'CHEMICALS', 'font-weight="700" letter-spacing="1.5"') + R(286, 176, 30, 44, '#1a1c20', 'rx="3"') + [...Array(9)].map((_, i) => R(290 + (i % 3) * 8.4, 182 + Math.floor(i / 3) * 11, 6, 7, '#8a9098', 'rx="1"')).join('') + C(210, 200, 3, '#c0c6cc');
      // the counter, the three trays on it, the cupboards under it
      s += R(0, 300, W, 8, '#3a3e44') + R(0, 352, W, 12, '#4a4e56') + R(0, 363, W, 3, '#0008') + R(12, 366, 336, 134, '#2a2622') + [92, 180, 268].map(x => Ln(x, 372, x, 494, '#000', 1.6, 'stroke-opacity=".5"')).join('');
      const tr1 = done(st, 'develop') ? '#c8b478' : done(st, 'pour') ? '#b89a58' : '';
      s += drTray(30, 312, 104, 'DEV', tr1) + drTray(142, 312, 90, 'STOP', '#a8b4b8') + drTray(238, 312, 94, 'FIX', '#a8b4b8');
      // poured: a dark pool to the brim with light glancing off it; dry, the bare pale plastic
      if (done(st, 'pour')) s += P('M40 316h84l4 24H36z', '#2a1a0c', 'opacity=".85"') + P('M48 321c12-2 24 2 36 0M56 330c10-2 22 2 34 0', 'none', 'stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".75"') + E(100, 324, 12, 2, '#fff', 'opacity=".55"');
      if (done(st, 'develop')) s += P('M52 318h60l3 20H49z', '#f4f0e6', 'opacity=".9"');
      return s + drRed(st) + vignette();
    },
    cabinet(st) {
      const open = done(st, 'cabinet');
      let s = R(0, 0, W, H, 'url(#gDarkWall)') + R(0, 0, W, H, '#000', 'opacity=".3"');
      s += shadow(180, 566, 150, 14, .7) + R(40, 84, 280, 476, 'url(#gGrey)', 'rx="14"') + R(40, 84, 280, 476, '#000', 'rx="14" filter="url(#fGrain)"');
      s += R(80, 116, 200, 74, '#140a08', 'rx="10"') + T(180, 154, 40, '#ff6a4a', open ? st.L.code : typed(st.pz, 4), 'letter-spacing="2"');
      s += pad(118, 236, { gap: 62, size: 48, face: 'url(#gSteel)', rim: '#3a3e44', ink: '#1a1e22', ok: '#0a2a0a', clear: '#000' }) + C(180, 516, 6, open ? '#4dff88' : '#5a1a1a') + (open ? glow(180, 516, 24, 'Green', .9) : '');
      return s + drRed(st) + vignette(.9);
    },
    tray(st) {
      let s = R(0, 0, W, H, '#3a3e44') + R(0, 0, W, H, '#000', 'opacity=".3" filter="url(#fGrain)"');
      s += shadow(180, 520, 170, 14, .6) + R(24, 150, 312, 360, '#e8e4dc', 'rx="10"') + R(40, 166, 280, 328, '#b89a58', 'rx="6"') + R(40, 166, 280, 328, '#fff', 'rx="6" opacity=".08"');
      s += R(70, 200, 220, 260, '#f4f0e6') + '<g class="develop">' + drPhoto(70, 200, 220, 260) + '</g>' + R(70, 200, 220, 260, 'none', 'stroke="#fff" stroke-opacity=".5" stroke-width="1.5"');
      s += [[100, 180], [260, 480], [60, 470]].map(([x, y]) => E(x, y, 24, 5, 'none', 'stroke="#fff" stroke-opacity=".15" stroke-width="1.5"')).join('') + R(150, 490, 60, 20, '#fff', 'rx="3"') + T(180, 500.5, 14, '#000', 'DEV', 'font-weight="800" letter-spacing="2"');
      return s + drRed(st) + vignette(.85);
    },
    bench(st) {
      let s = drRoom();
      // the shelf, and on it the safelight's box
      s += R(20, 254, 124, 8, 'url(#gWoodLt)') + R(20, 261, 124, 3, '#0007') + dkHung(36, 196, 80, 58, 2, .3)
        + R(36, 196, 80, 58, done(st, 'redBulb') ? '#8a6a20' : '#d8a428', 'rx="2"') + R(36, 196, 80, 14, '#1a1408') + T(76, 203, 7, '#ffd84a', 'SAFELIGHT', 'font-weight="700" letter-spacing="1"');
      if (!done(st, 'redBulb')) s += item('redBulb', 76, 230, .9);
      else s += P('M36 196l12-22h56l12 22z', '#b08a24');
      // the darkroom timer on the wall
      s += dkHung(266, 200, 66, 66, 33) + C(299, 233, 33, '#1a1c20') + C(299, 233, 27, '#e8e4dc') + T(299, 220, 6, '#3a3632', 'TIMER', 'font-weight="700" letter-spacing="1"') + Ln(299, 233, 299, 212, '#c8302a', 2) + C(299, 233, 2.4, '#1a1c20');
      // the enlarger: a lamp housing on an arm up its column, bellows, a lens over the easel; the paper on the easel under it
      s += R(0, 410, W, 14, 'url(#gWoodLt)', 'filter="url(#fWood)"') + R(0, 423, W, 3, '#0008') + R(14, 426, 332, 74, '#2a2622') + Ln(180, 432, 180, 494, '#000', 1.6, 'stroke-opacity=".5"');
      s += shadow(190, 412, 76, 5) + R(118, 396, 150, 14, '#3a3e44', 'rx="2"') + R(228, 136, 10, 262, 'url(#gSteel)') + R(196, 170, 40, 12, '#3a3e44')
        + R(158, 150, 64, 56, '#2a2e34', 'rx="6"') + R(162, 154, 56, 10, '#4a4e56', 'rx="3"') + P('M166 206h48l-6 46h-36z', '#1a1c20') + [216, 228, 240].map(y => Ln(170, y, 210, y, '#3a3e44', 1.4)).join('')
        + R(176, 252, 28, 20, '#3a3e44', 'rx="3"') + E(190, 274, 12, 4, '#2a3a5a');
      s += R(132, 366, 112, 34, '#5a5e64', 'rx="2"');
      if (!done(st, 'print')) s += R(140, 370, 96, 26, '#f4f0e6') + R(140, 370, 96, 26, '#000', 'opacity=".04"');
      return s + drRed(st) + vignette();
    },
    door(st) {
      const out = done(st, 'out'), red = done(st, 'bulb');
      let s = drRoom();
      // the note pinned by the door, small: its numbers under bright scribble
      s += dkHung(30, 218, 72, 96, 2, .35) + '<g transform="rotate(-3 66 266)">' + R(30, 218, 72, 96, '#f4f0e6') + drNote(st.L.code, 66, 266, .27, red) + '</g>' + C(66, 222, 2.4, '#c8302a');
      // the safelight lamp by the door: an empty socket, or the red bulb glowing in it
      s += dkHung(276, 128, 32, 18, 3, .3) + R(276, 128, 32, 14, '#3a3e44', 'rx="3"') + R(286, 142, 12, 14, '#8a9098');
      if (red) s += item('redBulb', 292, 172, .85, 180) + glow(292, 166, 70, 'Red', 1);
      // the doorway, its frame thick across the top; the door
      s += R(104, 104, 152, 18, '#2a2622') + R(104, 104, 152, 3, '#4a4640') + R(108, 116, 144, 388, '#14100c');
      if (out) s += drOutside();
      else s += '<g>' + R(116, 124, 128, 380, '#2e2a26') + R(116, 124, 128, 380, '#000', 'filter="url(#fGrain)" opacity=".5"') + R(136, 194, 88, 32, '#fff', 'rx="2"') + T(180, 210.5, 12, '#000', 'KEEP SHUT', 'font-weight="800" letter-spacing="1"')
        + R(132, 396, 96, 92, 'none', 'stroke="#000" stroke-opacity=".5" stroke-width="2"') + shadow(182, 352, 24, 4, .4) + R(160, 322, 40, 52, '#8a9098', 'rx="5"') + C(180, 340, 4.4, '#1a1c20') + P('M177.6 341h4.8l1.6 12h-8z', '#1a1c20') + '</g>';
      return s + drRed(st) + vignette();
    },
    note(st) {
      let s = R(0, 0, W, H, 'url(#gDarkWall)') + R(0, 0, W, H, '#000', 'opacity=".25"');
      s += '<g transform="rotate(-2 180 330)">' + shadow(186, 476, 140, 10, .6) + R(40, 190, 280, 280, '#f4f0e6', 'rx="2"') + R(40, 190, 280, 280, '#000', 'rx="2" filter="url(#fGrain)" opacity=".25"')
        + drNote(st.L.code, 180, 330, 1, done(st, 'bulb')) + '</g>' + C(180, 198, 5, '#c8302a');
      return s + drRed(st) + vignette(.85);
    },
  };

  const ALL = { inn, moonbox: box, lampshop: shop, train, compass: chest, theatre, attic, hive, post, clocks, starbox, lighthouse, observatory, musicbox, darkroom };
  // the picture of a view; a missing view draws a plain dark wall, so a typo never breaks the screen
  function view(L, id, st) {
    const fn = ALL[L.id] && ALL[L.id][id];
    if (!fn) return R(0, 0, W, H, '#111');
    let s = fn({ ...st, L, v: id });
    // a box lets you out through a little door in its face: the piece around the keyhole, cut from the box's own picture,
    // swings open on its left hinge with the key still turned in it, and warm light shows inside
    const o = L.type === 'boxes' && L.steps.find(x => x.id === 'out'), sp = o && Engine.spot(L, o.spot);
    if (sp && sp.view === id && !st.run.done.out && !st.thumb && (o.needs || []).every(n => st.run.done[n])) {
      // the seam of the little door, faint, so it is there before it opens
      const [dx, dy, dw, dh] = exitDoor(L);
      s += R(dx + .75, dy + .75, dw - 1.5, dh - 1.5, 'none', 'stroke="#1a0e04" stroke-opacity=".4" stroke-width="1.5" rx="3"') + Ln(dx + 2, dy + 2, dx + dw - 2, dy + 2, '#fff', 1, 'stroke-opacity=".12"');
    }
    if (sp && sp.view === id && st.run.done.out) {
      const cx = sp.hit[0] + sp.hit[2] / 2, cy = sp.hit[1] + sp.hit[3] / 2, [dx, dy, dw, dh] = exitDoor(L), d = { x: dx, y: dy, w: dw, h: dh };
      s += R(d.x - 2, d.y - 2, d.w + 4, d.h + 4, '#1a0e04', 'rx="3"') + R(d.x, d.y, d.w, d.h, '#2a1606') + glow(cx, cy, 80, 'Warm', 1) + glow(cx, cy, 40, 'Candle', .9);
    }
    return s;
  }
  // the way out of each level, in its own view's units: [x, y, w, h, the side it opens to]. A box's little door is cut
  // just round its lock. The exit uncovers the open way from the side away from that one, as the door swings or slides.
  // [x, y, w, h, how it moves, how far, round top]: swing = the angle it stops at (less than 0: away from you), slide = how far left,
  // lift = the angle a hatch stops at, still showing its top. The door that moves is the shut door's own picture (leaf())
  const EXIT = { inn: [122, 116, 126, 354, 'swing', 64], lampshop: [SHOP_DOOR.x, SHOP_DOOR.y, SHOP_DOOR.w, SHOP_DOOR.h, 'swing', 62], train: [94, 126, 172, 340, 'slide', 122],
    theatre: [112, 132, 136, 338, 'swing', -74], attic: [112, 500, 136, 42, 'lift', 70], post: [116, 128, 128, 372, 'swing', 62], clocks: [116, 124, 128, 380, 'swing', 64],
    lighthouse: [122, 134, 124, 360, 'swing', 66, 62],
    observatory: [116, 124, 128, 380, 'swing', 64],
    darkroom: [116, 124, 128, 380, 'swing', 64],
    // the hive's little door is the dark panel the honey plate slid off, up to the plate's end still showing
    hive: [130, 270, 88, 100, 'swing', 66] };
  function exitDoor(L) {
    if (EXIT[L.id]) return EXIT[L.id];
    const o = L.steps.find(x => x.id === 'out'), h = Engine.spot(L, o.spot).hit;
    return [h[0] - 14, h[1] - 12, h[2] + 28, h[3] + 24, 'swing', 66];
  }
  // the key turned in the shut lock, the moment before the way opens (where the open drawings put it on the leaf)
  const KEYAT = { inn: [226, 335], lampshop: [187.5, 350], train: [239.5, 318], post: [223.5, 328], clocks: [179.5, 358], observatory: [180, 348], darkroom: [180, 348] };
  // a thing hooked on rather than turned in a lock: where it hangs, and its scale (the attic's ring, on the hatch's staple)
  const HOOKAT = { attic: [180, 531, .5] };
  // where the thing that lets you out comes to rest, in the view's units, when it is not a key at its spot: [x, y, size]
  function exitAt(L) { const h = HOOKAT[L.id]; return h ? [h[0], h[1], 48 * h[2]] : null; }
  function exitKey(L) {
    const o = L.steps.find(x => x.id === 'out'); if (!o || !o.item) return '';
    if (o.act) return HOOKAT[L.id] ? item(o.item, ...HOOKAT[L.id]) : '';
    if (KEYAT[L.id]) return keyIn(L, ...KEYAT[L.id]);
    if (L.type !== 'boxes') return '';
    const h = Engine.spot(L, o.spot).hit; return keyIn(L, h[0] + h[2] / 2, h[1] + h[3] / 2);
  }
  // the open way's door: the shut picture of its view (its key turned in its lock), for the app to cut to the doorway and set
  // at its angle over the open picture. The door you see open is the one you saw shut, lock, key, glass and all
  function leaf(L, id, st) {
    const o = L.steps.find(x => x.id === 'out'), sp = o && st.run.done.out && !st.thumb && Engine.spot(L, o.spot);
    if (!sp || sp.view !== id) return '';
    return view(L, id, { ...st, leaf: true, run: { ...st.run, done: { ...st.run.done, out: false } } }) + exitKey(L);
  }
  return { view, ALL, exitDoor, exitKey, exitAt, leaf };
})();
globalThis.Scenes = Scenes;
