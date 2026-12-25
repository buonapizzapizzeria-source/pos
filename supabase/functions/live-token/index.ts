// supabase/functions/live-token · b38.546
// Rilascia un gettone Google monouso e a scadenza breve per l'ascolto live. La chiave (secret GEMINI_API_KEY) resta sul server.
// Solo manager e cassiere loggati. Il gettone vale per il solo modello di trascrizione.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { ...cors, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
const MODEL = 'models/gemini-3.5-transcribe-live';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ error: 'method' }, 405);

  const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, {
    global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } },
  });
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return json({ error: 'non autenticato' }, 401);
  const { data: role } = await sb.rpc('bp_role');
  if (role !== 'manager' && role !== 'cashier') return json({ error: 'non autorizzato' }, 403);

  const key = Deno.env.get('GEMINI_API_KEY');
  if (!key) return json({ error: 'no_key' }, 503);

  const now = Date.now();
  const iso = (ms: number) => new Date(now + ms).toISOString();
  const START = 9 * 60_000; // entro quando va aperta la sessione
  try {
    const r = await fetch('https://generativelanguage.googleapis.com/v1beta/auth_tokens', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({
        uses: 1,
        expireTime: iso(START + 6 * 60_000),
        newSessionExpireTime: iso(START),
        bidiGenerateContentSetup: { model: MODEL },
        fieldMask: 'model',
      }),
      signal: AbortSignal.timeout(6000),
    });
    const j = await r.json().catch(() => null);
    if (!r.ok || !j?.name) {
      console.error('auth_tokens', r.status, String(j?.error?.message ?? '').slice(0, 200));
      return json({ error: 'google', status: r.status, message: String(j?.error?.message ?? '').slice(0, 200) }, 502);
    }
    return json({ name: j.name, ttl: START });
  } catch (e) {
    console.error('auth_tokens', String(e).slice(0, 200));
    return json({ error: 'google' }, 502);
  }
});
