// supabase/functions/geocode/index.ts
// Indirizzo -> coordinate e nome via con Google Geocoding. Secret richiesto: GOOGLE_GEOCODING_KEY (resta sul server).
// Solo staff loggato.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const cors = {
  'Access-Control-Allow-Origin': 'https://buonapizzapizzeria-source.github.io',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Vary': 'Origin',
};
const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, {
    global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } },
  });
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return json({ error: 'non autenticato' }, 401);
  const { data: role } = await sb.rpc('bp_role');
  if (!role) return json({ error: 'non autorizzato' }, 403);

  let q = '';
  let near: number[] = [];
  try { const body = await req.json(); q = String(body.q ?? '').trim(); if (Array.isArray(body.near)) near = body.near.map(Number); } catch { /* corpo non valido */ }
  if (q.length < 6 || q.length > 200) return json({ error: 'indirizzo non valido' }, 400);
  const key = Deno.env.get('GOOGLE_GEOCODING_KEY');
  if (!key) return json({ error: 'chiave mancante' }, 500);

  // zona preferita (circa 4 km attorno al locale): aiuta Google a scegliere la via del paese giusto
  const bounds = near.length === 2 && near.every((n) => Number.isFinite(n))
    ? '&bounds=' + (near[0] - 0.035) + ',' + (near[1] - 0.05) + '|' + (near[0] + 0.035) + ',' + (near[1] + 0.05) : '';

  const r = await fetch('https://maps.googleapis.com/maps/api/geocode/json?region=it&language=it&components=country:IT' + bounds + '&address=' +
    encodeURIComponent(q) + '&key=' + key);
  const j = await r.json().catch(() => null);
  if (!j || (j.status !== 'OK' && j.status !== 'ZERO_RESULTS')) return json({ error: j?.status ?? 'errore Google' }, 502);

  const cap = q.match(/\b\d{5}\b/)?.[0];
  const hit = (j.results ?? []).find((x: any) => {
    const pc = x.address_components?.find((c: any) => c.types.includes('postal_code'))?.long_name;
    return x.geometry?.location_type !== 'APPROXIMATE' && !(cap && pc && cap !== pc);
  });
  const part = (t: string) => hit?.address_components?.find((c: any) => c.types.includes(t))?.long_name ?? '';
  return json(hit
    ? { lat: hit.geometry.location.lat, lng: hit.geometry.location.lng, route: part('route'), num: part('street_number'), town: part('administrative_area_level_3') || part('locality') }
    : { lat: null, lng: null });
});
