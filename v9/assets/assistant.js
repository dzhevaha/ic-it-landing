/* ic assistant — a section of the page (in place of the old contact form, #asHost). Answers come from
   window.icAssistantProvider (assistant-answers.js), the animated mark from window.icSprite (assistant-mark.js), words from
   assets/i18n.js ("as.*"). The contact form itself lives in a popup (assets/contact.js, window.icContact).
   The talk lives until the page is reloaded.
   v9: "See Deep in IC" instead of the greeting, three big starters whose icons move on hover, the contact form and the
   white paper inside the answer, "See you with IC" under the window, the magnifier entrance (assistant-lens.js). */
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
  const bye = el('p', 'as-bye'); bye.dataset.i18n = 'as.bye'; root.appendChild(bye);
  // the starters' icons: each part that moves has its own class (assistant.css)
  const ICONS = {
    is: '<g class="ic-r"><path d="M4 16a12 12 0 1 0 12-12c-3.35.01-6.57 1.32-8.99 3.65L4 10.67"/><path d="M4 4v6.67h6.67"/></g><path class="ic-h1" d="M16 16V9.33"/><path class="ic-h2" d="M16 16l5.33 2.67"/>',
    does: '<path class="ic-l1" d="M17.11 2.91a2.67 2.67 0 0 0-2.22 0L3.47 8.11a1.33 1.33 0 0 0 0 2.44l11.44 5.21a2.67 2.67 0 0 0 2.21 0l11.44-5.2a1.33 1.33 0 0 0 0-2.44z"/><path class="ic-l2" d="M2.67 16c0 .52.3.99.77 1.21l11.47 5.22a2.67 2.67 0 0 0 2.2 0l11.44-5.2c.48-.22.79-.7.78-1.23"/><path class="ic-l3" d="M2.67 22.67c0 .52.3.99.77 1.21l11.47 5.22a2.67 2.67 0 0 0 2.2 0l11.44-5.2c.48-.22.79-.7.78-1.23"/>',
    use: '<rect x="5.33" y="5.33" width="21.34" height="21.34" rx="2.67"/><rect class="ic-c" x="12" y="12" width="8" height="8" rx="1.33"/><path class="ic-pt" d="M12 2.67v2.66M20 2.67v2.66"/><path class="ic-pb" d="M12 26.67v2.66M20 26.67v2.66"/><path class="ic-pl" d="M2.67 12h2.66M2.67 20h2.66"/><path class="ic-pr" d="M26.67 12h2.66M26.67 20h2.66"/>',
  };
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
  // a form / a paper inside the answer: the whole card in view, even if the answer's first line then scrolls away (small phones)
  const showCard = n => {
    const c = n.querySelector('.as-card'); if (!c) return;
    const a = c.getBoundingClientRect(), b = log.getBoundingClientRect(), low = a.bottom + 44 - b.bottom;
    if (low > 0) log.scrollTop += Math.min(low, a.top - b.top - 20);
  };
  function add(kind, text) {
    const e = { text, node: el('div', 'as-msg ' + (kind === 'err' ? 'bot err' : kind)), t: el('p', '', text()) };
    e.node.appendChild(e.t);
    talk.push(e); log.appendChild(e.node); return e;
  }
  function linkRow(links) {
    const row = el('div', 'as-row');
    for (const l of links) {
      const b = el(l.form ? 'button' : 'a', 'as-chip act', l.form ? t('as.team') : l.mail || l.tel);
      if (l.form) { b.type = 'button'; b.dataset.i18n = 'as.team'; b.addEventListener('click', () => { if (!busy) ask(P.label('team'), 'team'); }); }
      else b.href = l.mail ? 'mailto:' + l.mail : 'tel:' + l.tel.replace(/\(0\)|[^+\d]/g, '');
      row.appendChild(b);
    }
    log.appendChild(row);
  }
  // the first three: wide buttons with an icon
  function starters() {
    chips = el('div', 'as-start'); chips.setAttribute('role', 'group'); chips.setAttribute('aria-label', t('as.suggest'));
    for (const id of chipIds) {
      const b = el('button', 'as-st ' + id); b.type = 'button'; b.title = t('as.s.' + id);
      b.innerHTML = `<svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[id]}</svg>`;
      b.appendChild(el('span', '', P.label(id)));
      b.addEventListener('click', () => { if (!busy) ask(P.label(id), id); });
      // the icon moves at once under the cursor / with the keyboard focus, and always finishes its move
      const stir = () => { clearTimeout(b.stirT); b.classList.add('go'); b.stirT = setTimeout(() => b.classList.remove('go'), 800); };
      b.stir = stir;
      b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && !b.classList.contains('go')) stir(); });
      b.addEventListener('focus', () => { if (b.matches(':focus-visible')) stir(); });
      chips.appendChild(b);
    }
    log.appendChild(chips);
  }
  function showChips(ids) {
    if (chips) chips.remove();
    chips = null; chipIds = ids || [];
    if (!chipIds.length) return;
    if (chipIds === P.start) return starters();
    chips = el('div', 'as-row as-sug'); chips.setAttribute('role', 'group'); chips.setAttribute('aria-label', t('as.suggest'));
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
  /* ---- inside an answer: the contact form, the white paper being made, the white paper ---- */
  const tEl = (tag, cls, key) => { const e = el(tag, cls, t(key)); e.dataset.i18n = key; return e; };
  const wait = ms => new Promise(r => setTimeout(r, reduce.matches ? Math.min(ms, 300) : ms));
  function contactForm(box, topicKey) {
    const f = el('form', 'as-card as-cf'); f.noValidate = false;
    f.innerHTML = `<div class="as-cf-r"><input name="name" autocomplete="name" required maxlength="80" data-i18n-ph="as.f.name" data-i18n-aria="as.f.name"><input name="contact" autocomplete="email" required maxlength="120" data-i18n-ph="as.f.contact" data-i18n-aria="as.f.contact"></div>
      <p class="as-cf-n"><span data-i18n="as.f.note"></span> <a href="datenschutz.html" target="_blank" rel="noopener" data-i18n="as.f.priv"></a></p><button class="as-btn" type="submit" data-i18n="as.f.send"></button>`;
    const c = f.elements.contact, isMail = v => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v), isTel = v => v.replace(/\D/g, '').length >= 6;
    c.addEventListener('input', () => c.setCustomValidity(''));
    f.querySelector('button').addEventListener('click', () => { const v = c.value.trim(); c.setCustomValidity(!v || isMail(v) || isTel(v) ? '' : t('as.f.bad')); });
    f.addEventListener('submit', async e => {
      e.preventDefault(); if (busy) return;
      const name = f.elements.name.value.trim(), contact = c.value.trim(), mail = isMail(contact);
      f.remove(); keepFocus();
      const text = () => t(mail ? 'as.f.okMail' : 'as.f.okTel').replace('{n}', () => name.split(/\s+/)[0]).replace('{c}', () => contact);
      await answer({ text: text(), again: text, next: ['is', 'use'], card: b => {
        const d = el('div', 'as-card as-sent'); d.appendChild(tEl('b', '', 'as.f.sent'));
        const l = el('dl'); for (const [k, v] of [['as.f.kName', name], ['as.f.kContact', contact], ['as.f.kTopic', null]]) { l.appendChild(tEl('dt', '', k)); l.appendChild(v == null ? tEl('dd', '', topicKey) : el('dd', '', v)); }
        d.appendChild(l); b.appendChild(d);
      } });
    });
    words(f); box.appendChild(f);
  }
  async function makePaper(box) {
    const d = el('div', 'as-card as-make'); d.appendChild(tEl('b', '', 'as.w.make'));
    const ul = el('ul'), li = ['as.w.s1', 'as.w.s2', 'as.w.s3'].map(k => { const x = el('li'); x.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.5"/><path d="M4.8 8.2l2.2 2.2 4.2-4.6"/></svg>'; x.appendChild(tEl('span', '', k)); ul.appendChild(x); return x; });
    const bar = el('div', 'as-bar'); bar.appendChild(el('i')); d.append(ul, bar); box.appendChild(d); follow(box); showCard(box);
    for (let i = 0; i < 3; i++) {
      li[i].className = 'on'; bar.firstChild.style.transform = `scaleX(${[.34, .68, 1][i]})`;
      await wait([900, 1100, 1900][i]); li[i].className = 'ok';
    }
    await wait(350);
  }
  function paper(box) {
    const d = el('div', 'as-card as-wp'), r = el('div');
    d.innerHTML = `<img src="assets/white-paper-cover.webp" width="118" height="167" alt="" decoding="async">`;
    const a = tEl('a', 'as-btn', 'as.w.dl'); a.href = 'assets/white-paper-sample.pdf'; a.download = 'ic-it-white-paper-sample.pdf';
    r.append(tEl('b', '', 'as.w.t'), tEl('p', '', 'as.w.p'), a); d.appendChild(r); box.appendChild(d);
  }
  async function run(q) {
    hush(true);
    const chipFocus = chips && chips.contains(document.activeElement);
    busy = true; sync(); showChips([]); if (chipFocus) keepFocus();
    setState('think'); S.base('think'); S.play('send');
    const dots = el('div', 'as-msg bot wait'); dots.innerHTML = '<i></i><i></i><i></i>'; log.appendChild(dots); toEnd();
    live.textContent = t('as.st.think');
    let r = null;
    try { r = await P.ask(q.text, { lang: icI18n.lang, topic: q.topic }); } catch (e) { /* shown as the error below */ }
    dots.remove();
    if (!r || !r.text) { fail(q); return; }
    await answer(r);
  }
  // r.form: topic of the request → the form · r.paper → the white paper is made, then handed over (r.then) · r.card(box): anything else
  async function answer(r) {
    busy = true; sync(); showChips([]);
    const again = r.again || (() => r.text), e = add('bot', again);
    e.t.textContent = ''; e.busy = true;
    setState('talk'); S.base('talk');
    await typeOut(e, r.text);
    e.busy = false; e.t.textContent = again(); live.textContent = again();
    if (r.paper) { setState('make'); S.base('think'); await makePaper(e.node); return answer(r.then); }
    if (r.file) paper(e.node);
    if (r.form) contactForm(e.node, r.form);
    if (r.card) r.card(e.node);
    if (r.links) linkRow(r.links);
    busy = false; sync(); setState('ready');
    S.base('ready'); S.play(r.unsure ? 'unsure' : 'done');
    showChips(r.next); follow(e.node);
    showCard(e.node);
    bored();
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
  function typeOut({ node, t: p }, text) {
    if (reduce.matches) { p.textContent = text; return Promise.resolve(); }
    const words = text.split(/(?<=\s)/); let i = 0;
    return new Promise(done => {
      const step = () => {
        i = document.hidden ? words.length : i + 1;
        p.textContent = words.slice(0, i).join(''); follow(node);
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
  function words(box = root) {
    box.querySelectorAll('[data-i18n]').forEach(e => { e.textContent = t(e.dataset.i18n); });
    box.querySelectorAll('[data-i18n-ph]').forEach(e => { e.placeholder = t(e.dataset.i18nPh); });
    box.querySelectorAll('[data-i18n-aria]').forEach(e => { e.setAttribute('aria-label', t(e.dataset.i18nAria)); });
    if (box !== root) return;
    micLabel(); fullLabel(); if (askBox.dataset.k) askText.textContent = t(askBox.dataset.k);
    setState(state);
  }
  addEventListener('ic-lang', () => { words(); talk.forEach(e => { if (!e.busy) e.t.textContent = e.text(); }); if (chips) showChips(chipIds); });

  words(); S.base('ready');
  add('bot', () => t('as.hello')).node.classList.add('as-hello'); showChips(P.start);   // the hello (it says it's a demo) shows once the talk starts
  if ('IntersectionObserver' in window) {
    // no cursor (phones): the icons move once, one after another, when the form is there
    if (matchMedia('(hover: none)').matches) {
      const st = new IntersectionObserver(es => {
        if (!es.some(e => e.isIntersecting) || win.classList.contains('pre')) return;
        st.disconnect(); root.querySelectorAll('.as-st').forEach((b, i) => setTimeout(b.stir, 700 + i * 180));
      }, { threshold: 0.6 });
      st.observe(win); root.addEventListener('as-ready', () => { st.unobserve(win); st.observe(win); });
    }
    const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); bored(); } }, { threshold: 0.4 });
    io.observe(win);
  }
  /* ---- the entrance: the magnifier reads "See Deep in IC" and turns into the mark (assistant-lens.js). Its picture is
     fetched one screen ahead; it plays once, when the place is in the middle of the screen. Any touch or key skips it. ---- */
  function entrance() {
    const L = window.icLens;
    if (!L || !L.can() || !('IntersectionObserver' in window)) return;
    win.classList.add('pre'); root.classList.add('wait');
    const show = L.prepare({ win, hi: $('.as-hi'), mark: $('.as-px'),
      onOpen: now => { win.classList.remove('pre'); if (!now) win.classList.add('opening'); root.classList.remove('wait'); },
      onEnd: () => { root.dispatchEvent(new Event('as-ready')); near.disconnect(); mid.disconnect(); root.removeEventListener('focusin', show.skip); root.removeEventListener('pointerdown', show.skip); setTimeout(() => win.classList.remove('opening'), 900); } });
    const near = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { near.disconnect(); L.load(); } }, { rootMargin: '100% 0px' });
    const mid = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { mid.disconnect(); show.start(); } }, { rootMargin: '-12% 0px -22% 0px', threshold: 0.6 });
    near.observe(win); mid.observe(win);
    root.addEventListener('focusin', show.skip); root.addEventListener('pointerdown', show.skip);
    return show;
  }
  entrance();
  if (/[?&]debug\b/.test(location.search)) window.__assistant = { fail: () => { window.__assistantFail = true; }, get state() { return state; }, sprite: S, entrance };
  void isOpen;
})();
