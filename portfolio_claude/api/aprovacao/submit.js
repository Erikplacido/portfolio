/* POST /api/aprovacao/submit — finalizes a client review submission, persists
   the snapshot in Redis, and notifies Erik via Telegram. */
import crypto from 'node:crypto';
import { json, readJson, ipHash } from '../_lib/http.js';
import * as store from '../_lib/store.js';
import { send as sendTelegram, tgReady } from '../_lib/telegram.js';
import {
  ART_TITLES,
  validProject,
  emptyState,
  loadDoc,
  saveDoc,
  mergePatch,
  computeCounts
} from '../_lib/aprovacao.js';

var STATUS_LABELS = {
  approved: 'APROVADA',
  changes: 'SOLICITAR AJUSTE',
  rejected: 'REPROVADA',
  pending: 'PENDENTE'
};

function buildTelegramSummary(doc, counts){
  var lines = [
    '📋 NOVA REVISÃO DE ARTES — Lilarial Kids',
    'Cliente: ' + (doc.reviewerName || 'Não informado'),
    'Link: https://erikplacido.com.br/aprovacao',
    '',
    '✅ Aprovadas: ' + counts.approved + ' / ' + counts.total,
    '🛠 Solicitar ajuste: ' + counts.changes,
    '❌ Reprovadas: ' + counts.rejected,
    '⏳ Pendentes: ' + counts.pending
  ];

  if (doc.generalNote) {
    lines.push('', '📝 Observação geral:', doc.generalNote);
  }

  var details = [];
  Object.keys(ART_TITLES).sort().forEach(function(id){
    var item = doc.items[id];
    if (!item) return;
    var hasPins = item.pins && item.pins.length > 0;
    if (item.status === 'pending' && !item.note && !hasPins) return;
    if (item.status === 'approved' && !item.note && !hasPins) return;

    var title = '#' + id + ' · ' + ART_TITLES[id] + ' — ' + (STATUS_LABELS[item.status] || item.status);
    var block = [title];
    if (item.note) block.push('   Nota: ' + item.note);
    if (hasPins) {
      item.pins.forEach(function(p, idx){
        block.push('   Ponto ' + (idx + 1) + ' (' + Math.round(p.x) + '%, ' + Math.round(p.y) + '%): ' + (p.text || '(sem texto)'));
      });
    }
    details.push(block.join('\n'));
  });

  if (details.length) {
    lines.push('', '--- Detalhes com ajustes / reprovações / notas ---', details.join('\n\n'));
  } else {
    lines.push('', 'Nenhuma anotação ou ajuste pendente nas artes.');
  }

  return lines.join('\n');
}

function splitChunks(text, maxLen){
  if (text.length <= maxLen) return [text];
  var chunks = [];
  var rest = text;
  while (rest.length > maxLen) {
    var cut = rest.lastIndexOf('\n\n', maxLen);
    if (cut < maxLen * 0.4) cut = rest.lastIndexOf('\n', maxLen);
    if (cut < maxLen * 0.4) cut = maxLen;
    chunks.push(rest.slice(0, cut));
    rest = rest.slice(cut).replace(/^\n+/, '');
  }
  if (rest) chunks.push(rest);
  return chunks;
}

export async function POST(request){
  if ((request.headers.get('content-type') || '').indexOf('application/json') !== 0) {
    return json({ error: 'bad_request' }, 415);
  }
  var body = await readJson(request, 131072);
  if (!body) return json({ error: 'bad_request' }, 400);

  var project = validProject(body.project);
  if (!project) return json({ error: 'invalid_project' }, 400);

  var doc = emptyState(project);
  var submittedAt = Date.now();

  if (store.storeReady()) {
    try {
      if (await store.hit('aprov-sub:' + ipHash(request), 600) > 10) {
        return json({ error: 'rate_limited' }, 429);
      }
      doc = await loadDoc(project);
      mergePatch(doc, body);
    } catch (e) {
      console.error('[aprovacao/submit load]', e.message);
      return json({ error: 'unavailable' }, 503);
    }
  } else {
    mergePatch(doc, body);
  }

  var counts = computeCounts(doc);
  doc.submissions = (doc.submissions || []).slice(-29);
  doc.submissions.push({
    id: crypto.randomUUID ? crypto.randomUUID() : String(submittedAt),
    ts: submittedAt,
    reviewerName: doc.reviewerName || '',
    generalNote: doc.generalNote || '',
    counts: counts
  });

  if (store.storeReady()) {
    try {
      await saveDoc(project, doc);
    } catch (e) {
      console.error('[aprovacao/submit save]', e.message);
      return json({ error: 'unavailable' }, 503);
    }
  }

  var notified = false;
  if (tgReady()) {
    try {
      var chunks = splitChunks(buildTelegramSummary(doc, counts), 3800);
      for (var i = 0; i < chunks.length; i++) {
        await sendTelegram(chunks[i]);
      }
      notified = true;
    } catch (e) {
      console.error('[aprovacao/submit telegram]', e.message);
    }
  }

  return json({
    ok: true,
    submittedAt: submittedAt,
    notified: notified,
    counts: counts,
    state: doc
  });
}
