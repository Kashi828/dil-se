// Photo hide/show panel. Vercel environment variables needed:
// OWNER_KEY (your private password for /admin) and the Upstash Redis URL and token
const env = process.env;

async function redis(...command) {
  const res = await fetch(env.KV_REST_API_URL || env.UPSTASH_REDIS_REST_URL, {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.KV_REST_API_TOKEN || env.UPSTASH_REDIS_REST_TOKEN}` },
    body: JSON.stringify(command),
  });
  if (!res.ok) throw new Error('database');
  return (await res.json()).result;
}

const safe = t => String(t).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);

function page(body, status = 200) {
  return new Response(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Dil Se</title>
<body style="margin:0;min-height:100vh;display:grid;place-content:center;text-align:center;padding:20px;background:#1a0713;color:#fff1ec;font:18px sans-serif">${body}`,
    { status, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'referrer-policy': 'no-referrer' } });
}

export default async function middleware(request) {
  const url = new URL(request.url);

  if (url.pathname === '/admin') {
    if (!env.OWNER_KEY) return page('Set OWNER_KEY in Vercel first.', 503);
    const sent = request.method === 'POST' ? await request.formData() : null;
    const key = sent ? String(sent.get('key')) : url.searchParams.get('key');
    if (key !== env.OWNER_KEY) return page('Not allowed.', 403);
    if (sent) await redis('SET', 'hidden', sent.get('hidden') === '1' ? '1' : '0');
    const hidden = (await redis('GET', 'hidden')) === '1';
    return page(`<h1>Admin</h1><p>Photos are <b>${hidden ? 'hidden' : 'visible'}</b></p>
<form method="post" action="/admin"><input type="hidden" name="key" value="${safe(key)}"><input type="hidden" name="hidden" value="${hidden ? 0 : 1}">
<button style="padding:12px 32px;border-radius:30px;border:0;background:#ff6f9c;font-size:16px">${hidden ? 'Show photos' : 'Hide photos'}</button></form>`);
  }

  // Block the photo files while they are hidden (also if the database cannot be reached)
  if (/\/photos(\/|$)/i.test(decodeURIComponent(url.pathname))) {
    const hidden = await redis('GET', 'hidden').catch(() => '1');
    if (hidden === '1') return new Response('Hidden', { status: 403, headers: { 'cache-control': 'no-store' } });
  }
  return new Response(null, { headers: { 'x-middleware-next': '1' } });
}
