import { INITIAL_ANALYTICS, INITIAL_CONFIG } from '../types';
import type { AnalyticsData, BrokerConfig, DevelopmentItem, LeadItem, PropertyItem } from '../types';
import { captureAttribution } from './tracking';

export async function fetchPublicData(): Promise<{
  config: BrokerConfig;
  imoveis: PropertyItem[];
  empreendimentos: DevelopmentItem[];
}> {
  const ts = Date.now();
  try {
    const [cfgRes, imvRes, empRes] = await Promise.all([
      fetch(`/api/configuracao?_t=${ts}`, { cache: 'no-store' }),
      fetch(`/api/imoveis?_t=${ts}`, { cache: 'no-store' }),
      fetch(`/api/empreendimentos?_t=${ts}`, { cache: 'no-store' }),
    ]);

    const config = cfgRes.ok ? ((await cfgRes.json()) as BrokerConfig) : INITIAL_CONFIG;
    const imoveis = imvRes.ok ? ((await imvRes.json()) as PropertyItem[]) : [];
    const empreendimentos = empRes.ok ? ((await empRes.json()) as DevelopmentItem[]) : [];

    return {
      config: { ...INITIAL_CONFIG, ...config },
      imoveis: Array.isArray(imoveis) ? imoveis : [],
      empreendimentos: Array.isArray(empreendimentos) ? empreendimentos : [],
    };
  } catch {
    return {
      config: INITIAL_CONFIG,
      imoveis: [],
      empreendimentos: [],
    };
  }
}

export async function submitSiteLead(input: {
  nome: string;
  telefone: string;
  email: string;
  interesse: string;
  bairro: string;
  imovelId?: string;
  imovelTitulo?: string;
  mensagem: string;
}): Promise<{ ok: boolean; id?: string; error?: string }> {
  const attr = captureAttribution();
  const res = await fetch('/api/leads', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...input,
      ...attr,
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return { ok: false, error: data.error || 'Não foi possível enviar sua solicitação.' };
  }
  return { ok: true, id: data.id };
}

export async function adminLogin(email: string, password: string): Promise<{ ok: boolean; token?: string; error?: string }> {
  try {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.trim(), password }),
    });
    const text = await res.text();
    let data: any = {};
    try {
      data = text ? JSON.parse(text) : {};
    } catch {
      data = {};
    }
    if (!res.ok || !data.token) {
      return { ok: false, error: data.error || `Erro ao autenticar (HTTP ${res.status})` };
    }
    return { ok: true, token: data.token };
  } catch {
    return { ok: false, error: 'Não foi possível conectar ao servidor de autenticação.' };
  }
}

export async function fetchAdminAll(token: string): Promise<{
  imoveis: PropertyItem[];
  empreendimentos: DevelopmentItem[];
  config: BrokerConfig;
  leads: LeadItem[];
  analytics: AnalyticsData;
  storageMode: string;
}> {
  const headers = { Authorization: `Bearer ${token}` };
  const ts = Date.now();
  const [verifyRes, imvRes, empRes, cfgRes, leadsRes, analyticsRes] = await Promise.all([
    fetch(`/api/auth/verify?_t=${ts}`, { headers, cache: 'no-store' }),
    fetch(`/api/imoveis?all=1&_t=${ts}`, { headers, cache: 'no-store' }),
    fetch(`/api/empreendimentos?all=1&_t=${ts}`, { headers, cache: 'no-store' }),
    fetch(`/api/configuracao?_t=${ts}`, { headers, cache: 'no-store' }),
    fetch(`/api/leads?_t=${ts}`, { headers, cache: 'no-store' }),
    fetch(`/api/analytics?_t=${ts}`, { headers, cache: 'no-store' }),
  ]);

  if (verifyRes.status === 401 || verifyRes.status === 403) {
    throw new Error('Sessão expirada. Faça login novamente.');
  }
  if (!verifyRes.ok) {
    throw new Error(`Erro ao carregar painel administrativo (HTTP ${verifyRes.status}).`);
  }

  const verifyData = await verifyRes.json().catch(() => ({}));
  const imoveis = imvRes.ok ? await imvRes.json().catch(() => []) : [];
  const empreendimentos = empRes.ok ? await empRes.json().catch(() => []) : [];
  const config = cfgRes.ok ? await cfgRes.json().catch(() => INITIAL_CONFIG) : INITIAL_CONFIG;
  const leads = leadsRes.ok ? await leadsRes.json().catch(() => []) : [];
  const analytics = analyticsRes.ok ? await analyticsRes.json().catch(() => INITIAL_ANALYTICS) : INITIAL_ANALYTICS;

  return {
    imoveis: Array.isArray(imoveis) ? imoveis : [],
    empreendimentos: Array.isArray(empreendimentos) ? empreendimentos : [],
    config: { ...INITIAL_CONFIG, ...config },
    leads: Array.isArray(leads) ? leads : [],
    analytics: { ...INITIAL_ANALYTICS, ...analytics },
    storageMode: verifyData.storage || 'local-json',
  };
}

export async function uploadMediaFile(file: File, token: string): Promise<string> {
  // Prefer direct Vercel Blob client upload for larger files (>4MB) when Blob is configured
  if (file.size > 4 * 1024 * 1024) {
    try {
      const { upload } = await import('@vercel/blob/client');
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      const blob = await upload(`midia/${Date.now()}-${safeName}`, file, {
        access: 'public',
        handleUploadUrl: '/api/blob',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (blob?.url) return blob.url;
    } catch {
      // Fallback to /api/upload (works in Express local/AI Studio up to 120MB)
    }
  }

  const res = await fetch(`/api/upload?filename=${encodeURIComponent(file.name)}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': file.type || 'application/octet-stream',
      'x-file-name': encodeURIComponent(file.name),
    },
    body: file,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.url) {
    throw new Error(data.error || 'Falha ao enviar arquivo');
  }
  return data.url;
}
