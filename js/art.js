// Lilac Lantern: the drawing kit. Builds SVG text only, no DOM.
// Every view is 360 x 640. Materials come from noise filters (wood grain, plaster, cloth, stone) and gradients;
// light is drawn in layers on top: glows blended with "screen", darkness, then a vignette.
const Art = (() => {
  const W = 360, H = 640;
  const f = n => +(+n).toFixed(1);
  const R = (x, y, w, h, fill, ex = '') => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${fill}" ${ex}/>`;
  const P = (d, fill, ex = '') => `<path d="${d}" fill="${fill}" ${ex}/>`;
  const C = (x, y, r, fill, ex = '') => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${fill}" ${ex}/>`;
  const E = (x, y, rx, ry, fill, ex = '') => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="${fill}" ${ex}/>`;
  const L = (x1, y1, x2, y2, st, w = 1, ex = '') => `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="${st}" stroke-width="${w}" stroke-linecap="round" ${ex}/>`;
  // text; ex may set its own font-family or font-weight (an attribute written twice keeps only the first, so the
  // defaults are left out when ex has its own)
  const T = (x, y, s, fill, txt, ex = '') => `<text x="${f(x)}" y="${f(y)}" font-size="${f(s)}" fill="${fill}" text-anchor="middle" dominant-baseline="central"${/font-family=/.test(ex) ? '' : ' font-family="Rubik,system-ui,sans-serif"'}${/font-weight=/.test(ex) ? '' : ' font-weight="700"'} ${ex}>${txt}</text>`;
  const G = (inner, ex = '') => `<g ${ex}>${inner}</g>`;
  const shadow = (x, y, rx, ry, op = .55) => E(x, y, rx, ry, '#000', `opacity="${op}" filter="url(#fSoft)"`);
  const glow = (x, y, r, kind = 'Warm', op = 1) => C(x, y, r, `url(#gGlow${kind})`, `opacity="${op}" style="mix-blend-mode:screen" pointer-events="none"`);
  const vignette = (op = 1) => R(0, 0, W, H, 'url(#gVig)', `opacity="${op}" pointer-events="none"`);
  const grain = (x, y, w, h) => R(x, y, w, h, '#000', 'filter="url(#fGrain)" pointer-events="none"');
  // floorboards running toward a vanishing point
  function boards(y0, y1, vx, vy, step = 34, col = '#1a0d06', op = .55) {
    let s = '';
    for (let x = -500; x <= 860; x += step) s += L(x, y0, vx + (x - vx) * (y1 - vy) / (y0 - vy), y1, col, 1.2, `stroke-opacity="${op}"`);
    return s;
  }
  // a room wall, 360 x 640: beamed ceiling, papered wall, skirting, boards running away toward the middle
  function room({ wall = 'url(#gWallInn)', paper = 'url(#pPaper)', floorY = 470, beams = true } = {}) {
    let s = R(0, 0, W, 86, 'url(#gCeil)');
    if (beams) for (const x of [-20, 120, 260]) s += P(`M${x} 0h44l-6 86h-32z`, 'url(#gWoodDk)', 'filter="url(#fWood)"');
    s += R(0, 80, W, 10, '#5a4038') + R(0, 89, W, 3, '#0006')
      + R(0, 92, W, floorY - 92, wall) + (paper ? R(0, 92, W, floorY - 92, paper) : '') + grain(0, 92, W, floorY - 92)
      + R(0, 92, W, 60, '#000', 'opacity=".25"')
      + `<g clip-path="url(#cFloor${floorY})">` + R(0, floorY, W, H - floorY, 'url(#gFloor)', 'filter="url(#fWood)"') + boards(floorY, H, 180, 250) + R(0, floorY, W, 50, '#000', 'opacity=".35"') + '</g>'
      + R(0, floorY - 16, W, 18, '#3e2a22') + R(0, floorY - 16, W, 2.5, '#6a5046') + R(0, floorY + 1, W, 3, '#0006');
    return s;
  }

  // ---------- items, drawn in a 0..48 box ----------
  const metal = id => `<linearGradient id="${id}" x2="0" y2="1"><stop offset="0" stop-color="#eef2f6"/><stop offset=".45" stop-color="#8a929c"/><stop offset="1" stop-color="#2a3038"/></linearGradient>`;
  const keyShape = (col, dark) => `<circle cx="14" cy="24" r="7" fill="none" stroke="${col}" stroke-width="3.6"/><rect x="20" y="22.2" width="20" height="3.6" rx="1.2" fill="${col}"/><rect x="33" y="25" width="3" height="5" fill="${col}"/><rect x="37.5" y="25" width="2.6" height="4" fill="${col}"/><circle cx="14" cy="24" r="7" fill="none" stroke="${dark}" stroke-width=".8" opacity=".6"/>`;
  const flame = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><circle r="9" fill="url(#gGlowCandle)"/><path d="M0 -8c3.4 4 4 7 0 10c-4-3-3.4-6 0-10z" fill="#ffd36a"/><path d="M0 -4c1.4 2 1.6 3.6 0 5c-1.6-1.4-1.4-3 0-5z" fill="#fff6d0"/></g>`;
  // a carrying lantern: ring, cap, glass chimney with the wick in it, and a glass fount below that shows the oil:
  // clear and empty, or full and amber. lit: a flame and its glow. wick false: an empty burner, no wick
  const lanternIcon = (tank, lit, wick = true) => `<path d="M19.5 8.5a4.5 4.5 0 0 1 9 0" fill="none" stroke="#3a2a18" stroke-width="2.2"/>`
    + (lit ? `<circle cx="24" cy="22" r="17" fill="url(#gGlowCandle)"/>` : '')
    + `<path d="M15 13.5h18l-4-5H19z" fill="#5a4630"/>`
    + (wick ? `<rect x="17" y="13.5" width="14" height="15" rx="2" fill="${lit ? '#ffe9a8' : '#cfe0ea'}" opacity="${lit ? .62 : .3}"/>` : `<rect x="17" y="13.5" width="14" height="15" rx="2" fill="#4a5662" opacity=".55"/>`)   // no wick: clear smoky glass, so the empty burner shows
    
    + (wick ? `<rect x="22.6" y="23" width="2.8" height="5.5" fill="${lit ? '#3a2a18' : '#efe6d0'}"/>` : `<path d="M20.5 28h7" stroke="#8a7050" stroke-width="1.8"/><circle cx="24" cy="26.6" r="1.3" fill="#0a0806"/>`)
    + (lit ? flame(24, 19.6, .95) : '')
    + `<path d="M19.2 15.5v11" stroke="#fff" stroke-width="1" opacity=".45"/><path d="M17 13.5v15M31 13.5v15" stroke="#5a4630" stroke-width="2"/><rect x="15.5" y="28.5" width="17" height="3" rx="1" fill="#5a4630"/>`
    + `<ellipse cx="24" cy="37" rx="10.5" ry="6" fill="${tank ? '#e39a26' : '#25303a'}"/>`
    + (tank ? `<path d="M14.6 35.4h18.8" stroke="#ffd27a" stroke-width="1.4"/><ellipse cx="24" cy="39.4" rx="8" ry="2.6" fill="#b86a12"/>` : `<ellipse cx="24" cy="37" rx="10.5" ry="6" fill="#cfe0ea" opacity=".12"/>`)
    + `<ellipse cx="24" cy="37" rx="10.5" ry="6" fill="none" stroke="#5a4630" stroke-width="2"/><path d="M17.5 34.6c2-1.6 4-2 6-2" stroke="#fff" stroke-width="1.2" fill="none" opacity="${tank ? .7 : .5}"/><rect x="15" y="42" width="18" height="3" rx="1.2" fill="#5a4630"/>`;
  // a crumpled cloth: a lumpy outline, folds in shadow with light along them, a corner hanging loose, paint smeared on it.
  // wet: darker, a wet sheen, drips
  const ragIcon = wet => { const [c, d, l] = wet ? ['#9a8a68', '#5e5034', '#b8aa88'] : ['#c8b48a', '#8a7650', '#ecdcb6'];
    return '<path d="M9 30C7 22 13 15 20 16C23 10 31 9 35 14C41 13 44 20 40 25C44 30 40 37 34 36C31 41 23 42 19 38C13 40 8 36 9 30z" fill="' + c + '"/>'
      + '<path d="M33 35C37 38 40 41 38.6 45C35 43.6 31.4 41.6 29 38.4z" fill="' + d + '"/>'
      + '<path d="M14 25C19 22 23 28 30 24M19 33C24 29 29 33 35 28M25 15C24 20 28 23 34 21" fill="none" stroke="' + d + '" stroke-width="2.4" stroke-linecap="round"/>'
      + '<path d="M14 23.4C19 20.4 23 26.4 30 22.4M19 31.4C24 27.4 29 31.4 35 26.4" fill="none" stroke="' + l + '" stroke-width="1.2" stroke-linecap="round"/>'
      + '<path d="M26 30c3-1.6 6-1 8 1" fill="none" stroke="#3a6ad8" stroke-width="3" stroke-linecap="round" opacity=".75"/><path d="M13 29c2-2 4.4-2.2 6.4-1" fill="none" stroke="#d83a2a" stroke-width="2.6" stroke-linecap="round" opacity=".75"/><circle cx="31" cy="17.6" r="1.8" fill="#e6b030" opacity=".85"/>'
      + (wet ? '<path d="M16 20C20 18 24 19 27 18" fill="none" stroke="#dff0ff" stroke-width="1.4" stroke-linecap="round" opacity=".6"/><path d="M18 41c0 3 2 5 2 5s2-2 2-5-2-4-2-4-2 1-2 4zM28 41c0 2 1.4 3.6 1.4 3.6s1.4-1.6 1.4-3.6-1.4-3-1.4-3-1.4 1-1.4 3z" fill="#efe4b0" opacity=".85" stroke="#a89a6a" stroke-width=".6"/>' : ''); };
  // a five-pointed star head, gold; short: one point left off (a gap where it goes)
  const starPath = (cx, cy, r1, r2, n, short) => { let d = ''; for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n, r = i % 2 ? r2 : (short && i === 0 ? r2 : r1); d += (i ? 'L' : 'M') + f(cx + r * Math.cos(a)) + ' ' + f(cy + r * Math.sin(a)); } return '<path d="' + d + 'z" fill="url(#gGold)" stroke="#6a4a10" stroke-width="1"/>'; };
  // the pricked card's even grid of pricks, every one drawn alike (the ones that go right through look the same): cols x rows from x0 y0, gap apart, rows 1.18 gaps apart (E.pinGrid's shape)
  const pinCard = (cols, rows, x0, y0, gap, side) => { let s = ''; for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) {
    const x = x0 + (side ? r * 1.18 : c) * gap, y = y0 + (side ? c : r * 1.18) * gap; s += `<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="${(gap * .32).toFixed(2)}" fill="#7a6440" class="prick"/>`; } return s; };
  const ICON = {
    poker: () => `<g transform="rotate(-40 24 24)"><rect x="4" y="22.4" width="34" height="3.2" rx="1.6" fill="#3a3e44"/><path d="M38 24c5 0 6 6 1 7" fill="none" stroke="#3a3e44" stroke-width="3" stroke-linecap="round"/><rect x="2" y="20" width="10" height="8" rx="3" fill="#b68a3a"/><path d="M6 24h28" stroke="#9aa4ae" stroke-width=".8" opacity=".7"/></g>`,
    matches: () => `<g transform="rotate(-18 24 24)"><rect x="8" y="16" width="32" height="18" rx="2" fill="#c8402a"/><rect x="8" y="16" width="32" height="5" fill="#f2d24a"/><rect x="26" y="9" width="2.6" height="14" fill="#e8d0a0"/><ellipse cx="27.3" cy="9" rx="2.4" ry="3" fill="#a0201a"/><rect x="11" y="29" width="26" height="3" fill="#5a2a1a" opacity=".6"/></g>`,
    stub: () => `<ellipse cx="24" cy="40" rx="13" ry="4" fill="#8a7a5a"/><rect x="17" y="22" width="14" height="18" rx="2" fill="#f2e8d0"/><path d="M17 26c3 2 5-1 7 1s4 1 7-1" fill="none" stroke="#d8c8a8" stroke-width="2"/><path d="M24 22v-6.4" stroke="#e8dcc0" stroke-opacity=".55" stroke-width="3.4" stroke-linecap="round"/><path d="M24 22v-6" stroke="#2a2018" stroke-width="1.8" stroke-linecap="round"/>`,
    candle: () => `<ellipse cx="24" cy="42" rx="13" ry="4" fill="#8a7a5a"/><rect x="17" y="24" width="14" height="18" rx="2" fill="#f2e8d0"/><path d="M17 28c3 2 5-1 7 1s4 1 7-1" fill="none" stroke="#d8c8a8" stroke-width="2"/><path d="M24 24v-4" stroke="#2a2018" stroke-width="1.4"/>` + flame(24, 15, 1.1),
    winder: () => `<g transform="rotate(-30 24 24)"><path d="M24 19C20 9 7 7 7 14s12 8 17 6c5 2 17 1 17-6s-13-5-17 5z" fill="url(#gGold)"/><path d="M24 19C20 9 7 7 7 14s12 8 17 6c5 2 17 1 17-6s-13-5-17 5z" fill="none" stroke="#8a6420" stroke-width="1"/><circle cx="12.5" cy="14" r="2" fill="#8a6420"/><circle cx="35.5" cy="14" r="2" fill="#8a6420"/><rect x="21.2" y="19" width="5.6" height="20" rx="1.4" fill="#c99a3e"/><rect x="22.2" y="20" width="1.4" height="17" fill="#ffe9a8" opacity=".6"/><rect x="20.4" y="37" width="7.2" height="5" rx="1" fill="#8a6420"/><rect x="22.6" y="38.4" width="2.8" height="2.4" fill="#2a1a06"/></g>`,
    doorKey: () => `<g transform="rotate(25 24 24)">${keyShape('#8a8478', '#2a2620')}</g>`,
    pin: () => `<path d="M10 38L38 10" stroke="#d6a94a" stroke-width="2.4" stroke-linecap="round"/><circle cx="38" cy="10" r="4" fill="#e8c86a"/><circle cx="37" cy="9" r="1.4" fill="#fff" opacity=".6"/>`,
    lens: () => `<circle cx="24" cy="24" r="16" fill="#1e3a8a"/><circle cx="24" cy="24" r="16" fill="url(#gGlass)"/><circle cx="24" cy="24" r="16" fill="none" stroke="#c99a3e" stroke-width="2.5"/><path d="M17 15a11 11 0 0 1 9-4" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".7"/>`,   // plain blue glass, as in the drawer and once fitted
    shaft: () => `<g transform="rotate(-30 24 24)"><rect x="12" y="22" width="28" height="4" rx="1.2" fill="#d6a94a"/><rect x="31" y="25" width="3" height="6" fill="#d6a94a"/><rect x="36" y="25" width="3" height="4.5" fill="#d6a94a"/><rect x="5" y="22.6" width="8" height="2.8" fill="#9a7a3a"/><path d="M6.5 22v4M8.5 22v4M10.5 22v4" stroke="#5a3e10" stroke-width=".9"/><path d="M14 23h22" stroke="#fff" stroke-width=".7" opacity=".5"/></g>`,
    bow: () => `<path d="M28 7A17 17 0 1 0 28 41A21 21 0 0 1 28 7z" fill="url(#gGold)" stroke="#6a4a10" stroke-width="1.2"/><path d="M14 16a13 13 0 0 0 0 16" fill="none" stroke="#fff" stroke-width="1.4" opacity=".55"/><rect x="19" y="20.5" width="14" height="7" rx="1.4" fill="#b68a3a" stroke="#6a4a10" stroke-width="1"/><circle cx="33" cy="24" r="2" fill="#3a2a10"/>`,
    moonKey: () => `<g transform="rotate(-30 24 24)"><path d="M15 11A13 13 0 1 0 15 37A16 16 0 0 1 15 11z" fill="url(#gGold)" stroke="#6a4a10" stroke-width="1"/><path d="M5 18a10 10 0 0 0 0 12" fill="none" stroke="#fff" stroke-width="1.2" opacity=".5"/><rect x="9" y="22" width="33" height="4" rx="1.2" fill="#d6a94a"/><rect x="34" y="25" width="3" height="6" fill="#d6a94a"/><rect x="39" y="25" width="3" height="4.5" fill="#d6a94a"/><path d="M11 23h28" stroke="#fff" stroke-width=".7" opacity=".5"/></g>`,
    oil: () => `<path d="M12 18h22v20c0 2-1 3-3 3H15c-2 0-3-1-3-3z" fill="#2a5a7a"/><rect x="12" y="24" width="22" height="9" fill="#e8c86a"/><path d="M23 25.2c-2 3-3 4.2-3 5.4a3 3 0 0 0 6 0c0-1.2-1-2.4-3-5.4z" fill="#e39a26" stroke="#8a4a10" stroke-width=".8"/><path d="M30 18l6-10h4" fill="none" stroke="#8a9098" stroke-width="3" stroke-linecap="round"/><rect x="16" y="13" width="10" height="5" rx="1" fill="#8a9098"/><path d="M40.6 9.4c-.8 1.4-1.2 2-1.2 2.6a1.2 1.2 0 0 0 2.4 0c0-.6-.4-1.2-1.2-2.6z" fill="#e39a26"/>`,
    lantern: () => lanternIcon(false, false),
    filled: () => lanternIcon(true, false),
    lamp: () => lanternIcon(true, true),
    tags: () => [[4, 10, -10, '2'], [15, 6, 6, '6'], [26, 10, -4, '0'], [36, 7, 9, '4']].map(([x, y, a, d]) => `<g transform="rotate(${a} ${x + 5} ${y + 14})"><path d="M${x} ${y + 6}l5-5 5 5v20H${x}z" fill="#efe2c4"/><circle cx="${x + 5}" cy="${y + 6}" r="1.4" fill="#6a5a40"/><text x="${x + 5}" y="${y + 17}" font-size="10" text-anchor="middle" dominant-baseline="central" font-family="Georgia,serif" font-style="italic" fill="#5e5868">${d}</text></g>`).join(''),
    shopKey: () => `<g transform="rotate(-25 24 24)">${keyShape('#e0b04a', '#6a4a10')}</g><path d="M8 30l-2 12 9-3z" fill="#c8402a"/>`,
    // the night train
    ticket: () => '<g transform="rotate(-10 24 24)"><path d="M6 14h36v6a4 4 0 0 0 0 8v6H6v-6a4 4 0 0 0 0-8z" fill="#efe2c4"/><path d="M14 14v20" stroke="#b8a888" stroke-dasharray="2 2"/><rect x="18" y="18" width="18" height="3" fill="#8a3a2a"/><rect x="18" y="24" width="14" height="2" fill="#6a5a40"/><rect x="18" y="28" width="10" height="2" fill="#6a5a40"/></g>',
    bit: () => '<g transform="rotate(-35 24 24)"><rect x="10" y="22" width="22" height="4" rx="1" fill="url(#gSteel)"/><path d="M32 21l8 3-8 3z" fill="#9aa4ae"/><rect x="8" y="21" width="5" height="6" rx="1" fill="#5a6068"/></g>',
    handle: () => '<g transform="rotate(-35 24 24)"><rect x="6" y="17" width="26" height="14" rx="6" fill="#c8402a"/><path d="M10 20h20M10 24h20M10 28h20" stroke="#8a2418" stroke-width="1.4"/><rect x="32" y="21" width="8" height="6" rx="1" fill="#5a6068"/><circle cx="36" cy="24" r="1.6" fill="#1a1a1a"/></g>',
    driver: () => '<g transform="rotate(-35 24 24)"><rect x="2" y="18" width="20" height="12" rx="5" fill="#c8402a"/><path d="M5 21h14M5 24h14M5 27h14" stroke="#8a2418" stroke-width="1.2"/><rect x="22" y="22" width="18" height="4" rx="1" fill="#9aa4ae"/><path d="M40 21l6 3-6 3z" fill="#9aa4ae"/></g>',
    cupKey: () => '<g transform="rotate(-20 24 24)"><circle cx="15" cy="24" r="6" fill="none" stroke="#c9b26a" stroke-width="3"/><rect x="20" y="22.5" width="16" height="3" rx="1" fill="#c9b26a"/><rect x="31" y="25" width="2.6" height="4" fill="#c9b26a"/></g>',
    squareKey: () => '<g transform="rotate(-25 24 24)"><rect x="6" y="16" width="16" height="16" rx="3" fill="url(#gSteel)"/><circle cx="14" cy="24" r="3.4" fill="#1a1e22"/><rect x="22" y="21" width="16" height="6" fill="#8a929c"/><rect x="36" y="19" width="8" height="10" rx="1" fill="#6a727c"/><rect x="38.5" y="21.5" width="3" height="5" fill="#2a3038"/></g>',
    // the compass box
    coin: () => '<circle cx="24" cy="24" r="14" fill="url(#gGold)"/><circle cx="24" cy="24" r="11" fill="none" stroke="#8a6420" stroke-width="1.2"/><text x="24" y="29.5" text-anchor="middle" font-family="Georgia,serif" font-size="15" font-weight="700" fill="#8a6420">1</text><path d="M17 15a10 10 0 0 1 8-4" stroke="#fff" stroke-width="1.6" fill="none" opacity=".6"/>',
    spyglass: () => '<g transform="rotate(-30 24 24)"><rect x="4" y="19" width="14" height="10" rx="2" fill="url(#gGold)"/><rect x="17" y="20.5" width="12" height="7" fill="#8a5a2a"/><rect x="28" y="21.5" width="14" height="5" rx="1" fill="url(#gGold)"/><rect x="16" y="18.5" width="3" height="11" fill="#6a4a10"/><rect x="27" y="20" width="2.4" height="8" fill="#6a4a10"/><ellipse cx="4.5" cy="24" rx="1.6" ry="5" fill="#9ad0ff" opacity=".8"/></g>',
    corkscrew: () => '<rect x="10" y="8" width="28" height="7" rx="3.5" fill="#6a3a1a"/><rect x="22" y="15" width="4" height="6" fill="#9aa4ae"/><path d="M24 21c-6 1-6 4 0 5s6 4 0 5-6 4 0 5 4 3 0 4" fill="none" stroke="#9aa4ae" stroke-width="2.4" stroke-linecap="round"/>',
    bottle: () => '<g transform="rotate(-25 24 24)"><path d="M18 18h12v20c0 3-2 5-6 5s-6-2-6-5z" fill="#2a6a4a" opacity=".85"/><rect x="21" y="8" width="6" height="11" fill="#2a6a4a" opacity=".85"/><rect x="20.5" y="4" width="7" height="6" rx="1" fill="#c89a6a"/><rect x="21" y="26" width="6" height="12" rx="1" fill="#efe2c4" opacity=".8"/><path d="M20 20v14" stroke="#fff" stroke-width="1.4" opacity=".45"/></g>',
    chestKey: () => '<g transform="rotate(-30 24 24)"><path d="M12 14v18M7 19h10M5 28c2 5 12 5 14 0" fill="none" stroke="url(#gGold)" stroke-width="3" stroke-linecap="round"/><circle cx="12" cy="12" r="3" fill="none" stroke="#e0b04a" stroke-width="2"/><rect x="18" y="22.5" width="22" height="3.4" rx="1" fill="#e0b04a"/><rect x="33" y="25" width="3" height="5" fill="#e0b04a"/><rect x="37.5" y="25" width="2.6" height="4" fill="#e0b04a"/></g>',
    // the little theatre
    torch: () => '<g transform="rotate(-30 24 24)"><rect x="6" y="18" width="24" height="12" rx="3" fill="#3a4048"/><path d="M30 16h8l4-3v22l-4-3h-8z" fill="#5a6068"/><ellipse cx="42" cy="24" rx="1.8" ry="10" fill="#4a5058"/><rect x="14" y="16" width="5" height="3" rx="1" fill="#c8402a"/></g>',
    battery: () => '<g transform="rotate(-30 24 24)"><rect x="8" y="16" width="30" height="16" rx="3" fill="#2a2e34"/><rect x="8" y="16" width="12" height="16" rx="3" fill="#d6a94a"/><rect x="38" y="20" width="4" height="8" rx="1" fill="#9aa4ae"/><path d="M28 22v4M26 24h4" stroke="#efe6d0" stroke-width="1.6"/></g>',
    lit: () => '<path d="M28 6L46 0v48L28 42z" fill="url(#gGlowWhite)" opacity=".9"/><g transform="rotate(-30 24 24)"><rect x="4" y="18" width="24" height="12" rx="3" fill="#3a4048"/><path d="M28 16h8l4-3v22l-4-3h-8z" fill="#5a6068"/><ellipse cx="40" cy="24" rx="2" ry="10" fill="#fffbe6"/><rect x="12" y="16" width="5" height="3" rx="1" fill="#4dbb5a"/></g>',
    scissors: () => '<g transform="rotate(-20 24 24)"><circle cx="11" cy="17" r="6" fill="none" stroke="#c8402a" stroke-width="3"/><circle cx="11" cy="31" r="6" fill="none" stroke="#c8402a" stroke-width="3"/><path d="M16 20l26 10M16 28l26-10" stroke="#9aa4ae" stroke-width="3" stroke-linecap="round"/><circle cx="26" cy="24" r="1.8" fill="#3a3e44"/></g>',
    boardKey: () => '<g transform="rotate(20 24 24)"><rect x="6" y="18" width="13" height="12" rx="4" fill="#8a8478"/><circle cx="12.5" cy="24" r="2.4" fill="#2a2620"/><rect x="19" y="22.5" width="20" height="3" rx="1" fill="#8a8478"/><rect x="33" y="25" width="2.6" height="4.4" fill="#8a8478"/><rect x="36.8" y="25" width="2.4" height="3.4" fill="#8a8478"/></g>',
    fuse: () => `<g transform="rotate(-30 24 24)"><rect x="12" y="18" width="24" height="12" rx="3" fill="#bfe3ff" opacity=".6"/><rect x="8" y="17" width="7" height="14" rx="1.5" fill="#c0c6cc"/><rect x="33" y="17" width="7" height="14" rx="1.5" fill="#c0c6cc"/><path d="M15 24h18" stroke="#c46a3a" stroke-width="1.2"/></g>`,
    // the painter's attic
    rag: () => ragIcon(false),
    turps: () => '<rect x="12" y="14" width="24" height="28" rx="3" fill="url(#gSteel)"/><rect x="12" y="22" width="24" height="12" fill="#c8402a"/><path d="M16 28h16" stroke="#f4e8c8" stroke-width="2"/><rect x="18" y="8" width="12" height="7" rx="2" fill="#5a626c"/><path d="M14 16h20" stroke="#fff" stroke-width="1" opacity=".5"/>',
    wetRag: () => ragIcon(true),
    knife: () => '<g transform="rotate(-35 24 24)"><rect x="4" y="21" width="16" height="6" rx="3" fill="#7a4a2a"/><rect x="19" y="22.5" width="6" height="3" fill="#9aa4ae"/><path d="M25 21h14c4 0 6 2 6 3s-2 3-6 3H25z" fill="url(#gSteel)"/><path d="M27 23h12" stroke="#fff" stroke-width=".8" opacity=".6"/></g>',
    ring: () => '<ellipse cx="24" cy="26" rx="15" ry="13" fill="none" stroke="#2a2e34" stroke-width="6"/><ellipse cx="24" cy="26" rx="15" ry="13" fill="none" stroke="#5a626c" stroke-width="3"/><path d="M12 21a14 12 0 0 1 12-7.5" fill="none" stroke="#aab4be" stroke-width="1.6" stroke-linecap="round"/><path d="M24 38v4.5a3.4 3.4 0 0 0 6.8 0v-1.6" fill="none" stroke="#3a3e44" stroke-width="2.6" stroke-linecap="round"/>',   // its hook
    // the beehive box
    needle: () => '<path d="M10 40L38 8" stroke="#c8ccd0" stroke-width="2" stroke-linecap="round"/><ellipse cx="35.5" cy="11" rx="1.2" ry="3" transform="rotate(40 35.5 11)" fill="none" stroke="#5a626c" stroke-width="1"/><path d="M36 12c6 6 2 14-4 16" stroke="#d83a2a" stroke-width="1.4" fill="none"/>',
    stem: () => '<g transform="rotate(-30 24 24)"><rect x="8" y="22" width="32" height="4" rx="1.4" fill="#e0b04a"/><circle cx="8" cy="24" r="3" fill="#b68a3a"/><circle cx="40" cy="24" r="2.4" fill="#b68a3a"/><path d="M10 23h28" stroke="#fff" stroke-width=".7" opacity=".5"/></g>',
    keyBit: () => '<g transform="rotate(-20 24 24)"><rect x="8" y="19" width="14" height="6" rx="1.6" fill="#b68a3a" stroke="#6a4a10" stroke-width="1"/><circle cx="9.5" cy="22" r="1.6" fill="#3a2a10"/><path d="M22 19h18v6h-2v8h-5v-4h-3v6h-5v-6h-3z" fill="#e0b04a" stroke="#6a4a10" stroke-width="1"/><path d="M23 20.4h16" stroke="#fff" stroke-width=".8" opacity=".55"/></g>',
    blade: () => '<g transform="rotate(-30 24 24)"><rect x="6" y="22" width="34" height="4" rx="1.4" fill="#e0b04a"/><circle cx="6" cy="24" r="3" fill="#b68a3a"/><rect x="28" y="25" width="3" height="7" fill="#e0b04a"/><rect x="33" y="25" width="3" height="5" fill="#e0b04a"/><rect x="38" y="25" width="2.6" height="8" fill="#e0b04a"/></g>',
    beeHead: () => '<ellipse cx="24" cy="26" rx="11" ry="13" fill="url(#gGold)"/><path d="M14 22h20M13 28h22M15 34h18" stroke="#3a2410" stroke-width="2.6"/><ellipse cx="15" cy="13" rx="7" ry="5" fill="#f4ecd0" opacity=".75" transform="rotate(-25 15 13)"/><ellipse cx="33" cy="13" rx="7" ry="5" fill="#f4ecd0" opacity=".75" transform="rotate(25 33 13)"/><circle cx="24" cy="40" r="2.6" fill="#6a4a10"/>',
    hiveKey: () => '<g transform="rotate(-30 24 24)"><ellipse cx="11" cy="24" rx="7" ry="8" fill="url(#gGold)"/><path d="M5 21h12M5 27h12" stroke="#3a2410" stroke-width="2"/><ellipse cx="6" cy="15" rx="4.5" ry="3" fill="#f4ecd0" opacity=".75" transform="rotate(-25 6 15)"/><ellipse cx="15" cy="15" rx="4.5" ry="3" fill="#f4ecd0" opacity=".75" transform="rotate(25 15 15)"/><rect x="18" y="22" width="24" height="4" rx="1.2" fill="#e0b04a"/><rect x="32" y="25" width="3" height="6" fill="#e0b04a"/><rect x="37" y="25" width="3" height="4.5" fill="#e0b04a"/></g>',
    // the night post office
    lighter: () => '<rect x="15" y="18" width="18" height="24" rx="3" fill="#2a6ad8"/><rect x="15" y="18" width="18" height="6" rx="2" fill="url(#gSteel)"/><circle cx="20" cy="15" r="3" fill="#5a626c"/><rect x="25" y="12" width="6" height="7" rx="1" fill="#8a929c"/><path d="M28 10c2 2 2 3.6 0 5-2-1.4-2-3 0-5z" fill="#ffd36a"/><path d="M18 26v12" stroke="#fff" stroke-width="1.4" opacity=".35"/>',
    deadLamp: () => '<rect x="10" y="16" width="22" height="18" rx="5" fill="#c8302a"/><ellipse cx="32" cy="25" rx="6" ry="10" fill="#3a3e44"/><ellipse cx="33" cy="25" rx="4" ry="8" fill="#6a727c"/><rect x="16" y="34" width="6" height="8" fill="#3a3e44"/><path d="M13 20h14" stroke="#fff" stroke-width="1.4" opacity=".35"/>',
    bikeLamp: () => '<path d="M34 14L48 6v38l-14-8z" fill="url(#gGlowWhite)" opacity=".9"/><rect x="8" y="16" width="22" height="18" rx="5" fill="#c8302a"/><ellipse cx="30" cy="25" rx="6" ry="10" fill="#3a3e44"/><ellipse cx="31" cy="25" rx="4" ry="8" fill="#fffbe6"/><rect x="14" y="34" width="6" height="8" fill="#3a3e44"/>',
    drawerKey: () => `<g transform="rotate(-20 24 24)">${keyShape('#d6a94a', '#6a4a10')}</g>`,
    uv: () => '<path d="M30 14L46 6v36l-16-8z" fill="#b48cff" opacity=".45"/><rect x="6" y="17" width="24" height="16" rx="4" fill="#2a2e34"/><rect x="26" y="14" width="6" height="22" rx="2" fill="#4a4e56"/><rect x="28" y="16" width="3" height="18" rx="1" fill="#c8a8ff"/><rect x="11" y="21" width="9" height="3" rx="1" fill="#8a6aff"/>',
    yardKey: () => `<g transform="rotate(-25 24 24)">${keyShape('#5a5e62', '#1a1c1e')}</g><g transform="rotate(-12 13 35)"><rect x="5" y="30" width="16" height="10" rx="2" fill="#efe2c4"/><text x="13" y="35.4" font-size="5.2" text-anchor="middle" dominant-baseline="central" font-family="Rubik,system-ui,sans-serif" font-weight="700" fill="#3a3040">YARD</text></g>`,   // its tag says YARD, as you are told
    // the clockmaker's shop
    // a hand magnifying glass: a round glass in a brass rim, a wooden handle (the item's id stays loupe, for saved games)
    loupe: () => '<path d="M29.5 29.5l11 11" stroke="#3a2010" stroke-width="7" stroke-linecap="round"/><path d="M31 31l9 9" stroke="#7a4a24" stroke-width="4" stroke-linecap="round"/><path d="M27 27l4 4" stroke="#c99a3e" stroke-width="6.5" stroke-linecap="butt"/><circle cx="19" cy="19" r="13" fill="#bfe0f2" opacity=".55"/><circle cx="19" cy="19" r="13" fill="url(#gGlass)"/><path d="M11.5 16a8.5 8.5 0 0 1 6.5-6.4" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".85"/><circle cx="19" cy="19" r="13" fill="none" stroke="#5a3e10" stroke-width="5"/><circle cx="19" cy="19" r="13" fill="none" stroke="#e0b450" stroke-width="3"/>',
    oilcan: () => '<path d="M30 30L44 12" stroke="#8a929c" stroke-width="3" stroke-linecap="round"/><path d="M10 40h24l-3-15H13z" fill="url(#gSteel)"/><path d="M13 25c2-7 16-7 18 0z" fill="#8a929c"/><rect x="20" y="15" width="4" height="4" rx="1" fill="#5a626c"/><rect x="10" y="38" width="24" height="3" rx="1" fill="#3a3e44"/><path d="M10 29c-5 0-5 8 0 8" stroke="#5a626c" stroke-width="2.4" fill="none"/><path d="M14 30h18" stroke="#c8402a" stroke-width="3"/>',
    pendulum: () => '<g transform="rotate(-18 24 24)"><rect x="20" y="2" width="8" height="5" rx="1.4" fill="#8a6420"/><rect x="22.6" y="6" width="2.8" height="26" fill="url(#gGold)"/><circle cx="24" cy="37" r="9" fill="url(#gGold)"/><circle cx="24" cy="37" r="9" fill="none" stroke="#6a4a10" stroke-width="1.2"/><circle cx="21" cy="34" r="2.4" fill="#fff" opacity=".5"/></g>',
    windKey: () => '<g transform="rotate(-30 24 24)"><path d="M4 15c0-5 8-5 12 0v18c-4 5-12 5-12 0z" fill="url(#gGold)"/><path d="M4 15c0-5 8-5 12 0v18c-4 5-12 5-12 0z" fill="none" stroke="#6a4a10" stroke-width="1"/><circle cx="10" cy="24" r="2.6" fill="#6a4a10"/><rect x="16" y="22" width="22" height="4" rx="1.2" fill="#c99a3e"/><rect x="36" y="19.5" width="8" height="9" rx="1.4" fill="#8a6420"/><rect x="38.6" y="22" width="2.8" height="4" fill="#2a1a04"/></g>',
    // the star box
    cloth: () => '<path d="M8 18c6-6 14 0 20-4s12-2 12 4l-2 18c-6 6-12 0-20 4S6 40 8 34z" fill="#5a7ac8"/><path d="M12 22c6 2 12-2 18 0M11 30c7 2 14-2 20 0" stroke="#3a5aa8" stroke-width="1.6" fill="none"/><path d="M28 14c4 6 2 16 10 22" stroke="#7a9ae8" stroke-width="1.4" fill="none" opacity=".7"/>',
    tip: () => '<path d="M24 7l11 29H13z" fill="url(#gGold)"/><path d="M24 7l11 29H13z" fill="none" stroke="#6a4a10" stroke-width="1.2"/><rect x="20.5" y="36" width="7" height="6" rx="1" fill="#b68a3a"/><path d="M23 12l-6 20" stroke="#fff" stroke-width="1.2" opacity=".5"/>',   // one point of the star, the same shape as the others, with its peg
    body: () => '<g transform="rotate(-30 24 24)">' + starPath(13, 24, 11, 4.6, 5, 1) + '<rect x="9.6" y="12.6" width="6.8" height="7.4" rx="1.2" fill="url(#gGold)" stroke="#6a4a10" stroke-width="1"/><rect x="11.2" y="12.6" width="3.6" height="5.4" fill="#2a1a08"/><rect x="22" y="22" width="20" height="4" rx="1.2" fill="#e0b04a"/><rect x="34" y="25" width="3" height="6" fill="#e0b04a"/><rect x="38.5" y="25" width="2.6" height="4" fill="#e0b04a"/></g>',
    starKey: () => '<g transform="rotate(-30 24 24)">' + starPath(13, 24, 11, 4.6, 5, 0) + '<path d="M10.3 20.3H15.7" stroke="#4a300a" stroke-width="1.6" stroke-linecap="round"/>' + '<rect x="22" y="22" width="20" height="4" rx="1.2" fill="#e0b04a"/><rect x="34" y="25" width="3" height="6" fill="#e0b04a"/><rect x="38.5" y="25" width="2.6" height="4" fill="#e0b04a"/></g>',
    // the lighthouse
    lampBody: () => lanternIcon(true, false, false),
    wick: () => '<ellipse cx="24" cy="36" rx="15" ry="6" fill="#5a626c"/><rect x="9" y="24" width="30" height="12" fill="url(#gSteel)"/><ellipse cx="24" cy="24" rx="15" ry="6" fill="#3a3e44"/><ellipse cx="24" cy="24" rx="11" ry="4" fill="#efe6d0"/><ellipse cx="24" cy="24" rx="7" ry="2.6" fill="none" stroke="#c8bca0" stroke-width="1.4"/><path d="M30 22c6-6 8-12 4-16" stroke="#efe6d0" stroke-width="3" fill="none" stroke-linecap="round"/>',
    stencil: () => '<g transform="rotate(-8 24 24)"><rect x="6" y="12" width="36" height="24" rx="2" fill="#d8c8a0"/><rect x="6" y="12" width="36" height="24" rx="2" fill="none" stroke="#8a7650" stroke-width="1.2"/>' + pinCard(Engine.pinGrid('0000').cols, 5, 8.6, 18.8, 1.75) + '</g>',
    projector: () => '<path d="M33 14L48 4v40L33 34z" fill="url(#gGlowWhite)" opacity=".45"/><g transform="translate(-6 0)">' + lanternIcon(true, true) + '</g><g transform="translate(29 13) scale(.5)"><rect x="0" y="0" width="22" height="42" rx="2" fill="#d8c8a0"/><rect x="0" y="0" width="22" height="42" rx="2" fill="none" stroke="#8a7650" stroke-width="1.6"/>' + pinCard(Engine.pinGrid('0000').cols, 5, 4.5, 2.8, 2.1, true) + '</g>',
    // the observatory
    arm: () => '<rect x="4" y="30" width="12" height="12" rx="2" fill="#8a6420"/><rect x="7" y="33" width="6" height="6" fill="#2a1a04"/><path d="M12 36H22L37 13" stroke="#6a4a10" stroke-width="6.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 36H22L37 13" stroke="url(#gGold)" stroke-width="4.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="37" cy="13" r="4.2" fill="#c99a3e" stroke="#6a4a10" stroke-width="1"/><circle cx="37" cy="13" r="1.6" fill="#3a2408"/>',
    grip: () => '<g transform="rotate(-35 24 24)"><rect x="8" y="16" width="26" height="16" rx="8" fill="#7a4a24"/><rect x="11" y="18.5" width="20" height="3.4" rx="1.7" fill="#c08a4a" opacity=".55"/><rect x="34" y="21" width="9" height="6" fill="url(#gGold)"/><path d="M36.5 21v6M39 21v6M41.5 21v6" stroke="#6a4a10" stroke-width=".9"/></g>',
    crank: () => '<rect x="4" y="30" width="12" height="12" rx="2" fill="#8a6420"/><rect x="7" y="33" width="6" height="6" fill="#2a1a04"/><path d="M12 36H22L35 16" stroke="#6a4a10" stroke-width="6.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 36H22L35 16" stroke="url(#gGold)" stroke-width="4.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="29" y="1" width="12" height="18" rx="6" fill="#7a4a24"/><rect x="31.4" y="3" width="3.4" height="13" rx="1.7" fill="#c08a4a" opacity=".55"/>',
    knob: () => '<circle cx="24" cy="24" r="16" fill="#6a4a10"/>' + [...Array(20)].map((_, i) => { const a = i * Math.PI / 10; return '<path d="M' + f(24 + 13 * Math.cos(a)) + ' ' + f(24 + 13 * Math.sin(a)) + 'L' + f(24 + 16 * Math.cos(a)) + ' ' + f(24 + 16 * Math.sin(a)) + '" stroke="#e8c86a" stroke-width="1.6"/>'; }).join('') + '<circle cx="24" cy="24" r="12" fill="url(#gGold)"/><circle cx="24" cy="24" r="12" fill="none" stroke="#6a4a10" stroke-width="1"/><circle cx="24" cy="24" r="4" fill="#3a2408"/><path d="M16 19a9 9 0 0 1 7-5" stroke="#fff" stroke-width="1.6" opacity=".5" fill="none" stroke-linecap="round"/>',
    sunKey: () => '<g transform="rotate(-30 24 24)">' + starPath(13, 24, 12, 7.6, 8, 0) + '<circle cx="13" cy="24" r="6" fill="#e8c86a" stroke="#6a4a10" stroke-width="1"/><circle cx="13" cy="24" r="2" fill="#4a300a"/><rect x="23" y="22" width="19" height="4" rx="1.2" fill="#e0b04a"/><rect x="34" y="25" width="3" height="6" fill="#e0b04a"/><rect x="38.5" y="25" width="2.6" height="4" fill="#e0b04a"/></g>',
    // the music box
    mbWings: () => '<path d="M24 24C18 12 6 10 6 18s12 10 18 6c6 4 18 2 18-6S30 12 24 24z" fill="url(#gGold)" stroke="#6a4a10" stroke-width="1.2"/><circle cx="24" cy="23" r="3.6" fill="#3a2408"/><rect x="22.4" y="21.4" width="3.2" height="3.2" fill="#c99a3e"/>',
    mbStem: () => '<g transform="rotate(-35 24 24)"><rect x="6" y="21" width="30" height="6" rx="1.4" fill="url(#gGold)" stroke="#6a4a10" stroke-width="1"/><rect x="36" y="19" width="7" height="10" rx="1" fill="#8a6420"/><rect x="4" y="20" width="5" height="8" fill="#c99a3e"/></g>',
    mbWinder: () => '<g transform="rotate(-35 24 24)"><path d="M14 24C10 13 1 12 1 18s8 8 13 6c5 2 13 0 13-6s-9-5-13 6z" fill="url(#gGold)" stroke="#6a4a10" stroke-width="1.1" transform="rotate(90 14 24)"/><rect x="16" y="21.4" width="24" height="5.2" rx="1.4" fill="url(#gGold)" stroke="#6a4a10" stroke-width="1"/><rect x="39" y="19.5" width="6" height="9" rx="1" fill="#8a6420"/></g>',
    noteKey: () => '<g transform="rotate(-30 24 24)"><ellipse cx="11" cy="28" rx="7" ry="5.4" fill="url(#gGold)" stroke="#6a4a10" stroke-width="1" transform="rotate(-20 11 28)"/><rect x="16" y="9" width="3" height="19" fill="url(#gGold)"/><path d="M19 9c5 2 8 5 7 10" stroke="url(#gGold)" stroke-width="3" fill="none" stroke-linecap="round"/><rect x="17" y="25" width="25" height="4" rx="1.2" fill="#e0b04a"/><rect x="34" y="28" width="3" height="6" fill="#e0b04a"/><rect x="38.5" y="28" width="2.6" height="4" fill="#e0b04a"/></g>',
    // the darkroom
    redBulb: () => '<path d="M24 6c8 0 13 6 13 13 0 5-3 8-5 11v4H16v-4c-2-3-5-6-5-11 0-7 5-13 13-13z" fill="#d8301e"/><path d="M18 12c3-3 7-3 9-2" stroke="#ff9a8a" stroke-width="2.4" fill="none" stroke-linecap="round"/><rect x="16" y="34" width="16" height="9" rx="1.5" fill="url(#gSteel)"/><path d="M16 37h16M16 40h16" stroke="#5a626c" stroke-width="1"/><rect x="21" y="43" width="6" height="3" rx="1" fill="#3a3e44"/>',
    developer: () => '<g transform="rotate(-10 24 24)"><rect x="20" y="4" width="8" height="7" rx="1.4" fill="#2a2420"/><path d="M17 11h14v4c4 2 5 5 5 9v18c0 2-1 3-3 3H15c-2 0-3-1-3-3V24c0-4 1-7 5-9z" fill="#5a2e10" opacity=".95"/><rect x="13" y="25" width="22" height="12" fill="#fff"/><text x="24" y="33.2" font-size="6.4" text-anchor="middle" fill="#000" font-family="system-ui,sans-serif" font-weight="800">DEV</text></g>',
    print: () => '<g transform="rotate(-12 24 24)"><rect x="9" y="11" width="30" height="26" rx="1" fill="#f4f0e6"/><rect x="9" y="11" width="30" height="26" rx="1" fill="none" stroke="#c8c0ae" stroke-width="1"/></g>',
    darkKey: () => '<g transform="rotate(-25 24 24)">' + keyShape('#9aa0a6', '#2a2e34') + '</g>',
  };
  const icon = id => `<svg viewBox="0 0 48 48" aria-hidden="true">${(ICON[id] || ICON.pin)()}</svg>`;

  // ---------- lock parts; every control carries data-pz ----------
  // a row of turning wheels, one symbol or letter each; key: the wheel's index
  function wheels(pz, st, cx, cy, { face = 'url(#gWheel)', ink = '#2a1a04', dim = '#4a3410', w = 50, gap = 66 } = {}) {
    let s = '';
    const n = pz.answer.length;
    for (let k = 0; k < n; k++) {
      const sy = Array.isArray(pz.syms[0]) ? pz.syms[k] : pz.syms;   // a list per wheel, or one for all
      const x = cx + (k - (n - 1) / 2) * gap, v = st.v[k], prev = (v + sy.length - 1) % sy.length, next = (v + 1) % sy.length;
      s += `<g data-pz="${k}" class="pzk" role="button" aria-label="Wheel ${k + 1}: ${sy[v]}">`
        + R(x - w / 2 - 3, cy - 68, w + 6, 136, '#1c1208', 'rx="12"') + R(x - w / 2, cy - 64, w, 128, face, 'rx="10"')
        + T(x, cy - 42, 15, dim, sy[prev], 'font-family="Georgia,serif"') + T(x, cy + 2, sy[v].length > 1 ? 26 : 32, ink, sy[v], 'font-family="Georgia,serif"') + T(x, cy + 44, 15, dim, sy[next], 'font-family="Georgia,serif"')
        + R(x - w / 2, cy - 64, w, 128, 'url(#gWheelShade)', 'rx="10" pointer-events="none"')
        // the taps: the symbol above the window turns the wheel back to it; the window and the one below turn it on
        + R(x - w / 2 - 3, cy - 68, w + 6, 46, 'transparent', 'data-dir="-1"') + R(x - w / 2 - 3, cy - 22, w + 6, 90, 'transparent', 'data-dir="1"') + '</g>';
    }
    return s + R(cx - n * gap / 2, cy - 20, n * gap, 2, '#fff', 'opacity=".22" pointer-events="none"') + R(cx - n * gap / 2, cy + 22, n * gap, 2, '#000', 'opacity=".25" pointer-events="none"');
  }
  // twelve push buttons, 1-9 then C 0 OK, in a grid from (x, y)
  function pad(x0, y0, { gap = 62, size = 50, face = 'url(#gKey)', rim = '#2a2e34', ink = '#e8ecf0', ok = '#7dffb0', clear = '#ffb0a0', round = false } = {}) {
    return ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'OK'].map((k, i) => {
      const x = x0 + (i % 3) * gap, y = y0 + Math.floor(i / 3) * gap, r = round ? size / 2 : size / 5;
      return `<g data-pz="${k}" class="pzk" role="button" aria-label="Key ${k === 'C' ? 'clear' : k}">` + shadow(x, y + 5, size / 2, size / 3, .5)
        + R(x - size / 2 - 2, y - size / 2 - 2, size + 4, size + 4, rim, `rx="${r + 2}"`) + R(x - size / 2, y - size / 2, size, size, face, `rx="${r}"`)
        + R(x - size / 2 + 4, y - size / 2 + 3, size - 8, size / 3, '#fff', `rx="${r}" opacity=".18"`)
        + T(x, y + 1, k === 'OK' ? size * .3 : size * .42, k === 'OK' ? ok : k === 'C' ? clear : ink, k) + '</g>';
    }).join('');
  }
  // what is typed so far: digits, then blanks
  const typed = (st, n) => (st.v + '_'.repeat(n)).slice(0, n).split('').join(' ');
  // lamps showing how many presses of an order lock are in
  function progress(n, got, solved, cx, y) {
    let s = '';
    for (let i = 0; i < n; i++) { const x = cx + (i - (n - 1) / 2) * 30, on = solved || i < got; s += C(x, y, 7, on ? '#ffe08a' : '#2a1c10', 'stroke="#000" stroke-opacity=".5"') + (on ? glow(x, y, 22, 'Warm', .9) : ''); }
    return s;
  }
  // a moon, as on the box: new, crescent, half, full
  function moon(kind, x, y, r, lit = '#f4ecd0', dark = '#1a2238') {
    let s = C(x, y, r, dark) + C(x, y, r, 'none', `stroke="${lit}" stroke-opacity=".5" stroke-width="${f(r * .08)}"`);
    if (kind === 'full') s += C(x, y, r, lit) + C(x - r * .3, y - r * .2, r * .18, '#000', 'opacity=".08"') + C(x + r * .25, y + r * .3, r * .12, '#000', 'opacity=".08"');
    if (kind === 'half') s += P(`M${f(x)} ${f(y - r)}a${f(r)} ${f(r)} 0 0 1 0 ${f(2 * r)}z`, lit);
    if (kind === 'crescent') s += P(`M${f(x)} ${f(y - r)}a${f(r)} ${f(r)} 0 0 1 0 ${f(2 * r)}a${f(r * .62)} ${f(r)} 0 0 0 0 ${f(-2 * r)}z`, lit);
    return s;
  }
  // a clock face with its two hands; h: hour 0-11, m: minutes
  function clockFace(cx, cy, r, h, m) {
    let s = C(cx, cy, r, '#f4ecd8') + C(cx, cy, r, 'none', 'stroke="#3a2410" stroke-width="' + r * .04 + '"');
    for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; s += L(cx + r * .8 * Math.sin(a), cy - r * .8 * Math.cos(a), cx + r * .92 * Math.sin(a), cy - r * .92 * Math.cos(a), '#3a2410', r * (k % 3 ? .04 : .08)); }
    const ha = (h % 12 + m / 60) * Math.PI / 6, ma = m / 60 * 2 * Math.PI;
    s += L(cx, cy, cx + r * .5 * Math.sin(ha), cy - r * .5 * Math.cos(ha), '#1a1a1a', r * .09) + L(cx, cy, cx + r * .78 * Math.sin(ma), cy - r * .78 * Math.cos(ma), '#1a1a1a', r * .05) + C(cx, cy, r * .07, '#b68a3a');
    return s + C(cx, cy, r, 'url(#gDome)', 'opacity=".35"');
  }

  // the shared materials, put into the page once
  const DEFS = `
    <linearGradient id="gCeil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2130"/><stop offset="1" stop-color="#4a3e48"/></linearGradient>
    <linearGradient id="gWallLilac" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6d5a6a"/><stop offset=".6" stop-color="#7c6773"/><stop offset="1" stop-color="#5a4652"/></linearGradient>
    <pattern id="pPaper" width="24" height="30" patternUnits="userSpaceOnUse"><path d="M12 3c4 4 4 8 0 12c-4-4-4-8 0-12zM0 18c4 4 4 8 0 12M24 18c-4 4-4 8 0 12" fill="none" stroke="#fff" stroke-opacity=".07" stroke-width="1.1"/><circle cx="12" cy="22" r="1.3" fill="#fff" fill-opacity=".06"/><path d="M0 0v30" stroke="#000" stroke-opacity=".05"/></pattern>
    <linearGradient id="gFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b2416"/><stop offset="1" stop-color="#6b4227"/></linearGradient>
    <linearGradient id="gWood" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7a4b2a"/><stop offset=".5" stop-color="#5c361d"/><stop offset="1" stop-color="#43260f"/></linearGradient>
    <linearGradient id="gWoodLt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9a653b"/><stop offset="1" stop-color="#6a4022"/></linearGradient>
    <linearGradient id="gWoodDk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a2010"/><stop offset="1" stop-color="#1a0c04"/></linearGradient>
    <linearGradient id="gRosewood" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7a2a20"/><stop offset=".5" stop-color="#561a14"/><stop offset="1" stop-color="#3a0f0a"/></linearGradient>
    <linearGradient id="gRoseTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a3a2a"/><stop offset="1" stop-color="#6a2418"/></linearGradient>
    <linearGradient id="gQuilt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7d5a8f"/><stop offset=".55" stop-color="#5d3e70"/><stop offset="1" stop-color="#3f2752"/></linearGradient>
    <linearGradient id="gPillow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#efe6dc"/><stop offset="1" stop-color="#b8a99c"/></linearGradient>
    <linearGradient id="gSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c1636"/><stop offset="1" stop-color="#2b3d6e"/></linearGradient>
    <linearGradient id="gCurt" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3a1c2c"/><stop offset=".25" stop-color="#6e3550"/><stop offset=".5" stop-color="#4a2236"/><stop offset=".75" stop-color="#7a3d5a"/><stop offset="1" stop-color="#3a1c2c"/></linearGradient>
    <linearGradient id="gCoat" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2a3446"/><stop offset=".3" stop-color="#4a5a74"/><stop offset=".55" stop-color="#36425a"/><stop offset=".8" stop-color="#4c5c78"/><stop offset="1" stop-color="#232c3c"/></linearGradient>
    <linearGradient id="gGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3d68a"/><stop offset=".5" stop-color="#b68a3a"/><stop offset="1" stop-color="#7a5a20"/></linearGradient>
    <linearGradient id="gBrassBody" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6dc90"/><stop offset=".35" stop-color="#c8973e"/><stop offset=".7" stop-color="#a87828"/><stop offset="1" stop-color="#6a4a14"/></linearGradient>
    <radialGradient id="gBrassRim" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffe9a8"/><stop offset=".5" stop-color="#c8973e"/><stop offset="1" stop-color="#5a3e10"/></radialGradient>
    <radialGradient id="gDome" cx=".35" cy=".3" r=".7"><stop offset="0" stop-color="#fff" stop-opacity=".7"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></radialGradient>
    <linearGradient id="gWheel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a6420"/><stop offset=".5" stop-color="#f0d488"/><stop offset="1" stop-color="#8a6420"/></linearGradient>
    <linearGradient id="gWheelShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".6"/><stop offset=".3" stop-color="#000" stop-opacity="0"/><stop offset=".7" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".6"/></linearGradient>
    <linearGradient id="gSteel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d8dee4"/><stop offset=".5" stop-color="#9aa2ac"/><stop offset="1" stop-color="#5a626c"/></linearGradient>
    <linearGradient id="gKey" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a606a"/><stop offset="1" stop-color="#363a42"/></linearGradient>
    <linearGradient id="gGrey" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8a9094"/><stop offset="1" stop-color="#4a5054"/></linearGradient>
    <linearGradient id="gShade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#c9b28e"/><stop offset=".5" stop-color="#efdcb8"/><stop offset="1" stop-color="#b89e78"/></linearGradient>
    <linearGradient id="gShadeLit" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffcf7a"/><stop offset=".5" stop-color="#fff3c8"/><stop offset="1" stop-color="#f2b25a"/></linearGradient>
    <radialGradient id="gVase" cx=".35" cy=".35" r=".8"><stop offset="0" stop-color="#7fb4b0"/><stop offset="1" stop-color="#1f4a4c"/></radialGradient>
    <radialGradient id="gGlass" cx=".3" cy=".3" r=".9"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".5" stop-color="#9ac" stop-opacity=".12"/><stop offset="1" stop-color="#123" stop-opacity=".35"/></radialGradient>
    <linearGradient id="gGap" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#050307"/><stop offset="1" stop-color="#1a100c"/></linearGradient>
    <linearGradient id="gStone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a5650"/><stop offset="1" stop-color="#3a3632"/></linearGradient>
    <linearGradient id="gFelt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a1a2a"/><stop offset="1" stop-color="#4a0a14"/></linearGradient>
    <linearGradient id="gMirror" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#cfd8e4"/><stop offset=".5" stop-color="#7a8698"/><stop offset="1" stop-color="#3a4250"/></linearGradient>
    <linearGradient id="gMoon" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="#9fc0ff" stop-opacity=".2"/><stop offset="1" stop-color="#9fc0ff" stop-opacity="0"/></linearGradient>
    <radialGradient id="gGlowWarm"><stop offset="0" stop-color="#ffd08a" stop-opacity=".75"/><stop offset=".35" stop-color="#ffb35c" stop-opacity=".28"/><stop offset="1" stop-color="#ff9a40" stop-opacity="0"/></radialGradient>
    <radialGradient id="gGlowCandle"><stop offset="0" stop-color="#ffe0a0" stop-opacity=".9"/><stop offset=".2" stop-color="#ffb050" stop-opacity=".35"/><stop offset="1" stop-color="#ff8a30" stop-opacity="0"/></radialGradient>
    <radialGradient id="gGlowWhite"><stop offset="0" stop-color="#fff8e8" stop-opacity=".8"/><stop offset=".4" stop-color="#ffe8c0" stop-opacity=".25"/><stop offset="1" stop-color="#ffe0b0" stop-opacity="0"/></radialGradient>
    <radialGradient id="gGlowRed"><stop offset="0" stop-color="#ff4a4a" stop-opacity=".8"/><stop offset="1" stop-color="#ff2a2a" stop-opacity="0"/></radialGradient>
    <radialGradient id="gGlowGreen"><stop offset="0" stop-color="#4dff88" stop-opacity=".8"/><stop offset="1" stop-color="#2aff6a" stop-opacity="0"/></radialGradient>
    <radialGradient id="gGlowUv"><stop offset="0" stop-color="#c8a8ff" stop-opacity=".7"/><stop offset="1" stop-color="#8a5aff" stop-opacity="0"/></radialGradient>
    <radialGradient id="gGlowBeamUv"><stop offset="0" stop-color="#b48cff" stop-opacity=".55"/><stop offset="1" stop-color="#7a4aff" stop-opacity="0"/></radialGradient>
    <radialGradient id="gTintFire"><stop offset="0" stop-color="#ffd9a8"/><stop offset=".6" stop-color="#ffc88a"/><stop offset="1" stop-color="#ffb878" stop-opacity="0"/></radialGradient>
    <radialGradient id="gGlowBeamFire"><stop offset="0" stop-color="#ffc070" stop-opacity=".42"/><stop offset=".55" stop-color="#ff9a40" stop-opacity=".16"/><stop offset="1" stop-color="#ff8a30" stop-opacity="0"/></radialGradient>
    <radialGradient id="gGlowBeam"><stop offset="0" stop-color="#fff4d8" stop-opacity=".25"/><stop offset="1" stop-color="#fff4d8" stop-opacity="0"/></radialGradient>
    <radialGradient id="gVig" cx=".5" cy=".5" r=".72"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".7"/></radialGradient>
    <radialGradient id="gBeamHole"><stop offset="0" stop-color="#000"/><stop offset=".55" stop-color="#000"/><stop offset="1" stop-color="#fff"/></radialGradient>
    <radialGradient id="gBeamIn"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient>
    <filter id="fGrain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .14 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
    <filter id="fWood" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".012 .32" numOctaves="3" seed="9"/><feColorMatrix values="0 0 0 0 .12  0 0 0 0 .06  0 0 0 0 .02  0 0 0 .5 -.05"/><feComposite in2="SourceGraphic" operator="in"/><feBlend in2="SourceGraphic" mode="multiply"/></filter>
    <filter id="fWoodV" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".3 .014" numOctaves="3" seed="3"/><feColorMatrix values="0 0 0 0 .12  0 0 0 0 .06  0 0 0 0 .02  0 0 0 .5 -.05"/><feComposite in2="SourceGraphic" operator="in"/><feBlend in2="SourceGraphic" mode="multiply"/></filter>
    <filter id="fCloth" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".6" numOctaves="2" seed="2"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .22 0"/><feComposite in2="SourceGraphic" operator="in"/><feBlend in2="SourceGraphic" mode="multiply"/></filter>
    <filter id="fStone" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="4" seed="11"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .55 -.1"/><feComposite in2="SourceGraphic" operator="in"/><feBlend in2="SourceGraphic" mode="multiply"/></filter>
    <filter id="fSoft" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="5"/></filter>
    <filter id="fSoft2" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2"/></filter>
    <filter id="fChalk" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="1" seed="7"/><feDisplacementMap in="SourceGraphic" scale="2.2"/></filter>
    <filter id="fFuzz" x="-50%" y="-50%" width="200%" height="200%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2"/><feDisplacementMap in="SourceGraphic" scale="6"/><feGaussianBlur stdDeviation=".6"/></filter>
    <linearGradient id="gWallCream" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a89a7e"/><stop offset=".6" stop-color="#b8aa8c"/><stop offset="1" stop-color="#8c7e64"/></linearGradient>
    <pattern id="pTiles" width="30" height="30" patternUnits="userSpaceOnUse"><rect width="30" height="30" fill="#fff" fill-opacity=".05"/><path d="M0 .5H30M.5 0V30" stroke="#3a3226" stroke-opacity=".45"/><path d="M2 3h10" stroke="#fff" stroke-opacity=".12" stroke-width="2"/></pattern>
    <linearGradient id="gEnamel" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#c8ccc4"/><stop offset=".4" stop-color="#eef0e8"/><stop offset="1" stop-color="#a4a89e"/></linearGradient>
    <linearGradient id="gIce" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e8f8ff"/><stop offset="1" stop-color="#8ac4dc"/></linearGradient>
    <linearGradient id="gSea2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5a4430"/><stop offset=".5" stop-color="#43301e"/><stop offset="1" stop-color="#2a1c10"/></linearGradient>
    <linearGradient id="gIron" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a5e62"/><stop offset="1" stop-color="#24282c"/></linearGradient>
    <linearGradient id="gDarkWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2628"/><stop offset="1" stop-color="#3a3436"/></linearGradient>
    <linearGradient id="gDay" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe6ff"/><stop offset=".6" stop-color="#f4f0d8"/><stop offset="1" stop-color="#8ab46a"/></linearGradient>
    <linearGradient id="gWallInn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a4a3e"/><stop offset=".55" stop-color="#7a6450"/><stop offset="1" stop-color="#4a3a30"/></linearGradient>
    <linearGradient id="gWallShop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2e4a44"/><stop offset=".6" stop-color="#3e5c52"/><stop offset="1" stop-color="#22382f"/></linearGradient>
    <pattern id="pStripe" width="28" height="10" patternUnits="userSpaceOnUse"><rect width="14" height="10" fill="#fff" fill-opacity=".05"/><path d="M14 0v10" stroke="#000" stroke-opacity=".08"/></pattern>
    <pattern id="pPanel" width="60" height="90" patternUnits="userSpaceOnUse"><rect x="6" y="8" width="48" height="74" rx="3" fill="none" stroke="#000" stroke-opacity=".22" stroke-width="2"/><path d="M8 10h44" stroke="#fff" stroke-opacity=".08"/></pattern>
    <linearGradient id="gNight" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070b1e"/><stop offset=".7" stop-color="#16224a"/><stop offset="1" stop-color="#2a2a4a"/></linearGradient>
    <linearGradient id="gLacquer" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2a1a4a"/><stop offset=".5" stop-color="#1a1032"/><stop offset="1" stop-color="#0c0818"/></linearGradient>
    <linearGradient id="gLacquerTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a3270"/><stop offset="1" stop-color="#2a1a48"/></linearGradient>
    <linearGradient id="gLacquerSide" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#140c26"/><stop offset="1" stop-color="#22163e"/></linearGradient>
    <linearGradient id="gVelvet" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a0e22"/><stop offset="1" stop-color="#6a1a3a"/></linearGradient>
    <linearGradient id="gCopper" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f0b08a"/><stop offset=".5" stop-color="#b8683e"/><stop offset="1" stop-color="#6a3018"/></linearGradient>
    <linearGradient id="gBrick" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a2e22"/><stop offset="1" stop-color="#3a1c14"/></linearGradient>
    <pattern id="pBrick" width="40" height="20" patternUnits="userSpaceOnUse"><path d="M0 .5H40M0 10.5H40M.5 0V10M20.5 10V20" stroke="#1a0a06" stroke-opacity=".6"/></pattern>
    <linearGradient id="gRain" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9ab" stop-opacity="0"/><stop offset="1" stop-color="#cde" stop-opacity=".5"/></linearGradient>
    <linearGradient id="gDusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2450"/><stop offset=".55" stop-color="#c86a5a"/><stop offset="1" stop-color="#f4b86a"/></linearGradient>
    <linearGradient id="gHoney" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e8aa3a"/><stop offset=".5" stop-color="#c8861a"/><stop offset="1" stop-color="#8a5410"/></linearGradient>
    <linearGradient id="gHoneyTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4c460"/><stop offset="1" stop-color="#c8861a"/></linearGradient>
    <pattern id="pHex" width="17.32" height="30" patternUnits="userSpaceOnUse"><path d="M8.66 0L17.32 5V15L8.66 20L0 15V5zM8.66 20V30" fill="none" stroke="#5a3a0a" stroke-opacity=".35" stroke-width="1.2"/></pattern>
    <linearGradient id="gStarBox" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2a3a7a"/><stop offset=".55" stop-color="#1a2456"/><stop offset="1" stop-color="#0e1434"/></linearGradient>
    <linearGradient id="gStarTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1e2a60"/><stop offset="1" stop-color="#34468e"/></linearGradient>
    <linearGradient id="gWhitewash" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b8b4a8"/><stop offset=".6" stop-color="#c8c4b6"/><stop offset="1" stop-color="#9a968a"/></linearGradient>
    <linearGradient id="gWallClock" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3e3a2a"/><stop offset=".6" stop-color="#5a5238"/><stop offset="1" stop-color="#36301e"/></linearGradient>
    <linearGradient id="gWallPost" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3e2a2a"/><stop offset=".6" stop-color="#5a3a34"/><stop offset="1" stop-color="#34221f"/></linearGradient>
    <linearGradient id="gWallObs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#22263a"/><stop offset=".6" stop-color="#363a52"/><stop offset="1" stop-color="#262838"/></linearGradient>
    <clipPath id="cFloor470"><rect y="470" width="360" height="170"/></clipPath>
    <clipPath id="cFloor500"><rect y="500" width="360" height="140"/></clipPath>`;

  return { W, H, f, R, P, C, E, L, T, G, starPath, shadow, glow, vignette, grain, boards, room, icon, wheels, pad, typed, progress, moon, clockFace, flame, DEFS };
})();
globalThis.Art = Art;
