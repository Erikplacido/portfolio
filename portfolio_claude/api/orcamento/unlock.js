/* GET    /api/orcamento/unlock — checks signed cookie; returns proposal if valid.
   POST   /api/orcamento/unlock — verifies 4-digit PIN, sets HttpOnly cookie, returns proposal.
   DELETE /api/orcamento/unlock — clears session cookie. */
import crypto from 'node:crypto';
import { json, readJson, ipHash } from '../_lib/http.js';
import * as store from '../_lib/store.js';

const COOKIE_NAME = 'pf_orc_casa_legado';
const COOKIE_TTL_SEC = 60 * 60 * 24 * 7; // 7 days
const RATE_LIMIT_WINDOW_SEC = 900; // 15 min
const RATE_LIMIT_MAX = 15;

const PROPOSAL = {
  author: 'Erik Plácido',
  discipline: 'Direção de arte',
  client: 'Casa Legado',
  project: 'Finalização do site institucional',
  budgetLabel: 'Orçamento preliminar',
  budgetValue: 'R$ 5.400,00',
  budgetNote: '50% no início e 50% na entrega.',
  timelineLabel: 'Prazo estimado',
  timelineValue: '12 dias úteis',
  timelineNote: 'Início a combinar em fevereiro de 2027.',
  items: [
    {
      num: '01',
      title: 'Direção de arte e navegação',
      body: 'Preservar a identidade da Casa Legado e refinar a tipografia e os espaçamentos em até 10 páginas existentes. Criar transições discretas entre as seções e atualizar os perfis dos dois sócios com os textos fornecidos.',
    },
    {
      num: '02',
      title: 'Experiência no celular',
      body: 'Adaptar menus, imagens e interações para telas menores. Na seção das cadeiras, por exemplo, o visitante poderá tocar em uma cadeira e ler a fala do perfil escolhido sem precisar rolar a página de volta.',
    },
    {
      num: '03',
      title: 'Área de artigos',
      body: 'Montar um acervo com uma página para cada artigo e um editor simples para textos, imagens e capas opcionais. Acompanhar a primeira publicação para que os sócios possam atualizar o acervo sem depender de suporte técnico.',
    },
    {
      num: '04',
      title: 'Testes e publicação',
      body: 'Testar o site no computador e no celular. Conferir o funcionamento do diagnóstico e dos formulários, inclusive o recebimento dos avisos por e-mail. Configurar o SEO básico e publicar o site após a aprovação dos sócios.',
    },
  ],
  conditionsTitle: 'Condições do orçamento',
  conditions: [
    'O valor inclui duas rodadas de ajustes. O prazo começa na data combinada, com os materiais e acessos disponíveis. O tempo de aprovação dos sócios não entra na contagem.',
    'Confirmarei o valor após verificar se o código do Claude e as integrações podem ser reaproveitados e se o plano da GoDaddy comporta a área de artigos. O valor não inclui reconstrução do site ou do diagnóstico, migração, hospedagem, licenças, produção de vídeo ou manutenção contínua.',
  ],
  contact: {
    email: 'erik.placido@gmail.com',
    whatsapp: '5511985768545',
    phoneDisplay: '(11) 98576-8545',
    site: 'https://erikplacido.com.br',
  },
};

function expectedCode() {
  return String(process.env.ORCAMENTO_CASA_LEGADO_CODE || '4226').replace(/\D/g, '');
}

function cookieSecret() {
  return process.env.ORCAMENTO_SECRET || process.env.ADMIN_PASSWORD || 'pf-orc-casa-legado-v1';
}

function signToken(expSec) {
  const payload = String(expSec);
  const sig = crypto.createHmac('sha256', cookieSecret()).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyToken(token) {
  if (!token || typeof token !== 'string') return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [expStr, sig] = parts;
  if (!/^\d+$/.test(expStr) || !sig) return false;
  const expSec = Number(expStr);
  if (!Number.isFinite(expSec) || expSec <= Math.floor(Date.now() / 1000)) return false;

  const expectedSig = crypto.createHmac('sha256', cookieSecret()).update(expStr).digest('base64url');
  const a = Buffer.from(sig, 'utf8');
  const b = Buffer.from(expectedSig, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function readCookie(request, name) {
  const header = request.headers.get('cookie') || '';
  const items = header.split(';');
  for (const item of items) {
    const idx = item.indexOf('=');
    if (idx === -1) continue;
    const k = item.slice(0, idx).trim();
    if (k === name) return decodeURIComponent(item.slice(idx + 1).trim());
  }
  return '';
}

function isSecureRequest(request) {
  const forwarded = (request.headers.get('x-forwarded-proto') || '').split(',')[0].trim().toLowerCase();
  if (forwarded === 'https') return true;
  try {
    return new URL(request.url).protocol === 'https:';
  } catch {
    return false;
  }
}

function buildCookie(request, value, maxAge) {
  const parts = [
    `${COOKIE_NAME}=${encodeURIComponent(value)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${maxAge}`,
  ];
  if (isSecureRequest(request)) parts.push('Secure');
  return parts.join('; ');
}

function timingSafeMatch(input, expected) {
  const a = Buffer.from(input, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

const memRate = globalThis.__pfOrcRate || (globalThis.__pfOrcRate = new Map());

async function checkRateLimit(request) {
  const hash = ipHash(request);
  if (store.storeReady()) {
    try {
      const count = await store.hit(`orc-unlock:${hash}`, RATE_LIMIT_WINDOW_SEC);
      return count > RATE_LIMIT_MAX;
    } catch (e) {
      console.error('[orcamento/unlock rate]', e.message);
      // Fallback to in-memory limiter if Redis is temporarily unavailable
    }
  }
  const now = Date.now();
  const entry = memRate.get(hash);
  if (!entry || entry.exp <= now) {
    memRate.set(hash, { count: 1, exp: now + RATE_LIMIT_WINDOW_SEC * 1000 });
    return false;
  }
  entry.count += 1;
  return entry.count > RATE_LIMIT_MAX;
}

export async function GET(request) {
  const token = readCookie(request, COOKIE_NAME);
  if (verifyToken(token)) {
    return json({ ok: true, unlocked: true, proposal: PROPOSAL });
  }
  return json({ ok: true, unlocked: false });
}

export async function POST(request) {
  if ((request.headers.get('content-type') || '').toLowerCase().indexOf('application/json') !== 0) {
    return json({ error: 'bad_request' }, 415);
  }
  const body = await readJson(request, 1024);
  if (!body) return json({ error: 'bad_request' }, 400);

  if (await checkRateLimit(request)) {
    return json({ error: 'rate_limited' }, 429);
  }

  const normalized = String(body.code || '').replace(/\D/g, '');
  const expected = expectedCode();

  if (normalized.length !== 4 || !timingSafeMatch(normalized, expected)) {
    await new Promise((resolve) => setTimeout(resolve, 250));
    return json({ error: 'wrong_code' }, 401);
  }

  const expSec = Math.floor(Date.now() / 1000) + COOKIE_TTL_SEC;
  const token = signToken(expSec);
  const res = json({ ok: true, proposal: PROPOSAL });
  res.headers.append('Set-Cookie', buildCookie(request, token, COOKIE_TTL_SEC));
  return res;
}

export async function DELETE(request) {
  const res = json({ ok: true });
  res.headers.append('Set-Cookie', buildCookie(request, '', 0));
  return res;
}
