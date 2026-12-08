/* Monta a sequência de capas em tela cheia (hero + [data-seg-track]) a
   partir de window.PORTFOLIO_CASES / PORTFOLIO_GROUPS.
   - Página de segmento: <body data-segment="uxui"> + [data-seg-hero] +
     [data-seg-track]. Mostra só os cases daquele grupo, com hero.
   - Home: <body> sem data-segment, só com [data-seg-track] (sem hero cá —
     a home já tem o seu próprio hero com vídeo). Mostra TODOS os cases.
   Carregar depois de shared/cases.js e shared/frame.js. */
(function(){
  'use strict';
  var id = document.body.getAttribute('data-segment');
  var g = id ? (window.PORTFOLIO_GROUPS || []).filter(function(x){ return x.id === id })[0] : null;
  var cases = id ? (window.PORTFOLIO_CASES || []).filter(function(c){ return c.group === id })
                 : (window.PORTFOLIO_CASES || []);
  if (id && !g) return; // data-segment aponta pra um id que não existe

  var root = document.body.getAttribute('data-root') || '../';
  var esc = function(t){ return String(t).replace(/[&<>"]/g,function(m){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]}) };
  // window.scrollTo em vez de el.scrollIntoView: mais confiável entre
  // navegadores pra rolagem suave disparada por JS.
  var scrollToEl = function(el){ window.scrollTo({ top: scrollY + el.getBoundingClientRect().top, behavior:'smooth' }) };
  if (g) document.documentElement.style.setProperty('--seg-color', g.color);

  // Botão do currículo: abre um menu com a versão PT e EN, cada uma com
  // "ver" (página A4) e "PDF" (download).
  function cvMenu(base){
    var row = function(lang, label, view, file){
      return '<div class="seg-cv-row" lang="' + lang + '"><span>' + label + '</span>' +
        '<a href="' + file + '.html">' + view + '</a>' +
        '<a href="' + file + '.pdf" download><i class="fa-solid fa-download" aria-hidden="true"></i> PDF</a></div>';
    };
    return '<details class="seg-cv"><summary class="seg-btn primary"><i class="fa-solid fa-file-lines" aria-hidden="true"></i> Currículo deste segmento <i class="fa-solid fa-chevron-down seg-cv-caret" aria-hidden="true"></i></summary>' +
      '<div class="seg-cv-menu">' + row('pt-BR', 'Português', 'Ver', base) + row('en', 'English', 'View', base + '_en') + '</div></details>';
  }

  // Layout "tinta" (protótipo em uxui e games): o nome do segmento é uma
  // janela para o vídeo da home; lista editorial com números em tinta seca.
  if (g && document.body.getAttribute('data-seg-layout') === 'tinta') {
    renderPaintLayout();
    return;
  }

  // Layout "índice": topo curto e alinhado à esquerda + lista editorial de
  // cases, sem rolagem presa.
  if (g && document.body.getAttribute('data-seg-layout') === 'index') {
    renderIndexLayout();
    return;
  }

  var hero = g && document.querySelector('[data-seg-hero]');
  if (hero) {
    hero.innerHTML =
      '<span class="seg-hero-icon" aria-hidden="true"><i class="fa-solid ' + g.icon + '"></i></span>' +
      '<p class="eyebrow"><b>Segmento</b> · ' + cases.length + ' case' + (cases.length>1?'s':'') + '</p>' +
      '<h1>' + esc(g.label) + '</h1>' +
      '<p class="lede">' + esc(g.desc) + '</p>' +
      '<p class="seg-hero-kpi"><i class="fa-solid fa-chart-line" aria-hidden="true"></i>' + esc(g.kpi) + '</p>' +
      '<div class="seg-hero-actions">' +
        (g.cv ? cvMenu(g.cv) : '') +
        (g.imdb ? '<a class="seg-btn imdb" href="' + esc(g.imdb) + '" target="_blank" rel="noopener"><i class="fa-brands fa-imdb" aria-hidden="true"></i> Filmografia no IMDb <span aria-hidden="true">↗</span></a>' : '') +
        '<a class="seg-btn ghost" href="' + root + 'index.html"><i class="fa-solid fa-arrow-left" aria-hidden="true"></i> Todos os segmentos</a>' +
      '</div>' +
      '<button type="button" class="seg-scroll-cue" id="seg-scroll-cue" aria-label="Rolar para ver os cases"><i class="fa-solid fa-chevron-down" aria-hidden="true"></i></button>';
  }

  var LINK_LABELS = {
    pt: 'Ver case completo',
    en: 'View full case',
    es: 'Ver caso completo',
    fr: 'Voir le projet'
  };

  var cv = hero && hero.querySelector('.seg-cv');
  if (cv) {
    document.addEventListener('click', function(e){ if (cv.open && !cv.contains(e.target)) cv.open = false });
    document.addEventListener('keydown', function(e){
      if (e.key === 'Escape' && cv.open) { cv.open = false; cv.querySelector('summary').focus() }
    });
  }

  var track = document.querySelector('[data-seg-track]');
  var cue = document.getElementById('seg-scroll-cue');
  if (cue) cue.addEventListener('click', function(){
    var first = track && track.querySelector('[data-seg-case]');
    if (first) scrollToEl(first);
  });

  var reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var sections = [];

  // Reveal + troca de case: fade/scale ao entrar na viewport.
  var io = (typeof IntersectionObserver === 'function' && !reduced) ? new IntersectionObserver(function(entries){
    entries.forEach(function(e){ e.target.classList.toggle('in-view', e.isIntersecting) });
  }, { threshold: .45 }) : null;

  function renderTrack(lang) {
    if (!track) return;
    lang = lang || (window.PORTFOLIO_I18N && window.PORTFOLIO_I18N.getLang ? window.PORTFOLIO_I18N.getLang() : 'en');
    var label = LINK_LABELS[lang] || LINK_LABELS.en;
    track.innerHTML = cases.map(function(c, i){
      var title = c.displayTitle || c.title;
      var blurb = c.displayBlurb || c.blurb;
      var tags = (c.displayTags || c.tags || []).slice(0,3).map(esc).join('</span><span>');
      var mobCover = c.coverMobile ? (root + esc(c.coverMobile)) : null;
      return '<a class="seg-case" data-seg-case="' + esc(c.slug) + '" href="' + root + c.slug + '/index.html" aria-label="' + esc(title) + ': ' + esc(label) + '">' +
        '<picture class="seg-case-pic">' +
          (mobCover ? '<source media="(max-width: 768px)" srcset="' + mobCover + '">' : '') +
          '<img class="seg-case-bg" src="' + root + esc(c.cover) + '" alt="" loading="' + (i===0?'eager':'lazy') + '">' +
        '</picture>' +
        '<div class="seg-case-scrim" aria-hidden="true"></div>' +
        '<div class="seg-case-content">' +
          '<div class="seg-case-index">' + String(i+1).padStart(2,'0') + ' / ' + String(cases.length).padStart(2,'0') + '</div>' +
          '<div class="seg-case-tags"><span>' + tags + '</span></div>' +
          '<h2>' + esc(title) + '</h2>' +
          '<p>' + esc(blurb) + '</p>' +
          '<span class="seg-case-link">' + esc(label) + ' <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></span>' +
        '</div>' +
      '</a>';
    }).join('');
    sections = Array.prototype.slice.call(track.querySelectorAll('[data-seg-case]'));
    if (reduced) {
      sections.forEach(function(s){ s.classList.add('in-view') });
    } else if (io) {
      sections.forEach(function(s){ io.observe(s) });
    }

    // Auto-probe cases where capa_mobile.png might be added later
    cases.forEach(function(c){
      if (!c.coverMobile) {
        var testUrl = root + c.slug + '/assets/capa_mobile.png';
        var probe = new Image();
        probe.onload = function(){
          c.coverMobile = c.slug + '/assets/capa_mobile.png';
          var pic = track.querySelector('[data-seg-case="' + c.slug + '"] .seg-case-pic');
          if (pic && !pic.querySelector('source')) {
            var src = document.createElement('source');
            src.media = '(max-width: 768px)';
            src.srcset = testUrl;
            pic.insertBefore(src, pic.firstChild);
          }
        };
        probe.src = testUrl;
      }
    });
  }
  renderTrack();

  window.addEventListener('portfolio-lang-change', function(e){
    renderTrack(e.detail ? e.detail.lang : null);
  });

  /* ---------- Layout "índice" ----------
     Topo: voltar, nome do segmento, a descrição do grupo e uma ficha com o
     número de projetos (quantos são conceito, pela tag "Conceito") e os
     links do currículo. Lista: cada case numa linha, texto ao lado da capa
     (nunca por cima), com o rótulo "Conceito" quando for o caso.
     Sem parallax, sem snap, sem captura de rolagem; texto não se move. */
  function renderIndexLayout(){
    var UI = {
      pt: { back:'Todos os segmentos', projects:'Projetos', of:'conceito', ofs:'conceitos', cv:'Currículo', view:'Ver', film:'Filmografia', link:'Ver case completo', concept:'Conceito' },
      en: { back:'All segments', projects:'Projects', of:'concept', ofs:'concepts', cv:'Résumé', view:'View', film:'Filmography', link:'View full case', concept:'Concept' },
      es: { back:'Todos los segmentos', projects:'Proyectos', of:'concepto', ofs:'conceptos', cv:'Currículum', view:'Ver', film:'Filmografía', link:'Ver caso completo', concept:'Concepto' },
      fr: { back:'Tous les segments', projects:'Projets', of:'concept', ofs:'concepts', cv:'CV', view:'Voir', film:'Filmographie', link:'Voir le projet', concept:'Concept' }
    };
    var hero = document.querySelector('[data-seg-hero]');
    var track = document.querySelector('[data-seg-track]');
    var isConcept = function(c){ return (c.tags || []).indexOf('Conceito') > -1 };
    var pad = function(n){ return String(n).padStart(2,'0') };

    function render(lang){
      lang = lang || (window.PORTFOLIO_I18N && window.PORTFOLIO_I18N.getLang ? window.PORTFOLIO_I18N.getLang() : 'pt');
      var t = UI[lang] || UI.pt;
      var nConcept = cases.filter(isConcept).length;
      var count = cases.length + (nConcept ? ' · ' + nConcept + ' ' + (nConcept > 1 ? t.ofs : t.of) : '');
      var cvLinks = g.cv
        ? '<a href="' + esc(g.cv) + '.html" lang="pt-BR">Português</a> <a class="segx-pdf" href="' + esc(g.cv) + '.pdf" download aria-label="Português, PDF">PDF</a>' +
          '<span class="segx-sep" aria-hidden="true">/</span>' +
          '<a href="' + esc(g.cv) + '_en.html" lang="en">English</a> <a class="segx-pdf" href="' + esc(g.cv) + '_en.pdf" download aria-label="English, PDF">PDF</a>'
        : '';

      if (hero) {
        hero.className = 'segx-head';
        hero.innerHTML =
          '<div class="wrap">' +
            '<a class="segx-back" href="' + root + 'index.html"><span aria-hidden="true">←</span> ' + esc(t.back) + '</a>' +
            '<div class="segx-head-grid">' +
              '<h1>' + esc(g.label) + '</h1>' +
              '<div class="segx-head-side">' +
                '<p class="segx-lede">' + esc(g.desc) + '</p>' +
                '<dl class="segx-meta">' +
                  '<div><dt>' + esc(t.projects) + '</dt><dd>' + esc(count) + '</dd></div>' +
                  (cvLinks ? '<div><dt>' + esc(t.cv) + '</dt><dd>' + cvLinks + '</dd></div>' : '') +
                  (g.imdb ? '<div><dt>' + esc(t.film) + '</dt><dd><a href="' + esc(g.imdb) + '" target="_blank" rel="noopener">IMDb ↗</a></dd></div>' : '') +
                '</dl>' +
              '</div>' +
            '</div>' +
          '</div>';
      }

      if (track) {
        track.className = 'segx-list wrap';
        track.innerHTML = '<ol>' + cases.map(function(c, i){
          var title = c.displayTitle || c.title;
          var blurb = c.displayBlurb || c.blurb;
          var tags = (c.displayTags || c.tags || []).filter(function(x, k){ return (c.tags || [])[k] !== 'Conceito' }).slice(0,3);
          var mob = c.coverMobile ? '<source media="(max-width: 700px)" srcset="' + root + esc(c.coverMobile) + '">' : '';
          return '<li><a class="segx-case" href="' + root + c.slug + '/index.html">' +
            '<div class="segx-case-text">' +
              '<span class="segx-num">' + pad(i+1) + '</span>' +
              '<h2>' + esc(title) + '</h2>' +
              '<p class="segx-tags">' + (isConcept(c) ? '<b>' + esc(t.concept) + '</b>' : '') + tags.map(esc).join(', ') + '</p>' +
              '<p class="segx-blurb">' + esc(blurb) + '</p>' +
              '<span class="segx-link">' + esc(t.link) + ' <span aria-hidden="true">→</span></span>' +
            '</div>' +
            '<picture class="segx-pic">' + mob +
              '<img src="' + root + esc(c.cover) + '" alt="" loading="' + (i < 2 ? 'eager' : 'lazy') + '">' +
            '</picture>' +
          '</a></li>';
        }).join('') + '</ol>';
      }
    }
    render();
    window.addEventListener('portfolio-lang-change', function(e){ render(e.detail ? e.detail.lang : null) });
  }

  /* ---------- Layout "tinta" ----------
     O nome do segmento é uma janela para o vídeo da home: texto de verdade,
     branco sobre preto em "multiply", numa caixa em "screen" sobre o fundo
     noite. O preto some e a pintura fica só dentro das letras. Cada segmento
     olha um pedaço do quadro, com a sua cor por cima (PORTFOLIO_GROUPS.paint).
     - Antes de o vídeo tocar, e sempre que ele não deve tocar (reduced-motion,
       economia de dados, pausa do visitante), aparece o quadro de partida
       parado (assets/paint/f0N.webp). O vídeo só ganha src quando o título
       está na tela, e pausa fora dela e com a aba escondida.
     - Os números da lista e o nome do próximo segmento usam quadros parados
       ("tinta seca"): um vídeo só por página.
     - Texto não se move: o vídeo anda dentro das letras; as letras ficam.
     - A troca de língua reescreve os textos sem recriar o <video>. */
  function renderPaintLayout(){
    var UI = {
      pt: { back:'Todos os segmentos', project:'projeto', projects:'projetos', of:'conceito', ofs:'conceitos', cv:'Currículo', film:'Filmografia', link:'Ver case completo', concept:'Conceito', next:'Próximo segmento', one:'case', many:'cases' },
      en: { back:'All segments', project:'project', projects:'projects', of:'concept', ofs:'concepts', cv:'Résumé', film:'Filmography', link:'View full case', concept:'Concept', next:'Next segment', one:'case', many:'cases' },
      es: { back:'Todos los segmentos', project:'proyecto', projects:'proyectos', of:'concepto', ofs:'conceptos', cv:'Currículum', film:'Filmografía', link:'Ver caso completo', concept:'Concepto', next:'Siguiente segmento', one:'caso', many:'casos' },
      fr: { back:'Tous les segments', project:'projet', projects:'projets', of:'concept', ofs:'concepts', cv:'CV', film:'Filmographie', link:'Voir le projet', concept:'Concept', next:'Segment suivant', one:'projet', many:'projets' }
    };
    var I18N = function(){ return window.PORTFOLIO_I18N || null };
    var getLang = function(){ var i = I18N(); return i && i.getLang ? i.getLang() : 'pt' };
    var tr = function(key, fallback){ var i = I18N(); var v = i && i.t ? i.t(key) : key; return v === key ? fallback : v };
    var pad = function(n){ return String(n).padStart(2,'0') };
    var hero = document.querySelector('[data-seg-hero]');
    var track = document.querySelector('[data-seg-track]');
    var isConcept = function(c){ return (c.tags || []).indexOf('Conceito') > -1 };
    var groups = window.PORTFOLIO_GROUPS || [];
    var all = window.PORTFOLIO_CASES || [];

    var paintOf = function(gr){ return gr.paint || {} };
    var frameOf = function(gr){ return Math.min(8, Math.max(1, Math.round(paintOf(gr).frame || 1))) };
    var still = function(n, small){ return root + 'assets/paint/f' + pad(n) + (small ? '-sm' : '') + '.webp' };
    var nameOf = function(gr, lang){ return (lang !== 'pt' && gr.i18n && gr.i18n[lang] && gr.i18n[lang].name) || gr.label };
    var descOf = function(gr, lang){ return (lang !== 'pt' && gr.i18n && gr.i18n[lang] && gr.i18n[lang].desc) || gr.desc };
    var rgba = function(hex, a){
      var h = String(hex).replace('#','');
      if (h.length === 3) h = h.replace(/./g, '$&$&');
      var n = parseInt(h, 16);
      return 'rgba(' + (n >> 16 & 255) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')';
    };
    var num = function(v, d){ return typeof v === 'number' && isFinite(v) ? v : d };
    // Tinta seca: um quadro parado com as mesmas camadas do título, de baixo
    // pra cima: o quadro, a cor do segmento ("color") e o piso de luz
    // ("luminosity", ver .segv-floor). background-clip:text no CSS.
    var FLOOR_GRAY = '176,176,176';
    var dryInk = function(gr, n, small){
      var p = paintOf(gr), tint = rgba(gr.color, num(p.tint, .35)), floor = 'rgba(' + FLOOR_GRAY + ',' + num(p.floor, .33) + ')';
      return 'background-image:linear-gradient(' + floor + ',' + floor + '),linear-gradient(' + tint + ',' + tint + '),url(' + still(n, small) + ')' +
        ';--px:' + num(p.x, .5) + ';--py:' + num(p.y, .5) + ';--zoom:' + Math.max(1.4, num(p.zoom, 1.8)) + ';--lift:' + num(p.lift, 1.1);
    };
    // Título em duas linhas quando o nome tem duas palavras ("Games / Digitais").
    var lines = function(name){ return name.split(/\s+/).map(function(w){ return '<span>' + esc(w) + '</span>' }).join(' ') };

    /* ---- topo ---- */
    var P = paintOf(g);
    var startFrame = frameOf(g);
    hero.className = 'segv-head';
    hero.innerHTML =
      '<div class="segv-wrap">' +
        '<a class="segv-back" href="' + root + 'index.html">' +
          '<span class="segv-ic" aria-hidden="true" style="view-transition-name:seg-' + esc(g.id) + '"><i class="fa-solid ' + esc(g.icon) + '"></i></span>' +
          '<span class="segv-back-txt"><span aria-hidden="true">←</span> <span data-t="back"></span></span>' +
        '</a>' +
        '<div class="segv-paint" data-tinta="' + esc(g.id) + '" style="--px:' + num(P.x, .5) + ';--py:' + num(P.y, .5) + ';--zoom:' + Math.max(1.4, num(P.zoom, 1.8)) + ';--tint:' + num(P.tint, .35) + ';--floor:' + num(P.floor, .33) + ';--lift:' + num(P.lift, 1.1) + '">' +
          '<div class="segv-media" aria-hidden="true">' +
            '<i class="segv-still" style="background-image:url(' + still(startFrame) + ')"></i>' +
            '<video muted loop playsinline preload="none" disablepictureinpicture disableremoteplayback tabindex="-1"></video>' +
          '</div>' +
          '<i class="segv-tint" aria-hidden="true"></i>' +
          '<i class="segv-floor" aria-hidden="true"></i>' +
          '<h1 class="segv-title"></h1>' +
        '</div>' +
        '<div class="segv-info">' +
          '<p class="segv-count"><b></b> <span></span></p>' +
          '<p class="segv-lede"></p>' +
          '<div class="segv-side">' +
            '<dl class="segv-meta"></dl>' +
            '<button type="button" class="segv-pause" hidden><i class="fa-solid fa-pause" aria-hidden="true"></i> <span></span></button>' +
          '</div>' +
        '</div>' +
      '</div>';

    var box = hero.querySelector('.segv-paint');
    var h1 = hero.querySelector('.segv-title');
    var video = hero.querySelector('video');
    var pauseBtn = hero.querySelector('.segv-pause');

    function fillHero(lang){
      var t = UI[lang] || UI.pt;
      var nConcept = cases.filter(isConcept).length;
      hero.querySelector('[data-t="back"]').textContent = t.back;
      h1.innerHTML = lines(nameOf(g, lang));
      hero.querySelector('.segv-count b').textContent = pad(cases.length);
      hero.querySelector('.segv-count span').textContent = (cases.length === 1 ? t.project : t.projects) +
        (nConcept ? ' · ' + nConcept + ' ' + (nConcept > 1 ? t.ofs : t.of) : '');
      hero.querySelector('.segv-lede').textContent = descOf(g, lang);
      var cv = g.cv
        ? '<span class="segv-cv"><a href="' + esc(g.cv) + '.html" lang="pt-BR">Português</a><a class="segv-pdf" href="' + esc(g.cv) + '.pdf" download aria-label="Português, PDF">PDF</a></span>' +
          '<span class="segv-sep" aria-hidden="true">/</span>' +
          '<span class="segv-cv"><a href="' + esc(g.cv) + '_en.html" lang="en">English</a><a class="segv-pdf" href="' + esc(g.cv) + '_en.pdf" download aria-label="English, PDF">PDF</a></span>'
        : '';
      hero.querySelector('.segv-meta').innerHTML =
        (cv ? '<div><dt>' + esc(t.cv) + '</dt><dd>' + cv + '</dd></div>' : '') +
        (g.imdb ? '<div><dt>' + esc(t.film) + '</dt><dd><a href="' + esc(g.imdb) + '" target="_blank" rel="noopener">IMDb <span aria-hidden="true">↗</span></a></dd></div>' : '');
      fitTitle();
      paint.render();
    }

    /* O título ocupa a largura da coluna: mede a linha mais longa em 100px
       e escala. Teto pela altura da tela, pra lista aparecer logo abaixo. */
    function fitTitle(){
      var spans = h1.querySelectorAll('span');
      if (!spans.length) return;
      h1.style.setProperty('--fs', '100px');
      var widest = 0;
      Array.prototype.forEach.call(spans, function(s){ widest = Math.max(widest, s.getBoundingClientRect().width) });
      var wrap = box.parentNode, cs = getComputedStyle(wrap);
      var avail = wrap.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      if (!widest || !avail) return;
      var byWidth = avail / widest * 100 * .98;
      var byHeight = Math.max(56, innerHeight * .42 / (spans.length * .9 + .33));
      h1.style.setProperty('--fs', Math.floor(Math.min(byWidth, byHeight, 320)) + 'px');
    }

    /* ---- vídeo dentro do título ---- */
    var paint = (function(){
      var KEY = 'pf-paint-paused';
      var reduce = matchMedia('(prefers-reduced-motion: reduce)');
      var lessData = matchMedia('(prefers-reduced-data: reduce)');
      var conn = navigator.connection || {};
      var saveData = !!conn.saveData || /(^|-)2g$/.test(conn.effectiveType || '') || lessData.matches;
      var stored = false;
      try { stored = localStorage.getItem(KEY) === '1' } catch (e) {}
      var want = stored ? 'paused' : null;   // 'paused' | 'playing' | 'blocked' | null (automático)
      var visible = false, loaded = false, failed = false;

      // Intenção: tocar (automático ou pedido) ou ficar parado. A tela e a aba
      // só decidem se toca agora; o botão mostra a intenção.
      function intent(){ return !failed && (want === 'playing' || (want === null && !reduce.matches && !saveData)) }
      function shouldPlay(){ return intent() && visible && !document.hidden }
      function load(){
        if (loaded) return;
        loaded = true;
        var rate = Math.min(2, Math.max(.25, num(P.rate, 1)));
        video.defaultPlaybackRate = rate;
        video.playbackRate = rate;
        video.addEventListener('loadedmetadata', function(){
          if (video.duration) video.currentTime = video.duration * (startFrame - 1) / 8;
        }, { once:true });
        video.src = root + (matchMedia('(max-width: 900px)').matches ? 'assets/home-video-960.mp4' : 'assets/home-video.mp4');
      }
      function sync(){
        if (shouldPlay()) {
          load();
          var p = video.play();
          // Recusado (ex.: iOS em pouca energia): fica o quadro parado e o botão
          // oferece tocar; o clique é um gesto do visitante e costuma passar.
          if (p && p.catch) p.catch(function(){ if (want === null) want = 'blocked'; render() });
        } else if (!video.paused) {
          video.pause();
        }
        render();
      }
      function render(){
        if (!pauseBtn) return;
        // Sem vídeo possível (erro), o botão some. Parado por escolha ou por
        // reduced-motion/economia de dados, ele oferece tocar.
        pauseBtn.hidden = failed;
        var on = intent();
        pauseBtn.querySelector('i').className = 'fa-solid ' + (on ? 'fa-pause' : 'fa-play');
        pauseBtn.querySelector('span').textContent = on ? tr('home.video.pause', 'Pausar vídeo') : tr('home.video.play', 'Reproduzir vídeo');
      }

      video.addEventListener('playing', function(){ box.classList.add('is-live'); render() });
      video.addEventListener('pause', render);
      video.addEventListener('error', function(){ failed = true; box.classList.remove('is-live'); render() });
      pauseBtn.addEventListener('click', function(){
        if (intent()) {
          want = 'paused';
          try { localStorage.setItem(KEY, '1') } catch (e) {}
        } else {
          want = 'playing';
          try { localStorage.removeItem(KEY) } catch (e) {}
        }
        sync();
      });
      document.addEventListener('visibilitychange', sync);
      if (reduce.addEventListener) reduce.addEventListener('change', sync);
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function(entries){
          visible = entries[entries.length - 1].isIntersecting;
          sync();
        }).observe(box);
      } else {
        visible = true;
      }
      return { sync: sync, render: render };
    })();

    /* ---- lista ---- */
    function renderList(lang){
      var t = UI[lang] || UI.pt;
      var items = cases.map(function(c, i){
        var title = c.displayTitle || c.title;
        var blurb = c.displayBlurb || c.blurb;
        var tags = (c.displayTags || c.tags || []).filter(function(x, k){ return (c.tags || [])[k] !== 'Conceito' }).slice(0,3);
        var mob = c.coverMobile ? '<source media="(max-width: 700px)" srcset="' + root + esc(c.coverMobile) + '">' : '';
        var n = (startFrame + i) % 8 + 1;   // cada número com um quadro diferente, a partir do seguinte ao do título
        var pos = c.coverPos ? ' style="object-position:' + esc(c.coverPos) + '"' : '';
        return '<li class="segv-item' + (i === 0 ? ' is-lead' : '') + '">' +
          '<a class="segv-case" href="' + root + c.slug + '/index.html">' +
            '<span class="segv-num" aria-hidden="true" style="' + dryInk(g, n, true) + '">' + pad(i + 1) + '</span>' +
            '<div class="segv-text">' +
              '<h2 class="segv-case-title">' + esc(title) + '</h2>' +
              '<p class="segv-tags">' + (isConcept(c) ? '<b>' + esc(t.concept) + '</b>' : '') + '<i>' + tags.map(esc).join(', ') + '</i></p>' +
              '<p class="segv-blurb">' + esc(blurb) + '</p>' +
              '<span class="segv-link">' + esc(t.link) + ' <span aria-hidden="true">→</span></span>' +
            '</div>' +
            '<picture class="segv-pic">' + mob +
              '<img src="' + root + esc(c.cover) + '" alt=""' + pos + (i === 0 ? ' fetchpriority="high"' : ' loading="' + (i < 2 ? 'eager' : 'lazy') + '"') + ' decoding="async">' +
            '</picture>' +
          '</a></li>';
      }).join('');

      // Fim da página: o próximo segmento (ordem da home), sem beco sem saída.
      var pub = groups.filter(function(x){ return all.some(function(c){ return c.group === x.id }) });
      var at = pub.indexOf(g);
      var next = pub.length > 1 && at > -1 ? pub[(at + 1) % pub.length] : null;
      var nextHtml = '';
      if (next) {
        var nn = all.filter(function(c){ return c.group === next.id }).length;
        nextHtml =
          '<nav class="segv-next segv-wrap" aria-label="' + esc(t.next) + '">' +
            '<a class="segv-next-link" href="' + root + 'segmentos/' + next.id + '.html" style="--seg-color:' + esc(next.color) + '">' +
              '<span class="segv-next-label">' + esc(t.next) + '</span>' +
              '<span class="segv-next-row">' +
                '<span class="segv-ic" aria-hidden="true" style="view-transition-name:seg-' + esc(next.id) + '"><i class="fa-solid ' + esc(next.icon) + '"></i></span>' +
                '<span class="segv-next-name" data-tinta="' + esc(next.id) + '" style="' + dryInk(next, frameOf(next), false) + '">' + esc(nameOf(next, lang)) + '</span>' +
              '</span>' +
              '<span class="segv-next-count">' + nn + ' ' + (nn === 1 ? t.one : t.many) + ' <span aria-hidden="true">→</span></span>' +
            '</a>' +
            '<a class="segv-all" href="' + root + 'index.html">' + esc(t.back) + '</a>' +
          '</nav>';
      }

      track.className = 'segv-list';
      track.innerHTML = '<div class="segv-wrap"><ol class="segv-cases">' + items + '</ol></div>' + nextHtml;
    }

    function renderAll(lang){
      lang = lang || getLang();
      fillHero(lang);
      renderList(lang);
    }
    renderAll();
    window.addEventListener('portfolio-lang-change', function(e){ renderAll(e.detail ? e.detail.lang : null) });

    var raf = 0, lastW = 0;
    var refit = function(){ cancelAnimationFrame(raf); raf = requestAnimationFrame(fitTitle) };
    // Só a largura importa (a altura muda quando o próprio título se ajusta).
    if ('ResizeObserver' in window) new ResizeObserver(function(entries){
      var w = Math.round(entries[0].contentRect.width);
      if (w !== lastW) { lastW = w; refit() }
    }).observe(hero);
    addEventListener('resize', refit);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(refit);
  }

  // Parallax: o fundo de cada case se desloca mais devagar que o scroll.
  var ticking = false;
  function updateParallax(){
    ticking = false;
    var vh = innerHeight;
    sections.forEach(function(s){
      var r = s.getBoundingClientRect();
      if (r.bottom < -vh || r.top > vh * 2) return; // fora do alcance, não calcula
      var center = r.top + r.height / 2 - vh / 2;
      var bg = s.querySelector('.seg-case-bg');
      if (bg) bg.style.setProperty('--seg-py', (center * -0.12).toFixed(1) + 'px');
    });
  }
  addEventListener('scroll', function(){
    if (!ticking) { ticking = true; requestAnimationFrame(updateParallax) }
  }, { passive:true });
  updateParallax();

  // ---------- Transição tela-a-tela: 1 gesto de scroll = 1 case inteiro ----------
  // Em vez de deixar a rolagem continuar livre entre os cases, cada wheel /
  // toque / tecla troca inteiramente de case (como slides), com uma trava
  // curta pra não pular vários de uma vez. scroll-snap (no CSS) fica como
  // rede de segurança pra qualquer gesto que escape da captura abaixo.
  var locked = false;
  var LOCK_MS = 750;

  function currentIndex(){
    var best = 0, bestDist = Infinity;
    sections.forEach(function(s, i){
      var d = Math.abs(s.getBoundingClientRect().top);
      if (d < bestDist) { bestDist = d; best = i; }
    });
    return best;
  }
  function withinTrack(){
    var r = track.getBoundingClientRect();
    return r.top <= 1 && r.bottom >= innerHeight - 1;
  }
  function goTo(i){
    if (i < 0 || i >= sections.length) return;
    locked = true;
    scrollToEl(sections[i]);
    setTimeout(function(){ locked = false; updateParallax() }, LOCK_MS);
  }

  addEventListener('wheel', function(e){
    if (locked) { if (withinTrack()) e.preventDefault(); return; }
    if (!withinTrack()) return;
    var next = currentIndex() + (e.deltaY > 0 ? 1 : -1);
    if (next < 0 || next >= sections.length) return; // deixa escapar pro conteúdo antes/depois da sequência
    e.preventDefault();
    goTo(next);
  }, { passive:false });

  var touchStartY = null;
  addEventListener('touchstart', function(e){
    touchStartY = withinTrack() ? e.touches[0].clientY : null;
  }, { passive:true });
  addEventListener('touchmove', function(e){
    if (touchStartY === null || locked) return;
    var dy = touchStartY - e.touches[0].clientY;
    if (Math.abs(dy) < 44) return;
    var next = currentIndex() + (dy > 0 ? 1 : -1);
    touchStartY = null;
    if (next < 0 || next >= sections.length) return;
    goTo(next);
  }, { passive:true });

  addEventListener('keydown', function(e){
    if (locked || !withinTrack()) return;
    if (e.key === 'ArrowDown' || e.key === 'PageDown') {
      var next = currentIndex() + 1;
      if (next < sections.length) { e.preventDefault(); goTo(next) }
    } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
      var prev = currentIndex() - 1;
      if (prev >= 0) { e.preventDefault(); goTo(prev) }
    }
  });
})();
