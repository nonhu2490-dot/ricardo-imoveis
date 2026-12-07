import { isAuthorizedRequest } from './_lib/auth.js';
import { readJsonBody } from './_lib/http.js';
import { getAnalytics, saveAnalytics } from './_lib/store.js';

export default async function handler(req: any, res: any) {
  res.setHeader('Cache-Control', 'no-store, max-age=0');

  try {
    if (req.method === 'POST') {
      const body = await readJsonBody(req);
      const kind = String(body.kind || 'pageview');
      const targetId = body.targetId ? String(body.targetId).slice(0, 80) : '';
      const source = String(body.source || 'Site Direto').slice(0, 60);
      const dayKey = new Date().toISOString().slice(0, 10);

      const data = await getAnalytics();
      if (kind === 'pageview') {
        data.totalViews = (data.totalViews || 0) + 1;
        data.dailyViews[dayKey] = (data.dailyViews[dayKey] || 0) + 1;
        data.sourceViews[source] = (data.sourceViews[source] || 0) + 1;
      } else if (kind === 'imovel' && targetId) {
        data.propertyViews[targetId] = (data.propertyViews[targetId] || 0) + 1;
      } else if (kind === 'empreendimento' && targetId) {
        data.developmentViews[targetId] = (data.developmentViews[targetId] || 0) + 1;
      }

      await saveAnalytics(data);
      return res.status(200).json({ ok: true });
    }

    if (req.method === 'GET') {
      if (!isAuthorizedRequest(req.headers || {})) {
        return res.status(401).json({ error: 'Não autorizado' });
      }
      const data = await getAnalytics();
      return res.status(200).json(data);
    }

    return res.status(405).json({ error: 'Método não permitido' });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Erro interno de analytics' });
  }
}
