/* ic assistant — a section of the page (in place of the old contact form, #asHost). Answers come from
   window.icAssistantProvider (assistant-answers.js), the animated mark from window.icSprite (assistant-mark.js), words from
   assets/i18n.js ("as.*"). The contact form itself lives in a popup (assets/contact.js, window.icContact).
   The talk lives until the page is reloaded. */
(() => {
  const host = document.getElementById('asHost');
  if (!host) return;
  const P = window.icAssistantProvider, S = window.icSprite, t = k => icI18n.t(k);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)'), phone = () => icPhone();
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const root = el('div', 'as');
  root.innerHTML = `
    <div class="as-win rest" role="region" aria-labelledby="asName">
      <div class="as-head"><svg class="as-px" aria-hidden="true" focusable="false"></svg><div class="as-id"><h3 class="display"><span id="asName" data-i18n="as.name"></span><span class="as-tag">Demo</span></h3><p class="as-status"></p></div><p class="as-hi" data-i18n="as.hi"></p><button class="as-full" type="button" aria-pressed="false"><svg class="i-on" viewBox="0 0 20 20" aria-hidden="true"><path d="M12 3h5v5M17 3l-6 6M8 17H3v-5M3 17l6-6" fill="none" stroke="currentColor" stroke-width="1.5"/></svg><svg class="i-off" viewBox="0 0 20 20" aria-hidden="true"><path d="M16 9h-5V4M11 9l6-6M4 11h5v5M9 11l-6 6" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></button></div>
      <div class="as-log" tabindex="0" role="group" data-i18n-aria="as.log"></div>
      <div class="as-ask" role="group" hidden><p></p><div class="as-row"><button class="as-chip act" type="button" data-i18n="as.micOk"></button><button class="as-chip" type="button" data-i18n="as.micNo"></button></div></div>
      <form class="as-form"><textarea rows="1" maxlength="500" data-i18n-ph="as.ph" data-i18n-aria="as.ph"></textarea>
        <button class="as-mic" type="button" aria-pressed="false" hidden><svg viewBox="0 0 18 18" aria-hidden="true"><path d="M9 1.5a2.5 2.5 0 0 1 2.5 2.5v5a2.5 2.5 0 0 1-5 0V4A2.5 2.5 0 0 1 9 1.5zM3.5 9a5.5 5.5 0 0 0 11 0M9 14.5v2.5" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></button>
        <button class="as-send" type="submit" data-i18n-aria="as.send" disabled><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 15V2M2.5 7.5L8 2l5.5 5.5" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></button></form>
      <div class="as-sr" aria-live="polite"></div>
    </div>`;
  host.appendChild(root);
  const $ = s => root.querySelector(s);
  const win = $('.as-win'), log = $('.as-log'), form = $('.as-form'), ta = $('textarea'), send = $('.as-send'), status = $('.as-status'), live = $('.as-sr');
  S.mount($('.as-px'));
  const isOpen = true;                                        // always on the page (kept for the shared logic below)

  /* ---- talk ---- */
  // entries: { text(), node } — text() is asked again when the language changes
  const talk = [];
  let busy = false, failed = null, state = 'ready', chips = null, chipIds = P.start, idle = 0, noteT = 0;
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
      if (l.form) { b.type = 'button'; b.dataset.i18n = 'as.form'; b.addEventListener('click', () => window.icContact && icContact.open(b)); }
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
  // the pressed chip disappears: focus goes to the field (on phones to the log, so no keyboard pops up)
  const keepFocus = () => { if (!root.contains(document.activeElement)) (phone() ? log : ta).focus({ preventScroll: true }); };
  /* ---- the window starts compact (mark, greeting, four questions, field) and grows to its working height with the first
     question; the page then moves just enough to keep the field in view ---- */
  let rest = true, restH = 0;
  function wake() {
    if (!rest) return;
    rest = false;
    const h0 = win.offsetHeight;
    win.style.transition = 'none'; win.classList.remove('rest');
    const h1 = win.offsetHeight;                              // the working height
    restH = h0; host.dataset.grow = Math.max(0, h1 - h0);
    win.style.height = h0 + 'px'; void win.offsetHeight;
    win.style.transition = ''; win.style.height = '';
    const r = win.getBoundingClientRect(), over = r.top + h1 + 16 - innerHeight;
    if (over > 0 && !(phone() && document.activeElement === ta)) scrollBy({ top: Math.min(over, r.top - 16), behavior: reduce.matches ? 'instant' : 'smooth' });
  }
  if (window.ResizeObserver) new ResizeObserver(() => { if (!rest && restH && !win.classList.contains('full')) host.dataset.grow = Math.max(0, win.offsetHeight - restH); }).observe(win);
  function ask(text, topic = null) {
    wake();
    if (failed) { failed.row.remove(); failed = null; }
    add('me', topic ? () => P.label(topic) : () => text);
    run({ text, topic });
  }
  async function run(q) {
    hush(true);
    const chipFocus = chips && chips.contains(document.activeElement);
    busy = true; sync(); showChips([]); if (chipFocus) keepFocus();
    setState('think'); S.base('think'); S.play('send');
    const wait = el('div', 'as-msg bot wait'); wait.innerHTML = '<i></i><i></i><i></i>'; log.appendChild(wait); toEnd();
    live.textContent = t('as.st.think');
    let r = null;
    try { r = await P.ask(q.text, { lang: icI18n.lang, topic: q.topic }); } catch (e) { /* shown as the error below */ }
    wait.remove();
    if (!r || !r.text) { fail(q); return; }
    const again = r.again || (() => r.text), e = add('bot', again);
    e.node.textContent = ''; e.busy = true;
    setState('talk'); S.base('talk');
    await typeOut(e.node, r.text);
    e.busy = false; e.node.textContent = again(); live.textContent = again();
    if (r.links) linkRow(r.links);
    busy = false; sync(); setState('ready');
    S.base('ready'); S.play(r.unsure ? 'unsure' : 'done');
    showChips(r.next); follow(e.node); bored();
  }
  function fail(q) {
    busy = false;
    const e = add('err', () => t('as.err')), row = el('div', 'as-row'), b = el('button', 'as-chip act', t('as.retry'));
    b.type = 'button'; b.dataset.i18n = 'as.retry'; row.appendChild(b); log.appendChild(row);
    failed = { row };
    b.addEventListener('click', () => { if (busy) return; failed = null; row.remove(); e.node.remove(); talk.splice(talk.indexOf(e), 1); run(q); });
    setState('error'); S.base('error');
    live.textContent = t('as.err'); sync(); toEnd();
  }
  function typeOut(node, text) {
    if (reduce.matches) { node.textContent = text; return Promise.resolve(); }
    const words = text.split(/(?<=\s)/); let i = 0;
    return new Promise(done => {
      const step = () => {
        i = document.hidden ? words.length : i + 1;
        node.textContent = words.slice(0, i).join(''); follow(node);
        if (i < words.length) setTimeout(step, 45); else done();
      };
      step();
    });
  }

  /* ---- field: the mark moves along with the typing ---- */
  const sync = () => { send.disabled = busy || !ta.value.trim(); };
  const grow = () => { ta.style.height = '40px'; const h = Math.max(40, Math.min(120, ta.scrollHeight)); ta.style.height = h + 'px'; ta.style.overflowY = h >= 120 ? 'auto' : 'hidden'; };
  ta.addEventListener('input', () => {
    sync(); grow();
    if (busy || rec) return;
    if (ta.value) { setState('note'); S.base('note'); S.play('note'); }
    clearTimeout(noteT); noteT = setTimeout(() => { if (!busy && !rec && state === 'note') { setState('ready'); S.base('ready'); } }, 1200);
    bored();
  });
  ta.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit(); } });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const v = ta.value.trim(); if (!v || busy) return;
    hush(true);
    ta.value = ''; grow(); clearTimeout(noteT); ask(v);
  });
  function bored() {                                          // nothing happens for a while: the small arc makes a lap
    clearTimeout(idle);
    if (!busy) idle = setTimeout(() => { if (state === 'ready' && !ta.value) S.play('bored'); bored(); }, 16000);
  }
  $('.as-px').addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && state === 'ready') S.play('wave2'); });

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
    if (!busy) { setState('ready'); S.base('ready'); }
  }
  async function listen() {
    say('');
    const r = rec = new Rec(), lang = icI18n.lang === 'de' ? 'de-DE' : 'en-US', before = ta.value.trim();
    let heard = false;
    r.lang = lang; r.interimResults = true; r.continuous = false;
    micLabel(); setState('listen'); S.base('listen');
    try { if ('processLocally' in r && Rec.available && await Rec.available({ langs: [lang], processLocally: true }) === 'available') r.processLocally = true; } catch (e) { /* not offered: the usual way */ }
    if (rec !== r) return;
    r.onresult = e => {
      const words = [...e.results].map(x => x[0].transcript).join('').trim();
      if (!words) return;
      heard = true; ta.value = ((before ? before + ' ' : '') + words).slice(0, 500); sync(); grow(); ta.scrollTop = ta.scrollHeight;
    };
    r.onerror = e => { if (e.error !== 'aborted') { heard = true; say(/not-allowed|service-not-allowed|audio-capture/.test(e.error) ? 'as.micDenied' : 'as.micFail'); } };
    r.onend = () => { done(r); if (!heard) say('as.micFail'); else if (ta.value && !phone()) ta.focus({ preventScroll: true }); bored(); };
    try { r.start(); } catch (e) { done(r); say('as.micFail'); }
  }
  mic.addEventListener('click', () => {
    wake();
    if (rec) return hush();
    if (busy) return;
    if (allowed) return listen();
    say('as.micAsk', true); askOk.focus({ preventScroll: true });
  });
  askOk.addEventListener('click', () => { allowed = true; mic.focus({ preventScroll: true }); listen(); });
  askNo.addEventListener('click', () => { say(''); mic.focus({ preventScroll: true }); });
  win.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (rec) { e.preventDefault(); hush(); } else if (full) { e.preventDefault(); setFull(false); }
  });

  /* ---- phones: the chat over the whole screen and back (the button in the corner of the header) ---- */
  const fullBtn = $('.as-full');
  let full = false;
  const fullLabel = () => { fullBtn.setAttribute('aria-pressed', String(full)); fullBtn.setAttribute('aria-label', t(full ? 'as.fullOff' : 'as.full')); fullBtn.title = t(full ? 'as.fullOff' : 'as.full'); };
  function setFull(on) {
    if (full === on) return;
    if (on) wake();
    full = on; win.classList.toggle('full', on); document.documentElement.classList.toggle('as-full-on', on);
    fullLabel(); if (on) toEnd();
  }
  fullBtn.addEventListener('click', () => setFull(!full));
  addEventListener('resize', () => { if (full && !phone()) setFull(false); });
  // the headline and the text above the chat: their height (+ the gap) tells the chat how tall it may be on a phone
  const head = document.querySelector('#cta .cta-text'), cta = document.getElementById('cta');
  if (head && cta && window.ResizeObserver) {
    const measure = () => host.style.setProperty('--as-head', Math.ceil(head.getBoundingClientRect().height + (parseFloat(getComputedStyle(cta).rowGap) || 0)) + 'px');
    new ResizeObserver(measure).observe(head); measure();
  }

  /* ---- the page around doesn't get what happens in the assistant: cubes, snake, keyboard steps. The wheel scrolls the
     talk and, at its ends, the page as usual. A swipe inside the talk stays in the talk. ---- */
  for (const type of ['pointerdown', 'pointermove', 'pointerup', 'click', 'keydown'])
    root.addEventListener(type, e => e.stopPropagation(), { passive: true });
  for (const type of ['touchstart', 'touchmove', 'touchend', 'touchcancel'])
    root.addEventListener(type, e => { if (log.contains(e.target) || e.target === ta) e.stopPropagation(); }, { passive: true });
  // the cursor has gone into the assistant: cubes and snake let go of it
  win.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') dispatchEvent(new PointerEvent('pointermove', { clientX: -1e4, clientY: -1e4, pointerType: 'mouse' })); });

  /* ---- language ---- */
  const words = () => {
    root.querySelectorAll('[data-i18n]').forEach(e => { e.textContent = t(e.dataset.i18n); });
    root.querySelectorAll('[data-i18n-ph]').forEach(e => { e.placeholder = t(e.dataset.i18nPh); });
    root.querySelectorAll('[data-i18n-aria]').forEach(e => { e.setAttribute('aria-label', t(e.dataset.i18nAria)); });
    micLabel(); fullLabel(); if (askBox.dataset.k) askText.textContent = t(askBox.dataset.k);
    setState(state);
  };
  addEventListener('ic-lang', () => { words(); talk.forEach(e => { if (!e.busy) e.node.textContent = e.text(); }); if (chips) showChips(chipIds); });

  words(); S.base('ready');
  add('bot', () => t('as.hello')).node.classList.add('as-hello'); showChips(phone() ? P.start.filter(id => id !== 'bank') : P.start);   // phones: three, so the compact block fits with room for the cubes   // the hello (it says it's a demo) shows once the talk starts
  // the first time the assistant comes into view it says hello (after the mark's intro)
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); bored(); } }, { threshold: 0.4 });
    io.observe(win);
  }
  if (/[?&]debug\b/.test(location.search)) window.__assistant = { fail: () => { window.__assistantFail = true; }, get state() { return state; }, sprite: S };
  void isOpen;
})();
