(function () {
  'use strict';

  var API_URL = '/api/orcamento/unlock';
  var DEFAULT_TITLE = 'Orçamento · Erik Plácido';

  var checkingView = document.getElementById('checking-view');
  var gateView = document.getElementById('gate-view');
  var proposalView = document.getElementById('proposal-view');
  var accessPill = document.getElementById('access-pill');
  var unlockedActions = document.getElementById('unlocked-actions');

  var gateForm = document.getElementById('gate-form');
  var codeInput = document.getElementById('access-code');
  var codeError = document.getElementById('code-error');
  var gateSubmit = document.getElementById('gate-submit');
  var printBtn = document.getElementById('print-btn');
  var footerPrintBtn = document.getElementById('footer-print-btn');
  var lockBtn = document.getElementById('lock-btn');
  var announcer = document.getElementById('sr-announcer');

  var proposalTitle = document.getElementById('proposal-title');
  var proposalAuthor = document.getElementById('proposal-author');
  var proposalDiscipline = document.getElementById('proposal-discipline');
  var proposalProject = document.getElementById('proposal-project');
  var budgetLabel = document.getElementById('budget-label');
  var budgetValue = document.getElementById('budget-value');
  var budgetNote = document.getElementById('budget-note');
  var timelineLabel = document.getElementById('timeline-label');
  var timelineValue = document.getElementById('timeline-value');
  var timelineNote = document.getElementById('timeline-note');
  var proposalScope = document.getElementById('proposal-scope');
  var conditionsTitle = document.getElementById('conditions-title');
  var conditionsBody = document.getElementById('conditions-body');

  var footerWaLink = document.getElementById('footer-wa-link');
  var footerMailLink = document.getElementById('footer-mail-link');
  var footerColophon = document.getElementById('footer-colophon');
  var footerSiteLink = document.getElementById('footer-site-link');

  var hasTyped = false;
  var announceTimer = null;

  function announce(message) {
    clearTimeout(announceTimer);
    announcer.textContent = '';
    if (!message) return;
    announceTimer = setTimeout(function () {
      announcer.textContent = message;
    }, 120);
  }

  function linkError(shown) {
    var errorId = codeInput.dataset.error;
    if (!errorId) return;
    var ids = (codeInput.getAttribute('aria-describedby') || '')
      .split(/\s+/)
      .filter(function (id) { return id && id !== errorId; });
    if (shown) ids.push(errorId);
    if (ids.length) codeInput.setAttribute('aria-describedby', ids.join(' '));
    else codeInput.removeAttribute('aria-describedby');
  }

  function setError(message, shouldAnnounce) {
    codeError.textContent = message;
    codeError.hidden = false;
    codeInput.classList.add('is-invalid');
    codeInput.setAttribute('aria-invalid', 'true');
    linkError(true);
    if (shouldAnnounce) {
      announce(message);
    }
  }

  function clearError() {
    codeError.textContent = '';
    codeError.hidden = true;
    codeInput.classList.remove('is-invalid');
    codeInput.setAttribute('aria-invalid', 'false');
    codeInput.setCustomValidity('');
    linkError(false);
    clearTimeout(announceTimer);
    announcer.textContent = '';
  }

  function clearProposalDom() {
    proposalAuthor.textContent = '';
    proposalDiscipline.textContent = '';
    proposalTitle.textContent = '';
    proposalProject.textContent = '';
    budgetLabel.textContent = '';
    budgetValue.textContent = '';
    budgetNote.textContent = '';
    timelineLabel.textContent = '';
    timelineValue.textContent = '';
    timelineNote.textContent = '';
    proposalScope.replaceChildren();
    conditionsTitle.textContent = '';
    conditionsBody.replaceChildren();
    footerWaLink.textContent = '';
    footerMailLink.textContent = '';
    footerColophon.textContent = '';
    footerSiteLink.textContent = '';
  }

  function renderProposal(data) {
    clearProposalDom();

    proposalAuthor.textContent = data.author || '';
    proposalDiscipline.textContent = data.discipline || '';
    proposalTitle.textContent = data.client || '';
    proposalProject.textContent = data.project || '';

    budgetLabel.textContent = data.budgetLabel || '';
    budgetValue.textContent = data.budgetValue || '';
    budgetNote.textContent = data.budgetNote || '';

    timelineLabel.textContent = data.timelineLabel || '';
    timelineValue.textContent = data.timelineValue || '';
    timelineNote.textContent = data.timelineNote || '';

    var items = Array.isArray(data.items) ? data.items : [];
    items.forEach(function (item) {
      var li = document.createElement('li');
      li.className = 'orc-scope-item';

      var num = document.createElement('span');
      num.className = 'orc-scope-num';
      num.setAttribute('aria-hidden', 'true');
      num.textContent = item.num || '';

      var content = document.createElement('div');
      var h3 = document.createElement('h3');
      h3.className = 'orc-scope-title';
      h3.textContent = item.title || '';

      var p = document.createElement('p');
      p.className = 'orc-scope-body';
      p.textContent = item.body || '';

      content.appendChild(h3);
      content.appendChild(p);
      li.appendChild(num);
      li.appendChild(content);
      proposalScope.appendChild(li);
    });

    conditionsTitle.textContent = data.conditionsTitle || '';
    var conditions = Array.isArray(data.conditions) ? data.conditions : [];
    conditions.forEach(function (text) {
      var p = document.createElement('p');
      p.textContent = text;
      conditionsBody.appendChild(p);
    });

    var contact = data.contact || {};
    var waNumber = String(contact.whatsapp || '').replace(/\D/g, '');
    var phoneDisplay = contact.phoneDisplay || '';
    var email = contact.email || '';
    var site = contact.site || '';
    var waMessage = encodeURIComponent(
      'Olá, Erik! Vi o orçamento de ' + (data.client || '') + ' e gostaria de conversar.'
    );

    footerWaLink.href = 'https://wa.me/' + waNumber + '?text=' + waMessage;
    footerWaLink.textContent = 'WhatsApp ' + phoneDisplay;

    footerMailLink.href = 'mailto:' + email;
    footerMailLink.textContent = email;

    footerColophon.textContent = '© ' + (data.author || '');
    footerSiteLink.href = site;
    footerSiteLink.textContent = site.replace(/^https?:\/\//, '');
  }

  function showGate(shouldFocus) {
    checkingView.hidden = true;
    proposalView.hidden = true;
    gateView.hidden = false;
    accessPill.hidden = false;
    unlockedActions.hidden = true;
    document.title = DEFAULT_TITLE;
    if (shouldFocus) {
      codeInput.focus();
    }
  }

  function showProposal(data, moveFocus) {
    renderProposal(data);
    checkingView.hidden = true;
    gateView.hidden = true;
    proposalView.hidden = false;
    accessPill.hidden = true;
    unlockedActions.hidden = false;
    document.title = 'Orçamento · ' + (data.client || '') + ' · ' + (data.author || 'Erik Plácido');
    if (moveFocus) {
      proposalTitle.focus();
      announce('Orçamento liberado.');
    }
  }

  function validateCodeValue(value) {
    return /^\d{4}$/.test(value);
  }

  function handleInvalidFormat(shouldAnnounce) {
    var msg = 'Digite exatamente os 4 últimos dígitos do celular.';
    codeInput.setCustomValidity(msg);
    setError(msg, shouldAnnounce);
  }

  codeInput.addEventListener('input', function () {
    hasTyped = true;
    var digitsOnly = codeInput.value.replace(/\D/g, '').slice(0, 4);
    if (codeInput.value !== digitsOnly) {
      codeInput.value = digitsOnly;
    }
    if (codeInput.classList.contains('is-invalid') || codeInput.getAttribute('aria-invalid') === 'true') {
      clearError();
    }
  });

  codeInput.addEventListener('blur', function () {
    if (!hasTyped) return;
    if (!validateCodeValue(codeInput.value)) {
      handleInvalidFormat(true);
    } else {
      clearError();
    }
  });

  gateForm.addEventListener('submit', function (event) {
    event.preventDefault();
    var code = codeInput.value.replace(/\D/g, '').slice(0, 4);
    codeInput.value = code;

    if (!validateCodeValue(code)) {
      hasTyped = true;
      handleInvalidFormat(false);
      codeInput.focus();
      return;
    }

    clearError();
    gateSubmit.disabled = true;
    var originalText = gateSubmit.textContent;
    gateSubmit.textContent = 'Verificando…';

    fetch(API_URL, {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: code }),
    })
      .then(function (response) {
        return response
          .json()
          .catch(function () { return {}; })
          .then(function (payload) { return { status: response.status, payload: payload }; });
      })
      .then(function (res) {
        if (res.status === 200 && res.payload && res.payload.ok && res.payload.proposal) {
          codeInput.value = '';
          hasTyped = false;
          showProposal(res.payload.proposal, true);
          return;
        }
        if (res.status === 401) {
          setError('Código incorreto. Confira os 4 últimos dígitos do seu número de celular.', false);
          codeInput.focus();
          codeInput.select();
          return;
        }
        if (res.status === 429) {
          setError('Muitas tentativas incorretas. Aguarde alguns minutos e tente novamente.', false);
          codeInput.focus();
          return;
        }
        setError('Não foi possível validar o acesso agora. Tente novamente em instantes.', false);
        codeInput.focus();
      })
      .catch(function () {
        setError('Não foi possível validar o acesso agora. Tente novamente em instantes.', false);
        codeInput.focus();
      })
      .finally(function () {
        gateSubmit.disabled = false;
        gateSubmit.textContent = originalText;
      });
  });

  function handlePrint() {
    window.print();
  }

  printBtn.addEventListener('click', handlePrint);
  footerPrintBtn.addEventListener('click', handlePrint);

  lockBtn.addEventListener('click', function () {
    lockBtn.disabled = true;
    fetch(API_URL, {
      method: 'DELETE',
      credentials: 'same-origin',
    })
      .catch(function () {})
      .finally(function () {
        lockBtn.disabled = false;
        clearProposalDom();
        clearError();
        gateForm.reset();
        hasTyped = false;
        showGate(true);
        announce('Acesso bloqueado.');
      });
  });

  function init() {
    checkingView.hidden = false;
    gateView.hidden = true;
    proposalView.hidden = true;

    fetch(API_URL, {
      method: 'GET',
      credentials: 'same-origin',
      cache: 'no-store',
    })
      .then(function (response) {
        if (!response.ok) return null;
        return response.json().catch(function () { return null; });
      })
      .then(function (payload) {
        if (payload && payload.unlocked && payload.proposal) {
          showProposal(payload.proposal, false);
        } else {
          showGate(false);
        }
      })
      .catch(function () {
        showGate(false);
      });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
