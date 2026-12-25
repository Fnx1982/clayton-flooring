(() => {
  /* ===== CONTATOS: altere só aqui ===== */
  const PHONE = '+14072055645';     // recebe o SMS
  const WHATSAPP = '14072055645';   // só números, com código do país. Vazio ('') esconde o WhatsApp
  const EMAIL = '';                 // e-mail da empresa. Vazio ('') esconde o e-mail
  /* ==================================== */

  const $ = (s) => document.querySelector(s);
  const root = document.documentElement;
  root.classList.add('js');

  /* Idioma: o HTML está em inglês; o português fica nos atributos data-pt */
  const meta = $('meta[name=description]');
  const text = {
    en: { title: document.title, desc: meta.content, copied: 'Copied!', subject: 'Flooring estimate request',
      intro: 'Hello, I would like to request a flooring estimate.',
      labels: ['Name', 'Phone', 'Email', 'Location', 'Service', 'Details'] },
    pt: { title: 'Clayton Flooring LLC | Instalação de pisos em Winter Garden, FL',
      desc: 'Instalação de pisos de madeira, vinílico, laminado e revestimentos em Winter Garden e Central Florida. Peça um orçamento gratuito.',
      copied: 'Copiado!', subject: 'Pedido de orçamento de piso',
      intro: 'Olá, gostaria de solicitar um orçamento de piso.',
      labels: ['Nome', 'Telefone', 'E-mail', 'Localização', 'Serviço', 'Detalhes'] },
  };
  const items = [];
  document.querySelectorAll('[data-pt]').forEach((n) =>
    items.push({ en: n.textContent, pt: n.dataset.pt, set: (v) => { n.textContent = v; } }));
  document.querySelectorAll('[data-pt-alt]').forEach((n) =>
    items.push({ en: n.alt, pt: n.dataset.ptAlt, set: (v) => { n.alt = v; } }));
  document.querySelectorAll('[data-pt-aria]').forEach((n) =>
    items.push({ en: n.getAttribute('aria-label'), pt: n.dataset.ptAria, set: (v) => n.setAttribute('aria-label', v) }));

  let lang = 'en';
  function setLang(l) {
    lang = l;
    root.lang = l === 'pt' ? 'pt-BR' : 'en';
    document.title = text[l].title;
    meta.content = text[l].desc;
    items.forEach((i) => i.set(i[l]));
    document.querySelectorAll('[data-lang]').forEach((b) =>
      b.setAttribute('aria-pressed', String(b.dataset.lang === l)));
  }
  let saved = null;
  try { saved = localStorage.getItem('lang'); } catch (e) { /* armazenamento bloqueado */ }
  const wanted = new URLSearchParams(location.search).get('lang') || saved || navigator.language || 'en';
  setLang(wanted.toLowerCase().startsWith('pt') ? 'pt' : 'en');
  document.querySelectorAll('[data-lang]').forEach((b) => b.addEventListener('click', () => {
    setLang(b.dataset.lang);
    try { localStorage.setItem('lang', b.dataset.lang); } catch (e) { /* idem */ }
  }));

  /* Menu do celular */
  const menu = $('#menu');
  const toggle = $('.menu-toggle');
  const openMenu = (open) => {
    menu.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
  };
  toggle.addEventListener('click', () => openMenu(!menu.classList.contains('open')));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) openMenu(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('open')) { openMenu(false); toggle.focus(); }
  });

  /* Botão flutuante: some no topo e na área de contato, para não cobrir nada */
  const float = $('.mobilequote');
  if ('IntersectionObserver' in window) {
    float.classList.add('off');
    const visible = new Set();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? visible.add(e.target) : visible.delete(e.target)));
      float.classList.toggle('off', visible.size > 0);
    });
    [$('.hero'), $('#contact')].forEach((n) => io.observe(n));
  }

  /* Mostra só os contatos preenchidos no topo deste arquivo */
  document.querySelectorAll('[data-whats]').forEach((n) => { n.hidden = !WHATSAPP; });
  document.querySelectorAll('[data-email]').forEach((n) => { n.hidden = !EMAIL; });
  $('[data-whats-link]').href = 'https://wa.me/' + WHATSAPP;
  if (EMAIL) {
    $('[data-email-link]').href = 'mailto:' + EMAIL;
    $('[data-email-text]').textContent = EMAIL;
  }

  /* Formulário: abre o app escolhido já preenchido e mostra o texto para copiar, caso não abra */
  const form = $('#quoteform');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = new FormData(form);
    const t = text[lang];
    const values = [f.get('name'), f.get('phone'), f.get('email'), f.get('location'),
      form.elements.service.selectedOptions[0].textContent, f.get('details')];
    const lines = values.map((v, i) => [t.labels[i], v.trim()]).filter((x) => x[1]).map((x) => x.join(': '));
    const msg = [t.intro, ...lines].join('\n');
    $('#preview').textContent = msg;
    $('#fallback').hidden = false;
    const body = encodeURIComponent(msg);
    const via = e.submitter ? e.submitter.value : 'sms';
    if (via === 'whats') window.open('https://wa.me/' + WHATSAPP + '?text=' + body, '_blank', 'noopener');
    else if (via === 'email') location.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(t.subject) + '&body=' + body.replace(/%0A/g, '%0D%0A');
    else location.href = 'sms:' + PHONE + '?body=' + body;
  });
  $('#copy').addEventListener('click', async (e) => {
    const b = e.currentTarget;
    try {
      await navigator.clipboard.writeText($('#preview').textContent);
      const old = b.textContent;
      b.textContent = text[lang].copied;
      setTimeout(() => { if (b.textContent !== old) b.textContent = lang === 'pt' ? 'Copiar mensagem' : 'Copy message'; }, 1800);
    } catch (err) {
      getSelection().selectAllChildren($('#preview'));
    }
  });

  $('#year').textContent = new Date().getFullYear();
})();
