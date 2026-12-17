/* Shared helpers for /api/aprovacao/state and /api/aprovacao/submit.
   Persists review state per project in Upstash Redis (via store.js)
   without TTL so client approvals and annotations do not expire. */
import * as store from './store.js';

export var PROJECTS = new Set(['lilarial-kids']);
export var ITEM_ID = /^(0[1-9]|[12][0-9]|3[0-2])$/;
export var STATUSES = new Set(['pending', 'approved', 'changes', 'rejected']);

export var ART_TITLES = {
  '01': 'Capa',
  '02': 'Verso da Capa',
  '03': 'Apresentação — Meninos',
  '04': 'Apresentação — Avatares',
  '05': 'Início da Jornada',
  '06': 'O Mapa',
  '07': 'Perguntas',
  '08': 'Princípio 1',
  '09': 'Princípio 2',
  '10': 'Princípio 3',
  '11': 'Princípio 4',
  '12': 'Princípio 5',
  '13': 'Princípio 6',
  '14': 'Princípio 7 — Parte 1',
  '15': 'Princípio 7 — Parte 2',
  '16': 'A Escolha',
  '17': 'O Caminho',
  '18': 'Ninguém',
  '19': 'O Campo',
  '20': 'Agora',
  '21': 'As Cinco Placas',
  '22': 'Síntese',
  '23': 'Theo',
  '24': 'Lina',
  '25': 'Gael',
  '26': 'Kaya',
  '27': 'Sofia',
  '28': 'Qual Princípio?',
  '29': 'Pôster Colecionável',
  '30': 'Quem Criou Esta Revista',
  '31': 'Verso da Contracapa',
  '32': 'Contracapa'
};

export function cleanText(val, maxLen){
  return String(val == null ? '' : val)
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLen);
}

export function validProject(p){
  var s = String(p || 'lilarial-kids').trim();
  return PROJECTS.has(s) ? s : null;
}

export function emptyState(project){
  return {
    project: project,
    reviewerName: '',
    generalNote: '',
    items: {},
    submissions: [],
    updatedAt: null
  };
}

function clampPct(n){
  var v = Number(n);
  if (!Number.isFinite(v)) return 50;
  return Math.round(Math.max(0, Math.min(100, v)) * 100) / 100;
}

export function normalizePin(pin, fallbackIdx){
  if (!pin || typeof pin !== 'object') return null;
  var id = cleanText(pin.id || ('p' + fallbackIdx), 40).replace(/[^\w-]/g, '') || ('p' + fallbackIdx);
  return {
    id: id,
    x: clampPct(pin.x),
    y: clampPct(pin.y),
    text: cleanText(pin.text, 400)
  };
}

export function normalizeItem(raw){
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { status: 'pending', note: '', pins: [], updatedAt: Date.now() };
  }
  var status = STATUSES.has(raw.status) ? raw.status : 'pending';
  var note = cleanText(raw.note, 2000);
  var pins = Array.isArray(raw.pins)
    ? raw.pins.slice(0, 20).map(function(p, i){ return normalizePin(p, i + 1) }).filter(Boolean)
    : [];
  var updatedAt = Number.isFinite(Number(raw.updatedAt)) && Number(raw.updatedAt) > 0
    ? Number(raw.updatedAt)
    : Date.now();
  return { status: status, note: note, pins: pins, updatedAt: updatedAt };
}

export function normalizeDoc(project, raw){
  var base = emptyState(project);
  if (!raw || typeof raw !== 'object') return base;
  base.reviewerName = cleanText(raw.reviewerName, 120);
  base.generalNote = cleanText(raw.generalNote, 3000);
  base.updatedAt = Number.isFinite(Number(raw.updatedAt)) && Number(raw.updatedAt) > 0 ? Number(raw.updatedAt) : null;

  if (raw.items && typeof raw.items === 'object' && !Array.isArray(raw.items)) {
    Object.keys(raw.items).forEach(function(id){
      if (ITEM_ID.test(id)) base.items[id] = normalizeItem(raw.items[id]);
    });
  }
  if (Array.isArray(raw.submissions)) {
    base.submissions = raw.submissions.slice(-30).filter(function(s){
      return s && typeof s === 'object' && Number.isFinite(Number(s.ts));
    });
  }
  return base;
}

export function redisKey(project){
  return 'aprovacao:' + project;
}

export async function loadDoc(project){
  var raw = await store.getStr(redisKey(project));
  if (!raw) return emptyState(project);
  try {
    var parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
    return normalizeDoc(project, parsed);
  } catch (e) {
    return emptyState(project);
  }
}

export async function saveDoc(project, doc){
  doc.updatedAt = Date.now();
  await store.setStr(redisKey(project), JSON.stringify(doc));
  return doc;
}

export function mergePatch(doc, body){
  if (typeof body.reviewerName === 'string') {
    doc.reviewerName = cleanText(body.reviewerName, 120);
  }
  if (typeof body.generalNote === 'string') {
    doc.generalNote = cleanText(body.generalNote, 3000);
  }
  if (body.items && typeof body.items === 'object' && !Array.isArray(body.items)) {
    Object.keys(body.items).forEach(function(id){
      if (!ITEM_ID.test(id)) return;
      var norm = normalizeItem(body.items[id]);
      if (norm.status === 'pending' && !norm.note && norm.pins.length === 0) {
        delete doc.items[id];
      } else {
        doc.items[id] = norm;
      }
    });
  }
  if (typeof body.itemId === 'string' && ITEM_ID.test(body.itemId) && body.item) {
    var single = normalizeItem(body.item);
    if (single.status === 'pending' && !single.note && single.pins.length === 0) {
      delete doc.items[body.itemId];
    } else {
      doc.items[body.itemId] = single;
    }
  }
  return doc;
}

export function computeCounts(doc){
  var counts = { approved: 0, changes: 0, rejected: 0, pending: 0, total: 32 };
  Object.keys(ART_TITLES).forEach(function(id){
    var item = doc.items[id];
    var st = item && STATUSES.has(item.status) ? item.status : 'pending';
    counts[st] += 1;
  });
  return counts;
}
