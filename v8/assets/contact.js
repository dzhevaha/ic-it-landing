/* ic-it — the contact form in a popup. Opened by the footer button (.f-contact) on every page and by the assistant
   ("window.icContact.open(from)"). A native <dialog>: focus stays inside, Esc closes; focus goes back to the button that
   opened it. Words from assets/i18n.js ("cta.*"). The form sends nothing yet (as before): it thanks the visitor. */
(() => {
  const t = (k, d) => (window.icI18n ? icI18n.t(k) : d);
  const dlg = document.createElement('dialog');
  dlg.className = 'contact-dlg';
  dlg.setAttribute('aria-labelledby', 'contactTitle');
  dlg.innerHTML = `
    <button class="contact-x" type="button" data-i18n-aria="cta.close"></button>
    <h2 class="display" id="contactTitle" data-i18n="cta.text"></h2>
    <form class="contact-form">
      <div class="contact-fields">
        <input type="email" name="email" autocomplete="email" required data-i18n-ph="cta.ph" data-i18n-aria="cta.email">
        <textarea name="message" rows="4" data-i18n-ph="cta.msgPh" data-i18n-aria="cta.msg"></textarea>
      </div>
      <button class="contact-send" type="submit" data-i18n="cta.send"></button>
      <p class="contact-ok" role="status"></p>
    </form>`;
  document.body.appendChild(dlg);
  const form = dlg.querySelector('form'), ok = dlg.querySelector('.contact-ok'), sendBtn = dlg.querySelector('.contact-send');
  let from = null;

  const words = () => {
    dlg.querySelectorAll('[data-i18n]').forEach(e => { e.textContent = t(e.dataset.i18n, e.textContent); });
    dlg.querySelectorAll('[data-i18n-ph]').forEach(e => { e.placeholder = t(e.dataset.i18nPh, ''); });
    dlg.querySelectorAll('[data-i18n-aria]').forEach(e => { e.setAttribute('aria-label', t(e.dataset.i18nAria, '')); });
    if (ok.textContent) ok.textContent = t('cta.thanks', 'Thank you');
  };
  words(); addEventListener('ic-lang', words);

  function open(opener) {
    if (dlg.open) return;
    from = opener || document.activeElement;
    document.documentElement.classList.add('contact-on');
    dlg.showModal();
    if (matchMedia('(hover: hover)').matches) form.email.focus(); else dlg.focus();
  }
  // the dialog's own 'close' event can come late (the browser queues it), so the page is unlocked right away as well
  function done() {
    document.documentElement.classList.remove('contact-on');
    if (from && from.isConnected) from.focus({ preventScroll: true });
    from = null;
  }
  function close() { if (dlg.open) { dlg.close(); done(); } }
  dlg.addEventListener('cancel', () => setTimeout(() => { if (!dlg.open) done(); }));   // Esc
  dlg.addEventListener('close', done);
  dlg.querySelector('.contact-x').addEventListener('click', close);
  dlg.addEventListener('click', e => { if (e.target === dlg) close(); });   // a click on the backdrop
  // the page below doesn't get what happens in the popup (keyboard steps of the topic cloud, cubes, snake)
  for (const type of ['keydown', 'wheel', 'pointerdown', 'pointermove', 'touchstart', 'touchmove'])
    dlg.addEventListener(type, e => e.stopPropagation(), { passive: true });
  form.addEventListener('submit', e => {
    e.preventDefault();
    sendBtn.disabled = true; ok.textContent = t('cta.thanks', 'Thank you');
    setTimeout(() => { form.reset(); sendBtn.disabled = false; ok.textContent = ''; close(); }, 1600);
  });
  form.addEventListener('input', () => { ok.textContent = ''; });

  document.querySelectorAll('.f-contact').forEach(b => b.addEventListener('click', () => open(b)));
  if (location.hash === '#contact') open();
  window.icContact = { open, close };
})();
