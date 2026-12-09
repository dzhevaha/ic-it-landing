/* ic assistant — DEMO answers. This file is the only place to replace when a real backend appears:
     window.icAssistantProvider = { demo, start, label(id), ask(question, { lang, topic }) → Promise<{ text, next?, links?, unsure?, again? }> }
   question: what the visitor wrote · topic: id of a suggested question (or null) · reject the promise → the window shows
   the error with "Try again" · again(): the same text after a language switch. Nothing here goes to the network.
   Every answer is put together from texts that are already on the page (assets/i18n.js: hero, solutions, topic tags,
   contacts, client logos) — no new facts about the company. */
(() => {
  const t = k => icI18n.t(k);
  const tags = (i, n = 6) => t('topics')[i].slice(0, n).join(', ');
  const L = (en, de) => (icI18n.lang === 'de' ? de : en);
  const clients = () => [...new Set([...document.querySelectorAll('#logoSet .lg[aria-label]')].map(e => e.getAttribute('aria-label')))].join(', ');
  const also = (i, n) => L('Related topics: ', 'Passende Themen: ') + tags(i, n) + '.';
  const ours = i => `${t('tags')[i]}: ${L('one of our topics. It covers ', 'eines unserer Themen. Dazu gehören ')}${tags(i, 10)}.`;
  const FORM = { form: true }, MAIL = { mail: 'info@ic-it.eu' }, TEL = { tel: '+49 (0)231 97675860' };

  // id → suggested question, words that lead to it in free text, the answer, what to suggest next
  const TOPICS = {
    about: { q: () => L('What does ic-it do?', 'Was macht ic-it?'),
      re: /what (do|does|is|are)\b|who are you|about (you|ic|the company)|services?\b|solutions?\b|was (macht|machen|bietet|bieten)|wer (sind|seid)|leistung|lösungen/i,
      a: () => ({ text: t('hero.text').replace(/\n/g, ' '), next: ['docs', 'bank', 'process', 'shop'] }) },
    docs: { q: () => L('Can you bring order to our documents?', 'Können Sie unsere Dokumente ordnen?'),
      re: /document|archiv|\beim\b|\becm\b|\bdms\b|paper|knowledge|signature|signatur|dokument|wissen|ablage/i,
      a: () => ({ text: `${t('sol.1.t')}: ${t('sol.1.p')}\n\n${also(0)}`, next: ['process', 'security', 'start'], links: [FORM] }) },
    bank: { q: () => L('Do you build online banking and payments?', 'Entwickeln Sie Online-Banking und Zahlungen?'),
      re: /bank|payment|fintech|\bpay\b|sepa|\bcards?\b|invest|trading|portfolio|zahlung|karten|wertpapier|fonds|finan/i,
      a: () => ({ text: `${t('sol.2.p')}\n\n${also(3)}`, next: ['security', 'integrate', 'start'], links: [FORM] }) },
    process: { q: () => L('Can you automate our processes?', 'Können Sie unsere Prozesse automatisieren?'),
      re: /process|workflow|automat|\bbpm\b|approval|prozess|freigabe|ablauf/i,
      a: () => ({ text: `${t('sol.3.t')}: ${t('sol.3.p')}\n\n${also(1)}`, next: ['integrate', 'docs', 'start'], links: [FORM] }) },
    integrate: { q: () => L('Can you connect our existing systems?', 'Können Sie unsere Systeme verbinden?'),
      re: /integrat|connect|\bapis?\b|legacy|middleware|\betl\b|\besb\b|microservice|interface|verbind|verknüpf|schnittstell|altsystem|anbind/i,
      a: () => ({ text: `${t('sol.3.p')}\n\n${also(6, 8)}`, next: ['process', 'security', 'start'], links: [FORM] }) },
    shop: { q: () => L('Do you build online shops?', 'Entwickeln Sie Onlineshops?'),
      re: /shop|\bstores?\b|e-?commerce|b2b|b2c|marketplace|catalog|marktpl|katalog|bestell|waren/i,
      a: () => ({ text: `${t('sol.4.p')}\n\n${also(7)}`, next: ['integrate', 'analytics', 'start'], links: [FORM] }) },
    analytics: { q: () => L('Do you work on dashboards and reports?', 'Arbeiten Sie an Dashboards und Reporting?'),
      re: /analy|dashboard|report|\bbi\b|\bkpis?\b|visuali|auswert|bericht/i,
      a: () => ({ text: ours(8), next: ['integrate', 'portals', 'start'], links: [FORM] }) },
    portals: { q: () => L('What about customer portals and apps?', 'Und Kundenportale oder Apps?'),
      re: /portal|\bapps?\b|intranet|saas|cloud|mobile|platform|plattform|anwendung/i,
      a: () => ({ text: ours(9), next: ['security', 'integrate', 'start'], links: [FORM] }) },
    security: { q: () => L('Which security topics do you cover?', 'Welche Sicherheitsthemen decken Sie ab?'),
      re: /secur|safe|\biso\b|27001|\biam\b|\bkyc\b|\baml\b|\bsso\b|\bmfa\b|encrypt|fraud|complian|sicher|verschlüss|betrug|zugriff/i,
      a: () => ({ text: `${ours(10)}\n\n${L('The footer of this site also lists ISO/IEC 27001:2022.', 'Im Footer dieser Website steht außerdem ISO/IEC 27001:2022.')}`, next: ['bank', 'integrate', 'start'], links: [FORM] }) },
    clients: { q: () => L('Who are your clients?', 'Wer sind Ihre Kunden?'),
      re: /your (clients|customers)|client list|reference|worked (for|with)|ihre kunden|referenz/i,
      a: () => ({ text: L('The client logos on this page: ', 'Die Kundenlogos auf dieser Seite: ') + clients() + '.', next: ['about', 'bank', 'start'] }) },
    start: { q: () => L('How do I start a project with you?', 'Wie starte ich ein Projekt mit Ihnen?'),
      re: /start|contact|\bcall\b|phone|e-?mail|address|where are|reach|talk|meet|project|kontakt|telefon|anruf|adresse|wo (sind|sitzen)|projekt|erreich|sprechen/i,
      a: () => ({ text: `${t('cta.text')}\n\n${L('Write to us through the contact form or reach us directly. Our address: ', 'Schreiben Sie uns über das Kontaktformular oder direkt. Unsere Adresse: ')}Lindentalweg 3, ${t('f.city')}.`, links: [FORM, MAIL, TEL], next: ['about', 'clients'] }) },
    price: { re: /pric|\bcosts?\b|budget|how much|how long|deadline|timeline|quote|preis|kosten|wie viel|wie lange|angebot|dauer/i,
      a: () => ({ text: L('This site gives no prices or timelines. Our team can answer that for your project.', 'Auf dieser Website stehen keine Preise oder Termine. Unser Team beantwortet das für Ihr Projekt.'), links: [FORM, MAIL], next: ['start'] }) },
  };
  // checked in this order: narrow subjects first, general ones last
  const ORDER = ['price', 'clients', 'security', 'docs', 'analytics', 'shop', 'bank', 'integrate', 'portals', 'process', 'start', 'about'];
  const unsure = () => ({ unsure: true, text: L('I have no prepared answer to that yet. Write to our team, or try one of these questions.', 'Darauf habe ich noch keine vorbereitete Antwort. Schreiben Sie unserem Team oder probieren Sie eine dieser Fragen.'), links: [FORM, MAIL], next: ['about', 'start'] });

  window.icAssistantProvider = {
    demo: true,
    start: ['about', 'docs', 'bank', 'start'],     // the first suggestions (at most four: the window starts compact)
    label: id => (TOPICS[id] && TOPICS[id].q ? TOPICS[id].q() : ''),
    ask(question, { topic } = {}) {
      // ?debug only: __assistant.fail() or the message "/error" shows the error state
      const fail = /[?&]debug\b/.test(location.search) && (window.__assistantFail || question.trim() === '/error');
      window.__assistantFail = false;
      return new Promise((ok, no) => setTimeout(() => {
        if (fail) return no(new Error('demo error'));
        const id = topic || ORDER.find(k => TOPICS[k].re.test(question));
        const make = id ? TOPICS[id].a : unsure;
        ok({ ...make(), again: () => make().text });
      }, 1500));
    },
  };
})();
