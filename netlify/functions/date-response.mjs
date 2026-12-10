const reply = (status, body) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

export default async function handler(request) {
  if (request.method !== 'POST') return reply(405, { ok: false, error: 'POST required' });
  const origin = request.headers.get('origin');
  if (origin && origin !== new URL(request.url).origin) return reply(403, { ok: false });
  if (!request.headers.get('content-type')?.toLowerCase().startsWith('application/json')) return reply(415, { ok: false });
  let input;
  try {
    const raw = await request.text();
    if (raw.length > 8192) return reply(413, { ok: false });
    input = JSON.parse(raw);
  } catch { return reply(400, { ok: false }); }
  if (!input || !['date_accepted', 'date_message'].includes(input.event)) return reply(400, { ok: false });
  const { event, eventId, requestId } = input;
  if (![eventId, requestId].every(v => typeof v === 'string' && /^[a-zA-Z0-9-]{1,100}$/.test(v))) return reply(400, { ok: false });
  const contact = event === 'date_message' && typeof input.contact === 'string' ? input.contact.trim() : '';
  const message = event === 'date_message' && typeof input.message === 'string' ? input.message.trim() : '';
  if (event === 'date_message' && (!contact || contact.length > 150 || message.length > 1000)) return reply(400, { ok: false });
  const url = process.env.POWER_AUTOMATE_URL;
  if (!url) { console.error('POWER_AUTOMATE_URL missing'); return reply(503, { ok: false, error: 'POWER_AUTOMATE_URL missing' }); }
  try {
    if (new URL(url).protocol !== 'https:') throw new Error('Expected HTTPS');
    const upstream = await fetch(url, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event, eventId, requestId, contact, message, source: 'oscar-approved', receivedAt: new Date().toISOString() }),
      signal: AbortSignal.timeout(11000), redirect: 'error'
    });
    const result = await upstream.json().catch(() => null);
    if (!upstream.ok || result?.ok !== true) { console.error('Flow not confirmed:', upstream.status); return reply(502, { ok: false, error: 'Flow did not confirm delivery', upstreamStatus: upstream.status }); }
    return reply(200, { ok: true });
  } catch { console.error('Power Automate request failed'); return reply(502, { ok: false, error: 'Power Automate request failed' }); }
}
