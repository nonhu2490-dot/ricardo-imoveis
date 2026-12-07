import { isAuthorizedRequest } from './_lib/auth.js';
import { readJsonBody } from './_lib/http.js';
import { getConfiguracao, saveConfiguracao } from './_lib/store.js';
import type { BrokerConfig } from '../src/types.js';

export default async function handler(req: any, res: any) {
  res.setHeader('Cache-Control', 'no-store, max-age=0');

  try {
    if (req.method === 'GET') {
      const cfg = await getConfiguracao();
      return res.status(200).json(cfg);
    }

    if (!isAuthorizedRequest(req.headers || {})) {
      return res.status(401).json({ error: 'Não autorizado' });
    }

    if (req.method === 'PUT' || req.method === 'POST') {
      const current = await getConfiguracao();
      const body = await readJsonBody(req);
      const updated: BrokerConfig = {
        ...current,
        nome: typeof body.nome === 'string' ? body.nome.trim() : current.nome,
        nomeExibicao: typeof body.nomeExibicao === 'string' ? body.nomeExibicao.trim() : current.nomeExibicao,
        instagram: typeof body.instagram === 'string' ? body.instagram.trim() : current.instagram,
        instagramUrl: typeof body.instagramUrl === 'string' ? body.instagramUrl.trim() : current.instagramUrl,
        cidadeAtuacao: typeof body.cidadeAtuacao === 'string' ? body.cidadeAtuacao.trim() : current.cidadeAtuacao,
        creci: typeof body.creci === 'string' ? body.creci.trim() : current.creci,
        telefone: typeof body.telefone === 'string' ? body.telefone.trim() : current.telefone,
        telefoneLink: typeof body.telefoneLink === 'string' ? body.telefoneLink.trim() : current.telefoneLink,
        whatsappConfirmado:
          typeof body.whatsappConfirmado === 'boolean' ? body.whatsappConfirmado : current.whatsappConfirmado,
        whatsappNumero: typeof body.whatsappNumero === 'string' ? body.whatsappNumero.replace(/\D/g, '') : current.whatsappNumero,
        biografia: typeof body.biografia === 'string' ? body.biografia : current.biografia,
        categoriasDestaque: Array.isArray(body.categoriasDestaque)
          ? body.categoriasDestaque.map((c: unknown) => String(c).trim()).filter(Boolean)
          : current.categoriasDestaque,
        fotoCorretorUrl: typeof body.fotoCorretorUrl === 'string' ? body.fotoCorretorUrl.trim() : current.fotoCorretorUrl,
        videoEntradaDesktopUrl:
          typeof body.videoEntradaDesktopUrl === 'string'
            ? body.videoEntradaDesktopUrl.trim()
            : current.videoEntradaDesktopUrl,
        videoEntradaMobileUrl:
          typeof body.videoEntradaMobileUrl === 'string'
            ? body.videoEntradaMobileUrl.trim()
            : current.videoEntradaMobileUrl,
        capaEntradaUrl: typeof body.capaEntradaUrl === 'string' ? body.capaEntradaUrl.trim() : current.capaEntradaUrl,
        googleAnalyticsId:
          typeof body.googleAnalyticsId === 'string' ? body.googleAnalyticsId.trim() : current.googleAnalyticsId || '',
        googleAdsId:
          typeof body.googleAdsId === 'string' ? body.googleAdsId.trim() : current.googleAdsId || '',
        googleAdsConversionLabel:
          typeof body.googleAdsConversionLabel === 'string'
            ? body.googleAdsConversionLabel.trim()
            : current.googleAdsConversionLabel || '',
        googleTagManagerId:
          typeof body.googleTagManagerId === 'string'
            ? body.googleTagManagerId.trim()
            : current.googleTagManagerId || '',
      };

      await saveConfiguracao(updated);
      return res.status(200).json(updated);
    }

    return res.status(405).json({ error: 'Método não permitido' });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Erro interno nas configurações' });
  }
}
