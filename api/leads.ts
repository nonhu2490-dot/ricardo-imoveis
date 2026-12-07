import crypto from 'node:crypto';
import { isAuthorizedRequest } from './_lib/auth.js';
import { readJsonBody } from './_lib/http.js';
import { getLeads, saveLeads } from './_lib/store.js';
import type { LeadItem, LeadOrigin, LeadStatus } from '../src/types.js';

function inferOrigin(input: any): LeadOrigin {
  const gclid = String(input.gclid || '').trim();
  const utmSource = String(input.utmSource || '').trim().toLowerCase();
  const referrer = String(input.referrer || '').trim().toLowerCase();

  if (gclid || (utmSource.includes('google') && String(input.utmMedium || '').toLowerCase().includes('cpc'))) {
    return 'Google Ads';
  }
  if (utmSource.includes('google') || referrer.includes('google.')) {
    return 'Google Orgânico';
  }
  if (utmSource.includes('instagram') || referrer.includes('instagram.')) {
    return 'Instagram';
  }
  if (!utmSource && !referrer) {
    return 'Site Direto';
  }
  return 'Outro';
}

const VALID_STATUSES: LeadStatus[] = [
  'novo',
  'em_atendimento',
  'visita_agendada',
  'convertido',
  'arquivado',
];

export default async function handler(req: any, res: any) {
  res.setHeader('Cache-Control', 'no-store, max-age=0');

  try {
    if (req.method === 'POST') {
      const body = await readJsonBody(req);
      const nome = String(body.nome || '').trim();
      const telefone = String(body.telefone || '').trim();
      const email = String(body.email || '').trim();

      if (!nome || (!telefone && !email)) {
        return res.status(400).json({ error: 'Informe seu nome e ao menos telefone ou e-mail.' });
      }

      const now = new Date().toISOString();
      const lead: LeadItem = {
        id: crypto.randomUUID(),
        nome: nome.slice(0, 120),
        telefone: telefone.slice(0, 40),
        email: email.slice(0, 120),
        interesse: String(body.interesse || 'Visita privada').trim().slice(0, 140),
        bairro: String(body.bairro || '').trim().slice(0, 100),
        imovelId: body.imovelId ? String(body.imovelId).slice(0, 80) : undefined,
        imovelTitulo: body.imovelTitulo ? String(body.imovelTitulo).slice(0, 160) : undefined,
        mensagem: String(body.mensagem || '').trim().slice(0, 1500),
        origem: inferOrigin(body),
        utmSource: String(body.utmSource || '').trim().slice(0, 100),
        utmMedium: String(body.utmMedium || '').trim().slice(0, 100),
        utmCampaign: String(body.utmCampaign || '').trim().slice(0, 120),
        utmTerm: String(body.utmTerm || '').trim().slice(0, 120),
        gclid: String(body.gclid || '').trim().slice(0, 160),
        referrer: String(body.referrer || '').trim().slice(0, 300),
        landingPage: String(body.landingPage || '').trim().slice(0, 300),
        status: 'novo',
        notas: '',
        createdAt: now,
        updatedAt: now,
      };

      const existing = await getLeads();
      await saveLeads([lead, ...existing]);
      return res.status(201).json({ ok: true, id: lead.id, origem: lead.origem });
    }

    if (!isAuthorizedRequest(req.headers || {})) {
      return res.status(401).json({ error: 'Não autorizado' });
    }

    if (req.method === 'GET') {
      const leads = await getLeads();
      return res.status(200).json(leads);
    }

    if (req.method === 'PUT') {
      const body = await readJsonBody(req);
      const id = String(body.id || req.query?.id || '');
      if (!id) return res.status(400).json({ error: 'ID do lead é obrigatório' });

      const leads = await getLeads();
      const idx = leads.findIndex((l) => l.id === id);
      if (idx === -1) return res.status(404).json({ error: 'Lead não encontrado' });

      const current = leads[idx];
      const nextStatus = VALID_STATUSES.includes(body.status) ? body.status : current.status;
      const updated: LeadItem = {
        ...current,
        status: nextStatus,
        notas: typeof body.notas === 'string' ? body.notas.slice(0, 2000) : current.notas,
        updatedAt: new Date().toISOString(),
      };
      const next = [...leads];
      next[idx] = updated;
      await saveLeads(next);
      return res.status(200).json(updated);
    }

    if (req.method === 'DELETE') {
      const body = await readJsonBody(req);
      const id = String(req.query?.id || body?.id || '');
      if (!id) return res.status(400).json({ error: 'ID do lead é obrigatório' });

      const leads = await getLeads();
      const next = leads.filter((l) => l.id !== id);
      if (next.length === leads.length) {
        return res.status(404).json({ error: 'Lead não encontrado' });
      }
      await saveLeads(next);
      return res.status(200).json({ ok: true, id });
    }

    return res.status(405).json({ error: 'Método não permitido' });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Erro interno nos leads' });
  }
}
