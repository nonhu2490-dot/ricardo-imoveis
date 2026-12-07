import { isAuthorizedRequest } from './_lib/auth.js';
import { storeUploadedBuffer } from './_lib/store.js';

const ALLOWED_MIME_PREFIXES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'video/mp4', 'video/webm', 'video/quicktime'];
const MAX_IMAGE_BYTES = 15 * 1024 * 1024;
const MAX_VIDEO_BYTES = 120 * 1024 * 1024;

function readRawBody(req: any): Promise<Buffer> {
  if (Buffer.isBuffer(req.body)) {
    return Promise.resolve(req.body);
  }
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on('data', (chunk: Buffer) => chunks.push(chunk));
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

export const config = {
  api: {
    bodyParser: false,
  },
};

export default async function handler(req: any, res: any) {
  res.setHeader('Cache-Control', 'no-store, max-age=0');

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método não permitido' });
  }

  if (!isAuthorizedRequest(req.headers || {})) {
    return res.status(401).json({ error: 'Não autorizado' });
  }

  try {
    const contentType = String(req.headers['content-type'] || '').split(';')[0].trim().toLowerCase();
    const isAllowed = ALLOWED_MIME_PREFIXES.includes(contentType);
    if (!isAllowed) {
      return res.status(400).json({ error: 'Formato de arquivo não suportado. Envie JPG, PNG, WebP, MP4, WebM ou MOV.' });
    }

    const buffer = await readRawBody(req);
    const isVideo = contentType.startsWith('video/');
    const maxBytes = isVideo ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES;
    if (buffer.length === 0 || buffer.length > maxBytes) {
      return res.status(400).json({
        error: isVideo
          ? 'Vídeo excede o limite permitido (120 MB).'
          : 'Imagem excede o limite permitido (15 MB).',
      });
    }

    const rawName = String(req.query?.filename || req.headers['x-file-name'] || 'arquivo');
    const decodedName = decodeURIComponent(rawName);
    const url = await storeUploadedBuffer(buffer, decodedName, contentType);
    return res.status(200).json({ url });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Falha no upload' });
  }
}
