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
  // v9: the three starters and the two scenarios (contacts, white paper). ask: the next free-text message belongs to this step
  const TOPICS = {
    is: { q: () => 'ic-is…', a: () => ({ text: L('Intercomputer Global Services was founded in 2009. Since then we have completed 50+ projects in enterprise information management, process automation, FinTech, integrations and e-commerce.',
        'Intercomputer Global Services wurde 2009 gegründet. Seitdem haben wir mehr als 50 Projekte in Informationsmanagement, Prozessautomatisierung, FinTech, Integration und E-Commerce umgesetzt.'), next: ['does', 'use', 'start'] }) },
    does: { q: () => 'ic-does', a: () => ({ text: L('We build archives, banking platforms, integrations and online shops. For Raiffeisen Bank and ING Bank, for example, we built a unified archive of banking history files. What are you working on?',
        'Wir entwickeln Archive, Banking-Plattformen, Integrationen und Onlineshops. Für die Raiffeisen Bank und die ING Bank haben wir zum Beispiel ein einheitliches Archiv der Bankhistorie aufgebaut. Woran arbeiten Sie?'), next: ['approve', 'archive', 'use'] }) },
    use: { q: () => 'ic-use', a: () => ({ text: L('OpenText, Camunda, UiPath, Microsoft, Oracle, Java and .NET, among others. What would you like to solve?',
        'Unter anderem OpenText, Camunda, UiPath, Microsoft, Oracle, Java und .NET. Was möchten Sie lösen?'), next: ['archive', 'approve', 'does'] }) },
    // scenario 1: contacts
    approve: { q: () => L('We want to automate our approvals.', 'Wir möchten unsere Freigaben automatisieren.'), re: /approv|freigab|genehmig/i,
      a: () => ({ text: L('We can help with that. Which tools do you use for approvals today?', 'Dabei können wir helfen. Womit arbeiten Sie bei Freigaben heute?'), next: ['t1', 't2', 't3'], ask: 'tools' }) },
    t1: { q: () => L('E-mail and Excel', 'E-Mail und Excel'), a: () => TOPICS.tools.a() },
    t2: { q: () => L('Our own software', 'Eigene Software'), a: () => TOPICS.tools.a() },
    t3: { q: () => L('Not sure yet', 'Noch nicht sicher'), a: () => TOPICS.tools.a() },
    tools: { a: () => ({ text: L('Thanks, that is a good start. A colleague from process automation can look at it with you. How can we reach you?', 'Danke, das ist ein guter Anfang. Jemand aus unserem Team für Prozessautomatisierung kann sich das mit Ihnen ansehen. Wie erreichen wir Sie?'), form: 'as.t.approve' }) },
    // scenario 2: the white paper
    archive: { q: () => L('One archive for our customer files.', 'Ein Archiv für unsere Kundenakten.'), re: /(one|single|unified|customer|ein(heitliches)?|kunden).{0,30}(archive?|files|akten)/i,
      a: () => ({ text: L('Where are those files today?', 'Wo liegen diese Akten heute?'), next: ['w1', 'w2'], ask: 'where' }) },
    w1: { q: () => L('In several systems.', 'In mehreren Systemen.'), a: () => TOPICS.where.a() },
    w2: { q: () => L('On shared drives and paper.', 'Auf Netzlaufwerken und Papier.'), a: () => TOPICS.where.a() },
    where: { a: () => ({ text: L('And what should the archive connect to?', 'Und womit soll das Archiv verbunden sein?'), next: ['c1', 'c2'], ask: 'connect' }) },
    c1: { q: () => L('Our core banking system.', 'Mit unserem Kernbanksystem.'), a: () => TOPICS.connect.a() },
    c2: { q: () => L('Not sure yet', 'Noch nicht sicher'), a: () => TOPICS.connect.a() },
    connect: { a: () => ({ text: L('Thank you. I am preparing a short white paper for you with your answers, our proposal and similar projects.', 'Danke. Ich bereite ein kurzes White Paper für Sie vor: mit Ihren Antworten, unserem Vorschlag und ähnlichen Projekten.'),
      paper: true, then: { ...TOPICS.paper.a(), again: () => TOPICS.paper.a().text } }) },
    paper: { a: () => ({ text: L('We have prepared this for you. Download it, read it and ask us anything about it.', 'Das haben wir für Sie vorbereitet. Laden Sie es herunter, lesen Sie es in Ruhe und fragen Sie uns alles dazu.'), file: true, next: ['team', 'change'] }) },
    change: { q: () => L('Change something', 'Etwas ändern'), a: () => ({ text: L('What should be different? Write it in your own words.', 'Was soll anders sein? Schreiben Sie es in Ihren eigenen Worten.'), ask: 'changed' }) },
    changed: { a: () => ({ text: L('Thank you, I have noted that. Our team will adjust the paper. Where should we send it?', 'Danke, das habe ich notiert. Unser Team passt das White Paper an. Wohin dürfen wir es senden?'), form: 'as.t.paper' }) },
    team: { q: () => t('as.team'), a: () => ({ text: L('Gladly. How can we reach you?', 'Sehr gern. Wie erreichen wir Sie?'), form: papers ? 'as.t.paper' : 'as.t.project' }) },
    about: { q: () => L('What does ic-it do?', 'Was macht ic-it?'),
      re: /what (do|does|is|are)\b|who are you|about (you|ic|the company)|services?\b|solutions?\b|was (macht|machen|bietet|bieten)|wer (sind|seid)|leistung|lösungen/i,
      a: () => ({ text: t('hero.text').replace(/\n/g, ' '), next: ['docs', 'bank', 'process', 'shop'] }) },
    docs: { q: () => L('Document management?', 'Dokumentenmanagement?'),
      re: /document|archiv|\beim\b|\becm\b|\bdms\b|paper|knowledge|signature|signatur|dokument|wissen|ablage/i,
      a: () => ({ text: `${t('sol.1.t')}: ${t('sol.1.p')}\n\n${also(0)}`, next: ['process', 'security', 'start'], links: [FORM] }) },
    bank: { q: () => L('Online banking?', 'Online-Banking?'),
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
    start: { q: () => L('How do we start?', 'Wie starten wir?'),
      re: /start|contact|\bcall\b|phone|e-?mail|address|where are|reach|talk|meet|project|kontakt|telefon|anruf|adresse|wo (sind|sitzen)|projekt|erreich|sprechen/i,
      a: () => ({ text: `${t('cta.text')}\n\n${L('Leave your contact here or reach us directly. Our address: ', 'Hinterlassen Sie hier Ihren Kontakt oder schreiben Sie uns direkt. Unsere Adresse: ')}Lindentalweg 3, ${t('f.city')}.`, form: 'as.t.project', links: [MAIL, TEL], next: ['is', 'does'] }) },
    price: { re: /pric|\bcosts?\b|budget|how much|how long|deadline|timeline|quote|preis|kosten|wie viel|wie lange|angebot|dauer/i,
      a: () => ({ text: L('This site gives no prices or timelines. Our team can answer that for your project.', 'Auf dieser Website stehen keine Preise oder Termine. Unser Team beantwortet das für Ihr Projekt.'), links: [FORM, MAIL], next: ['start'] }) },
  };
  // checked in this order: narrow subjects first, general ones last
  const ORDER = ['approve', 'archive', 'price', 'clients', 'security', 'docs', 'analytics', 'shop', 'bank', 'integrate', 'portals', 'process', 'start', 'about'];
  let step = null, papers = false;            // the open question of a scenario · a white paper has been made
  const unsure = () => ({ unsure: true, text: L('I have no prepared answer to that yet. Write to our team, or try one of these questions.', 'Darauf habe ich noch keine vorbereitete Antwort. Schreiben Sie unserem Team oder probieren Sie eine dieser Fragen.'), links: [FORM, MAIL], next: ['about', 'start'] });

  window.icAssistantProvider = {
    demo: true,
    start: ['is', 'does', 'use'],     // the three big buttons (icons: assistant.js)
    label: id => (TOPICS[id] && TOPICS[id].q ? TOPICS[id].q() : ''),
    ask(question, { topic } = {}) {
      // ?debug only: __assistant.fail() or the message "/error" shows the error state
      const fail = /[?&]debug\b/.test(location.search) && (window.__assistantFail || question.trim() === '/error');
      window.__assistantFail = false;
      return new Promise((ok, no) => setTimeout(() => {
        if (fail) return no(new Error('demo error'));
        const id = topic || step || ORDER.find(k => TOPICS[k].re.test(question));
        const make = id ? TOPICS[id].a : unsure;
        const r = make(); step = r.ask || null; if (r.paper) papers = true;
        ok({ ...r, again: () => make().text });
      }, 1500));
    },
  };
})();
