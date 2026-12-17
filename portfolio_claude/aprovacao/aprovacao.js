(function(){
  'use strict';

  var PROJECT_ID = 'lilarial-kids';
  var STORAGE_KEY = 'ep_aprovacao_lilarial_kids_v1';
  var ARTWORKS = Array.isArray(window.APROVACAO_ARTES) ? window.APROVACAO_ARTES : [];

  var STATUS_META = {
    pending: { label: 'Pendente', short: 'Pendente' },
    approved: { label: 'Aprovado', short: 'Aprovada' },
    changes: { label: 'Solicitar ajuste', short: 'Ajuste' },
    rejected: { label: 'Reprovado', short: 'Reprovada' }
  };

  var ICONS = {
    approved: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>',
    changes: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
    rejected: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>'
  };

  var state = {
    reviewerName: '',
    generalNote: '',
    items: {},
    updatedAt: null
  };

  var activeFilter = 'all';
  var activeIndex = 0;
  var pinMode = false;
  var isZoomed = false;
  var activePinId = null;
  var saveTimer = null;
  var pendingCloudIds = new Set();
  var cloudMode = 'unknown';

  // DOM refs
  var gridEl = document.getElementById('art-grid');
  var emptyFilterEl = document.getElementById('empty-filter');
  var emptyFilterTextEl = document.getElementById('empty-filter-text');
  var reviewerInput = document.getElementById('reviewer-name');
  var syncStatusEl = document.getElementById('sync-status');
  var progressLabelEl = document.getElementById('progress-label');
  var progressFillEl = document.getElementById('progress-fill');
  var filterButtons = Array.from(document.querySelectorAll('.filter-pill'));

  var inspectorDialog = document.getElementById('inspector');
  var inspectorCounterEl = document.getElementById('inspector-counter');
  var inspectorTitleEl = document.getElementById('inspector-title');
  var inspectorCodeEl = document.getElementById('inspector-code');
  var inspectorImgEl = document.getElementById('inspector-img');
  var inspectorStatusGroupEl = document.getElementById('inspector-status-group');
  var inspectorNoteEl = document.getElementById('inspector-note');
  var stagePaneEl = document.getElementById('stage-pane');
  var stageCanvasEl = document.getElementById('stage-canvas');
  var pinLayerEl = document.getElementById('pin-layer');
  var pinBannerEl = document.getElementById('pin-banner');
  var pinModeBtn = document.getElementById('pin-mode-btn');
  var zoomToggleBtn = document.getElementById('zoom-toggle-btn');
  var prevArtBtn = document.getElementById('prev-art-btn');
  var nextArtBtn = document.getElementById('next-art-btn');
  var saveNextBtn = document.getElementById('save-next-btn');
  var addPinShortcutBtn = document.getElementById('add-pin-shortcut');
  var pinsListEl = document.getElementById('pins-list');
  var pinsEmptyEl = document.getElementById('pins-empty');
  var inspectorPinCountEl = document.getElementById('inspector-pin-count');

  var summaryDialog = document.getElementById('summary-dialog');
  var summaryStatsEl = document.getElementById('summary-stats');
  var summaryItemsEl = document.getElementById('summary-items');
  var summaryReviewerEl = document.getElementById('summary-reviewer-name');
  var summaryGeneralNoteEl = document.getElementById('summary-general-note');
  var submitFeedbackEl = document.getElementById('submit-feedback');
  var confirmSubmitBtn = document.getElementById('confirm-submit-btn');
  var copyReportBtn = document.getElementById('copy-report-btn');
  var waReportLink = document.getElementById('wa-report-link');
  var mailReportLink = document.getElementById('mail-report-link');
  var downloadReportBtn = document.getElementById('download-report-btn');

  function getItem(id){
    var item = state.items[id];
    if (!item) return { status: 'pending', note: '', pins: [], updatedAt: 0 };
    return {
      status: STATUS_META[item.status] ? item.status : 'pending',
      note: typeof item.note === 'string' ? item.note : '',
      pins: Array.isArray(item.pins) ? item.pins : [],
      updatedAt: item.updatedAt || 0
    };
  }

  function setItem(id, patch){
    var cur = getItem(id);
    var next = {
      status: patch.status !== undefined ? patch.status : cur.status,
      note: patch.note !== undefined ? patch.note : cur.note,
      pins: patch.pins !== undefined ? patch.pins : cur.pins,
      updatedAt: Date.now()
    };
    if (next.status === 'pending' && !next.note.trim() && next.pins.length === 0) {
      delete state.items[id];
    } else {
      state.items[id] = next;
    }
    state.updatedAt = Date.now();
    saveLocal();
    return next;
  }

  function loadLocal(){
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      var parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        state.reviewerName = typeof parsed.reviewerName === 'string' ? parsed.reviewerName : '';
        state.generalNote = typeof parsed.generalNote === 'string' ? parsed.generalNote : '';
        state.items = parsed.items && typeof parsed.items === 'object' ? parsed.items : {};
        state.updatedAt = parsed.updatedAt || null;
      }
    } catch (e) {}
  }

  function saveLocal(){
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {}
  }

  function setSyncStatus(mode, text){
    syncStatusEl.dataset.sync = mode;
    syncStatusEl.textContent = text;
  }

  function computeCounts(){
    var c = { all: ARTWORKS.length, approved: 0, changes: 0, rejected: 0, pending: 0 };
    ARTWORKS.forEach(function(art){
      var st = getItem(art.id).status;
      c[st] = (c[st] || 0) + 1;
    });
    return c;
  }

  function updateCounters(){
    var c = computeCounts();
    document.getElementById('count-all').textContent = c.all;
    document.getElementById('count-approved').textContent = c.approved;
    document.getElementById('count-changes').textContent = c.changes;
    document.getElementById('count-rejected').textContent = c.rejected;
    document.getElementById('count-pending').textContent = c.pending;

    var reviewed = c.all - c.pending;
    progressLabelEl.textContent = reviewed + ' / ' + c.all + ' revisadas';
    progressFillEl.style.width = (c.all ? Math.round((reviewed / c.all) * 100) : 0) + '%';
  }

  function statusButtonsHtml(id, currentStatus){
    return ['approved', 'changes', 'rejected'].map(function(choice){
      var pressed = currentStatus === choice ? 'true' : 'false';
      return '<button type="button" class="status-btn" data-art-id="' + id + '" data-choice="' + choice + '" aria-pressed="' + pressed + '">' +
        ICONS[choice] +
        '<span>' + STATUS_META[choice].label + '</span>' +
      '</button>';
    }).join('');
  }

  function renderGrid(){
    var frag = document.createDocumentFragment();
    ARTWORKS.forEach(function(art, idx){
      var item = getItem(art.id);
      var card = document.createElement('article');
      card.className = 'art-card';
      card.dataset.artId = art.id;
      card.dataset.status = item.status;

      // Modern Web Guidance (optimize-image-priority):
      // #01 uses fetchpriority="high" (no lazy), #02 uses default, #03-#32 use loading="lazy" alone.
      var imgAttrs = '';
      if (idx === 0) imgAttrs = 'fetchpriority="high"';
      else if (idx >= 2) imgAttrs = 'loading="lazy"';

      var pinBadge = item.pins.length
        ? '<span class="art-pin-badge">' + item.pins.length + (item.pins.length === 1 ? ' ponto marcado' : ' pontos marcados') + '</span>'
        : '<span class="art-pin-badge" hidden></span>';

      card.innerHTML =
        '<button type="button" class="art-thumb-btn" data-open-art="' + idx + '" aria-label="Ampliar arte ' + art.id + ' — ' + escapeHtml(art.title) + '">' +
          '<img src="' + art.file + '" alt="Arte ' + art.id + ': ' + escapeHtml(art.title) + '" width="' + art.width + '" height="' + art.height + '" decoding="async" ' + imgAttrs + '>' +
          '<span class="art-num-badge">#' + art.id + '</span>' +
          '<span class="art-status-badge">' + STATUS_META[item.status].short + '</span>' +
          pinBadge +
          '<span class="art-zoom-hint">Ampliar e marcar pontos</span>' +
        '</button>' +
        '<div class="art-card-body">' +
          '<div class="art-card-head">' +
            '<h2 class="art-title">' + art.id + ' · ' + escapeHtml(art.title) + '</h2>' +
            '<span class="art-code">' + escapeHtml(art.code) + '</span>' +
          '</div>' +
          '<div class="status-group" role="group" aria-label="Status da arte ' + art.id + '">' +
            statusButtonsHtml(art.id, item.status) +
          '</div>' +
          '<div class="card-note-wrap">' +
            '<label class="visually-hidden" for="note-' + art.id + '">Anotação para arte ' + art.id + ' — ' + escapeHtml(art.title) + '</label>' +
            '<textarea id="note-' + art.id + '" class="card-note" data-note-id="' + art.id + '" maxlength="2000" placeholder="Anotação ou ajuste para esta arte...">' + escapeHtml(item.note) + '</textarea>' +
          '</div>' +
        '</div>';

      frag.appendChild(card);
    });
    gridEl.innerHTML = '';
    gridEl.appendChild(frag);
    applyFilter();
    updateCounters();
  }

  function refreshCard(id){
    var card = gridEl.querySelector('.art-card[data-art-id="' + id + '"]');
    if (!card) return;
    var item = getItem(id);
    card.dataset.status = item.status;
    var badge = card.querySelector('.art-status-badge');
    if (badge) badge.textContent = STATUS_META[item.status].short;

    var pinBadge = card.querySelector('.art-pin-badge');
    if (pinBadge) {
      if (item.pins.length > 0) {
        pinBadge.hidden = false;
        pinBadge.textContent = item.pins.length + (item.pins.length === 1 ? ' ponto marcado' : ' pontos marcados');
      } else {
        pinBadge.hidden = true;
      }
    }

    card.querySelectorAll('.status-btn').forEach(function(btn){
      btn.setAttribute('aria-pressed', btn.dataset.choice === item.status ? 'true' : 'false');
    });

    var noteEl = card.querySelector('.card-note');
    if (noteEl && document.activeElement !== noteEl && noteEl.value !== item.note) {
      noteEl.value = item.note;
    }

    applyFilter();
    updateCounters();
  }

  function applyFilter(){
    var visibleCount = 0;
    gridEl.querySelectorAll('.art-card').forEach(function(card){
      var show = activeFilter === 'all' || card.dataset.status === activeFilter;
      card.hidden = !show;
      if (show) visibleCount += 1;
    });
    if (visibleCount === 0) {
      emptyFilterEl.hidden = false;
      emptyFilterTextEl.textContent = 'Nenhuma arte marcada como "' + STATUS_META[activeFilter].short + '" no momento.';
    } else {
      emptyFilterEl.hidden = true;
    }
  }

  function queueCloudSave(itemId, immediate){
    if (itemId) pendingCloudIds.add(itemId);
    setSyncStatus('saving', 'Salvando...');
    clearTimeout(saveTimer);
    if (immediate) {
      flushCloudSave();
    } else {
      saveTimer = setTimeout(flushCloudSave, 600);
    }
  }

  async function flushCloudSave(){
    clearTimeout(saveTimer);
    var ids = Array.from(pendingCloudIds);
    pendingCloudIds.clear();

    var payload = {
      project: PROJECT_ID,
      reviewerName: state.reviewerName,
      generalNote: state.generalNote
    };

    if (ids.length === 1) {
      payload.itemId = ids[0];
      payload.item = getItem(ids[0]);
    } else if (ids.length > 1) {
      payload.items = {};
      ids.forEach(function(id){ payload.items[id] = getItem(id) });
    }

    try {
      var res = await fetch('/api/aprovacao/state', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      var data = await res.json();
      cloudMode = data.storage || 'cloud';
      setSyncStatus('saved', cloudMode === 'local_only' ? 'Salvo localmente' : 'Salvo na nuvem');
    } catch (e) {
      ids.forEach(function(id){ pendingCloudIds.add(id) });
      setSyncStatus('error', 'Salvo no aparelho (offline)');
    }
  }

  async function hydrateFromCloud(){
    try {
      var res = await fetch('/api/aprovacao/state?project=' + encodeURIComponent(PROJECT_ID), { cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      var data = await res.json();
      cloudMode = data.storage || 'cloud';

      var cloudHasContent = Boolean(
        data.reviewerName ||
        data.generalNote ||
        (data.items && Object.keys(data.items).length > 0)
      );

      if (cloudHasContent && (!state.updatedAt || (data.updatedAt && data.updatedAt >= state.updatedAt))) {
        state.reviewerName = data.reviewerName || '';
        state.generalNote = data.generalNote || '';
        state.items = data.items || {};
        state.updatedAt = data.updatedAt || Date.now();
        saveLocal();
        reviewerInput.value = state.reviewerName;
        renderGrid();
      } else if (state.updatedAt && cloudMode === 'cloud' && !cloudHasContent && Object.keys(state.items).length > 0) {
        // Local state exists from an offline session; sync up to cloud.
        await fetch('/api/aprovacao/state', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            project: PROJECT_ID,
            reviewerName: state.reviewerName,
            generalNote: state.generalNote,
            items: state.items
          })
        });
      }

      setSyncStatus('saved', cloudMode === 'local_only' ? 'Salvo localmente' : 'Sincronizado');
    } catch (e) {
      setSyncStatus('error', 'Modo local (sem conexão)');
    }
  }

  function handleStatusToggle(id, choice, noteTextareaToFocus){
    var cur = getItem(id);
    var nextStatus = cur.status === choice ? 'pending' : choice;
    setItem(id, { status: nextStatus });
    refreshCard(id);
    if (inspectorDialog.open && ARTWORKS[activeIndex] && ARTWORKS[activeIndex].id === id) {
      renderInspectorSide();
    }
    if ((nextStatus === 'changes' || nextStatus === 'rejected') && !cur.note.trim() && noteTextareaToFocus) {
      noteTextareaToFocus.focus({ preventScroll: true });
    }
    queueCloudSave(id, true);
  }

  /* ---- Lightbox Inspector ---- */
  function openInspector(index){
    activeIndex = Math.max(0, Math.min(ARTWORKS.length - 1, index));
    activePinId = null;
    setPinMode(false);
    setZoom(false);
    renderInspector();
    if (!inspectorDialog.open) inspectorDialog.showModal();
  }

  function renderInspector(){
    var art = ARTWORKS[activeIndex];
    if (!art) return;
    inspectorCounterEl.textContent = (activeIndex + 1) + ' de ' + ARTWORKS.length;
    inspectorTitleEl.textContent = art.id + ' · ' + art.title;
    inspectorCodeEl.textContent = art.code;
    inspectorImgEl.src = art.file;
    inspectorImgEl.alt = 'Arte ' + art.id + ': ' + art.title;
    inspectorImgEl.width = art.width;
    inspectorImgEl.height = art.height;

    prevArtBtn.disabled = activeIndex === 0;
    nextArtBtn.disabled = activeIndex === ARTWORKS.length - 1;
    saveNextBtn.textContent = activeIndex === ARTWORKS.length - 1
      ? 'Concluir e revisar envio →'
      : 'Salvar e ir para próxima →';

    renderInspectorSide();
    renderPins();
  }

  function renderInspectorSide(){
    var art = ARTWORKS[activeIndex];
    if (!art) return;
    var item = getItem(art.id);
    inspectorStatusGroupEl.innerHTML = statusButtonsHtml(art.id, item.status);
    if (document.activeElement !== inspectorNoteEl) {
      inspectorNoteEl.value = item.note;
    }
  }

  function renderPins(){
    var art = ARTWORKS[activeIndex];
    if (!art) return;
    var item = getItem(art.id);
    var pins = item.pins || [];

    inspectorPinCountEl.textContent = pins.length;
    pinsEmptyEl.hidden = pins.length > 0;

    pinLayerEl.innerHTML = '';
    pinsListEl.innerHTML = '';

    pins.forEach(function(pin, idx){
      var dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'art-pin' + (pin.id === activePinId ? ' is-active' : '');
      dot.style.left = pin.x + '%';
      dot.style.top = pin.y + '%';
      dot.textContent = String(idx + 1);
      dot.setAttribute('aria-label', 'Ponto ' + (idx + 1) + (pin.text ? ': ' + pin.text : ''));
      dot.addEventListener('click', function(ev){
        ev.stopPropagation();
        activePinId = pin.id;
        renderPins();
        var inp = pinsListEl.querySelector('input[data-pin-id="' + pin.id + '"]');
        if (inp) inp.focus();
      });
      pinLayerEl.appendChild(dot);

      var li = document.createElement('li');
      li.className = 'pin-row' + (pin.id === activePinId ? ' is-active' : '');
      li.innerHTML =
        '<span class="pin-num">' + (idx + 1) + '</span>' +
        '<input type="text" class="pin-input" data-pin-id="' + escapeHtml(pin.id) + '" maxlength="400" placeholder="O que ajustar neste ponto?" value="' + escapeHtml(pin.text) + '" aria-label="Descrição do ponto ' + (idx + 1) + '">' +
        '<button type="button" class="pin-del" data-del-pin="' + escapeHtml(pin.id) + '" aria-label="Remover ponto ' + (idx + 1) + '">Remover</button>';
      pinsListEl.appendChild(li);
    });
  }

  function setPinMode(on){
    pinMode = !!on;
    pinModeBtn.setAttribute('aria-pressed', pinMode ? 'true' : 'false');
    stagePaneEl.classList.toggle('is-pinning', pinMode);
    pinBannerEl.hidden = !pinMode;
  }

  function setZoom(on){
    isZoomed = !!on;
    zoomToggleBtn.setAttribute('aria-pressed', isZoomed ? 'true' : 'false');
    zoomToggleBtn.querySelector('span').textContent = isZoomed ? 'Ajustar tela' : 'Ampliar';
    stagePaneEl.classList.toggle('is-zoomed', isZoomed);
  }

  /* ---- Summary & Report ---- */
  function buildTextReport(){
    var c = computeCounts();
    var lines = [
      'REVISÃO DE ARTES — REVISTA CIÊNCIA LILARIAL KIDS',
      'Cliente / Revisor: ' + (state.reviewerName || 'Não informado'),
      'Data: ' + new Date().toLocaleString('pt-BR'),
      'Link: https://erikplacido.com.br/aprovacao',
      '',
      'RESUMO:',
      '- Aprovadas: ' + c.approved + ' / ' + c.all,
      '- Solicitar ajuste: ' + c.changes,
      '- Reprovadas: ' + c.rejected,
      '- Pendentes: ' + c.pending
    ];
    if (state.generalNote.trim()) {
      lines.push('', 'OBSERVAÇÃO GERAL:', state.generalNote.trim());
    }

    var details = [];
    ARTWORKS.forEach(function(art){
      var item = getItem(art.id);
      if (item.status === 'pending' && !item.note.trim() && item.pins.length === 0) return;
      var line = '#' + art.id + ' · ' + art.title + ' — ' + STATUS_META[item.status].label.toUpperCase();
      var sub = [line];
      if (item.note.trim()) sub.push('  Anotação: ' + item.note.trim());
      item.pins.forEach(function(p, idx){
        sub.push('  Ponto ' + (idx + 1) + ' (' + Math.round(p.x) + '%, ' + Math.round(p.y) + '%): ' + (p.text || '(sem texto)'));
      });
      details.push(sub.join('\n'));
    });

    if (details.length) {
      lines.push('', 'DETALHAMENTO POR ARTE:', details.join('\n\n'));
    }
    return lines.join('\n');
  }

  function openSummary(){
    var c = computeCounts();
    summaryStatsEl.innerHTML =
      '<div class="stat-box is-approved"><strong>' + c.approved + '</strong><span>Aprovadas</span></div>' +
      '<div class="stat-box is-changes"><strong>' + c.changes + '</strong><span>Ajustes</span></div>' +
      '<div class="stat-box is-rejected"><strong>' + c.rejected + '</strong><span>Reprovadas</span></div>' +
      '<div class="stat-box"><strong>' + c.pending + '</strong><span>Pendentes</span></div>';

    summaryReviewerEl.value = state.reviewerName;
    summaryGeneralNoteEl.value = state.generalNote;
    submitFeedbackEl.hidden = true;
    submitFeedbackEl.classList.remove('is-error');

    var rows = [];
    ARTWORKS.forEach(function(art, idx){
      var item = getItem(art.id);
      if (item.status === 'changes' || item.status === 'rejected' || item.note.trim() || item.pins.length > 0) {
        var extra = [];
        if (item.note.trim()) extra.push(item.note.trim());
        if (item.pins.length) extra.push(item.pins.length + (item.pins.length === 1 ? ' ponto marcado' : ' pontos marcados'));
        rows.push(
          '<button type="button" class="summary-item-row" data-jump-art="' + idx + '">' +
            '<span class="summary-item-top">' +
              '<span>' + art.id + ' · ' + escapeHtml(art.title) + '</span>' +
              '<span>' + STATUS_META[item.status].label + '</span>' +
            '</span>' +
            (extra.length ? '<span class="summary-item-note">' + escapeHtml(extra.join(' · ')) + '</span>' : '') +
          '</button>'
        );
      }
    });

    summaryItemsEl.innerHTML = rows.length
      ? rows.join('')
      : '<p class="pins-empty">Nenhuma arte com solicitação de ajuste, reprovação ou anotação até o momento.</p>';

    updateShareLinks();
    if (!summaryDialog.open) summaryDialog.showModal();
  }

  function updateShareLinks(){
    var report = buildTextReport();
    var shortWa = report.length > 1400
      ? report.slice(0, 1400) + '\n...\n(Veja a revisão completa em https://erikplacido.com.br/aprovacao)'
      : report;
    waReportLink.href = 'https://wa.me/5511985768545?text=' + encodeURIComponent(shortWa);
    mailReportLink.href = 'mailto:erik.placido@gmail.com?subject=' +
      encodeURIComponent('Aprovação de Artes — Lilarial Kids') +
      '&body=' + encodeURIComponent(report.slice(0, 1800));
  }

  /* ---- Events ---- */
  reviewerInput.addEventListener('input', function(){
    state.reviewerName = reviewerInput.value;
    state.updatedAt = Date.now();
    saveLocal();
    queueCloudSave(null, false);
  });
  reviewerInput.addEventListener('blur', function(){
    if (saveTimer) flushCloudSave();
  });

  filterButtons.forEach(function(btn){
    btn.addEventListener('click', function(){
      activeFilter = btn.dataset.filter;
      filterButtons.forEach(function(b){
        var active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      applyFilter();
    });
  });

  document.getElementById('reset-filter-btn').addEventListener('click', function(){
    var allBtn = document.querySelector('.filter-pill[data-filter="all"]');
    if (allBtn) allBtn.click();
  });

  gridEl.addEventListener('click', function(ev){
    var thumbBtn = ev.target.closest('[data-open-art]');
    if (thumbBtn) {
      openInspector(Number(thumbBtn.dataset.openArt));
      return;
    }
    var statusBtn = ev.target.closest('.status-btn');
    if (statusBtn) {
      var id = statusBtn.dataset.artId;
      var card = statusBtn.closest('.art-card');
      var textarea = card ? card.querySelector('.card-note') : null;
      handleStatusToggle(id, statusBtn.dataset.choice, textarea);
    }
  });

  gridEl.addEventListener('input', function(ev){
    var textarea = ev.target.closest('.card-note');
    if (!textarea) return;
    var id = textarea.dataset.noteId;
    setItem(id, { note: textarea.value });
    updateCounters();
    queueCloudSave(id, false);
  });

  gridEl.addEventListener('focusout', function(ev){
    if (ev.target.matches('.card-note') && saveTimer) {
      flushCloudSave();
    }
  });

  inspectorStatusGroupEl.addEventListener('click', function(ev){
    var btn = ev.target.closest('.status-btn');
    if (!btn) return;
    handleStatusToggle(btn.dataset.artId, btn.dataset.choice, inspectorNoteEl);
  });

  inspectorNoteEl.addEventListener('input', function(){
    var art = ARTWORKS[activeIndex];
    if (!art) return;
    setItem(art.id, { note: inspectorNoteEl.value });
    refreshCard(art.id);
    queueCloudSave(art.id, false);
  });
  inspectorNoteEl.addEventListener('blur', function(){
    if (saveTimer) flushCloudSave();
  });

  pinModeBtn.addEventListener('click', function(){
    setPinMode(!pinMode);
  });
  addPinShortcutBtn.addEventListener('click', function(){
    setPinMode(true);
  });
  zoomToggleBtn.addEventListener('click', function(){
    setZoom(!isZoomed);
  });

  stageCanvasEl.addEventListener('click', function(ev){
    if (!pinMode) return;
    if (ev.target.closest('.art-pin')) return;
    var art = ARTWORKS[activeIndex];
    if (!art) return;
    var rect = inspectorImgEl.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    var x = ((ev.clientX - rect.left) / rect.width) * 100;
    var y = ((ev.clientY - rect.top) / rect.height) * 100;
    if (x < 0 || x > 100 || y < 0 || y > 100) return;

    var cur = getItem(art.id);
    if (cur.pins.length >= 20) return;
    var newPin = {
      id: 'p' + Date.now().toString(36),
      x: Math.round(x * 100) / 100,
      y: Math.round(y * 100) / 100,
      text: ''
    };
    var pins = cur.pins.concat([newPin]);
    var nextStatus = cur.status === 'pending' || cur.status === 'approved' ? 'changes' : cur.status;
    setItem(art.id, { pins: pins, status: nextStatus });
    activePinId = newPin.id;
    refreshCard(art.id);
    renderInspectorSide();
    renderPins();
    setPinMode(false);
    var inp = pinsListEl.querySelector('input[data-pin-id="' + newPin.id + '"]');
    if (inp) inp.focus();
    queueCloudSave(art.id, true);
  });

  pinsListEl.addEventListener('input', function(ev){
    var inp = ev.target.closest('.pin-input');
    if (!inp) return;
    var art = ARTWORKS[activeIndex];
    if (!art) return;
    var pinId = inp.dataset.pinId;
    var cur = getItem(art.id);
    var pins = cur.pins.map(function(p){
      return p.id === pinId ? { id: p.id, x: p.x, y: p.y, text: inp.value } : p;
    });
    setItem(art.id, { pins: pins });
    var dot = pinLayerEl.querySelectorAll('.art-pin')[pins.findIndex(function(p){ return p.id === pinId })];
    if (dot) dot.setAttribute('aria-label', 'Ponto: ' + inp.value);
    queueCloudSave(art.id, false);
  });

  pinsListEl.addEventListener('click', function(ev){
    var delBtn = ev.target.closest('[data-del-pin]');
    if (!delBtn) return;
    var art = ARTWORKS[activeIndex];
    if (!art) return;
    var pinId = delBtn.dataset.delPin;
    var cur = getItem(art.id);
    var pins = cur.pins.filter(function(p){ return p.id !== pinId });
    if (activePinId === pinId) activePinId = null;
    setItem(art.id, { pins: pins });
    refreshCard(art.id);
    renderPins();
    queueCloudSave(art.id, true);
  });

  prevArtBtn.addEventListener('click', function(){
    if (activeIndex > 0) openInspector(activeIndex - 1);
  });
  nextArtBtn.addEventListener('click', function(){
    if (activeIndex < ARTWORKS.length - 1) openInspector(activeIndex + 1);
  });
  saveNextBtn.addEventListener('click', function(){
    if (saveTimer) flushCloudSave();
    if (activeIndex < ARTWORKS.length - 1) {
      openInspector(activeIndex + 1);
    } else {
      inspectorDialog.close();
      openSummary();
    }
  });

  document.addEventListener('keydown', function(ev){
    if (!inspectorDialog.open) return;
    var tag = document.activeElement ? document.activeElement.tagName : '';
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    if (ev.key === 'ArrowLeft' && activeIndex > 0) {
      ev.preventDefault();
      openInspector(activeIndex - 1);
    } else if (ev.key === 'ArrowRight' && activeIndex < ARTWORKS.length - 1) {
      ev.preventDefault();
      openInspector(activeIndex + 1);
    }
  });

  document.getElementById('open-summary-btn').addEventListener('click', openSummary);

  summaryReviewerEl.addEventListener('input', function(){
    state.reviewerName = summaryReviewerEl.value;
    reviewerInput.value = state.reviewerName;
    saveLocal();
    updateShareLinks();
    queueCloudSave(null, false);
  });
  summaryGeneralNoteEl.addEventListener('input', function(){
    state.generalNote = summaryGeneralNoteEl.value;
    saveLocal();
    updateShareLinks();
    queueCloudSave(null, false);
  });

  summaryItemsEl.addEventListener('click', function(ev){
    var row = ev.target.closest('[data-jump-art]');
    if (!row) return;
    summaryDialog.close();
    openInspector(Number(row.dataset.jumpArt));
  });

  confirmSubmitBtn.addEventListener('click', async function(){
    clearTimeout(saveTimer);
    pendingCloudIds.clear();
    confirmSubmitBtn.disabled = true;
    confirmSubmitBtn.textContent = 'Enviando revisão...';
    submitFeedbackEl.hidden = true;
    submitFeedbackEl.classList.remove('is-error');

    try {
      var res = await fetch('/api/aprovacao/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          project: PROJECT_ID,
          reviewerName: state.reviewerName,
          generalNote: state.generalNote,
          items: state.items
        })
      });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      var data = await res.json();
      setSyncStatus('saved', 'Revisão enviada');
      submitFeedbackEl.hidden = false;
      submitFeedbackEl.textContent = data.notified
        ? 'Revisão salva e enviada para Erik com sucesso!'
        : 'Revisão salva no sistema! Se desejar, envie também o resumo pelo WhatsApp ou E-mail abaixo.';
    } catch (e) {
      submitFeedbackEl.hidden = false;
      submitFeedbackEl.classList.add('is-error');
      submitFeedbackEl.textContent = 'Não foi possível enviar ao servidor agora. Você pode copiar o resumo ou enviar direto pelo WhatsApp / E-mail abaixo.';
    } finally {
      confirmSubmitBtn.disabled = false;
      confirmSubmitBtn.textContent = 'Confirmar e enviar revisão';
    }
  });

  copyReportBtn.addEventListener('click', async function(){
    try {
      await navigator.clipboard.writeText(buildTextReport());
      copyReportBtn.textContent = 'Resumo copiado!';
      setTimeout(function(){ copyReportBtn.textContent = 'Copiar resumo'; }, 2200);
    } catch (e) {}
  });

  downloadReportBtn.addEventListener('click', function(){
    var blob = new Blob([buildTextReport()], { type: 'text/plain;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'aprovacao-lilarial-kids.txt';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  });

  // Modern Web Guidance (dialog): reset returnValue on close & Safari light-dismiss fallback for closedby="any"
  [inspectorDialog, summaryDialog].forEach(function(dlg){
    dlg.addEventListener('close', function(){
      dlg.returnValue = '';
    });
  });

  if (!('closedBy' in HTMLDialogElement.prototype)) {
    var isOutside = function(e, dialog){
      var r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    document.querySelectorAll('dialog[closedby="any"]').forEach(function(dialog){
      var pressedOutside = false;
      dialog.addEventListener('pointerdown', function(e){ pressedOutside = isOutside(e, dialog); });
      dialog.addEventListener('pointerup', function(e){ if (pressedOutside && isOutside(e, dialog)) dialog.close(); });
    });
  }

  function escapeHtml(str){
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // Init
  loadLocal();
  reviewerInput.value = state.reviewerName;
  renderGrid();
  hydrateFromCloud();
})();
