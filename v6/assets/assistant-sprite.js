/* ic assistant — the pixel person behind the laptop (20 × 20 pixels, front view, in the spirit of the Chrome dino): the
   laptop stands in the middle with its back to us, the person looks out from behind the lid. Fits a circle.
   No images: every frame is put together from parts (head, body, hands, lid, extras) and written into four SVG paths:
   .k = currentColor (face, hands), .a = accent (cap, signs), .b = shirt, .s = silver (laptop).
   icSprite.mount(svg) adds a copy; icSprite.play(name) starts an animation (one-shots fall back to the base state);
   icSprite.base(name) sets the state it rests in. prefers-reduced-motion: one still frame per state. */
(() => {
  // The figure is mirrored around the middle of the grid (between columns 9 and 10): face, shoulders, laptop, hands.
  // Only what is meant to break the mirror does: a raised right hand, a look to the side, signs, the paper plane.
  const W = 20, H = 20;
  const HEAD = ['..aaaaaa..', '.aaaaaaaa.', 'aaaaaaaaaa', '.kkkkkkkk.', '.kkkkkkkk.', '.kkkkkkkk.', '.kkkkkkkk.', '.kkkkkkkk.', '.kkkkkkkk.', '..kkkkkk..'];
  const ART = { Z: ['####', '..#.', '.#..', '####'], QM: ['##.', '..#', '.#.', '...', '.#.'], CUP: ['####', '####', '.##.'], PLANE: ['####', '.###', '..##', '...#'], DOT: ['##', '##'], PX: ['#'] };
  const LID = [2, 4, 6, 8];

  // lid 0 closed … 3 open · head [dx, y] (y = row of the cap) · eye [dx, dy] | 'shut' | 'happy' · mouth 'o' | 'smile'
  // L / R = [y, out] a hand beside the laptop at row y, moved outwards by `out` pixels · hold = row of both hands in front of the body
  function compose(p) {
    const g = new Map(), put = (x, y, c) => { if (x >= 0 && y >= 0 && x < W && y < H) { if (c) g.set(x + y * W, c); else g.delete(x + y * W); } };
    const box = (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c); };
    const both = (x, y, w, h, c) => { box(x, y, w, h, c); box(W - x - w, y, w, h, c); };          // a block and its mirror image
    const stamp = (rows, x, y, c) => rows.forEach((r, j) => [...r].forEach((ch, i) => { if (ch !== '.') put(x + i, y + j, c || ch); }));
    const lid = p.lid || 0, top = 18 - LID[lid], [hx, hy] = p.head || [0, lid === 3 ? 3 : 1];
    // body: shoulders + chest
    const sh = Math.min(13, hy + 10);
    box(6, sh, 8, 1, 'b'); if (sh + 1 < 18) box(4, sh + 1, 12, 17 - sh, 'b');
    // head
    stamp(HEAD, 5 + hx, hy);
    const eye = p.eye || [0, 0], fx = 5 + hx, ey = hy + 4, cut = (a, b, y) => { put(fx + a, y); put(fx + b, y); };
    if (eye === 'shut') { cut(2, 7, ey + 1); cut(3, 6, ey + 1); }
    else if (eye === 'happy') { cut(3, 6, ey); cut(2, 7, ey + 1); }
    else { cut(3 + eye[0], 6 + eye[0], ey + eye[1]); cut(3 + eye[0], 6 + eye[0], ey + 1 + eye[1]); }
    if (p.mouth === 'o') { cut(4, 5, hy + 7); cut(4, 5, hy + 8); }
    if (p.mouth === 'smile') { cut(3, 6, hy + 7); cut(4, 5, hy + 8); }
    // laptop: a free row around the lid, the lid (its back), the base
    box(3, top - 1, 14, 19 - top, null);
    box(4, top, 12, 18 - top, 's'); box(2, 18, 16, 1, 's');
    if (lid === 3) { both(4, top, 1, 1, null); if (p.alert) { box(9, 11, 2, 3, 'a'); box(9, 15, 2, 1, 'a'); } else box(9, 13, 2, 2, 'a'); }
    // arms beside the laptop: a straight sleeve with a hand on top
    for (const [h, side] of [[p.L, 0], [p.R, 1]]) if (h) {
      const [y, out] = h, x0 = side ? 17 : 1, x = x0 + (side ? out : -out);
      if (lid === 0) box(side ? 16 : 3, Math.max(y + 2, sh + 1), 1, 2, 'b');                       // the sleeve meets the shoulder
      box(x0, y + 2, 2, Math.max(0, 17 - y - 2), 'b'); box(x, y, 2, 2, 'k');
    }
    // hands in front of the body
    if (p.hold != null) both(6, p.hold, 2, 2, 'k'); else if (lid === 0 && !p.L && !p.R) both(5, 13, 2, 2, 'k');
    if (p.grip != null) both(4, p.grip, 2, 2, 'k');                                             // hands on the edge of the moving lid
    (p.extra || []).forEach(([what, x, y, c]) => stamp(ART[what], x, y, c || 'k'));
    return g;
  }
  function paths(p) {
    const d = { k: '', a: '', b: '', s: '' }, g = compose(p);
    for (let y = 0; y < H; y++) for (let x = 0; x < W;) {     // runs of one colour → one rect
      const c = g.get(x + y * W); let n = 1;
      if (!c) { x++; continue; }
      while (x + n < W && g.get(x + n + y * W) === c) n++;
      d[c] += `M${x} ${y}h${n}v1h-${n}z`; x += n;
    }
    return d;
  }

  const open = o => ({ lid: 3, ...o });
  const A1 = { L: [13, 0], R: [14, 0] }, A2 = { L: [14, 0], R: [13, 0] }, REST = { L: [14, 0], R: [14, 0] };   // hands at the keyboard
  const DOWN = [0, 1], LEFT = [-1, 0], RIGHT = [1, 0], pair = (what, x, y, w, c) => [[what, x, y, c], [what, W - x - w, y, c]];
  const hi = o => [[170, { ...o, R: [5, 0], mouth: 'smile' }], [170, { ...o, R: [5, 1], mouth: 'smile' }]];
  // frame = [ms, pose]
  const A = {
    // --- laptop closed (the button) ---
    sleepy:  { loop: 1, f: [[2600, {}], [130, { eye: 'shut' }], [1900, {}], [130, { eye: 'shut' }], [120, {}], [130, { eye: 'shut' }], [1100, { eye: LEFT }], [900, { eye: RIGHT }], [1800, {}]] },
    doze:    { loop: 1, f: [[800, { eye: 'shut', head: [0, 3] }], [800, { eye: 'shut', head: [0, 4], extra: [['Z', 15, 2]] }], [800, { eye: 'shut', head: [0, 4], extra: [['Z', 15, 1]] }], [800, { eye: 'shut', head: [0, 3] }]] },
    coffee:  { f: [[300, { hold: 13, eye: DOWN, extra: [['CUP', 8, 12, 'a']] }], [220, { hold: 12, extra: [['CUP', 8, 10, 'a']] }], [1300, { hold: 10, eye: 'shut', extra: [['CUP', 8, 8, 'a']] }], [260, { hold: 12, eye: 'happy', extra: [['CUP', 8, 11, 'a']] }], [600, { hold: 13, eye: 'happy', mouth: 'smile', extra: [['CUP', 8, 12, 'a']] }], [200, {}]] },
    wave:    { f: [[90, { R: [10, 0] }], ...hi({}), ...hi({}), ...hi({}), [90, { R: [10, 0] }]] },
    // --- opening / closing the laptop ---
    opening: { f: [[130, { eye: DOWN, grip: 15 }], [110, { lid: 1, eye: DOWN, grip: 13 }], [110, { lid: 2, eye: DOWN, grip: 11 }], [140, open({ head: [0, 2], grip: 9, eye: DOWN })], [160, open({ ...REST, head: [0, 4] })], [120, open({ ...REST })]] },
    closing: { f: [[120, open({ grip: 9, head: [0, 2] })], [110, { lid: 2, grip: 11, eye: DOWN }], [110, { lid: 1, grip: 13, eye: DOWN }], [300, { grip: 15, eye: 'happy', mouth: 'smile' }]] },
    // --- laptop open: the person looks out from behind the lid ---
    ready:   { loop: 1, f: [[2400, open({})], [130, open({ eye: 'shut', head: [0, 3] })], [1700, open({})], [800, open({ eye: LEFT })], [800, open({ eye: RIGHT })], [130, open({ eye: 'shut' })], [1200, open({ head: [0, 2] })]] },
    note:    { f: [[85, open({ ...A1, eye: DOWN, head: [0, 2], extra: pair('PX', 3, 6, 1, 'a') })], [85, open({ ...A2, eye: DOWN, head: [0, 3], extra: pair('PX', 2, 3, 1, 'b') })]] },          // one keystroke
    listen:  { loop: 1, f: [[1, 2, 3], [2, 3, 1], [3, 1, 2], [2, 1, 3]].map(h => [170, open({ head: [0, 2], extra: h.flatMap((n, i) => i === 1 ? [] : Array.from({ length: n * 2 }, (_, k) => k).flatMap(k => pair('PX', 3 - i, 7 - n + k, 1, 'a'))) })]) },   // sound bars on both sides
    send:    { f: [[100, open({ ...REST, head: [0, 4] })], ...[[14, 6], [15, 4], [16, 2], [17, 0]].map(([x, y]) => [90, open({ eye: RIGHT, extra: [['PLANE', x, y, 'a']] })])] },
    wave2:   { f: [...hi(open({ head: [0, 0] })), ...hi(open({ head: [0, 0] })), ...hi(open({ head: [0, 0] }))] },   // hello over the open laptop
    think:   { loop: 1, f: [0, 1, 2, 3].map(n => [280, open({ ...(n % 2 ? A1 : A2), head: [0, 3], extra: [0, 1, 2].slice(0, n).map(i => ['DOT', 5 + i * 4, 0, 'a']) })]) },
    talk:    { loop: 1, f: [[130, open({ head: [0, 0], mouth: 'o' })], [110, open({ head: [0, 0] })], [130, open({ head: [0, 0], mouth: 'o' })], [140, open({ head: [0, 0], mouth: 'smile' })]] },
    done:    { f: [[120, open({ head: [0, 2] })], [140, open({ head: [0, 0], eye: 'happy', mouth: 'smile' })], [900, open({ head: [0, 0], eye: 'happy', mouth: 'smile', R: [9, 0], extra: [['PX', 17, 8], ['PX', 17, 7]] })], [120, open({ head: [0, 2] })]] },   // thumb up
    error:   { loop: 1, f: [[420, open({ head: [0, 0], L: [5, 0], R: [5, 0], mouth: 'o', alert: 1 })], [420, open({ head: [0, 0], L: [4, 1], R: [4, 1], mouth: 'o' })]] },
    unsure:  { f: [[350, open({ eye: RIGHT, extra: [['QM', 16, 1, 'a']] })], [350, open({ eye: LEFT, extra: [['QM', 16, 2, 'a']] })], [700, open({ eye: RIGHT, extra: [['QM', 16, 1, 'a']] })]] },
    bored:   { f: [[450, open({ eye: LEFT })], [450, open({ eye: RIGHT })], [900, open({ head: [0, 0], eye: 'shut', mouth: 'o' })], [200, open({ head: [0, 5] })], [900, open({ head: [0, 7] })], [90, open({ head: [0, 4] })], [90, open({ head: [0, 1] })], [500, open({ head: [0, 2], eye: 'happy' })]] },   // looks around, yawns, hides behind the lid and pops up
  };
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const list = [];
  let base = null, cur = null, i = 0, timer = 0, queue = [], lastD = null;
  const draw = p => { lastD = paths(p); list.forEach(show); };
  const show = svg => { if (lastD) for (const c of 'kabs') svg.querySelector('.' + c).setAttribute('d', lastD[c]); };
  function tick() {
    clearTimeout(timer);
    const a = A[cur];
    if (still.matches) { draw(a.f[(A[cur].loop ? 0 : a.f.length - 1)][1]); if (!a.loop && cur !== base) { cur = queue.shift() || base; i = 0; timer = setTimeout(tick, 600); } return; }
    if (i >= a.f.length) {
      i = 0;
      if (queue.length) cur = queue.shift(); else if (!a.loop) cur = base;
      return tick();
    }
    const [ms, p] = a.f[i++];
    draw(p);
    if (!document.hidden) timer = setTimeout(tick, ms);
  }
  const start = n => { cur = n; i = 0; tick(); };
  document.addEventListener('visibilitychange', () => { if (!document.hidden && cur) tick(); });
  still.addEventListener('change', () => { if (cur) start(base); });
  window.icSprite = {
    names: Object.keys(A), frames: n => A[n].f.map(f => paths(f[1])),
    mount(svg) { svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('shape-rendering', 'crispEdges'); svg.innerHTML = '<path class="k"/><path class="a"/><path class="b"/><path class="s"/>'; list.push(svg); show(svg); },
    base(n) { if (base === n) return; base = n; if (cur && A[cur].loop) start(n); if (!cur) start(n); },
    play(n, then) { queue = then ? [then] : []; start(n); },
    get state() { return cur; },
  };
})();
