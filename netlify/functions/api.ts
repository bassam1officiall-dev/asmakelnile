import type { Context } from '@netlify/functions';
import { handleApiRequest } from '../../server/core';

export default async function handler(req: Request, _context: Context): Promise<Response> {
  const url = new URL(req.url);
  const bodyText =
    req.method === 'POST' || req.method === 'PUT' ? await req.text() : '';
  const isSecure = url.protocol === 'https:';

  const result = await handleApiRequest({
    method: req.method,
    pathname: url.pathname,
    cookieHeader: req.headers.get('cookie'),
    bodyText,
    isSecure,
  });

  const headers = new Headers({
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  if (result.setCookie) {
    headers.set('Set-Cookie', result.setCookie);
  }

  return new Response(JSON.stringify(result.body), {
    status: result.status,
    headers,
  });
}
