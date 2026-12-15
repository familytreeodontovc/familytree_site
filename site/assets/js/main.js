/* Family Tree: interações. O conteúdo funciona sem JavaScript; aqui ficam só os reforços. */
(() => {
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const root = document.body.dataset.root, FONE = '5511975758205';
  const wa = t => `https://wa.me/${FONE}?text=${encodeURIComponent(marca(t))}`;

  // Abrir direto do computador (file://): pasta não abre index.html sozinha
  const local = location.protocol === 'file:';
  const ir = u => { if (!local) return u; const [p, h] = u.split('#'); return (p.endsWith('/') || p === '' || p === '.' || p.endsWith('..') ? p.replace(/\/?$/, '/') + 'index.html' : p) + (h ? '#' + h : ''); };
  if (local) $$('a[href]').forEach(a => { const h = a.getAttribute('href'); if (!/^(https?:|mailto:|tel:|#)/.test(h)) a.setAttribute('href', ir(h)); });

  // Origem da visita (campanha) + eventos para Tag Manager / Kommo
  window.dataLayer = window.dataLayer || [];
  let origem = {}, anuncio = false;
  // Rastreio no WhatsApp: toda mensagem começa com "Vim pelo site" ou, para quem veio de anúncio, "Vi o anúncio"
  function marca(m) {
    const pre = anuncio ? 'Olá! Vi o anúncio da Family Tree' : 'Olá! Vim pelo site da Family Tree';
    m = m.replace(/Olá! (Vim pelo site|Vi o anúncio) da Family Tree(\. | e g|\.)?/, (s, x, y) => y === ' e g' ? 'G' : '');
    const r = m.replace(/^\s*Ol[áa]\s*[!,.]?\s*/, '').split(' na Family Tree').join('');
    return !r ? pre + '.' : /^Gostaria/.test(r) ? pre + ' e g' + r.slice(1) : pre + '. ' + r;
  }
  try {
    const q = new URLSearchParams(location.search);
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'gclid', 'fbclid'].forEach(k => q.get(k) && (origem[k] = q.get(k)));
    if (Object.keys(origem).length) sessionStorage.setItem('ft_origem', JSON.stringify(origem));
    else origem = JSON.parse(sessionStorage.getItem('ft_origem') || '{}');
  } catch (e) {}
  // Anúncio: Google (gclid/gbraid/wbraid) ou utm_medium pago. Vale por 30 dias, para quem volta depois.
  // (fbclid sozinho não conta: o Instagram/Facebook põe fbclid também em links que não são anúncio)
  try {
    const q = new URLSearchParams(location.search);
    if (['gclid', 'gbraid', 'wbraid'].some(k => q.get(k)) || /^(cpc|ppc|paid|pago|ads?|anuncio|cpm|cpv|display|paid[-_ ]?social)$/i.test(q.get('utm_medium') || '')) localStorage.setItem('ft_anuncio', Date.now());
    const t0 = +localStorage.getItem('ft_anuncio'); if (t0 && Date.now() - t0 < 2592e6) anuncio = true;
  } catch (e) {}
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href*="wa.me"]'); if (!a) return;
    try { const u = new URL(a.href); u.searchParams.set('text', marca(u.searchParams.get('text') || '')); a.href = u.href.replace(/\+/g, '%20'); } catch (er) {}
    window.dataLayer.push({ event: 'whatsapp_click', pagina: document.body.dataset.slug, local_botao: a.dataset.local || 'conteudo', unidade: a.dataset.unidade || '', marca: document.body.dataset.marca, ...origem });
  });

  // Aviso de cookies. O Tag Manager vem no <head> com a medição já liberada; o aviso só informa e permite recusar
  const gtm = document.body.dataset.gtm;
  if (gtm) {
    const escolhe = v => { if (typeof window.gtag === 'function') { const s = v === 'n' ? 'denied' : 'granted'; window.gtag('consent', 'update', { ad_storage: s, ad_user_data: s, ad_personalization: s, analytics_storage: s }); }
      window.dataLayer.push({ event: v === 'n' ? 'consentimento_recusado' : 'consentimento_aceito' }); };
    let c = null; try { c = localStorage.getItem('ft_ck'); } catch (e) {}
    if (!c) {
      const d = document.createElement('div'); d.className = 'ck'; d.setAttribute('role', 'region'); d.setAttribute('aria-label', 'Cookies');
      d.innerHTML = `<p>Usamos cookies para melhorar sua experiência e entender como as famílias encontram a clínica. <a href="${ir(root + 'politica-de-privacidade/')}">Saiba mais</a></p><div><button data-v="n">Recusar</button><button data-v="s">Entendi</button></div>`;
      d.addEventListener('click', e => { const v = e.target.dataset.v; if (!v) return; try { localStorage.setItem('ft_ck', v); } catch (x) {} escolhe(v); d.remove(); });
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
    // [título da opção, página de destino, explicação]
    const N = {
      gest: [
        ['Pré-natal odontológico', 'odontopediatria/pre-natal-odontologico', 'Acompanhamento da saúde bucal durante a gestação, com orientações e cuidados individualizados para a mãe e o bebê.'],
        ['Orientações sobre a saúde bucal do bebê', 'odontopediatria/primeira-consulta-bebe', 'Saiba como cuidar da saúde bucal do seu bebê desde os primeiros dias de vida e como se preparar para o nascimento dos primeiros dentes.'],
        ['Preparo para a amamentação', 'consultoria-de-amamentacao', 'Orientações sobre o desenvolvimento oral do bebê, a função da língua e aspectos que podem influenciar a amamentação.']],
      bebe: [
        ['Primeira consulta odontopediátrica', 'odontopediatria/primeira-consulta-bebe', 'Avaliação do desenvolvimento oral do bebê, com orientações sobre higiene, alimentação, hábitos e prevenção desde os primeiros meses de vida.'],
        ['Avaliação de língua presa', 'odontopediatria/avaliacao-lingua-presa', 'Avaliação especializada do freio lingual, considerando a mobilidade da língua, sua função e possíveis impactos na amamentação.'],
        ['Frenectomia a laser', 'odontopediatria/frenectomia-a-laser', 'Procedimento de liberação do freio lingual realizado com tecnologia a laser de alta potência, quando houver indicação clínica.'],
        ['Nascimento dos primeiros dentes', 'odontopediatria/nascimento-primeiros-dentes', 'Acompanhamento da erupção dentária, com orientações sobre os primeiros dentes, possíveis desconfortos e cuidados nessa fase do desenvolvimento.'],
        ['Prevenção e higiene bucal', 'prevencao-e-limpeza-infantil', 'Orientações individualizadas sobre escovação, alimentação e hábitos para construir uma rotina saudável desde os primeiros anos de vida.']],
      crianca: [
        ['Primeira consulta odontopediátrica', 'odontopediatria/primeira-consulta', 'Uma consulta completa que une adaptação, construção de vínculo, avaliação da saúde bucal, prevenção e orientações à família, respeitando o tempo e as particularidades de cada criança.'],
        ['Prevenção e limpeza', 'prevencao-e-limpeza-infantil', 'Acompanhamento periódico da saúde bucal, com limpeza profissional, orientações de higiene e cuidados para prevenir cáries e outras alterações.'],
        ['Tratamento de cáries', 'odontopediatria/tratamento-de-caries', 'Avaliação e tratamento de lesões de cárie em dentes de leite e permanentes, com planejamento individualizado e estratégias de manejo infantil.'],
        ['Adaptação e medo de dentista', 'odontopediatria/adaptacao-e-medo-de-dentista', 'Uma abordagem que respeita o ritmo da criança, utilizando técnicas de manejo comportamental para construir confiança e desenvolver uma relação positiva com o dentista.'],
        ['Atendimento de crianças com autismo (TEA)', 'odontopediatria/atendimento-autismo-tea', 'Odontopediatria com abordagem individualizada, que respeita as particularidades sensoriais, comportamentais e de comunicação de cada criança com TEA.'],
        ['Tratamento de canal infantil', 'odontopediatria/tratamento-de-canal-infantil', 'Tratamento endodôntico em dentes de leite, quando indicado, buscando preservar o dente e restabelecer a saúde bucal da criança.'],
        ['Sedação odontológica infantil', 'odontopediatria/sedacao-odontologica', 'Sedação conduzida por um profissional dedicado, com avaliação prévia, planejamento individualizado e monitoramento, para mais conforto durante o tratamento.'],
        ['Traumatismo dentário infantil', 'odontopediatria/traumatismo-dentario', 'Atendimento para quedas, pancadas e acidentes envolvendo os dentes e a boca, com prioridade conforme a gravidade e acompanhamento após o trauma.'],
        ['Estética dentária', 'odontopediatria/estetica-dentaria-infantil', 'Cuidados para manchas, alterações do esmalte e dentes quebrados, sempre priorizando a preservação dos dentes.'],
        ['Ortopedia funcional dos maxilares', 'odontopediatria/ortopedia-funcional-dos-maxilares', 'Acompanhamento do crescimento dos maxilares, posicionamento dos dentes e desenvolvimento da mordida, identificando o momento adequado para uma possível intervenção ortodôntica ou ortopédica.']],
      adol: [
        ['Prevenção e limpeza', 'prevencao-e-limpeza-infantil', 'Cuidados preventivos e acompanhamento da saúde bucal durante a adolescência, com orientações adequadas aos hábitos e necessidades dessa fase.'],
        ['Ortodontia', 'odontopediatria/ortodontia-infantil', 'Avaliação e tratamento do posicionamento dos dentes e da mordida, considerando o desenvolvimento, a saúde e a estética do sorriso.'],
        ['Invisalign®', 'invisalign', 'Tratamento ortodôntico com alinhadores transparentes e removíveis, associado ao planejamento digital e às necessidades individuais de cada paciente.'],
        ['Tratamento de cáries', 'odontopediatria/tratamento-de-caries', 'Avaliação e tratamento de lesões de cárie, com foco na preservação dos dentes e no restabelecimento da saúde bucal.'],
        ['Estética dentária', 'odontopediatria/estetica-dentaria-infantil', 'Tratamento de manchas, alterações do esmalte e dentes fraturados, valorizando a naturalidade do sorriso e respeitando cada fase do desenvolvimento.']],
      adulto: [
        ['Avaliação odontológica', 'family-tree-studio', 'Uma avaliação completa da saúde bucal, com planejamento personalizado de acordo com suas necessidades, expectativas e objetivos.'],
        ['Prevenção e limpeza', 'family-tree-studio', 'Cuidados periódicos para preservar a saúde dos dentes e gengivas, prevenir doenças bucais e manter um sorriso saudável.'],
        ['Odontologia estética', 'family-tree-studio', 'Tratamentos que buscam valorizar a harmonia, a naturalidade e a beleza do sorriso, respeitando as características individuais de cada paciente.'],
        ['Invisalign®', 'invisalign', 'Ortodontia com alinhadores transparentes, escaneamento intraoral e planejamento digital, aliando discrição, conforto e tecnologia.'],
        ['Cirurgias odontológicas', 'family-tree-studio', 'Procedimentos cirúrgicos conduzidos com planejamento individualizado, atenção ao conforto e acompanhamento profissional.'],
        ['Reabilitação oral', 'family-tree-studio', 'Tratamentos personalizados que buscam restabelecer a função mastigatória, a saúde bucal e a harmonia do sorriso.']]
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
        it.innerHTML = `<button type="button" class="nec" aria-expanded="false" aria-controls="${id}"><b class="nec-n" aria-hidden="true"></b><span></span>${seta}<em class="nec-onda" aria-hidden="true"></em></button><div class="nec-pn" id="${id}" role="region"><div class="nec-in"><span class="nec-ic" aria-hidden="true">${icone}</span><p></p><div class="acoes"></div></div></div>`;
        $('.nec span', it).textContent = t; $('p', it).textContent = d; $('.nec-pn', it).setAttribute('aria-label', t);
        const w = btn0.cloneNode(true); w.href = wa(`Olá! Estou no site e gostaria de falar sobre: ${t}.`);
        const l = document.createElement('a'); l.className = 'liga'; l.href = ir(root + s + '/'); l.textContent = 'Saiba como funciona';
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

  // Abas (fases do crescimento). As da frenectomia têm script próprio, no fim do arquivo.
  $$('[role=tablist]').filter(l => !l.closest('[data-tec],[data-passos],[data-apar],[data-perfil],[data-venn]')).forEach(l => {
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
  const nums = $$('.nums, .indic');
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
    const tits = $$('main .sec .cab h2, main .sec .duo h2, main .pilar-cab h2');
    tits.forEach(parte);
    ve(tits, t => t.classList.add('vis'));

    // Revelar ao rolar, em cascata dentro do mesmo grupo
    const grupos = ['.cab p', '.busca', '.fases', '.fase-p:not([hidden])', '.passos', '.duo>.foto', '.pilares li', '.esp', '.pontos li', '.stv', '.prosa ol li', '.prosa h2', '.serv', '.dest', '.prof', '.indic>div', '.area', '.pilar-n', '.pilar-fr', '.pilar-foto', '.pilar-lista li', '.difs>li', '.etapas li', '.etapas-foto', '.filo-tx', '.av', '.avs-cab', '.gal', '.unid', '.partic', '.art', '.faq details', '.sec-lilas .heroi-tx>p', '.st-tx>p', '.st-foto', 'main .sec .wrap>p', '.nd-tri li', '.nd-verde', '.nd-fatos>div', '.nd-arco', '.nd-sinais li', '.nd-alerta', '.nd-alivio>div', '.nd-passos li', '.nd-conversa', '.nd-aval li', '.nd-prev-foto', '.nd-prev-tx>*', '.pn-hls li', '.pn-bloco', '.pn-itens li', '.pn-porque .ret-tx>p', '.pn-tri', '.pn-ms', '.pn-bebe-tx>p', '.pn-quem-eq', '.pn-cta', '.lp-def-tx>*', '.lp-lingua', '.lp-s-g', '.lp-res', '.lp-fren-foto', '.lp-fren-tx>p', '.lp-rede-tx>p', '.lp-orb', '.lp-dra-foto', '.lp-form li', '.lp-leia', '.fl-ind-l li', '.fl-ind-cab>p', '.fl-tec-l button', '.fl-tec-p', '.fl-tec-obs', '.fl-pas', '.sb-difs>li', '.sb-mvv-c', '.sb-marca', '.sb-est li', '.sb-hist-tx>p', '.sb-hist-q', '.sb-sig-tx>p', '.sb-eq-tx>p', '.sb-eq-areas', '.sb-ficha', '.sb-ass', '.sb-est-intro', '.fl-dia-tx>*', '.fl-pos-obs', '.fl-tri li'];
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
      $$('.serv, .dest, .pl').forEach(c => c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(); c.style.setProperty('--mx', e.clientX - r.left + 'px'); c.style.setProperty('--my', e.clientY - r.top + 'px'); }));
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

/* Mapa interativo dos dentes de leite (página Nascimento dos primeiros dentes).
   Idades de referência (meses) em que cada dente costuma nascer. */
(() => {
  const box = document.querySelector('[data-arco]');
  if (!box) return;
  const D = [ // nome, [superior min, max], [inferior min, max], tamanho
    ['Incisivo central', [8, 12], [6, 10], 1],
    ['Incisivo lateral', [9, 13], [10, 16], .9],
    ['Canino', [16, 22], [17, 23], 1],
    ['Primeiro molar', [13, 19], [14, 18], 1.35],
    ['Segundo molar', [25, 33], [23, 31], 1.5]
  ];
  const ANG = [8, 25, 42, 61, 82];
  const NS = 'http://www.w3.org/2000/svg';
  const el = (n, a) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); return e; };
  const svg = el('svg', { viewBox: '0 0 400 400', role: 'group', 'aria-label': 'Arcadas superior e inferior com os 20 dentes de leite' });
  svg.append(el('path', { d: 'M60 184 C66 44 334 44 340 184', class: 'gum' }), el('path', { d: 'M60 216 C66 356 334 356 340 216', class: 'gum' }));
  const t1 = el('text', { x: 200, y: 160, class: 'arc-l' }); t1.textContent = 'superior';
  const t2 = el('text', { x: 200, y: 250, class: 'arc-l' }); t2.textContent = 'inferior';
  svg.append(t1, t2);
  const res = box.querySelector('[data-arco-resumo]');
  const mostra = t => { res.textContent = t + '.'; };
  const dentes = [];
  [['sup', -1], ['inf', 1]].forEach(([arc, s]) => {
    D.forEach(([nome, sup, inf, tam], i) => {
      [-1, 1].forEach(lado => {
        const a = ANG[i] * Math.PI / 180;
        const x = 200 + lado * 136 * Math.sin(a), y = (arc === 'sup' ? 184 : 216) + s * 118 * Math.cos(a);
        const rot = lado * ANG[i] * (arc === 'sup' ? 1 : -1);
        const faixa = arc === 'sup' ? sup : inf;
        const rotulo = `${nome} ${arc === 'sup' ? 'superior' : 'inferior'}: costuma nascer entre ${faixa[0]} e ${faixa[1]} meses`;
        const g = el('g', { class: 'dente', transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot})`, tabindex: 0, role: 'button', 'aria-label': rotulo });
        const w = 19 * tam, h = i < 3 ? 25 : 20 * tam;
        g.append(el('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: Math.min(w, h) * .45 }));
        const tt = el('title', {}); tt.textContent = rotulo; g.append(tt);
        g.addEventListener('click', () => mostra(rotulo));
        g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); mostra(rotulo); } });
        svg.append(g); dentes.push({ g, faixa });
      });
    });
  });
  box.querySelector('[data-arco-svg]').append(svg);
  const r = box.querySelector('input'), mesTx = box.querySelector('[data-arco-mes]');
  const idade = m => m === 0 ? 'recém-nascido' : m < 12 || m % 12 ? `${m} ${m === 1 ? 'mês' : 'meses'}` : `${m / 12} ${m === 12 ? 'ano' : 'anos'}`;
  const atualiza = () => {
    const m = +r.value; let ja = 0, nasc = 0;
    dentes.forEach(({ g, faixa }) => {
      const st = m > faixa[1] ? 3 : m >= faixa[0] ? 2 : 1;
      g.setAttribute('data-st', st); if (st === 3) ja++; else if (st === 2) nasc++;
    });
    mesTx.textContent = idade(m);
    r.style.setProperty('--p', (m / 36 * 100) + '%');
    res.textContent = m < 6 ? 'Nesta idade, a maioria dos bebês ainda não tem dentes, mas a boca já pode ser avaliada pelo odontopediatra.'
      : ja === 20 ? 'Nesta idade, os 20 dentes de leite costumam estar presentes.'
      : ja === 0 ? `Nesta idade, os primeiros ${nasc} dentes costumam estar nascendo.`
      : `Nesta idade, costumam ter nascido cerca de ${ja} dentes${nasc ? `, e outros ${nasc} podem estar nascendo` : ''}.`;
  };
  r.addEventListener('input', atualiza);
  atualiza();
})();

/* Pré-natal odontológico: barra dos trimestres, quadro verde e jornada do bebê se completam ao aparecer na tela */
(() => {
  const els = document.querySelectorAll('.pn-anima');
  if (!els.length) return;
  if (!('IntersectionObserver' in window)) return els.forEach(e => e.classList.add('on'));
  // Blocos mais altos que a tela (listas empilhadas no celular) também acendem quando ocupam boa parte dela
  const o = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && (e.intersectionRatio >= .35 || e.intersectionRect.height > innerHeight * .4)) { e.target.classList.add('on'); o.unobserve(e.target); } }), { threshold: [0, .1, .2, .35] });
  els.forEach(e => o.observe(e));
})();

/* Avaliação de língua presa: ilustração da língua, sinais marcáveis, lista da consulta e vídeo da Dra. */
(() => {
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Língua: compara mobilidade livre e limitada. Alterna sozinha (enquanto visível) até a pessoa tocar.
  const L = $('[data-lingua]');
  if (L) {
    const bts = $$('[data-lg]', L);
    const poe = m => { L.dataset.m = m; bts.forEach(x => x.setAttribute('aria-pressed', x.dataset.lg === m)); $$('[data-lg-tx]', L).forEach(t => t.hidden = t.dataset.lgTx !== m); };
    let auto = null, tocou = false;
    const para = () => { clearInterval(auto); auto = null; };
    bts.forEach(b => b.addEventListener('click', () => { tocou = true; para(); poe(b.dataset.lg); }));
    if (!calmo && 'IntersectionObserver' in window) new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting && !tocou && !auto) auto = setInterval(() => poe(L.dataset.m === 'livre' ? 'presa' : 'livre'), 7200);
      else if (!e.isIntersecting) para();
    }), { threshold: .5 }).observe(L);
  }

  // Sinais: a pessoa marca o que percebe; o botão leva a lista para o WhatsApp
  const S = $('[data-sinais]');
  if (S) {
    const bs = $$('.lp-s', S), n = $('[data-sinais-n]', S), tx = $('[data-sinais-tx]', S), btn = $('.lp-res .btn', S), msg0 = tx.textContent, tot = bs.length;
    if (btn) btn.dataset.local = 'sinais';
    const atualiza = () => {
      const on = bs.filter(b => b.getAttribute('aria-pressed') === 'true'), k = on.length;
      n.textContent = k; S.style.setProperty('--p', k / tot); S.classList.toggle('tem', k > 0);
      const an = n.closest('.lp-anel'); an.classList.remove('pop'); void an.offsetWidth; an.classList.add('pop');
      // Textos próprios de cada página: data-tx1 (1 ou 2 sinais), data-tx3 (3 ou mais) e data-msg (início da mensagem); {n} vira "2 sinais"
      const d = S.dataset, un = (d.un || 'sinal|sinais').split('|'), qt = `<strong>${k} ${k === 1 ? un[0] : un[1]}</strong>`;
      tx.innerHTML = !k ? msg0
        : k < 3 ? (d.tx1 || 'Você marcou {n}. Eles podem ter diferentes causas, e uma avaliação ajuda a entender a origem da dificuldade.').replace('{n}', qt)
        : (d.tx3 || 'Você marcou {n}. Quando vários sinais aparecem juntos, uma avaliação especializada pode trazer clareza e mais conforto para vocês dois.').replace('{n}', qt);
      const m = [d.msg || 'Olá! Gostaria de agendar uma avaliação de língua presa para o meu bebê.'];
      if (k) m.push('', d.intro || 'Tenho percebido:', ...on.map(b => '• ' + (b.querySelector('b') || b).textContent.trim()));
      if (btn) btn.href = 'https://wa.me/5511975758205?text=' + encodeURIComponent(m.join('\n'));
    };
    // data-ex: opções que se excluem (ex.: comunicação verbal ou não verbal); marcar uma desmarca a outra
    bs.forEach(b => b.addEventListener('click', () => { const on = b.getAttribute('aria-pressed') !== 'true'; if (on && b.dataset.ex) bs.forEach(o => { if (o !== b && o.dataset.ex === b.dataset.ex) o.setAttribute('aria-pressed', 'false'); }); b.setAttribute('aria-pressed', on); atualiza(); }));
  }

  // O que avaliamos: a linha se completa e os itens acendem conforme a rolagem
  const A = $('[data-av]');
  if (A) {
    const its = $$('li', A), cont = $('[data-av-n]');
    let pend = false;
    const mede = () => {
      pend = false;
      const r = A.getBoundingClientRect(), lim = innerHeight * .62;
      A.style.setProperty('--p', Math.min(Math.max((lim - r.top) / r.height, 0), 1).toFixed(3));
      let k = 0;
      its.forEach(li => { const b = li.getBoundingClientRect(), on = b.top + b.height / 2 < lim; li.classList.toggle('on', on); k += on; });
      if (cont) cont.textContent = k;
    };
    addEventListener('scroll', () => { if (!pend) { pend = true; requestAnimationFrame(mede); } }, { passive: true });
    addEventListener('resize', mede);
    mede();
  }

  // Vídeo da Dra. (data-video: arquivo em assets/video/ ou código do YouTube). Só carrega com o clique.
  $$('[data-video]').forEach(f => {
    const v = f.dataset.video.trim(); if (!v) return;
    const b = document.createElement('button');
    const lb = f.dataset.videoTx || 'Como funciona a avaliação';
    b.type = 'button'; b.className = 'lp-play'; b.setAttribute('aria-label', 'Assistir ao vídeo: ' + lb.toLowerCase());
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12-7.5z"/></svg><span>' + lb + '</span>';
    f.append(b);
    b.onclick = () => {
      let m;
      if (/^[\w-]{11}$/.test(v)) { m = document.createElement('iframe'); m.src = `https://www.youtube-nocookie.com/embed/${v}?autoplay=1&rel=0`; m.allow = 'autoplay; encrypted-media; picture-in-picture'; m.allowFullscreen = true; m.title = 'Vídeo: ' + lb.toLowerCase(); }
      else { m = document.createElement('video'); m.src = (document.body.dataset.root || '') + 'assets/video/' + v; m.controls = true; m.autoplay = true; m.playsInline = true; }
      m.className = 'lp-video'; f.replaceChildren(m);
    };
  });
})();

/* Frenectomia a laser: recursos do laser e passo a passo. Trocam sozinhos enquanto visíveis, até a pessoa tocar. */
(() => {
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Abas acessíveis (setas, Home e End) com troca automática opcional
  const abas = (box, tabs, mostra, ms) => {
    let i = 0, auto = null, tocou = false, vis = false;
    const vai = (k, foco) => {
      i = (k + tabs.length) % tabs.length;
      tabs.forEach((t, j) => { t.setAttribute('aria-selected', j === i); t.tabIndex = j === i ? 0 : -1; });
      mostra(i); if (foco) tabs[i].focus();
    };
    const para = () => { clearInterval(auto); auto = null; box.classList.remove('auto'); };
    const liga = () => { if (calmo || tocou || auto || !vis) return; box.classList.add('auto'); auto = setInterval(() => vai(i + 1), ms); };
    const toca = (k, foco) => { tocou = true; para(); vai(k, foco); };
    tabs.forEach((t, j) => {
      t.addEventListener('click', () => toca(j));
      t.addEventListener('keydown', e => {
        const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (d) { e.preventDefault(); toca(i + d, true); }
        else if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); toca(e.key === 'Home' ? 0 : tabs.length - 1, true); }
      });
    });
    box.style.setProperty('--dur', ms + 'ms');
    if ('IntersectionObserver' in window) new IntersectionObserver(es => es.forEach(e => { vis = e.isIntersecting; if (vis) liga(); else para(); }), { threshold: .45 }).observe(box);
    vai(0);
    return { toca, atual: () => i };
  };

  // Tecnologia: a cena do laser muda conforme o recurso escolhido
  const T = $('[data-tec]');
  if (T) {
    const tabs = $$('[role=tab]', T), txs = $$('[data-tec-tx]', T), p = $('[role=tabpanel]', T);
    abas(T, tabs, i => { const t = tabs[i].dataset.t; T.dataset.t = t; txs.forEach(x => x.hidden = x.dataset.tecTx !== t); p.setAttribute('aria-labelledby', tabs[i].id); }, 6500);
  }

  // Passo a passo: etapas com linha de progresso
  const P = $('[data-passos]');
  if (P) {
    const tabs = $$('[role=tab]', P), ps = $$('[role=tabpanel]', P);
    const a = abas(P, tabs, i => { ps.forEach((x, j) => x.hidden = j !== i); tabs.forEach((t, j) => t.parentElement.classList.toggle('feito', j < i)); P.style.setProperty('--k', i); }, 5500);
    $$('[data-pas]', P).forEach(b => b.addEventListener('click', () => a.toca(a.atual() + +b.dataset.pas)));
  }

  // Ortodontia: tipos de aparelho (o sorriso da ilustração muda conforme o aparelho)
  const A = $('[data-apar]');
  if (A) {
    const tabs = $$('[role=tab]', A), txs = $$('[data-ap-tx]', A), p = $('[role=tabpanel]', A);
    abas(A, tabs, i => { const t = tabs[i].dataset.a; A.dataset.a = t; txs.forEach(x => x.hidden = x.dataset.apTx !== t); p.setAttribute('aria-labelledby', tabs[i].id); }, 6000);
  }

  // Ortopedia: maxilares de perfil (tipos de mordida e estímulos do aparelho) e diagrama ortodontia x ortopedia
  $$('[data-perfil],[data-venn]').forEach(B => {
    const tabs = $$('[role=tab]', B), txs = $$('[data-pf-tx],[data-vn-tx]', B);
    abas(B, tabs, i => { const v = tabs[i].dataset.v; B.dataset.v = v; txs.forEach(x => x.hidden = (x.dataset.pfTx || x.dataset.vnTx) !== v); }, B.dataset.venn !== undefined ? 5000 : 6500);
  });
})();

/* Ortodontia infantil: mito ou verdade, dentes por idade e escaneamento iTero */
(() => {
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ao = (el, fn, th = .4) => { if (!('IntersectionObserver' in window)) return fn(); const o = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { fn(); o.disconnect(); } }), { threshold: th }); o.observe(el); };

  // Mito ou verdade: o cartão vira ao toque
  const M = $('[data-mito] button');
  if (M) M.addEventListener('click', () => M.setAttribute('aria-pressed', M.getAttribute('aria-pressed') !== 'true'));

  // Dentes por idade: a arcada mostra dentes de leite e permanentes conforme a idade escolhida
  const I = $('[data-idade]');
  if (I) {
    const r = $('input', I), n = $('[data-id-n]', I), fs = $$('[data-fase]', I), ds = $$('.ot', I), cp = $('[data-id-perm]', I), cl = $('[data-id-leite]', I);
    const poe = () => {
      const a = +r.value; let per = 0, lei = 0;
      n.textContent = a; r.setAttribute('aria-valuetext', a + ' anos');
      I.style.setProperty('--v', (a - r.min) / (r.max - r.min)); I.classList.toggle('sete', a === 6);
      ds.forEach(d => {
        const p = +d.dataset.p, l = d.dataset.l === '1', e = a >= p ? 'perm' : l ? 'leite' : 'aus';
        d.setAttribute('class', 'ot ' + e + (e === 'leite' && a === p - 1 ? ' mole' : ''));
        per += e === 'perm'; lei += e === 'leite';
      });
      cp.textContent = per; cl.textContent = lei;
      const f = fs.filter(x => +x.dataset.fase <= a).pop();
      fs.forEach(x => x.hidden = x !== f);
      n.parentElement.classList.remove('pop'); void n.offsetWidth; n.parentElement.classList.add('pop');
    };
    r.addEventListener('input', poe); poe();
  }

  // Escaneamento: a "varinha" percorre a arcada e os dentes ganham forma; depois, a simulação alinha os dentes
  const S = $('[data-scan]');
  if (S) {
    const rota = $('#orRota', S), va = $('.or-scan-varinha', S), pc = $('[data-scan-n]', S), ds = $$('.it-d', S), bts = $$('[data-modo]', S), tot = rota.getTotalLength();
    // posição de cada dente ao longo da arcada (0 = um lado, 1 = o outro)
    const pos = ds.map(d => { const m = d.parentNode.transform.baseVal[0].matrix; return (Math.atan2(m.e - 200, 232 - m.f) / 1.28 + 1) / 2; });
    const modo = m => { S.dataset.s = m; bts.forEach(b => b.setAttribute('aria-pressed', b.dataset.modo === m)); };
    let raf = null;
    const desenha = p => {
      const q = rota.getPointAtLength(p * tot);
      va.setAttribute('transform', `translate(${q.x.toFixed(1)} ${q.y.toFixed(1)})`);
      ds.forEach((d, i) => d.classList.toggle('ok', pos[i] <= p + .02));
      pc.textContent = Math.round(p * 100);
    };
    const escaneia = () => {
      cancelAnimationFrame(raf); modo('atual'); S.classList.add('rodando'); S.classList.remove('feito');
      if (calmo) { desenha(1); S.classList.replace('rodando', 'feito'); return; }
      const t0 = performance.now(), dur = 4200;
      const passo = t => {
        const p = Math.min((t - t0) / dur, 1); desenha(p);
        if (p < 1) raf = requestAnimationFrame(passo);
        else { S.classList.replace('rodando', 'feito'); setTimeout(() => { if (S.classList.contains('feito') && !S.dataset.tocou) modo('plan'); }, 1300); }
      };
      raf = requestAnimationFrame(passo);
    };
    desenha(0);
    bts.forEach(b => b.addEventListener('click', () => { S.dataset.tocou = 1; if (!S.classList.contains('feito')) { cancelAnimationFrame(raf); desenha(1); S.classList.remove('rodando'); S.classList.add('feito'); } modo(b.dataset.modo); }));
    $('[data-scan-de]', S).addEventListener('click', () => { delete S.dataset.tocou; escaneia(); });
    ao(S, escaneia, .45);
  }
})();

/* Tratamento de canal infantil: dente de leite com infecção, tratado com canal ou perdido antes da hora */
(() => {
  const E = document.querySelector('[data-espaco]');
  if (!E) return;
  const bts = [...E.querySelectorAll('[data-es]')], txs = [...E.querySelectorAll('[data-es-tx]')], ord = bts.map(b => b.dataset.es);
  const poe = m => { E.dataset.m = m; bts.forEach(b => b.setAttribute('aria-pressed', b.dataset.es === m)); txs.forEach(t => t.hidden = t.dataset.esTx !== m); };
  let auto = null, tocou = false;
  const para = () => { clearInterval(auto); auto = null; E.classList.remove('auto'); };
  bts.forEach(b => b.addEventListener('click', () => { tocou = true; para(); poe(b.dataset.es); }));
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting && !tocou && !auto) { E.classList.add('auto'); auto = setInterval(() => poe(ord[(ord.indexOf(E.dataset.m) + 1) % ord.length]), 6000); }
    else if (!e.isIntersecting) para();
  }), { threshold: .5 }).observe(E);
})();

/* Tratamento de cáries: estágios da cárie (a lesão avança conforme o estágio escolhido) */
(() => {
  const E = document.querySelector('[data-estagios]');
  if (!E) return;
  const bts = [...E.querySelectorAll('[data-est]')];
  const poe = n => { E.dataset.e = n; bts.forEach(b => b.setAttribute('aria-pressed', b.dataset.est === String(n))); };
  let auto = null, tocou = false;
  const para = () => { clearInterval(auto); auto = null; E.classList.remove('auto'); };
  bts.forEach(b => b.addEventListener('click', () => { tocou = true; para(); poe(b.dataset.est); }));
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting && !tocou && !auto) { E.classList.add('auto'); auto = setInterval(() => poe(+E.dataset.e % bts.length + 1), 3800); }
    else if (!e.isIntersecting) para();
  }), { threshold: .5 }).observe(E);
})();

/* Sobre a Family Tree: o tronco da linha do tempo cresce com a rolagem e cada marco acende ao ser alcançado */
(() => {
  const L = document.querySelector('[data-linha]');
  if (!L) return;
  const its = [...L.children];
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { L.style.setProperty('--p', 1); its.forEach(li => li.classList.add('on')); return; }
  let pend = false;
  const mede = () => {
    pend = false;
    const r = L.getBoundingClientRect(), alvo = innerHeight * .6;
    const p = Math.min(1, Math.max(0, (alvo - r.top) / r.height));
    L.style.setProperty('--p', p.toFixed(4));
    its.forEach(li => { const m = li.getBoundingClientRect(); li.classList.toggle('on', m.top + m.height / 2 < alvo + 1); });
  };
  const pede = () => { if (!pend) { pend = true; requestAnimationFrame(mede); } };
  addEventListener('scroll', pede, { passive: true }); addEventListener('resize', pede); mede();
})();

/* Unidade Faria Lima: vídeo do topo, pontos da recepção, consultórios em abas, letreiro com o nome e contador */
(() => {
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const IO = 'IntersectionObserver' in window;
  const visto = (el, fn, th = .35) => { if (!IO) return fn(true); new IntersectionObserver(es => es.forEach(e => fn(e.isIntersecting)), { threshold: th }).observe(el); };
  const toca = v => { const p = v.play(); if (p && p.catch) p.catch(() => {}); };

  // Vídeo da recepção: toca só visível e com movimento permitido; botão de pausa sempre disponível
  const hv = $('[data-fa-heroi]');
  if (hv) {
    const bt = hv.parentElement.querySelector('.fa-pausa');
    let parou = calmo;
    const marca = () => { const p = hv.paused; bt.classList.toggle('parado', p); bt.setAttribute('aria-label', p ? 'Reproduzir o vídeo' : 'Pausar o vídeo'); };
    bt.hidden = false; hv.addEventListener('play', marca); hv.addEventListener('pause', marca); marca();
    bt.addEventListener('click', () => { if (hv.paused) { parou = false; toca(hv); } else { parou = true; hv.pause(); } });
    visto(hv, v => { if (v && !parou) toca(hv); else if (!v) hv.pause(); }, .25);
  }

  // Recepção: pontos na foto e lista sincronizados; avança sozinho enquanto visível, até a pessoa tocar
  const cena = $('[data-fa-cena]');
  if (cena) {
    const pts = $$('.fa-pt', cena), its = $$('.fa-itens li', cena), ms = 5000;
    let i = 0, auto = null, tocou = false, vis = false;
    cena.classList.add('pronto'); cena.style.setProperty('--dur', ms + 'ms');
    const vai = k => {
      i = (k + its.length) % its.length;
      its.forEach((li, j) => { li.classList.toggle('on', j === i); li.querySelector('button').setAttribute('aria-expanded', j === i); });
      pts.forEach((p, j) => { p.classList.toggle('on', j === i); p.setAttribute('aria-pressed', j === i); });
      if (auto) { const li = its[i]; li.style.animation = 'none'; void li.offsetWidth; li.style.animation = ''; }
    };
    const para = () => { clearInterval(auto); auto = null; cena.classList.remove('auto'); };
    const liga = () => { if (calmo || tocou || auto || !vis) return; cena.classList.add('auto'); auto = setInterval(() => vai(i + 1), ms); };
    const escolhe = k => { tocou = true; para(); vai(k); };
    pts.forEach(p => p.addEventListener('click', () => escolhe(+p.dataset.i)));
    its.forEach(li => li.querySelector('button').addEventListener('click', e => escolhe(+e.currentTarget.dataset.i)));
    // sem avanço automático: os pais exploram no próprio ritmo
    vai(0);
  }

  // Consultórios: abas acessíveis; o vídeo da aba aberta só carrega e toca quando a seção está visível
  const cons = $('[data-fa-cons]');
  if (cons) {
    const tabs = $$('[role=tab]', cons), pns = $$('[role=tabpanel]', cons), ms = 9000;
    let i = 0, auto = null, tocou = false, vis = false;
    cons.style.setProperty('--dur', ms + 'ms');
    const video = () => {
      pns.forEach((p, j) => { const v = $('video', p); if (j !== i || !vis || v.closest('[hidden]')) { v.pause(); return; }
        if (!v.src) { v.src = v.dataset.src; v.preload = 'auto'; }
        if (!calmo) toca(v); });
    };
    const vai = (k, foco) => {
      i = (k + tabs.length) % tabs.length;
      tabs.forEach((t, j) => { t.setAttribute('aria-selected', j === i); t.tabIndex = j === i ? 0 : -1; });
      pns.forEach((p, j) => { p.hidden = j !== i; });
      if (foco) tabs[i].focus();
      if (auto) { const t = tabs[i]; t.style.animation = 'none'; void t.offsetWidth; t.style.animation = ''; }
      video();
    };
    const para = () => { clearInterval(auto); auto = null; cons.classList.remove('auto'); };
    const liga = () => { if (calmo || tocou || auto || !vis) return; cons.classList.add('auto'); auto = setInterval(() => vai(i + 1), ms); };
    const escolhe = (k, foco) => { tocou = true; para(); vai(k, foco); };
    tabs.forEach((t, j) => {
      t.addEventListener('click', () => escolhe(j));
      t.addEventListener('keydown', e => {
        const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (d) { e.preventDefault(); escolhe(i + d, true); }
        else if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); escolhe(e.key === 'Home' ? 0 : tabs.length - 1, true); }
      });
    });
    // Tocar no vídeo pausa/retoma
    pns.forEach(p => { const v = $('video', p); v.addEventListener('click', () => { tocou = true; para(); if (v.paused) toca(v); else v.pause(); }); });
    const fixo = !!cons.querySelector('[data-360]'); // com 360° não troca de aba sozinho
    visto(cons, v => { vis = v; video(); if (v && !fixo) liga(); else para(); }, .3);
    vai(0);
  }

  // Letreiro: o nome digitado aparece nas letras e vai para a mensagem do WhatsApp (nada é gravado)
  const oi = $('[data-fa-oi]');
  if (oi) {
    const ip = $('[data-fa-nome]', oi), le = $('[data-fa-letras]', oi), wa = $('[data-fa-wa]', oi), cta = $('[data-fa-cta]', oi);
    const base = 'https://wa.me/5511975758205?text=';
    const escreve = t => { le.textContent = ''; [...t].forEach((c, k) => { const s = document.createElement('span'); s.textContent = c === ' ' ? ' ' : c; s.style.animationDelay = (k * 45) + 'ms'; le.appendChild(s); }); le.classList.toggle('longo', t.length > 8); };
    let tm = null;
    ip.addEventListener('input', () => {
      const n = ip.value.replace(/[^\p{L}\p{M} '-]/gu, '').trim().slice(0, 12);
      clearTimeout(tm); tm = setTimeout(() => escreve(n ? n.toLocaleUpperCase('pt-BR') : 'SEU FILHO'), 120);
      const nome = n ? n.charAt(0).toLocaleUpperCase('pt-BR') + n.slice(1) : '';
      cta.textContent = nome ? 'Agendar a visita de ' + nome : 'Agendar a primeira visita';
      wa.href = base + encodeURIComponent(nome ? `Olá! Gostaria de agendar uma consulta para ${nome} na unidade Faria Lima.` : 'Olá! Gostaria de agendar uma consulta na unidade Faria Lima.');
    });
    escreve('SEU FILHO');
  }

  // Fotos dos consultÃ³rios: clique amplia (cria a janela da galeria se a pÃ¡gina nÃ£o tiver)
  const fts = $$('.fa-cons-fotos button');
  if (fts.length) {
    let L = $('dialog.luz');
    if (!L) { L = document.createElement('dialog'); L.className = 'luz'; L.setAttribute('aria-label', 'Imagem ampliada'); L.innerHTML = '<button aria-label="Fechar">&times;</button><img src="data:," alt=""><p></p>'; document.body.appendChild(L);
      L.addEventListener('click', e => { if (e.target === L || e.target.closest('button')) L.close(); }); }
    fts.forEach(b => b.addEventListener('click', () => { const i = $('img', b); $('img', L).src = i.src; $('img', L).alt = i.alt; $('p', L).textContent = b.dataset.leg || i.alt; L.showModal(); }));
  }

  // Contador do mural
  $$('[data-fa-conta]').forEach(el => {
    if (calmo) return;
    let feito = false; const fim = +el.dataset.faConta, f = new Intl.NumberFormat('pt-BR');
    visto(el, v => { if (!v || feito) return; feito = true; const t0 = performance.now();
      const passo = t => { const p = Math.min((t - t0) / 2200, 1), e = p === 1 ? 1 : 1 - Math.pow(2, -10 * p); el.textContent = f.format(Math.round(fim * e)); if (p < 1) requestAnimationFrame(passo); };
      el.textContent = '0'; requestAnimationFrame(passo); }, .6);
  });
})();

// Central de conhecimento (artigos ce-): índice aberto no computador, seção atual destacada e barra de leitura
(() => {
  const art = document.querySelector('.ce'); if (!art) return;
  const ind = document.querySelector('.ce-indice'), mq = matchMedia('(min-width:1000px)');
  if (ind) { const ajusta = () => { if (mq.matches) ind.open = true; }; ajusta(); mq.addEventListener('change', ajusta);
    ind.addEventListener('click', e => { if (e.target.closest('a') && !mq.matches) ind.open = false; }); }
  const links = [...document.querySelectorAll('.ce-indice a')], alvos = links.map(a => document.getElementById(a.hash.slice(1))).filter(Boolean);
  const prog = document.querySelector('.ce-prog');
  let pend = false;
  const atualiza = () => { pend = false;
    const txt = document.querySelector('.ce-texto'), b = txt.getBoundingClientRect(), h = innerHeight;
    if (prog) prog.style.setProperty('--p', Math.min(1, Math.max(0, (h * .35 - b.top) / (b.height - h * .35))).toFixed(3));
    let at = -1; alvos.forEach((el, i) => { if (el.getBoundingClientRect().top < 140) at = i; });
    links.forEach((a, i) => a.classList.toggle('aqui', i === at));
  };
  addEventListener('scroll', () => { if (!pend) { pend = true; requestAnimationFrame(atualiza); } }, { passive: true });
  atualiza();
})();

// Artigo TEA: imprime só a sequência visual "Minha visita ao dentista"
(() => {
  const b = document.querySelector('[data-sv-imprimir]');
  if (!b) return;
  b.addEventListener('click', () => {
    document.querySelectorAll('.sv img').forEach(i => { i.loading = 'eager'; });
    document.body.classList.add('sv-imprime');
    setTimeout(() => window.print(), 150);
  });
  addEventListener('afterprint', () => document.body.classList.remove('sv-imprime'));
})();

// Unidade Vila Clementino (vc-): recepção com fotos que trocam conforme o item e vídeos dos consultórios
(() => {
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const toca = v => { const p = v.play(); if (p && p.catch) p.catch(() => {}); };
  const cena = $('[data-vc-cena]');
  if (cena) {
    const qs = $$('.vc-cena-q', cena), pts = $$('.fa-pt', cena), its = $$('.fa-itens li', cena);
    cena.classList.add('pronto');
    const vai = k => {
      const q = its[k].querySelector('button').dataset.q;
      qs.forEach(e => e.classList.toggle('on', e.dataset.q === q));
      its.forEach((li, j) => { li.classList.toggle('on', j === k); li.querySelector('button').setAttribute('aria-expanded', j === k); });
      pts.forEach(p => { const on = +p.dataset.i === k; p.classList.toggle('on', on); p.setAttribute('aria-pressed', on); });
    };
    pts.forEach(p => p.addEventListener('click', () => vai(+p.dataset.i)));
    its.forEach((li, j) => li.querySelector('button').addEventListener('click', () => vai(j)));
    vai(0);
  }
  // Vídeos dos consultórios: carregam e tocam só quando visíveis; tocar no vídeo pausa/retoma
  $$('.vc-cons-p video').forEach(v => {
    let parou = calmo;
    const carrega = () => { if (!v.getAttribute('src')) { v.src = v.dataset.src; v.preload = 'auto'; } };
    v.addEventListener('click', () => { carrega(); if (v.paused) { parou = false; toca(v); } else { parou = true; v.pause(); } });
    if (!('IntersectionObserver' in window)) { carrega(); return; }
    new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { carrega(); if (!parou) toca(v); } else v.pause(); }), { threshold: .35 }).observe(v);
  });
})();

/* Tecnologia e inovação: índice que acompanha a rolagem, entrada das tecnologias e pausa dos desenhos com "reduzir movimento" */
(() => {
  const sec = document.querySelector('.tn-tec-sec');
  if (!sec) return;
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (calmo) document.querySelectorAll('.tn-heroi-svg').forEach(s => s.pauseAnimations && s.pauseAnimations());
  if (!('IntersectionObserver' in window)) return;
  const tecs = [...sec.querySelectorAll('.tn-tec')], links = [...sec.querySelectorAll('.tn-ind a')];
  if (!calmo) {
    sec.classList.add('tn-js');
    const o = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on'); o.unobserve(e.target); } }), { threshold: .15, rootMargin: '0px 0px -8% 0px' });
    tecs.forEach(t => o.observe(t));
  }
  const ind = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  tecs.forEach(t => ind.observe(t));
})();

// Página do e-book: clique no botão de compra (Hubla) vira evento no Tag Manager
document.addEventListener('click', e => { const a = e.target.closest('a[href*="pay.hub.la"]'); if (a) (window.dataLayer = window.dataLayer || []).push({ event: 'ebook_compra_clique', pagina: document.body.dataset.slug }); });
/* Unidade Faria Lima: fotos 360° (panorâmica 2:1 desenhada por WebGL, sem bibliotecas) e troca 360°/vídeo nos consultórios */
(() => {
  const telas = [...document.querySelectorAll('[data-360]')];
  if (!telas.length) return;
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FS = ['precision highp float;uniform sampler2D t;uniform vec2 r;uniform float yaw,pit,f;',
    'void main(){vec2 q=(gl_FragCoord.xy*2.-r)/r.y;vec3 d=normalize(vec3(q*f,-1.));',
    'float c=cos(pit),s=sin(pit);d=vec3(d.x,d.y*c-d.z*s,d.y*s+d.z*c);',
    'c=cos(yaw);s=sin(yaw);d=vec3(d.x*c-d.z*s,d.y,d.x*s+d.z*c);',
    'float lon=atan(d.x,-d.z),lat=asin(clamp(d.y,-1.,1.));',
    'gl_FragColor=texture2D(t,vec2(fract(lon/6.2831853+.5),.5-lat/3.1415927));}'].join('');
  const LIM = .62; // não deixa olhar direto para o chão/teto (onde fica o tripé)

  const cria = tela => {
    const cv = tela.querySelector('canvas'), src = tela.dataset['360'];
    const gl = cv.getContext('webgl', { antialias: false, alpha: false });
    if (!gl) { tela.style.backgroundImage = `url("${src}")`; return { liga() {}, desliga() {} }; } // sem WebGL: foto plana
    const sh = (k, c) => { const o = gl.createShader(k); gl.shaderSource(o, c); gl.compileShader(o); return o; };
    const pg = gl.createProgram();
    gl.attachShader(pg, sh(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));
    gl.attachShader(pg, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pg); gl.useProgram(pg);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const ap = gl.getAttribLocation(pg, 'p'); gl.enableVertexAttribArray(ap); gl.vertexAttribPointer(ap, 2, gl.FLOAT, false, 0, 0);
    const U = n => gl.getUniformLocation(pg, n), uR = U('r'), uY = U('yaw'), uP = U('pit'), uF = U('f');
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));
    let yaw = +tela.dataset.yaw || 0, pit = -.08, vis = false, mexeu = false, pronto = false, pediu = false, req = 0, ult = 0;
    const fov = 1.25;
    const desenha = () => {
      if (!pronto) return;
      const k = Math.min(devicePixelRatio || 1, 2), w = Math.round(tela.clientWidth * k), h = Math.round(tela.clientHeight * k);
      if (!w || !h) return;
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); }
      const fv = Math.tan(fov / 2) * (w < h ? 1.2 : .72); // mais aberto em quadro em pé
      gl.uniform2f(uR, w, h); gl.uniform1f(uY, yaw); gl.uniform1f(uP, pit); gl.uniform1f(uF, fv);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    const anda = !calmo;
    const loop = t => { req = 0; if (!vis) return;
      if (!mexeu && anda && ult) yaw += (t - ult) * .00006; ult = t; desenha();
      if (!mexeu && anda) req = requestAnimationFrame(loop); };
    const pede = () => { if (!req && vis) req = requestAnimationFrame(loop); };
    const carrega = () => { pediu = true; const im = new Image(); im.decoding = 'async';
      im.onload = () => { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); pronto = true; tela.classList.add('pronto'); ult = 0; desenha(); pede(); };
      im.src = src; };
    const marca = () => { if (!mexeu) { mexeu = true; tela.classList.add('mexeu'); } };
    let px = 0, py = 0, id = null;
    tela.addEventListener('pointerdown', e => { id = e.pointerId; px = e.clientX; py = e.clientY; tela.setPointerCapture(id); tela.classList.add('arrasta'); marca(); });
    tela.addEventListener('pointermove', e => { if (e.pointerId !== id) return;
      const k = 2 * Math.tan(fov / 2) / tela.clientHeight;
      yaw -= (e.clientX - px) * k; if (e.pointerType === 'mouse') pit = Math.max(-LIM, Math.min(LIM, pit + (e.clientY - py) * k));
      px = e.clientX; py = e.clientY; desenha(); });
    const solta = () => { id = null; tela.classList.remove('arrasta'); };
    tela.addEventListener('pointerup', solta); tela.addEventListener('pointercancel', solta);
    tela.tabIndex = 0; // teclado: setas giram
    tela.addEventListener('keydown', e => { const d = { ArrowLeft: [-.15, 0], ArrowRight: [.15, 0], ArrowUp: [0, .1], ArrowDown: [0, -.1] }[e.key];
      if (!d) return; e.preventDefault(); marca(); yaw += d[0]; pit = Math.max(-LIM, Math.min(LIM, pit + d[1])); desenha(); });
    addEventListener('resize', desenha);
    return { liga() { vis = true; if (!pediu) carrega(); ult = 0; desenha(); pede(); }, desliga() { vis = false; } };
  };

  // cada foto só é baixada quando o quadro chega perto da tela (e está visível: aba aberta, modo 360°)
  telas.forEach(tela => { let v = null;
    new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) (v || (v = cria(tela))).liga(); else if (v) v.desliga(); }), { rootMargin: '200px' }).observe(tela); });

  // consultórios: botões 360° / Vídeo
  document.querySelectorAll('.fa-cons-modo').forEach(g => { const m = g.parentElement, bs = [...g.querySelectorAll('button')];
    bs.forEach(b => b.addEventListener('click', () => {
      bs.forEach(x => x.setAttribute('aria-pressed', x === b));
      const vid = b.dataset.modo === 'v', caixa = m.querySelector('.fa-cons-v'), v = caixa.querySelector('video');
      m.querySelector('.fa-360-tela').hidden = vid; caixa.hidden = !vid;
      if (vid) { if (!v.src) { v.src = v.dataset.src; v.preload = 'auto'; } if (!calmo) { const p = v.play(); if (p && p.catch) p.catch(() => {}); } }
      else v.pause();
    })); });
})();