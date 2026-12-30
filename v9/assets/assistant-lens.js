/* ic assistant — the entrance (v9): a black magnifier passes once over "See Deep in IC", loses its handle and becomes the
   vector mark on the edge of the window; then the window opens. Decor at the very end of the page, so it has to be light:
   · the magnifier is one ready picture (assets/lens.webp, ~50 KB) that is only moved; it is fetched when the visitor comes
     near the section, never with the first load
   · the refraction (stretch + blur towards the edge) is one small WebGL canvas the size of the glass; blur = ready-made
     smaller copies of the text (mipmaps), 5 samples per pixel. After ~1.5 s the canvas is emptied and thrown away
   · plays once; slow device, no WebGL2, data saver, reduced motion, any touch / key in the section → the form is there at once
   API: icLens.can() · .load() · .prepare({ win, hi, mark, onOpen, onEnd }) → { start, skip } (prepare: only the words stand there) */
(() => {
  const BOX = 520, R = 138, OUT = 149.2, LIFT = .035;          // units of the picture: its side, radius of the glass, outer radius of the ring
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const VS = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;
  const FS = `#version 300 es
precision highp float; out vec4 O;
uniform sampler2D uT; uniform vec2 uPx, uTs, uC, uTilt; uniform float uR, uS, uK, uU, uZ; uniform vec3 uO;
// radius on the glass -> radius on the page: even in the middle, stretched outwards, folding back at the very rim
float prof(float r){ float r2 = r*r; return r/1.42*(1. - .13*r2 - .13*r2*r2) - .34*pow(smoothstep(.90, 1., r), 1.5); }
void main(){
  vec2 v = (gl_FragCoord.xy/uPx - .5)*2.; v.y = -v.y; float r = length(v); if (r > 1.02) { O = vec4(0.); return; }
  vec2 d = v/max(r, 1e-4); r = min(r, 1.); float bl = uR*(.003 + .055*pow(smoothstep(.46, 1., r), 1.7))/uS, ca = .022*r*r*r;
  float lod = max(0., log2(bl*uK*.9)); vec2 rx = normalize(d*uTilt + 1e-5); vec3 a = vec3(0.), u = vec3(0.);
  for (int i = -2; i <= 2; i++) for (int c = 0; c < 3; c++) {
    vec2 q = (uC + d*uTilt*prof(r)*(1. + ca*float(c - 1))*uR)/uS + rx*bl*.62*float(i);
    a[c] += textureLod(uT, q/uTs + .5, lod).a;
    float x0 = uZ*-1.8, x1 = x0 + uZ*2.4*uU, y = uZ*.678, s = bl*.7 + .5;                      // the orange line under "Deep"
    u[c] += smoothstep(x0 - s, x0 + s, q.x)*(1. - smoothstep(x1 - s, x1 + s, q.x))*(1. - smoothstep(uZ*.036 - s*.5, uZ*.036 + s, abs(q.y - y)))*step(.001, uU);
  }
  a /= 5.; u /= 5.; vec3 bg = uO.x > .5 ? vec3(.067, .071, .075) : vec3(.957, .961, .941), ink = uO.x > .5 ? vec3(.93) : vec3(0.);
  vec3 col = mix(mix(bg, ink, a), vec3(1., .427, .098), u); float al = clamp(max(max(a.r, max(a.g, a.b)), max(u.r, max(u.g, u.b))), 0., 1.);
  vec3 c = al > .003 ? clamp((col - bg*(1. - al))/al, 0., 1.) : vec3(0.);
  al *= 1. - smoothstep(1., 1.02, length(v)); O = vec4(c*al, al);
}`;

  const DBG = /[?&]debug\b/.test(location.search);
  const src = () => `assets/lens${matchMedia('(prefers-color-scheme: dark)').matches ? '-dark' : ''}.webp`;
  let img = null;
  const load = () => { if (!img) { img = new Image(); img.decoding = 'async'; img.src = src(); } return img.decode(); };
  const can = () => !reduce.matches && 'WebGL2RenderingContext' in window && !(navigator.connection && navigator.connection.saveData) && !(navigator.hardwareConcurrency <= 2);

  function glass(canvas, dark) {
    const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' });
    if (!gl) return null;
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
    gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.bindAttribLocation(pr, 0, 'p'); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'p'), 2, gl.FLOAT, false, 0, 0);
    const U = {}; for (const n of ['uPx', 'uTs', 'uC', 'uTilt', 'uR', 'uS', 'uK', 'uU', 'uZ', 'uO']) U[n] = gl.getUniformLocation(pr, n);
    gl.uniform3f(U.uO, dark ? 1 : 0, 0, 0);
    let tex = null;
    return {
      text(str, z, k) {                                        // the words once, as a texture with its smaller copies
        const w = Math.ceil(str.length*z*.6 + z*3), h = Math.ceil(z*3.4), c = document.createElement('canvas'), x = c.getContext('2d');
        c.width = w*k; c.height = h*k; x.scale(k, k); x.font = `400 ${z}px "IBM Plex Mono"`; x.textAlign = 'center'; x.fillText(str, w/2, h/2 + z*.375);
        tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.uniform2f(U.uTs, w, h); gl.uniform1f(U.uK, k); gl.uniform1f(U.uZ, z);
      },
      draw(cx, cy, r, s, tx, ty, line) {
        gl.viewport(0, 0, canvas.width, canvas.height); gl.uniform2f(U.uPx, canvas.width, canvas.height); gl.uniform2f(U.uC, cx, cy); gl.uniform2f(U.uTilt, tx, ty);
        gl.uniform1f(U.uR, r); gl.uniform1f(U.uS, s); gl.uniform1f(U.uU, line); gl.drawArrays(gl.TRIANGLES, 0, 3);
      },
      // memory is given back; the context itself is left to the browser (loseContext() froze the page for 0.3 s)
      end() { gl.bindTexture(gl.TEXTURE_2D, null); gl.deleteTexture(tex); gl.deleteProgram(pr); canvas.width = canvas.height = 1; },
    };
  }

  const ss = x => { x = Math.min(1, Math.max(0, x)); return x*x*(3 - 2*x); };
  const T = { off: 900, home: 1360, open: 1400, end: 1900 };    // ms: past the last letter · lies exactly on the mark's border · the window opens · done

  const HOLD = 280;                                             // the words alone; meanwhile the browser gets everything ready

  function prepare({ win, hi, mark, onOpen, onEnd }) {
    const el = (c, p) => { const e = document.createElement('div'); e.className = c; p.appendChild(e); return e; };
    const stage = el('as-lens', win); stage.setAttribute('aria-hidden', 'true');
    const words = el('as-lens-t', stage), line = document.createElement('i'), lens = el('as-lens-o', stage), str = 'See Deep in IC';
    words.append(str, line);
    const size = () => { const W = win.clientWidth; return icPhone() ? Math.min(34, W/10.2) : 56; };
    const place = () => { words.style.fontSize = size() + 'px'; words.style.transform = `translate(-50%,-50%) translate(${win.clientWidth/2}px,${win.offsetHeight*.5}px)`; };
    place(); addEventListener('resize', place);
    let raf = 0, over = false, g = null, opened = false, cv = null, t0 = 0, slow = 0, frames = 0, last = 0;
    // one end for every way out: the usual one, a skip, a slow device, no picture
    const finish = () => {
      if (over) return; over = true; cancelAnimationFrame(raf); if (g) g.end();
      stage.remove(); removeEventListener('resize', place); mark.style.opacity = '';
      if (!opened) onOpen(true); onEnd();
    };
    const start = async () => {
      try { await Promise.race([Promise.all([load(), document.fonts.load('400 56px "IBM Plex Mono"')]), new Promise((_, no) => setTimeout(no, 2500))]); } catch (e) { return finish(); }
      if (over) return;
      removeEventListener('resize', place);
      const VW = () => document.documentElement.clientWidth, W0 = VW();
      const W = win.clientWidth, H = win.offsetHeight, z = size(), k = z/56, dpr = Math.min(devicePixelRatio || 1, 2), adv = z*.6;
      const b = win.getBoundingClientRect(), rel = e => { const r = e.getBoundingClientRect(); return [r.left + r.width/2 - b.left, r.top + r.height/2 - b.top, r.height]; };
      const [mx, my, mh] = rel(mark), [hx, hy] = rel(hi), hz = parseFloat(getComputedStyle(hi).fontSize), cx = W/2, cy = H*.5;
      words.style.fontSize = z + 'px';
      // two layers of the same picture: the ring with the glass, and the handle (with the shadow) that goes away
      for (const c of ['ring', 'rod']) { const i = new Image(); i.src = img.src; i.className = c; i.alt = ''; lens.appendChild(i); }
      const rod = lens.lastChild; cv = document.createElement('canvas'); lens.prepend(cv);
      const side = BOX*k, gr = R*k; lens.style.width = lens.style.height = side + 'px'; lens.style.margin = `${-side/2}px 0 0 ${-side/2}px`;
      Object.assign(cv.style, { width: gr*2.04 + 'px', height: gr*2.04 + 'px', left: side/2 - gr*1.02 + 'px', top: side/2 - gr*1.02 + 'px' });
      cv.width = cv.height = Math.round(gr*2.04*dpr);
      g = glass(cv, matchMedia('(prefers-color-scheme: dark)').matches); if (!g) return finish();
      g.text(str, z, dpr*1.5);
      const col = n => cx + (n - 7)*adv, home = mh/(2*OUT*k), ly = cy + z*LIFT;
      // one even pass from left to right, no stops; past the last letter the speed runs out while the lens already flies to the mark
      const x0 = col(-1) - 120*k, v = (col(13.4) - x0)/T.off, fly = t => ss((t - T.off)/(T.home - T.off));
      const xAt = t => { const q = Math.max(0, t - T.off), run = x0 + v*Math.min(t, T.off) + v*130*(1 - Math.exp(-q/130)); return run + (mx - run)*fly(t); };
      const mix = (a, b, f) => a + (b - a)*f;
      let glassOn = true;
      const frame = now => {
        if (!t0) { t0 = now + HOLD; last = now; }
        const t = Math.max(0, now - t0), dt = now - last; last = now;
        if (t > 0 && ++frames > 3 && frames < 40 && dt > 48) slow++; if ((slow > 9 && !DBG) || VW() !== W0) return finish();       // the device can't keep up: straight to the form
        const f = fly(t), x = xAt(t), y = mix(ly, my, f), s = mix(1, home, f), rx = mix(8, 0, f), ry = mix(24 - 40*Math.min(1, t/T.off), 0, f), ts = mix(1, hz/z, f), ty = mix(cy, hy, f);
        const cX = Math.cos(ry*Math.PI/180), cY = Math.cos(rx*Math.PI/180), u = Math.min(1, Math.max(0, (x - col(4))/(4*adv)));   // the line follows the lens under "Deep"
        lens.style.transform = `translate(${x.toFixed(2)}px,${y.toFixed(2)}px) rotateX(${(-rx).toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale(${s.toFixed(4)})`;
        lens.style.opacity = t < T.home + 60 ? .004 + .996*ss(t/160) : 1 - ss((t - T.home - 60)/240);
        words.style.transform = `translate(-50%,-50%) translate(${mix(cx, hx, f).toFixed(2)}px,${ty.toFixed(2)}px) scale(${ts.toFixed(4)})`;
        line.style.transform = `scaleX(${u.toFixed(3)})`; const lo = line.style.opacity = 1 - ss((t - T.off)/300);
        if (glassOn) {
          // the live words are cut out where the glass is; the glass shows its own, refracted ones
          const px = (x - cx)/ts + words.offsetWidth/2, py = (y - ty)/ts + words.offsetHeight/2, m = `radial-gradient(ellipse ${((R + 5)*k*s*cX/ts).toFixed(1)}px ${((R + 5)*k*s*cY/ts).toFixed(1)}px at ${px.toFixed(1)}px ${py.toFixed(1)}px,transparent 99%,#000)`;
          words.style.webkitMaskImage = words.style.maskImage = m;
          g.draw(x - cx, y - ty, gr*s*1.02, ts, cX, cY, u*lo);
          if (t > T.home) { glassOn = false; g.end(); g = null; cv.remove(); words.style.webkitMaskImage = words.style.maskImage = ''; }
        }
        // the handle swings a little round the ring and is gone in a quick fade, before the ring reaches the mark
        const h = (t - T.off)/300; rod.style.opacity = .996*(1 - ss((h - .3)/.6)); rod.style.transform = `rotate(${(32*ss(h)).toFixed(2)}deg)`;
        // the mark comes up inside the ring that lies exactly on its border; then the ring gives way to the border
        mark.style.opacity = Math.max(.004, ss((t - T.home + 90)/170));
        if (!opened && t > T.open) { opened = true; onOpen(false); }
        if (t > T.end) return finish();
        raf = requestAnimationFrame(frame);
      };
      if (DBG) window.__lens = { seek: t => { cancelAnimationFrame(raf); t0 = 1; last = 1; frame(1 + t); cancelAnimationFrame(raf); }, end: finish, stop: () => cancelAnimationFrame(raf) };
      raf = requestAnimationFrame(frame);
    };
    return { start, skip: finish };
  }
  window.icLens = { can, load: () => load().catch(() => {}), prepare };
})();
