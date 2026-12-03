/* ic assistant — the interface. Answers come from window.icAssistantProvider (assistant-answers.js), the pixel person from
   window.icSprite (assistant-sprite.js), words from assets/i18n.js ("as.*"). The talk lives until the page is reloaded. */
(() => {
  const P = window.icAssistantProvider, S = window.icSprite, t = k => icI18n.t(k);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)'), phone = () => icPhone();
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const PX = '<svg class="as-px" aria-hidden="true" focusable="false"></svg>';
  const root = el('div', 'as');
  root.innerHTML = `
    <button class="as-btn off" type="button" aria-haspopup="dialog" aria-expanded="false" aria-controls="asWin">${PX}<span data-i18n="as.name"></span></button>
    <div class="as-veil"></div>
    <div class="as-win" id="asWin" role="dialog" aria-labelledby="asName" tabindex="-1"><div class="as-in">
      <button class="as-grip" type="button" data-i18n-aria="as.close"></button>
      <div class="as-head">${PX}<div class="as-id"><h2 class="display"><span id="asName" data-i18n="as.name"></span><span class="as-tag">Demo</span></h2><p class="as-status"></p></div></div>
      <div class="as-log" tabindex="0" role="group" data-i18n-aria="as.log"></div>
      <div class="as-ask" role="group" hidden><p></p><div class="as-row"><button class="as-chip act" type="button" data-i18n="as.micOk"></button><button class="as-chip" type="button" data-i18n="as.micNo"></button></div></div>
      <form class="as-form"><textarea rows="1" maxlength="500" data-i18n-ph="as.ph" data-i18n-aria="as.ph"></textarea>
        <button class="as-mic" type="button" aria-pressed="false" hidden><svg viewBox="0 0 18 18" aria-hidden="true"><path d="M9 1.5a2.5 2.5 0 0 1 2.5 2.5v5a2.5 2.5 0 0 1-5 0V4A2.5 2.5 0 0 1 9 1.5zM3.5 9a5.5 5.5 0 0 0 11 0M9 14.5v2.5" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></button>
        <button class="as-send" type="submit" data-i18n-aria="as.send" disabled><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 15V2M2.5 7.5L8 2l5.5 5.5" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></button></form>
      <p class="as-note" data-i18n="as.note"></p>
      <div class="as-sr" aria-live="polite"></div>
    </div></div>`;
  document.body.appendChild(root);
  const $ = s => root.querySelector(s);
  const btn = $('.as-btn'), win = $('.as-win'), log = $('.as-log'), form = $('.as-form'), ta = $('textarea'), send = $('.as-send'), status = $('.as-status'), live = $('.as-sr');
  root.querySelectorAll('.as-px').forEach(S.mount);

  /* ---- talk ---- */
  // entries: { text(), node } — text() is asked again when the language changes
  const talk = [];
  let isOpen = false, dragged = false, busy = false, failed = null, state = 'ready', chips = null, chipIds = P.start, idle = 0, noteT = 0;
  const setState = s => { state = s; status.textContent = t('as.st.' + s); };
  const toEnd = () => { log.scrollTop = log.scrollHeight; };
  // a long answer never scrolls its own beginning out of sight
  const follow = n => { log.scrollTop = Math.min(log.scrollHeight, n.offsetTop - 12); };
  function add(kind, text) {
    const e = { text, node: el('p', 'as-msg ' + (kind === 'err' ? 'bot err' : kind), text()) };
    talk.push(e); log.appendChild(e.node); return e;
  }
  function linkRow(links) {
    const row = el('div', 'as-row');
    for (const l of links) {
      const b = el(l.form ? 'button' : 'a', 'as-chip act', l.form ? t('as.form') : l.mail || l.tel);
      if (l.form) { b.type = 'button'; b.dataset.i18n = 'as.form'; b.addEventListener('click', toForm); }
      else b.href = l.mail ? 'mailto:' + l.mail : 'tel:' + l.tel.replace(/\(0\)|[^+\d]/g, '');
      row.appendChild(b);
    }
    log.appendChild(row);
  }
  function showChips(ids) {
    if (chips) chips.remove();
    chips = null; chipIds = ids || [];
    if (!chipIds.length) return;
    chips = el('div', 'as-row'); chips.setAttribute('role', 'group'); chips.setAttribute('aria-label', t('as.suggest'));
    for (const id of chipIds) {
      const b = el('button', 'as-chip', P.label(id)); b.type = 'button';
      b.addEventListener('click', () => { if (!busy) ask(P.label(id), id); });
      chips.appendChild(b);
    }
    log.appendChild(chips);
  }
  // the pressed chip disappears: focus goes to the field (on phones to the window, so no keyboard pops up)
  const keepFocus = () => { if (isOpen && !root.contains(document.activeElement)) (phone() ? win : ta).focus({ preventScroll: true }); };
  function ask(text, topic = null) {
    if (failed) { failed.row.remove(); failed = null; }
    add('me', topic ? () => P.label(topic) : () => text);
    run({ text, topic });
  }
  async function run(q) {
    hush(true);
    busy = true; sync(); showChips([]); keepFocus();
    setState('think'); S.base('think'); S.play('send');
    const wait = el('div', 'as-msg bot wait'); wait.innerHTML = '<i></i><i></i><i></i>'; log.appendChild(wait); toEnd();
    live.textContent = t('as.st.think');
    let r = null;
    try { r = await P.ask(q.text, { lang: icI18n.lang, topic: q.topic }); } catch (e) { /* shown as the error below */ }
    wait.remove();
    if (!r || !r.text) { fail(q); return; }
    const again = r.again || (() => r.text), e = add('bot', again);
    e.node.textContent = ''; e.busy = true;
    setState('talk'); S.base(isOpen ? 'talk' : S.state === 'doze' ? 'doze' : 'sleepy');
    await typeOut(e.node, r.text);
    e.busy = false; e.node.textContent = again(); live.textContent = again();
    if (r.links) linkRow(r.links);
    busy = false; sync(); setState('ready');
    if (isOpen) { S.base('ready'); S.play(r.unsure ? 'unsure' : 'done'); }
    showChips(r.next); follow(e.node); bored();
  }
  function fail(q) {
    busy = false;
    const e = add('err', () => t('as.err')), row = el('div', 'as-row'), b = el('button', 'as-chip act', t('as.retry'));
    b.type = 'button'; b.dataset.i18n = 'as.retry'; row.appendChild(b); log.appendChild(row);
    failed = { row };
    b.addEventListener('click', () => { if (busy) return; failed = null; row.remove(); e.node.remove(); talk.splice(talk.indexOf(e), 1); run(q); });
    setState('error'); if (isOpen) S.base('error');
    live.textContent = t('as.err'); sync(); toEnd();
  }
  function typeOut(node, text) {
    if (reduce.matches) { node.textContent = text; return Promise.resolve(); }
    const words = text.split(/(?<=\s)/); let i = 0;
    return new Promise(done => {
      const step = () => {
        i = document.hidden || !isOpen ? words.length : i + 1;
        node.textContent = words.slice(0, i).join(''); follow(node);
        if (i < words.length) setTimeout(step, 45); else done();
      };
      step();
    });
  }

  /* ---- field: the person takes notes while you write ---- */
  const sync = () => { send.disabled = busy || !ta.value.trim(); };
  const grow = () => { ta.style.height = '40px'; const h = Math.max(40, Math.min(120, ta.scrollHeight)); ta.style.height = h + 'px'; ta.style.overflowY = h >= 120 ? 'auto' : 'hidden'; };
  ta.addEventListener('input', () => {
    sync(); grow();
    if (busy || rec) return;
    if (ta.value) { setState('note'); if (S.state !== 'note') { S.base('ready'); S.play('note', 'note'); } }
    clearTimeout(noteT); noteT = setTimeout(() => { if (!busy && !rec && state === 'note') setState('ready'); }, 1200);
    bored();
  });
  ta.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit(); } });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const v = ta.value.trim(); if (!v || busy) return;
    hush(true);
    ta.value = ''; grow(); clearTimeout(noteT); ask(v);
  });
  function bored() {                                          // nothing happens for a while: looks around, yawns
    clearTimeout(idle);
    if (isOpen && !busy) idle = setTimeout(() => { if (state === 'ready' && !ta.value) S.play('bored'); bored(); }, 14000);
  }
  // ...and with the laptop closed: a sip of coffee now and then, later a nap
  let closedFor = 0;
  setInterval(() => {
    if (isOpen || document.hidden) { closedFor = 0; return; }
    closedFor += 1;
    if (S.state !== 'sleepy' && S.state !== 'doze') return;
    if (closedFor % 4 === 1) { S.base('sleepy'); S.play('coffee'); } else if (closedFor % 4 === 3) S.base('doze');
  }, 9000);
  const wake = () => { if (!isOpen && S.state !== 'closing') { closedFor = 0; S.base('sleepy'); S.play('wave'); } };
  btn.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') wake(); });
  btn.addEventListener('focus', () => { if (btn.matches(':focus-visible')) wake(); });

  /* ---- dictation: the browser's own speech recognition (hidden where there is none). It only fills the field, the visitor
     sends the message. Sound may go to the browser's maker, so the first press asks; on-device recognition is used if offered. ---- */
  const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
  const mic = $('.as-mic'), askBox = $('.as-ask'), askText = $('.as-ask p'), [askOk, askNo] = askBox.querySelectorAll('button');
  let rec = null, allowed = false;
  mic.hidden = !Rec;
  const micLabel = () => { mic.setAttribute('aria-pressed', String(!!rec)); mic.setAttribute('aria-label', t(rec ? 'as.micStop' : 'as.mic')); mic.title = t(rec ? 'as.micStop' : 'as.mic'); };
  const say = (key, question) => { askBox.hidden = !key; askBox.dataset.k = key || ''; if (key) askText.textContent = t(key); askBox.lastElementChild.hidden = !question; if (key) live.textContent = t(key); };
  function hush(drop) {                                       // stop listening; drop: later words are ignored
    say(''); if (!rec) return;
    const r = rec; if (drop) { r.onresult = r.onerror = null; r.onend = null; done(r); }
    try { drop ? r.abort() : r.stop(); } catch (e) { /* already stopped */ }
  }
  function done(r) {
    if (rec !== r) return;
    rec = null; micLabel();
    if (!busy) { setState('ready'); if (isOpen) S.base('ready'); }
  }
  async function listen() {
    say('');
    const r = rec = new Rec(), lang = icI18n.lang === 'de' ? 'de-DE' : 'en-US', before = ta.value.trim();
    let heard = false;
    r.lang = lang; r.interimResults = true; r.continuous = false;
    micLabel(); setState('listen'); S.base('listen'); S.play('listen');
    try { if ('processLocally' in r && Rec.available && await Rec.available({ langs: [lang], processLocally: true }) === 'available') r.processLocally = true; } catch (e) { /* not offered: the usual way */ }
    if (rec !== r) return;
    r.onresult = e => {
      const words = [...e.results].map(x => x[0].transcript).join('').trim();
      if (!words) return;
      heard = true; ta.value = ((before ? before + ' ' : '') + words).slice(0, 500); sync(); grow(); ta.scrollTop = ta.scrollHeight;
    };
    r.onerror = e => { if (e.error !== 'aborted') { heard = true; say(/not-allowed|service-not-allowed|audio-capture/.test(e.error) ? 'as.micDenied' : 'as.micFail'); } };
    r.onend = () => { done(r); if (!heard) say('as.micFail'); else if (ta.value && isOpen && !phone()) ta.focus({ preventScroll: true }); bored(); };
    try { r.start(); } catch (e) { done(r); say('as.micFail'); }
  }
  mic.addEventListener('click', () => {
    if (rec) return hush();
    if (busy) return;
    if (allowed) return listen();
    say('as.micAsk', true); askOk.focus({ preventScroll: true });
  });
  askOk.addEventListener('click', () => { allowed = true; mic.focus({ preventScroll: true }); listen(); });
  askNo.addEventListener('click', () => { say(''); mic.focus({ preventScroll: true }); });

  /* ---- open / close ---- */
  function open() {
    if (isOpen) return;
    isOpen = true; root.classList.add('open'); btn.setAttribute('aria-expanded', 'true');
    if (phone()) win.setAttribute('aria-modal', 'true'); else win.removeAttribute('aria-modal');
    place();
    const hello = !talk.length;
    if (hello) { add('bot', () => t('as.hello')); showChips(P.start); }
    S.base(busy ? 'think' : failed ? 'error' : 'ready'); S.play('opening', hello ? 'wave2' : undefined);
    (phone() ? win : ta).focus({ preventScroll: true });
    bored();
  }
  function close(refocus = true) {
    if (!isOpen) return;
    hush(true);
    isOpen = false; clearTimeout(idle); root.classList.remove('open', 'drag'); btn.setAttribute('aria-expanded', 'false');
    closedFor = 0; S.base('sleepy'); S.play('closing'); place();
    if (refocus && !btn.classList.contains('off')) btn.focus({ preventScroll: true });
    else if (root.contains(document.activeElement)) document.activeElement.blur();
  }
  function toForm() {
    close(false);
    document.getElementById('topicsSkip').click();            // the page's own way to the form (works from any place)
    if (!phone()) document.querySelector('#cta input').focus({ preventScroll: true });
  }
  btn.addEventListener('click', open);
  $('.as-grip').addEventListener('click', () => { if (!dragged) close(); dragged = false; });   // the bar on top folds the window
  $('.as-veil').addEventListener('click', () => close());
  win.addEventListener('keydown', e => {
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.key === 'Tab' && phone()) {                         // the sheet is modal: focus stays in it
      const f = [...win.querySelectorAll('button:not(:disabled), a[href], textarea, .as-log')].filter(x => x.offsetParent);
      const a = document.activeElement, first = f[0], last = f[f.length - 1];
      if (e.shiftKey && (a === first || a === win)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && a === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ---- the page below doesn't get what happens in the window: cloud steps, snake, cube, arcade.
     Over the round / pill button the page still scrolls and steps as usual; only its taps stay here. ---- */
  for (const type of ['wheel', 'touchstart', 'touchmove', 'touchend', 'touchcancel', 'pointerdown', 'pointermove', 'pointerup', 'click', 'keydown'])
    root.addEventListener(type, e => { if (!(btn.contains(e.target) && /wheel|touch|move|keydown/.test(type))) e.stopPropagation(); }, { passive: true });
  root.addEventListener('wheel', e => {                       // no scrolling of the page through the window
    if (e.ctrlKey || btn.contains(e.target)) return;
    const box = log.contains(e.target) ? log : e.target === ta ? ta : null;
    if (!box || box.scrollHeight <= box.clientHeight + 1) e.preventDefault();
  }, { passive: false });
  // the cursor has left the page for the window: cubes and snake let go of it
  win.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') dispatchEvent(new PointerEvent('pointermove', { clientX: -1e4, clientY: -1e4, pointerType: 'mouse' })); });

  /* ---- phone: drag the sheet down to close ---- */
  let d0 = null;
  for (const h of [$('.as-grip'), $('.as-head')]) {
    h.addEventListener('pointerdown', e => {
      dragged = false;
      if (!phone() || !isOpen) return;
      d0 = { y: e.clientY, t: performance.now() }; h.setPointerCapture(e.pointerId); root.style.setProperty('--as-dy', '0px'); root.classList.add('drag');
    });
    h.addEventListener('pointermove', e => { if (!d0) return; if (Math.abs(e.clientY - d0.y) > 6) dragged = true; root.style.setProperty('--as-dy', Math.max(0, e.clientY - d0.y) + 'px'); });
    const end = e => {
      if (!d0) return;
      const dy = e.clientY - d0.y, v = dy / Math.max(1, performance.now() - d0.t); d0 = null;
      root.classList.remove('drag');
      if (e.type === 'pointerup' && (dy > 120 || (dy > 30 && v > 0.5))) close();
    };
    h.addEventListener('pointerup', end); h.addEventListener('pointercancel', end);
  }
  // phone keyboard: the sheet stands on it
  const vv = window.visualViewport;
  const kb = () => {
    if (!vv) return;
    const on = isOpen && phone();
    root.style.setProperty('--as-kb', on ? Math.max(0, innerHeight - vv.height - vv.offsetTop) + 'px' : '0px');
    if (on) root.style.setProperty('--as-vh', vv.height - 12 + 'px'); else root.style.removeProperty('--as-vh');
  };
  if (vv) { vv.addEventListener('resize', kb); vv.addEventListener('scroll', kb); }

  /* ---- the button steps aside: at the footer / arcade, while the window is open, while a phone visitor fills the form ---- */
  const footer = document.querySelector('footer'), cta = document.getElementById('cta');
  let typing = false;
  function place() {
    const low = footer.getBoundingClientRect().top < innerHeight - 8, f = cta.querySelector('form').getBoundingClientRect();
    const onForm = phone() && f.bottom > innerHeight - 80 && f.top < innerHeight - 10;   // phones: the fields are as wide as the screen
    if (!phone()) root.style.setProperty('--as-bw', btn.offsetWidth + 'px');   // the window grows out of the button and folds back into it
    btn.classList.toggle('off', isOpen || low || onForm || (typing && phone()));
    kb();
  }
  let raf = 0; const later = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; place(); }); };
  addEventListener('scroll', later, { passive: true });
  addEventListener('resize', () => { later(); grow(); });
  cta.addEventListener('focusin', () => { typing = true; place(); });
  cta.addEventListener('focusout', () => { typing = false; later(); });

  /* ---- language ---- */
  const words = () => {
    root.querySelectorAll('[data-i18n]').forEach(e => { e.textContent = t(e.dataset.i18n); });
    root.querySelectorAll('[data-i18n-ph]').forEach(e => { e.placeholder = t(e.dataset.i18nPh); });
    root.querySelectorAll('[data-i18n-aria]').forEach(e => { e.setAttribute('aria-label', t(e.dataset.i18nAria)); });
    micLabel(); if (askBox.dataset.k) askText.textContent = t(askBox.dataset.k);
    setState(state);
  };
  addEventListener('ic-lang', () => { words(); talk.forEach(e => { if (!e.busy) e.node.textContent = e.text(); }); if (chips) showChips(chipIds); });

  words(); S.base('sleepy'); place();
  if (/[?&]debug\b/.test(location.search)) window.__assistant = { open, close, fail: () => { window.__assistantFail = true; }, get state() { return state; }, sprite: S };
})();
