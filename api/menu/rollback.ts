import type { VercelRequest, VercelResponse } from '@vercel/node';
import { handleRollbackRequest } from '../../server/core.ts';

export const config = { runtime: 'nodejs' };

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const result = await handleRollbackRequest({
    method: req.method ?? 'POST',
    cookieHeader: req.headers.cookie,
  });

  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  return res.status(result.status).json(result.body);
}
