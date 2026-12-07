import { isAuthorizedRequest } from '../_lib/auth.js';
import { getStorageStatus } from '../_lib/store.js';

export default async function handler(req: any, res: any) {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  if (req.method !== 'GET' && req.method !== 'POST') {
    return res.status(405).json({ error: 'Método não permitido' });
  }
  try {
    const authorized = isAuthorizedRequest(req.headers || {});
    if (!authorized) {
      return res.status(401).json({ authenticated: false });
    }
    return res.status(200).json({ authenticated: true, storage: getStorageStatus().mode });
  } catch (err: any) {
    return res.status(500).json({ authenticated: false, error: err?.message || 'Erro ao verificar sessão' });
  }
}
