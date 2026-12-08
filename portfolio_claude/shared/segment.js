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

  // Layout "índice" (em teste, só em segmentos/uxui.html): topo curto e
  // alinhado à esquerda + lista editorial de cases, sem rolagem presa.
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
