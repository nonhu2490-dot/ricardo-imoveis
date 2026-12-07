import crypto from 'node:crypto';
import { isAuthorizedRequest } from './_lib/auth.js';
import { readJsonBody } from './_lib/http.js';
import { deleteStoredMedia, getImoveis, saveImoveis } from './_lib/store.js';
import type { PropertyItem } from '../src/types.js';

function sanitizeProperty(input: any, existing?: PropertyItem): PropertyItem {
  const now = new Date().toISOString();
  const fotos = Array.isArray(input.fotos)
    ? input.fotos.filter((u: unknown) => typeof u === 'string' && u.length > 0)
    : existing?.fotos || [];
  const capaUrl =
    typeof input.capaUrl === 'string' && fotos.includes(input.capaUrl)
      ? input.capaUrl
      : fotos[0] || '';

  return {
    id: existing?.id || (typeof input.id === 'string' && input.id ? input.id : crypto.randomUUID()),
    titulo: String(input.titulo ?? existing?.titulo ?? '').trim(),
    descricao: String(input.descricao ?? existing?.descricao ?? '').trim(),
    preco:
      input.sobConsulta || input.preco === null || input.preco === ''
        ? null
        : Number.isFinite(Number(input.preco))
          ? Number(input.preco)
          : null,
    sobConsulta: Boolean(input.sobConsulta ?? existing?.sobConsulta ?? false),
    finalidade: input.finalidade === 'aluguel' ? 'aluguel' : 'venda',
    tipo: String(input.tipo ?? existing?.tipo ?? 'Apartamento').trim(),
    bairro: String(input.bairro ?? existing?.bairro ?? '').trim(),
    cidade: String(input.cidade ?? existing?.cidade ?? 'Vila Velha - ES').trim(),
    quartos: Math.max(0, Number(input.quartos ?? existing?.quartos ?? 0) || 0),
    suites: Math.max(0, Number(input.suites ?? existing?.suites ?? 0) || 0),
    banheiros: Math.max(0, Number(input.banheiros ?? existing?.banheiros ?? 0) || 0),
    vagas: Math.max(0, Number(input.vagas ?? existing?.vagas ?? 0) || 0),
    areaM2: Math.max(0, Number(input.areaM2 ?? existing?.areaM2 ?? 0) || 0),
    codigo: String(input.codigo ?? existing?.codigo ?? '').trim(),
    diferenciais: Array.isArray(input.diferenciais)
      ? input.diferenciais.map((d: unknown) => String(d).trim()).filter(Boolean)
      : existing?.diferenciais || [],
    destaque: Boolean(input.destaque ?? existing?.destaque ?? false),
    status: input.status === 'oculto' ? 'oculto' : 'publicado',
    ordem: Number.isFinite(Number(input.ordem)) ? Number(input.ordem) : existing?.ordem ?? 0,
    fotos,
    capaUrl,
    videoUrl: typeof input.videoUrl === 'string' ? input.videoUrl.trim() : existing?.videoUrl || '',
    createdAt: existing?.createdAt || now,
    updatedAt: now,
  };
}

export default async function handler(req: any, res: any) {
  res.setHeader('Cache-Control', 'no-store, max-age=0');

  try {
    if (req.method === 'GET') {
      const items = await getImoveis();
      const wantsAll = req.query?.all === '1' || req.query?.all === 'true';
      const isAdmin = wantsAll && isAuthorizedRequest(req.headers || {});
      const filtered = isAdmin ? items : items.filter((item) => item.status === 'publicado');
      return res.status(200).json(filtered.sort((a, b) => a.ordem - b.ordem));
    }

    if (!isAuthorizedRequest(req.headers || {})) {
      return res.status(401).json({ error: 'Não autorizado' });
    }

    if (req.method === 'POST') {
      const body = await readJsonBody(req);
      if (Array.isArray(body?.reorderIds)) {
        const items = await getImoveis();
        const orderMap = new Map<string, number>();
        body.reorderIds.forEach((id: string, index: number) => orderMap.set(id, index));
        const updated = items.map((item) => ({
          ...item,
          ordem: orderMap.has(item.id) ? (orderMap.get(item.id) as number) : item.ordem,
        }));
        await saveImoveis(updated);
        return res.status(200).json(updated.sort((a, b) => a.ordem - b.ordem));
      }

      const items = await getImoveis();
      const created = sanitizeProperty({
        ...body,
        ordem: body.ordem ?? items.length,
      });
      if (!created.titulo) {
        return res.status(400).json({ error: 'Título do imóvel é obrigatório' });
      }
      const next = [...items, created];
      await saveImoveis(next);
      return res.status(201).json(created);
    }

    if (req.method === 'PUT') {
      const body = await readJsonBody(req);
      const id = String(body.id || req.query?.id || '');
      if (!id) {
        return res.status(400).json({ error: 'ID do imóvel é obrigatório' });
      }
      const items = await getImoveis();
      const index = items.findIndex((i) => i.id === id);
      if (index === -1) {
        return res.status(404).json({ error: 'Imóvel não encontrado' });
      }
      const updatedItem = sanitizeProperty(body, items[index]);
      const next = [...items];
      next[index] = updatedItem;
      await saveImoveis(next);
      return res.status(200).json(updatedItem);
    }

    if (req.method === 'DELETE') {
      const body = await readJsonBody(req);
      const id = String(req.query?.id || body?.id || '');
      if (!id) {
        return res.status(400).json({ error: 'ID do imóvel é obrigatório' });
      }
      const items = await getImoveis();
      const target = items.find((i) => i.id === id);
      if (!target) {
        return res.status(404).json({ error: 'Imóvel não encontrado' });
      }
      const next = items.filter((i) => i.id !== id);
      await saveImoveis(next);

      const mediaToDelete = [...target.fotos, target.capaUrl, target.videoUrl].filter(Boolean);
      await deleteStoredMedia(mediaToDelete);

      return res.status(200).json({ ok: true, id });
    }

    return res.status(405).json({ error: 'Método não permitido' });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Erro interno ao processar imóveis' });
  }
}
