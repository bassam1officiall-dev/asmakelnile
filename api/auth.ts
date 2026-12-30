import type { VercelRequest, VercelResponse } from '@vercel/node';
import { handleAuthRequest } from '../server/core.ts';

export const config = { runtime: 'nodejs' };

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const bodyText =
    typeof req.body === 'string'
      ? req.body
      : req.body
        ? JSON.stringify(req.body)
        : '';
  const proto = String(req.headers['x-forwarded-proto'] ?? 'https');
  const isSecure = proto === 'https' || Boolean(process.env.VERCEL);

  const result = await handleAuthRequest({
    method: req.method ?? 'GET',
    cookieHeader: req.headers.cookie,
    bodyText,
    isSecure,
  });

  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  if (result.setCookie) {
    res.setHeader('Set-Cookie', result.setCookie);
  }
  return res.status(result.status).json(result.body);
}
