import { createSessionToken, verifyAdminCredentials } from '../_lib/auth.js';
import { readJsonBody } from '../_lib/http.js';

export default async function handler(req: any, res: any) {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método não permitido' });
  }

  try {
    const body = await readJsonBody(req);
    const email = typeof body.email === 'string' ? body.email.trim() : '';
    const password =
      typeof body.password === 'string'
        ? body.password
        : typeof body.senha === 'string'
          ? body.senha
          : '';

    if (!verifyAdminCredentials(email || undefined, password)) {
      return res.status(401).json({ error: 'E-mail ou senha inválidos.' });
    }

    const token = createSessionToken(email || 'admin@x.com');
    return res.status(200).json({ ok: true, token });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Erro interno ao autenticar' });
  }
}
