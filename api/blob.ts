import { handleUpload, type HandleUploadBody } from '@vercel/blob/client';
import { isAuthorizedRequest } from './_lib/auth.js';
import { readJsonBody } from './_lib/http.js';
import { deleteStoredMedia } from './_lib/store.js';

export default async function handler(req: any, res: any) {
  res.setHeader('Cache-Control', 'no-store, max-age=0');

  if (req.method === 'DELETE') {
    if (!isAuthorizedRequest(req.headers || {})) {
      return res.status(401).json({ error: 'Não autorizado' });
    }
    const body = await readJsonBody(req);
    const urls = Array.isArray(body.urls) ? body.urls : body.url ? [body.url] : [];
    await deleteStoredMedia(urls);
    return res.status(200).json({ ok: true });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método não permitido' });
  }

  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return res.status(400).json({ error: 'Vercel Blob não configurado neste ambiente' });
  }

  try {
    const body = (typeof req.body === 'string' ? JSON.parse(req.body) : req.body) as HandleUploadBody;
    const jsonResponse = await handleUpload({
      body,
      request: req,
      onBeforeGenerateToken: async () => {
        if (!isAuthorizedRequest(req.headers || {})) {
          throw new Error('Não autorizado');
        }
        return {
          allowedContentTypes: [
            'image/jpeg',
            'image/png',
            'image/webp',
            'image/avif',
            'video/mp4',
            'video/webm',
            'video/quicktime',
          ],
          maximumSizeInBytes: 250 * 1024 * 1024,
        };
      },
      onUploadCompleted: async () => {},
    });
    return res.status(200).json(jsonResponse);
  } catch (err: any) {
    const status = err?.message === 'Não autorizado' ? 401 : 400;
    return res.status(status).json({ error: err?.message || 'Erro no upload direto' });
  }
}
