/* ic-it — languages: dictionary + footer dropdown. Shared by every page.
   Mark-up: data-i18n="key" (text), data-i18n-ph="key" (placeholder), data-i18n-aria="key" (aria-label).
   Language order: ?lang= in the URL → saved choice → browser language → English.
   Legal pages (AGB, Datenschutz, Impressum) exist only in German (as on ic-it.eu); there the language
   switches the page chrome and shows a "German only" note. */
(() => {
  const LANGS = [
    { code: 'en', label: 'EN', name: 'English' },
    { code: 'de', label: 'DE', name: 'Deutsch' },
  ];
  const T = {
    en: {
      'meta.title': 'ic-it — IT. Simply. Works.',
      'meta.desc': 'Intercomputer Global Services GmbH delivers end-to-end IT solutions for complex business needs.',
      'hero.title': 'IT. Simply. Works.',
      'hero.text': 'Intercomputer Global Services GmbH delivers end-to-end IT solutions for complex business needs across Enterprise Information Management, Business Process Management, FinTech, integrations, and e-commerce.',
      'aria.cube': 'ic-it 3D cube', 'aria.clients': 'Clients', 'aria.lang': 'Language', 'aria.home': 'ic-it — home page',
      tags: ['EIM', 'BPM', 'FinTech', 'Payments', 'Banking', 'Investment', 'Integration', 'E-Commerce', 'Analytics', 'Enterprise Platforms', 'Security'],
      // topic cloud: the tags of each topic, in the order of "tags"
      topics: [
        ['ECM', 'DMS', 'Document Management', 'Digital Archive', 'Records Management', 'E-Signature', 'Content Management', 'Knowledge Management', 'Information Governance', 'Document Workflow'],
        ['Business Processes', 'Workflows', 'Process Management', 'Process Automation', 'Approval Flows', 'Case Management', 'Business Rules', 'Task Management', 'Orchestration', 'Process Monitoring'],
        ['Digital Banking', 'Open Banking', 'Banking Platforms', 'Financial Services', 'Investment Platforms', 'Account Management', 'Financial Data', 'Banking APIs', 'FinTech Integration'],
        ['Payment Processing', 'Payment Gateways', 'Card Payments', 'SEPA', 'Instant Payments', 'Online Payments', 'Payment APIs', 'Transaction Processing', 'Payment Security', 'Reconciliation'],
        ['Core Banking', 'Online Banking', 'Mobile Banking', 'Account Services', 'Customer Onboarding', 'KYC', 'AML', 'Transaction Management', 'Banking APIs', 'Banking Integration'],
        ['Investment Platforms', 'Portfolio Management', 'Asset Management', 'Trading', 'Securities', 'Wealth Management', 'Fund Management', 'Investment Analytics', 'Market Data', 'Investor Portals'],
        ['System Integration', 'APIs', 'API Management', 'Microservices', 'Middleware', 'ETL', 'ESB', 'Data Exchange', 'Third-Party Integration', 'Legacy Integration'],
        ['B2B', 'B2C', 'Online Stores', 'Marketplaces', 'Product Catalogs', 'Order Management', 'Payments', 'Customer Accounts', 'Pricing', 'E-Commerce Integration'],
        ['BI', 'Dashboards', 'Reporting', 'Data Visualization', 'Financial Analytics', 'Customer Analytics', 'Operational Analytics', 'KPIs', 'Predictive Analytics', 'Real-Time Analytics'],
        ['Customer Portals', 'B2B Portals', 'Self-Service', 'Intranets', 'Enterprise Applications', 'Web Applications', 'Mobile Applications', 'SaaS', 'Cloud Platforms', 'Digital Platforms'],
        ['IAM', 'KYC', 'AML', 'Authentication', 'SSO', 'MFA', 'Access Control', 'Encryption', 'Fraud Detection', 'Compliance'],
      ],
      'topics.skip': 'Skip',
      'sol.title': 'Solutions We Build',
      'sol.text': 'We combine deep technical expertise with a strong understanding of business to make complex systems simple, reliable, and effective.',
      'sol.1.t': 'Enterprise Information Management',
      'sol.1.p': 'One reliable place for business documents and corporate knowledge, with archiving, fast search, access control, and digital signatures.',
      'sol.2.t': 'FinTech',
      'sol.2.p': 'Digital financial solutions for investment platforms, online banking, and payments, with secure verification and automated processing.',
      'sol.3.t': 'BPM & Integrations',
      'sol.3.p': 'End-to-end business processes and connected enterprise systems, with orchestration, data exchange, and workflow monitoring.',
      'sol.4.t': 'E-Commerce',
      'sol.4.p': 'E-commerce solutions for the full operational flow, from incoming goods to fulfilment and sales analysis, for B2B and B2C.',
      'cta.title': 'IT. Built Deep. Made Simple.',
      'cta.text': 'Let’s discuss your next project.',
      'cta.ph': 'Enter your email', 'cta.email': 'Email', 'cta.msgPh': 'What’s your request about?', 'cta.msg': 'Message',
      'cta.btn': 'Get in Touch', 'cta.thanks': 'Thank you', 'cta.up': 'Scroll up',
      'cta.textAs': 'Let’s discuss your next project: just ask our virtual assistant.', 'cta.send': 'Send message', 'cta.close': 'Close',
      'f.city': '44388 Dortmund, Germany',
      'legal.back': '← Back to home',
      'legal.deOnly': 'This page is available in German only.',
      'arcade.hint': 'Click or tap to launch the ball', 'arcade.label': 'Mini game: break the pixels',
      'as.bye': 'See you with IC', 'as.team': 'Talk to the team', 'as.st.make': 'Preparing your white paper…',
      'as.s.is': 'Who we are', 'as.s.does': 'What we build', 'as.s.use': 'What we work with',
      'as.f.name': 'Your name', 'as.f.contact': 'E-mail or phone', 'as.f.note': 'We use your details only to answer this request. See', 'as.f.priv': 'Datenschutz.', 'as.f.send': 'Send request',
      'as.f.bad': 'Please enter an e-mail address or a phone number.', 'as.f.okMail': 'Thank you, {n}. Your request is with our team. We will write to you at {c}.', 'as.f.okTel': 'Thank you, {n}. Your request is with our team. We will call you at {c}.',
      'as.f.sent': 'Request sent', 'as.f.kName': 'Name', 'as.f.kContact': 'Contact', 'as.f.kTopic': 'Topic', 'as.t.approve': 'Automated approvals', 'as.t.paper': 'White paper: one archive', 'as.t.project': 'New project',
      'as.w.make': 'Preparing your white paper', 'as.w.s1': 'Your answers', 'as.w.s2': 'Similar projects', 'as.w.s3': 'Building the PDF', 'as.w.t': 'One archive for every customer file', 'as.w.p': 'Sample white paper for Sample Bank AG\nPDF, 2 pages', 'as.w.dl': 'Download',
      'as.name': 'ic assistant', 'as.close': 'Close the assistant', 'as.log': 'Conversation', 'as.send': 'Send', 'as.ph': 'Ask about your project', 'as.suggest': 'Suggested questions',
      'as.hello': 'Hi! I’m a demo of the ic assistant. My answers are prepared in advance and come from this site. What is your project about?',
      'as.note': 'Demo: prepared answers. Your messages stay on this page.', 'as.form': 'Open the contact form', 'as.hi': 'See Deep in IC', 'as.full': 'Open the chat full screen', 'as.fullOff': 'Back to the page',
      'as.mic': 'Dictate', 'as.micStop': 'Stop dictation', 'as.micAsk': 'Your browser turns speech into text. For that it may send the sound to its maker (for example Google or Apple). This site does not store the sound.', 'as.micOk': 'Start dictation', 'as.micNo': 'Cancel',
      'as.micDenied': 'The microphone is blocked. Allow it in the browser settings and try again.', 'as.micFail': 'I heard nothing. Try again or type your question.', 'as.st.listen': 'Listening…', 'as.retry': 'Try again',
      'as.err': 'Something went wrong and I could not answer.',
      'as.st.ready': 'Ready to help', 'as.st.note': 'Reading along…', 'as.st.think': 'Thinking…', 'as.st.talk': 'Answering…', 'as.st.error': 'Something went wrong',
    },
    de: {
      'meta.title': 'ic-it — IT. Simply. Works.',
      'meta.desc': 'Die Intercomputer Global Services GmbH entwickelt ganzheitliche IT-Lösungen für komplexe Geschäftsanforderungen.',
      'hero.title': 'IT. Simply. Works.',
      'hero.text': 'Komplexe Anforderungen. Durchdachte Lösungen.\nDie Intercomputer Global Services GmbH entwickelt ganzheitliche IT-Lösungen für komplexe Geschäftsanforderungen – mit Schwerpunkten in Enterprise Information Management, Business Process Management, FinTech, Systemintegration und E-Commerce.',
      'aria.cube': 'ic-it 3D-Würfel', 'aria.clients': 'Kunden', 'aria.lang': 'Sprache', 'aria.home': 'ic-it — Startseite',
      tags: ['EIM', 'BPM', 'FinTech', 'Zahlungsverkehr', 'Banking', 'Investment', 'Integration', 'E-Commerce', 'Analytics', 'Enterprise-Plattformen', 'Security'],
      topics: [
        ['ECM', 'DMS', 'Dokumentenmanagement', 'Digital Archive', 'Records Management', 'E-Signatur', 'Content Management', 'Wissensmanagement', 'Information Governance', 'Dokumenten-Workflow'],
        ['Geschäftsprozesse', 'Workflows', 'Prozessmanagement', 'Prozessautomatisierung', 'Freigabeprozesse', 'Case Management', 'Geschäftsregeln', 'Task Management', 'Orchestrierung', 'Prozessüberwachung'],
        ['Digital Banking', 'Open Banking', 'Banking-Plattformen', 'Finanzdienstleistungen', 'Investmentplattformen', 'Kontoverwaltung', 'Finanzdaten', 'Banking APIs', 'FinTech-Integration'],
        ['Zahlungsabwicklung', 'Payment Gateways', 'Kartenzahlungen', 'SEPA', 'Instant Payments', 'Online-Zahlungen', 'Payment APIs', 'Transaktionsverarbeitung', 'Zahlungssicherheit', 'Reconciliation'],
        ['Core Banking', 'Online Banking', 'Mobile Banking', 'Kontoservices', 'Kunden-Onboarding', 'KYC', 'AML', 'Transaktionsmanagement', 'Banking APIs', 'FinTech-Integration'],
        ['Investmentplattformen', 'Portfoliomanagement', 'Asset Management', 'Trading', 'Wertpapiere', 'Wealth Management', 'Fondsmanagement', 'Investment Analytics', 'Marktdaten', 'Investorenportale'],
        ['Systemintegration', 'APIs', 'API Management', 'Microservices', 'Middleware', 'ETL', 'ESB', 'Datenaustausch', 'Integration von Drittsystemen', 'Legacy-Integration'],
        ['B2B', 'B2C', 'Onlineshops', 'Marktplätze', 'Produktkataloge', 'Auftragsmanagement', 'Zahlungen', 'Kundenkonten', 'Preisgestaltung', 'E-Commerce-Integration'],
        ['BI', 'Dashboards', 'Reporting', 'Datenvisualisierung', 'Financial Analytics', 'Customer Analytics', 'Operational Analytics', 'KPIs', 'Predictive Analytics', 'Echtzeitanalysen'],
        ['Kundenportale', 'B2B-Portale', 'Self-Service', 'Intranets', 'Enterprise Applications', 'Webanwendungen', 'Mobile Anwendungen', 'SaaS', 'Cloud-Plattformen', 'Digitale Plattformen'],
        ['IAM', 'KYC', 'AML', 'Authentifizierung', 'SSO', 'MFA', 'Zugriffskontrolle', 'Verschlüsselung', 'Betrugserkennung', 'Compliance'],
      ],
      'topics.skip': 'Überspringen',
      'sol.title': 'Unsere Lösungen',
      'sol.text': 'Wir verbinden fundiertes technisches Know-how mit einem ausgeprägten Geschäftsverständnis, um komplexe Systeme einfach, zuverlässig und wirksam zu machen.',
      'sol.1.t': 'Enterprise Information Management',
      'sol.1.p': 'Eine zentrale und verlässliche Informationsquelle für geschäftskritische Dokumente und Unternehmenswissen – mit Dokumentenmanagement, digitaler Archivierung, schneller Informationssuche, Zugriffskontrolle und digitalen Signaturen.',
      'sol.2.t': 'FinTech',
      'sol.2.p': 'Individuelle FinTech-Lösungen für Investmentplattformen, Online-Banking, digitale Finanzkonten und Transaktionsverarbeitung – mit sicherer Benutzerverifizierung und automatisierter Zahlungsabwicklung.',
      'sol.3.t': 'BPM & Integrationen',
      'sol.3.p': 'Durchgängige Geschäftsprozesse und vernetzte Unternehmenssysteme – mit Prozessorchestrierung, Datenaustausch zwischen Systemen, Workflow-Monitoring, Benachrichtigungen und Eskalationen.',
      'sol.4.t': 'E-Commerce',
      'sol.4.p': 'E-Commerce-Lösungen für den gesamten operativen Ablauf – vom Wareneingang und der Produktpräsentation über Auftragsabwicklung und Fulfillment bis zur Vertriebsanalyse, für B2B und B2C.',
      'cta.title': 'IT. Tief durchdacht. Einfach umgesetzt.',
      'cta.text': 'Lassen Sie uns über Ihr nächstes Projekt sprechen.',
      'cta.ph': 'Ihre E-Mail-Adresse', 'cta.email': 'E-Mail', 'cta.msgPh': 'Worum geht es bei Ihrer Anfrage?', 'cta.msg': 'Nachricht',
      'cta.btn': 'Kontakt aufnehmen', 'cta.thanks': 'Vielen Dank', 'cta.up': 'Nach oben',
      'cta.textAs': 'Lassen Sie uns über Ihr nächstes Projekt sprechen: Fragen Sie gleich hier unseren virtuellen Assistenten.', 'cta.send': 'Nachricht senden', 'cta.close': 'Schließen',
      'f.city': '44388 Dortmund, Germany',
      'legal.back': '← Zur Startseite',
      'legal.deOnly': '',
      'arcade.hint': 'Klicken oder tippen, um den Ball zu starten', 'arcade.label': 'Minispiel: Pixel abräumen',
      'as.bye': 'See you with IC', 'as.team': 'Mit dem Team sprechen', 'as.st.make': 'Bereitet Ihr White Paper vor …',
      'as.s.is': 'Wer wir sind', 'as.s.does': 'Was wir entwickeln', 'as.s.use': 'Womit wir arbeiten',
      'as.f.name': 'Ihr Name', 'as.f.contact': 'E-Mail oder Telefon', 'as.f.note': 'Wir verwenden Ihre Angaben nur, um diese Anfrage zu beantworten. Siehe', 'as.f.priv': 'Datenschutz.', 'as.f.send': 'Anfrage senden',
      'as.f.bad': 'Bitte geben Sie eine E-Mail-Adresse oder Telefonnummer ein.', 'as.f.okMail': 'Vielen Dank, {n}. Ihre Anfrage liegt unserem Team vor. Wir schreiben Ihnen an {c}.', 'as.f.okTel': 'Vielen Dank, {n}. Ihre Anfrage liegt unserem Team vor. Wir rufen Sie unter {c} an.',
      'as.f.sent': 'Anfrage gesendet', 'as.f.kName': 'Name', 'as.f.kContact': 'Kontakt', 'as.f.kTopic': 'Thema', 'as.t.approve': 'Automatisierte Freigaben', 'as.t.paper': 'White Paper: ein Archiv', 'as.t.project': 'Neues Projekt',
      'as.w.make': 'Ihr White Paper entsteht', 'as.w.s1': 'Ihre Antworten', 'as.w.s2': 'Ähnliche Projekte', 'as.w.s3': 'PDF wird erstellt', 'as.w.t': 'Ein Archiv für jede Kundenakte', 'as.w.p': 'Beispiel-White-Paper für die Sample Bank AG\nPDF, 2 Seiten, Englisch', 'as.w.dl': 'Herunterladen',
      'as.name': 'ic assistant', 'as.close': 'Assistenten schließen', 'as.log': 'Unterhaltung', 'as.send': 'Senden', 'as.ph': 'Ihre Frage zum Projekt', 'as.suggest': 'Vorgeschlagene Fragen',
      'as.hello': 'Hallo! Ich bin eine Demo des ic assistant. Meine Antworten sind vorbereitet und stammen von dieser Website. Worum geht es bei Ihrem Projekt?',
      'as.note': 'Demo: vorbereitete Antworten. Ihre Nachrichten bleiben auf dieser Seite.', 'as.form': 'Kontaktformular öffnen', 'as.hi': 'See Deep in IC', 'as.full': 'Chat im Vollbild öffnen', 'as.fullOff': 'Zurück zur Seite',
      'as.mic': 'Diktieren', 'as.micStop': 'Diktat beenden', 'as.micAsk': 'Ihr Browser wandelt Sprache in Text um. Dafür kann er den Ton an seinen Anbieter senden (zum Beispiel Google oder Apple). Diese Website speichert den Ton nicht.', 'as.micOk': 'Diktat starten', 'as.micNo': 'Abbrechen',
      'as.micDenied': 'Das Mikrofon ist blockiert. Erlauben Sie es in den Browser-Einstellungen und versuchen Sie es erneut.', 'as.micFail': 'Ich habe nichts gehört. Versuchen Sie es erneut oder tippen Sie Ihre Frage.', 'as.st.listen': 'Hört zu …', 'as.retry': 'Erneut versuchen',
      'as.err': 'Etwas ist schiefgelaufen, ich konnte nicht antworten.',
      'as.st.ready': 'Bereit zu helfen', 'as.st.note': 'Liest mit …', 'as.st.think': 'Überlegt …', 'as.st.talk': 'Antwortet …', 'as.st.error': 'Etwas ist schiefgelaufen',
    },
  };

  const KEY = 'ic-lang';
  const store = {
    get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } },
    set(v) { try { localStorage.setItem(KEY, v); } catch (e) {} },
  };
  const known = c => c && T[c] ? c : null;
  function initial() {
    const q = new URLSearchParams(location.search).get('lang');
    if (known(q)) { store.set(q); return q; }
    const saved = known(store.get());
    if (saved) return saved;
    for (const l of navigator.languages || [navigator.language || '']) {
      const c = String(l).toLowerCase().slice(0, 2);
      if (known(c)) return c;
    }
    return 'en';
  }

  let lang = initial();
  const t = (k, l = lang) => (T[l] && T[l][k] != null ? T[l][k] : T.en[k]);

  function apply() {
    const root = document.documentElement;
    root.lang = lang;
    document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll('[data-i18n-ph]').forEach(el => { el.placeholder = t(el.dataset.i18nPh); });
    document.querySelectorAll('[data-i18n-aria]').forEach(el => { el.setAttribute('aria-label', t(el.dataset.i18nAria)); });
    const page = root.dataset.page;                       // legal pages keep their German title
    if (!page) {
      document.title = t('meta.title');
      const d = document.querySelector('meta[name="description"]'); if (d) d.content = t('meta.desc');
    }
    const note = document.querySelector('.legal-note');
    if (note) { const s = t('legal.deOnly'); note.textContent = s; note.hidden = !s; }
    // carry the language over to the other pages (also works when localStorage is blocked, e.g. file://)
    document.querySelectorAll('a[data-keep-lang]').forEach(a => {
      const u = a.getAttribute('href').split('?')[0];
      a.setAttribute('href', `${u}?lang=${lang}`);
    });
    // dropdown state
    const cur = LANGS.find(x => x.code === lang);
    document.querySelectorAll('.lang').forEach(box => {
      box.querySelector('.lang-cur').textContent = cur.label;
      // the current language sits in the button; the list shows only the others (Figma node 2050:1027)
      box.querySelectorAll('[data-lang]').forEach(b => { b.parentElement.hidden = b.dataset.lang === lang; });
    });
  }

  function set(l) {
    if (!known(l) || l === lang) return;
    lang = l; store.set(l);
    const url = new URL(location.href); url.searchParams.set('lang', l);
    try { history.replaceState(null, '', url); } catch (e) {}
    apply();
    dispatchEvent(new CustomEvent('ic-lang', { detail: { lang } }));
  }

  // footer dropdown: <div class="lang"> with .lang-btn and an empty .lang-menu, filled here
  function initDropdowns() {
    document.querySelectorAll('.lang').forEach(box => {
      const btn = box.querySelector('.lang-btn'), menu = box.querySelector('.lang-menu');
      menu.replaceChildren();
      LANGS.forEach(x => {
        const li = document.createElement('li');
        const b = document.createElement('button');
        b.type = 'button'; b.dataset.lang = x.code; b.setAttribute('role', 'menuitem'); b.lang = x.code;
        b.textContent = x.label; b.title = x.name; b.setAttribute('aria-label', x.name);
        li.appendChild(b); menu.appendChild(li);
      });
      const items = () => [...menu.querySelectorAll('li:not([hidden]) button')];
      const open = (focus) => {
        box.classList.add('open'); btn.setAttribute('aria-expanded', 'true');
        if (focus) items()[0].focus();
      };
      const close = (refocus) => { box.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); if (refocus) btn.focus(); };
      btn.addEventListener('click', () => box.classList.contains('open') ? close() : open(false));
      btn.addEventListener('keydown', e => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); open(true); } });
      menu.addEventListener('click', e => { const b = e.target.closest('[data-lang]'); if (b) { set(b.dataset.lang); close(true); } });
      menu.addEventListener('keydown', e => {
        const list = items(), i = list.indexOf(document.activeElement);
        if (e.key === 'ArrowDown') { e.preventDefault(); list[(i + 1) % list.length].focus(); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); list[(i - 1 + list.length) % list.length].focus(); }
        else if (e.key === 'Escape') { e.preventDefault(); close(true); }
        else if (e.key === 'Tab') close(false);
      });
      document.addEventListener('pointerdown', e => { if (!box.contains(e.target)) close(false); });
    });
  }

  window.icI18n = { t, set, get lang() { return lang; }, langs: LANGS };
  initDropdowns();
  apply();
})();
