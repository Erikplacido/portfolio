/* GET  /api/aprovacao/state?project=lilarial-kids — loads saved approval state.
   POST /api/aprovacao/state — merges partial or full review updates into Redis. */
import { json, readJson, ipHash } from '../_lib/http.js';
import * as store from '../_lib/store.js';
import {
  validProject,
  emptyState,
  loadDoc,
  saveDoc,
  mergePatch
} from '../_lib/aprovacao.js';

export async function GET(request){
  var url = new URL(request.url);
  var project = validProject(url.searchParams.get('project'));
  if (!project) return json({ error: 'invalid_project' }, 400);

  if (!store.storeReady()) {
    return json(Object.assign({ ok: true, storage: 'local_only' }, emptyState(project)));
  }

  try {
    var doc = await loadDoc(project);
    return json(Object.assign({ ok: true, storage: 'cloud' }, doc));
  } catch (e) {
    console.error('[aprovacao/state GET]', e.message);
    return json({ error: 'unavailable' }, 503);
  }
}

export async function POST(request){
  if ((request.headers.get('content-type') || '').indexOf('application/json') !== 0) {
    return json({ error: 'bad_request' }, 415);
  }
  var body = await readJson(request, 131072);
  if (!body) return json({ error: 'bad_request' }, 400);

  var project = validProject(body.project);
  if (!project) return json({ error: 'invalid_project' }, 400);

  if (!store.storeReady()) {
    return json({ ok: true, storage: 'local_only', updatedAt: Date.now() });
  }

  try {
    if (await store.hit('aprov-save:' + ipHash(request), 60) > 120) {
      return json({ error: 'rate_limited' }, 429);
    }
    var doc = await loadDoc(project);
    mergePatch(doc, body);
    await saveDoc(project, doc);
    return json({ ok: true, storage: 'cloud', updatedAt: doc.updatedAt, state: doc });
  } catch (e) {
    console.error('[aprovacao/state POST]', e.message);
    return json({ error: 'unavailable' }, 503);
  }
}
