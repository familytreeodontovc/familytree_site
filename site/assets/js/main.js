/* Family Tree: interações. O conteúdo funciona sem JavaScript; aqui ficam só os reforços. */
(() => {
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const root = document.body.dataset.root, FONE = '5511975758205';
  const wa = t => `https://wa.me/${FONE}?text=${encodeURIComponent(t)}`;

  // Abrir direto do computador (file://): pasta não abre index.html sozinha
  const local = location.protocol === 'file:';
  const ir = u => { if (!local) return u; const [p, h] = u.split('#'); return (p.endsWith('/') || p === '' || p === '.' || p.endsWith('..') ? p.replace(/\/?$/, '/') + 'index.html' : p) + (h ? '#' + h : ''); };
  if (local) $$('a[href]').forEach(a => { const h = a.getAttribute('href'); if (!/^(https?:|mailto:|tel:|#)/.test(h)) a.setAttribute('href', ir(h)); });

  // Origem da visita (campanha) + eventos para Tag Manager / Kommo
  window.dataLayer = window.dataLayer || [];
  let origem = {};
  try {
    const q = new URLSearchParams(location.search);
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'gclid', 'fbclid'].forEach(k => q.get(k) && (origem[k] = q.get(k)));
    if (Object.keys(origem).length) sessionStorage.setItem('ft_origem', JSON.stringify(origem));
    else origem = JSON.parse(sessionStorage.getItem('ft_origem') || '{}');
  } catch (e) {}
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href*="wa.me"]'); if (!a) return;
    window.dataLayer.push({ event: 'whatsapp_click', pagina: document.body.dataset.slug, local_botao: a.dataset.local || 'conteudo', unidade: a.dataset.unidade || '', marca: document.body.dataset.marca, ...origem });
  });

  // Tag Manager só carrega com consentimento (LGPD) e se houver ID configurado
  const gtm = document.body.dataset.gtm;
  if (gtm) {
    const carrega = () => { window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' }); const s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtm.js?id=' + gtm; document.head.append(s); };
    let c = null; try { c = localStorage.getItem('ft_ck'); } catch (e) {}
    if (c === 's') carrega();
    else if (!c) {
      const d = document.createElement('div'); d.className = 'ck'; d.setAttribute('role', 'region'); d.setAttribute('aria-label', 'Cookies');
      d.innerHTML = `<p>Usamos cookies de medição para entender como as famílias encontram a clínica. <a href="${ir(root + 'politica-de-privacidade/')}">Saiba mais</a></p><div><button data-v="n">Recusar</button><button data-v="s">Aceitar</button></div>`;
      d.addEventListener('click', e => { const v = e.target.dataset.v; if (!v) return; try { localStorage.setItem('ft_ck', v); } catch (x) {} if (v === 's') carrega(); d.remove(); });
      document.body.append(d);
    }
  }

  // Menu
  const fecha = ex => $$('.nav .aberto').forEach(d => { if (d !== ex) { d.classList.remove('aberto'); $('button', d).setAttribute('aria-expanded', 'false'); } });
  $$('.nav>div>button').forEach(b => b.addEventListener('click', () => { const d = b.parentElement, on = d.classList.toggle('aberto'); b.setAttribute('aria-expanded', on); fecha(d); }));
  document.addEventListener('click', e => { if (!e.target.closest('.nav')) fecha(); });
  const h = $('.hamb');
  const menu = on => { document.body.classList.toggle('menu-on', on); h.setAttribute('aria-expanded', on); };
  h && h.addEventListener('click', () => menu(!document.body.classList.contains('menu-on')));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { fecha(); menu(false); } });

  // Encontre o atendimento
  const B = $('[data-busca]');
  if (B) {
    const N = {
      bebe: [['Primeira avaliação do bebê', 'odontologia-para-bebes', 'Bebês podem ser avaliados desde os primeiros dias, mesmo sem dentes. Orientamos higiene, hábitos, alimentação e nascimento dos dentes.'], ['Dificuldade para mamar ou língua presa', 'avaliacao-freio-lingual', 'A avaliação observa a mamada, a mobilidade da língua e a história do bebê antes de qualquer decisão sobre intervenção.'], ['Apoio na amamentação', 'amamentacao', 'Consultoria com profissional habilitada em aleitamento materno, com orientação de pega e posicionamento.']],
      crianca: [['Primeira consulta ou check-up', 'primeira-consulta-infantil', 'Uma consulta completa pode durar até 1 hora e meia: tempo para acolher, examinar, orientar e planejar.'], ['Tem medo ou não deixa examinar', 'dentista-infantil-com-medo', 'A adaptação é feita por etapas, no ritmo da criança, com vínculo antes do procedimento.'], ['Está no espectro autista', 'dentista-para-autismo', 'Conversamos antes sobre sensibilidades, comunicação e experiências anteriores para planejar a visita.'], ['Dor, cárie ou canal', 'tratamento-de-caries-infantil', 'Avaliamos a extensão da lesão e o comportamento da criança para escolher o tratamento adequado.'], ['Caiu e bateu o dente', 'traumatismo-dentario-infantil', 'Chame agora. Priorizamos traumas conforme a gravidade e a disponibilidade da equipe.'], ['Mordida, respiração ou aparelho', 'ortopedia-funcional-dos-maxilares', 'Alterações de crescimento podem ser acompanhadas ainda na dentição de leite.']],
      adol: [['Aparelho ou Invisalign®', 'ortodontia-infantil', 'Avaliação com ortodontista, escaneamento digital e opções de aparelhos e alinhadores.'], ['Prevenção e limpeza', 'prevencao-e-limpeza-infantil', 'Acompanhamento preventivo com orientação adequada à fase.'], ['Dor ou canal', 'canal-em-dente-de-leite', 'A equipe avalia casos de endodontia em dentes de leite e em pacientes jovens.']],
      gest: [['Pré-natal odontológico', 'pre-natal-odontologico', 'Consulta no segundo ou terceiro trimestre: saúde bucal da gestante e preparo para o bebê.'], ['Preparo para amamentar', 'amamentacao', 'Orientação antes e depois do nascimento, com abordagem individual.']],
      adulto: [['Avaliação ou limpeza', 'studio/clinica-geral', 'Diagnóstico completo e planejamento individual na Family Tree Studio.'], ['Estética do sorriso', 'studio/odontologia-estetica', 'Planejamento estético com foco em saúde, naturalidade e conservação.'], ['Alinhadores Invisalign®', 'invisalign', 'Escaneamento intraoral iTero e acompanhamento com ortodontista.'], ['Cirurgia ou reabilitação', 'studio/cirurgias-odontologicas', 'Extrações, cirurgias e reabilitação oral com plano detalhado.']]
    };
    // O texto explicativo abre logo abaixo da opção escolhida (sanfona).
    const c2 = $('[data-nec]', B), out = $('.achado', B), btn0 = $('.btn', out);
    out.hidden = true;
    const seta = '<i><svg viewBox="0 0 16 16"><path d="M4 6l4 4 4-4"/></svg></i>';
    const reanima = el => { el.classList.remove('troca'); void el.offsetWidth; el.classList.add('troca'); };
    const suave = () => matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    let quem = 'crianca', icone = '';
    const abre = (it, on, ev) => {
      const b = $('.nec', it);
      if (on) $$('.nec-it.aberto', c2).forEach(x => { if (x !== it) abre(x, false); });
      it.classList.toggle('aberto', on); b.setAttribute('aria-expanded', on);
      if (!on) return;
      const r = b.getBoundingClientRect();
      it.style.setProperty('--x', (ev && ev.clientX ? ev.clientX - r.left : 34) + 'px');
      it.style.setProperty('--y', (ev && ev.clientY ? ev.clientY - r.top : r.height / 2) + 'px');
      reanima(it);
      if (ev) setTimeout(() => { const q = it.getBoundingClientRect(); if (q.bottom > innerHeight - 96 || q.top < 70) it.scrollIntoView({ behavior: suave(), block: q.height > innerHeight - 140 ? 'start' : 'nearest' }); }, 430);
    };
    const lista = () => {
      c2.innerHTML = '';
      N[quem].forEach(([t, s, d], i) => {
        const it = document.createElement('div'), id = `nec-${quem}-${i}`;
        it.className = 'nec-it'; it.style.setProperty('--i', i);
        it.innerHTML = `<button type="button" class="nec" aria-expanded="false" aria-controls="${id}"><b class="nec-n">${i + 1}</b><span></span>${seta}<em class="nec-onda" aria-hidden="true"></em></button><div class="nec-pn" id="${id}" role="region"><div class="nec-in"><span class="nec-ic" aria-hidden="true">${icone}</span><p></p><div class="acoes"></div></div></div>`;
        $('.nec span', it).textContent = t; $('p', it).textContent = d; $('.nec-pn', it).setAttribute('aria-label', t);
        const w = btn0.cloneNode(true); w.href = wa(`Olá! Estou no site e gostaria de falar sobre: ${t}.`);
        const l = document.createElement('a'); l.className = 'liga'; l.href = ir(root + s + '/'); l.textContent = 'Entender melhor';
        $('.acoes', it).append(w, l);
        $('.nec', it).onclick = e => abre(it, !it.classList.contains('aberto'), e);
        c2.append(it);
      });
      reanima(c2);
    };
    const escolhe = b => {
      quem = b.dataset.quem;
      $$('[data-quem]', B).forEach(x => x.setAttribute('aria-pressed', x === b));
      B.style.setProperty('--c', b.dataset.cor); B.style.setProperty('--c2', b.dataset.cor2);
      icone = $('svg', b).outerHTML;
      lista();
    };
    $$('[data-quem]', B).forEach(b => { b.style.setProperty('--pc', b.dataset.cor); b.style.setProperty('--pc2', b.dataset.cor2); b.onclick = () => escolhe(b); });
    escolhe($('[data-quem][aria-pressed=true]', B));
  }

  // Avaliações: setas, "Ler mais" e avanço automático (pausa quando a pessoa interage)
  const AV = $('.avs');
  if (AV) {
    const cards = $$('.av', AV);
    const marca = () => cards.forEach(c => { const p = $('p', c), b = $('.av-mais', c); if (!c.classList.contains('aberto')) b.hidden = p.scrollHeight <= p.clientHeight + 2; });
    marca(); addEventListener('resize', marca); document.fonts && document.fonts.ready.then(marca);
    cards.forEach(c => $('.av-mais', c).addEventListener('click', e => { const ab = c.classList.toggle('aberto'); e.currentTarget.textContent = ab ? 'Ler menos' : 'Ler mais'; parar(); }));
    const passo = () => (cards[1] ? cards[1].offsetLeft - cards[0].offsetLeft : AV.clientWidth);
    const anda = d => {
      const fim = AV.scrollLeft + AV.clientWidth >= AV.scrollWidth - 8;
      if (d > 0 && fim) AV.scrollTo({ left: 0, behavior: 'smooth' });
      else AV.scrollBy({ left: d * passo(), behavior: 'smooth' });
    };
    $$('[data-avs]').forEach(b => b.addEventListener('click', () => { anda(+b.dataset.avs); parar(); }));
    let timer = null, visivel = false, parado = false;
    const parar = () => { parado = true; clearInterval(timer); timer = null; };
    const liga = () => { if (!timer && visivel && !parado) timer = setInterval(() => anda(1), 5200); };
    ['pointerdown', 'wheel', 'touchstart', 'focusin'].forEach(ev => AV.addEventListener(ev, parar, { passive: true }));
    AV.addEventListener('pointerenter', () => { clearInterval(timer); timer = null; });
    AV.addEventListener('pointerleave', liga);
    if ('IntersectionObserver' in window) new IntersectionObserver(es => es.forEach(e => { visivel = e.isIntersecting; if (visivel) liga(); else { clearInterval(timer); timer = null; } }), { threshold: .4 }).observe(AV);
  }

  // Abas (fases do crescimento)
  $$('[role=tablist]').forEach(l => {
    const t = $$('[role=tab]', l);
    const sel = k => t.forEach((x, i) => { x.setAttribute('aria-selected', i === k); x.tabIndex = i === k ? 0 : -1; const pn = $('#' + x.getAttribute('aria-controls')); pn.hidden = i !== k; if (i === k) { pn.classList.remove('troca'); void pn.offsetWidth; pn.classList.add('troca'); } });
    t.forEach((x, i) => { x.onclick = () => sel(i); x.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const n = (i + d + t.length) % t.length; sel(n); t[n].focus(); } }; });
  });

  // Passos da consulta
  $$('.passo').forEach(p => p.onclick = () => $$('.passo').forEach(x => x.setAttribute('aria-expanded', x === p && p.getAttribute('aria-expanded') !== 'true')));

  // Galeria ampliada
  const L = $('.luz');
  if (L) {
    $$('.gal button').forEach(b => b.onclick = () => { const i = $('img', b); $('img', L).src = i.src; $('img', L).alt = i.alt; $('p', L).textContent = b.dataset.leg || i.alt; L.showModal(); });
    L.addEventListener('click', e => { if (e.target === L || e.target.closest('button')) L.close(); });
  }

  // Mapa sob demanda (não carrega terceiros antes do clique)
  $$('[data-mapa]').forEach(b => b.onclick = () => { const f = document.createElement('iframe'); f.className = 'mapa'; f.title = 'Mapa: ' + b.dataset.titulo; f.loading = 'lazy'; f.src = 'https://maps.google.com/maps?q=' + encodeURIComponent(b.dataset.mapa) + '&z=16&output=embed'; b.parentElement.replaceWith(f); });

  // Filtros (equipe) e pesquisa (artigos, perguntas)
  const tem = (p, f) => f === '*' || p.dataset.cat.split(' ').includes(f);
  $$('[data-filtro]').forEach(b => {
    const n = $('.f-n', b); if (n) n.textContent = $$('[data-cat]').filter(p => tem(p, b.dataset.filtro)).length;
    b.onclick = () => {
      $$('[data-filtro]').forEach(x => x.setAttribute('aria-pressed', x === b));
      b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
      let k = 0;
      $$('[data-cat]').forEach(p => { const ok = tem(p, b.dataset.filtro); p.hidden = !ok; p.classList.remove('surge'); if (ok) { void p.offsetWidth; p.style.setProperty('--k', k++); p.classList.add('surge'); } });
    };
  });
  const limpa = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  $$('[data-pesq]').forEach(i => i.addEventListener('input', () => {
    const q = limpa(i.value.trim()); let n = 0;
    $$(i.dataset.pesq).forEach(x => { const ok = limpa(x.textContent).includes(q); x.hidden = !ok; n += ok; });
    $$('[data-grupo]').forEach(g => g.hidden = !$$('details:not([hidden])', g).length);
    const v = $('[data-vazio]'); if (v) v.hidden = n > 0;
  }));

  // Formulário: monta a mensagem e abre o WhatsApp (nada é gravado no site)
  const F = $('[data-form]');
  if (F) F.addEventListener('submit', e => {
    e.preventDefault();
    const d = new FormData(F), er = $('.err', F);
    if (!d.get('nome').trim()) { er.hidden = false; er.textContent = 'Escreva seu nome para continuarmos a conversa.'; F.nome.focus(); return; }
    er.hidden = true;
    const m = [`Olá! Meu nome é ${d.get('nome').trim()}.`, `Gostaria de agendar: ${d.get('assunto')}.`, `Unidade de preferência: ${d.get('unidade')}.`];
    if (d.get('idade').trim()) m.push(`Idade do paciente: ${d.get('idade').trim()}.`);
    if (d.get('msg').trim()) m.push(d.get('msg').trim());
    window.dataLayer.push({ event: 'formulario_whatsapp', unidade: d.get('unidade'), assunto: d.get('assunto'), ...origem });
    window.open(wa(m.join('\n')), '_blank', 'noopener');
  });

  // Movimento (inspirado em React Bits). Só com movimento permitido; o conteúdo nunca depende disso.
  // Com "reduzir movimento" o CSS suaviza as animações; aqui só desligamos o que segue o mouse.
  const calmo = false;
  const fino = matchMedia('(hover: hover) and (pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ve = (els, fn, opt = { threshold: .18, rootMargin: '0px 0px -8% 0px' }) => {
    if (!('IntersectionObserver' in window)) return els.forEach(fn);
    const o = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { fn(e.target); o.unobserve(e.target); } }), opt);
    els.forEach(el => o.observe(el));
  };

  // CountUp
  const conta = n => {
    const b = $$('[data-conta]', n);
    if (calmo) return;
    b.forEach(el => {
      const fim = +el.dataset.conta, t0 = performance.now(), dur = 2200, f = new Intl.NumberFormat('pt-BR');
      const passo = t => { const p = Math.min((t - t0) / dur, 1), e = p === 1 ? 1 : 1 - Math.pow(2, -10 * p); el.textContent = f.format(Math.round(fim * e)); if (p < 1) requestAnimationFrame(passo); };
      el.textContent = '0'; requestAnimationFrame(passo);
    });
  };
  const nums = $$('.nums');
  if (calmo) nums.forEach(n => n.classList.add('vis'));
  else ve(nums, n => setTimeout(() => { n.classList.add('vis'); conta(n); }, n.closest('.heroi') ? 700 : 0));

  if (!calmo) {
    // SplitText: título do herói e títulos das seções
    const parte = el => {
      let i = 0;
      el.setAttribute('aria-label', el.textContent.trim());
      const anda = no => [...no.childNodes].forEach(c => {
        if (c.nodeType === 3) {
          const frag = document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach(p => {
            if (!p) return;
            if (/^\s+$/.test(p)) return frag.append(' ');
            const w = document.createElement('span'), s = document.createElement('span');
            w.className = 'w'; w.setAttribute('aria-hidden', 'true'); s.textContent = p; s.style.setProperty('--i', i++);
            if (c.parentElement.classList.contains('brilho')) { s.className = 'brilho'; c.parentElement.classList.remove('brilho'); }
            w.append(s); frag.append(w);
          });
          c.replaceWith(frag);
        } else if (c.nodeType === 1) anda(c);
      });
      anda(el);
    };
    const h1 = $('.heroi h1');
    if (h1) { parte(h1); requestAnimationFrame(() => requestAnimationFrame(() => h1.classList.add('vis'))); }
    const tits = $$('main .sec .cab h2, main .sec .duo h2');
    tits.forEach(parte);
    ve(tits, t => t.classList.add('vis'));

    // Revelar ao rolar, em cascata dentro do mesmo grupo
    const grupos = ['.cab p', '.busca', '.fases', '.fase-p:not([hidden])', '.passos', '.duo>.foto', '.serv', '.dest', '.prof', '.av', '.avs-cab', '.gal', '.unid', '.partic', '.art', '.faq details', '.sec-lilas .heroi-tx>p', 'main .sec .wrap>p'];
    const alvo = $$(grupos.join(',')).filter(el => !el.closest('.heroi'));
    alvo.forEach(el => { el.dataset.rv = ''; const irm = [...el.parentElement.children].filter(x => x.hasAttribute('data-rv')); el.style.setProperty('--i', Math.min(irm.indexOf(el), 8)); });
    ve(alvo, el => { el.classList.add('vis'); setTimeout(() => { el.removeAttribute('data-rv'); el.classList.remove('vis'); }, 1900); }, { threshold: .12, rootMargin: '0px 0px -6% 0px' });

    if (fino) {
      // Parallax da colagem
      const col = $('.colagem');
      if (col) {
        const fs = $$('img', col), prof = [18, -26, 14];
        $('.heroi').addEventListener('pointermove', e => {
          const r = col.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
          fs.forEach((f, k) => { f.style.setProperty('--px', (x * prof[k]).toFixed(1) + 'px'); f.style.setProperty('--py', (y * prof[k]).toFixed(1) + 'px'); });
        });
        $('.heroi').addEventListener('pointerleave', () => fs.forEach(f => { f.style.setProperty('--px', '0px'); f.style.setProperty('--py', '0px'); }));
      }
      // Spotlight
      $$('.serv, .dest').forEach(c => c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(); c.style.setProperty('--mx', e.clientX - r.left + 'px'); c.style.setProperty('--my', e.clientY - r.top + 'px'); }));
      // Magnet
      $$('.btn, .fixo').forEach(b => {
        b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); b.style.setProperty('--bx', ((e.clientX - r.left - r.width / 2) * .12).toFixed(1) + 'px'); b.style.setProperty('--by', ((e.clientY - r.top - r.height / 2) * .25).toFixed(1) + 'px'); });
        b.addEventListener('pointerleave', () => { b.style.setProperty('--bx', '0px'); b.style.setProperty('--by', '0px'); });
      });
      // Tilt nas fotos da equipe
      $$('.prof').forEach(p => {
        const ft = $('.ft', p); if (!ft) return;
        p.addEventListener('pointermove', e => { const r = ft.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; ft.style.transform = `perspective(700px) rotateY(${x * 12}deg) rotateX(${-y * 12}deg) scale(1.03)`; });
        p.addEventListener('pointerleave', () => { ft.style.transform = ''; });
      });
    }
  }
})();
