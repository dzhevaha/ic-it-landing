/* ic assistant — the avatar: the ic-it mark (dot, small arc, big arc) in a circle; everything outside the circle is cut off.
   Each arc moves only along its own invisible circle: the small arc around (0, 5.22), the big arc around (34.78, 40),
   both at the middle radius 17.39 of the band — the dot sits on the small arc's circle, so the arc can "leave it behind".
   API (same as the old pixel sprite): icSprite.mount(svg), .base(state), .play(name), .state
   States: ready · note (the visitor types) · listen · think · talk · error. One-off plays: intro, note, send, done, unsure,
   bored, wave2. prefers-reduced-motion: the mark stands still (thinking: a dimmed dot). */
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const SMALL = 'M0 27.8269V17.3918C4.31435 17.3918 8.21826 15.1807 10.4456 11.4763L19.3897 16.8527C17.4163 20.1363 14.6208 22.8842 11.3059 24.8007C7.88202 26.7799 3.97347 27.8269 0.00116059 27.8269H0Z';
  const BIG = 'M22.6091 40H12.1739C12.1739 27.5335 22.3169 17.3906 34.7834 17.3906V27.8257C28.0701 27.8257 22.6091 33.2868 22.6091 40Z';
  const CS = [0, 5.2175], CB = [34.7834, 40], CD = [17.3915, 5.2175], RD = 5.2175;
  const VB = [17.39 - 26, 20 - 26, 52, 52];
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const views = [];
  let uid = 0;

  function mount(svg) {
    const id = 'icm' + (++uid);
    svg.setAttribute('viewBox', VB.join(' '));
    svg.innerHTML = `<defs><clipPath id="${id}"><circle cx="17.39" cy="20" r="26"/></clipPath></defs>
      <g clip-path="url(#${id})"><circle class="m-bg" cx="17.39" cy="20" r="26"/>
      <path class="m-s" d="${SMALL}"/><path class="m-b" d="${BIG}"/><circle class="m-d" cx="${CD[0]}" cy="${CD[1]}" r="${RD}"/></g>`;
    const v = { s: svg.querySelector('.m-s'), b: svg.querySelector('.m-b'), d: svg.querySelector('.m-d'), seen: false, on: true };
    views.push(v);
    if ('IntersectionObserver' in window) new IntersectionObserver(es => es.forEach(e => {
      v.on = e.isIntersecting;
      if (v.on && !v.seen) { v.seen = true; if (!api.played) { api.played = true; play('intro'); } }
      kick();
    })).observe(svg);
    else { v.seen = true; play('intro'); }
    draw(still.matches ? target(performance.now()) : { s: 0, b: 0, dS: 0, dO: 0, dy: 0, aO: 0 });   // hidden until the intro plays
  }

  // ---- pose: s / b = angle of the small / big arc on its circle (deg, + = clockwise), dS / dO = dot scale / opacity, dy = dot lift
  const ease = x => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
  const bump = (x, a, b) => (x <= a || x >= b) ? 0 : Math.sin((x - a) / (b - a) * Math.PI);
  const PLAYS = {
    // start: both arcs come round their circles once; the dot appears right after the small arc's tail has passed its place
    intro: { d: 1700, f: t => {
      const b = -360 * (1 - ease(t / 1300)), s = -360 * (1 - ease((t - 150) / 1300));
      const gone = s < -31 || t < 150;                                     // the tail (31° behind the head) hasn't reached the dot yet
      const k = gone ? 0 : Math.min(1, (t - api.dotAt) / 380);
      if (gone) api.dotAt = t;
      const back = x => 1 + 2.7 * Math.pow(x - 1, 3) + 1.7 * Math.pow(x - 1, 2);   // pops in with a small overshoot
      return { s, b, dS: k ? back(k) : 0, dO: k ? 1 : 0, dy: 0, aO: Math.min(1, t / 200) };
    } },
    note:   { d: 260, f: t => ({ s: 6 * bump(t, 0, 260), b: -4 * bump(t, 0, 260) }) },                                        // a keystroke: a little nudge
    send:   { d: 700, f: t => ({ s: -40 * bump(t, 0, 520), b: 28 * bump(t, 80, 640), dy: -3 * bump(t, 120, 560) }) },          // swings back to throw the message
    done:   { d: 900, f: t => ({ b: 22 * bump(t, 0, 520), s: -12 * bump(t, 60, 520), dy: -4 * bump(t, 200, 700), dS: 1 + 0.15 * bump(t, 200, 700) }) },
    unsure: { d: 1300, f: t => ({ s: 14 * Math.sin(t / 1300 * Math.PI * 4) * (1 - t / 1300), dy: -2 * bump(t, 0, 1300) }) },     // tilts this way and that
    wave2:  { d: 1100, f: t => ({ s: 18 * Math.sin(t / 1100 * Math.PI * 3) * (1 - t / 1100), dy: -3 * bump(t, 0, 500) }) },      // hello
    bored:  { d: 1600, f: t => ({ s: 360 * ease(t / 1300), dy: -5 * bump(t, 1100, 1600), dS: 1 + 0.2 * bump(t, 1100, 1600) }) },   // the small arc makes a lap, the dot hops
  };
  // the state's own motion (t in ms since the state began)
  const BASE = {
    ready:  t => ({ dS: 1 + 0.04 * Math.sin(t / 900) }),                                                                     // the dot breathes, barely
    note:   t => ({ s: 9 * Math.sin(t / 170), b: -6 * Math.sin(t / 170 + 1.2) }),                                            // back and forth, modestly
    listen: t => ({ s: 5 * Math.sin(t / 240), b: -4 * Math.sin(t / 300), dS: 1 + 0.18 * Math.abs(Math.sin(t / 150)) }),
    think:  t => ({ s: 7 * Math.sin(t / 420), b: -5 * Math.sin(t / 420 + 1.6), dS: 0.7 + 0.3 * Math.cos(t / 190), dO: 0.55 + 0.45 * Math.cos(t / 190) }),   // the dot pulses like a loader
    talk:   t => ({ s: 4 * Math.sin(t / 110), b: -3 * Math.sin(t / 140), dy: -1.2 * Math.abs(Math.sin(t / 130)) }),
    error:  t => ({ s: 5 * Math.sin(t / 45) * (Math.sin(t / 900) > 0.3 ? 1 : 0), b: -4 * Math.sin(t / 45) * (Math.sin(t / 900) > 0.3 ? 1 : 0), dO: 0.5 }),
  };
  const STILL = { think: { dO: 0.45 }, error: { dO: 0.5 }, listen: { dS: 1.15 } };

  const api = { state: 'ready', played: false, dotAt: 0 };
  let since = performance.now(), cur = null, curAt = 0, raf = 0, pose = { s: 0, b: 0, dS: 0, dO: 0, dy: 0, aO: 0 };
  function target(now) {
    const p = { s: 0, b: 0, dS: 1, dO: 1, dy: 0, aO: 1 };
    if (still.matches) return Object.assign(p, STILL[api.state] || {});
    Object.assign(p, (BASE[api.state] || BASE.ready)(now - since));
    if (cur) {
      const t = now - curAt;
      if (t >= PLAYS[cur].d) cur = null;
      else { const q = PLAYS[cur].f(t); for (const k in q) p[k] = (k === 'dS' || k === 'dO' || k === 'aO') && cur !== 'intro' ? p[k] * q[k] : (cur === 'intro' ? q[k] : p[k] + q[k]); }
    }
    return p;
  }
  const r2 = n => Math.round(n * 100) / 100;
  function draw(p) {
    for (const v of views) {
      v.s.setAttribute('transform', `rotate(${r2(p.s)} ${CS[0]} ${CS[1]})`);
      v.b.setAttribute('transform', `rotate(${r2(p.b)} ${CB[0]} ${CB[1]})`);
      v.d.setAttribute('transform', `translate(${CD[0]} ${r2(CD[1] + p.dy)}) scale(${r2(Math.max(0, p.dS))}) translate(${-CD[0]} ${-CD[1]})`);
      v.d.style.opacity = r2(p.dO); v.s.style.opacity = v.b.style.opacity = r2(p.aO == null ? 1 : p.aO);
    }
  }
  let last = performance.now();
  function tick(now) {
    raf = 0;
    const dt = Math.min(64, now - last); last = now;
    const tg = target(now), k = cur === 'intro' ? 1 : 1 - Math.exp(-dt / 70);   // states blend into each other; the intro is drawn exactly
    for (const key in tg) pose[key] = pose[key] == null ? tg[key] : pose[key] + (tg[key] - pose[key]) * k;
    draw(pose);
    kick();
  }
  function kick() {
    if (raf || document.hidden || !views.some(v => v.on)) return;
    if (still.matches) { draw(target(performance.now())); return; }
    raf = requestAnimationFrame(tick);
  }
  document.addEventListener('visibilitychange', () => { last = performance.now(); kick(); });
  still.addEventListener && still.addEventListener('change', kick);

  function base(s) { if (s !== api.state) { api.state = s; since = performance.now(); } kick(); }
  function play(name) { if (!PLAYS[name] || still.matches) return kick(); if (cur === 'intro' && name !== 'intro') return; cur = name; curAt = performance.now(); kick(); }
  Object.assign(api, { mount, base, play });
  window.icSprite = api;
})();
