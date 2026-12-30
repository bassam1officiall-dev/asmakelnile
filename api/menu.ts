import type { VercelRequest, VercelResponse } from '@vercel/node';
import { handleMenuRequest } from '../server/core.ts';

export const config = { runtime: 'nodejs' };

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const bodyText =
    typeof req.body === 'string'
      ? req.body
      : req.body
        ? JSON.stringify(req.body)
        : '';

  const result = await handleMenuRequest({
    method: req.method ?? 'GET',
    cookieHeader: req.headers.cookie,
    bodyText,
  });

  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  return res.status(result.status).json(result.body);
}
