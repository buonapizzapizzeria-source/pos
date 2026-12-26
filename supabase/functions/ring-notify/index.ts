// supabase/functions/ring-notify · b38.552
// «رن على حد»: إشعار لأجهزة الشخص المطلوب بس، حتى لو البرنامج مقفول عنده. دالة لوحدها: shift-notify ما اتلمستش.
// للموظفين المسجّلين بس. الأجهزة بأرقام صفوف push_subscriptions (كل جهاز بيسجّل رقمه في prt_call).
import webpush from 'npm:web-push@3.6.7';
import { createClient } from 'npm:@supabase/supabase-js@2.45.4';

const env = (k: string) => (Deno.env.get(k) || '').trim();
webpush.setVapidDetails(env('VAPID_SUBJECT'), env('VAPID_PUBLIC_KEY'), env('VAPID_PRIVATE_KEY'));
const URL_ = Deno.env.get('SUPABASE_URL')!;
const admin = createClient(URL_, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
  if (req.method !== 'POST') return json({ error: 'method' }, 405);
  const caller = createClient(URL_, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: req.headers.get('Authorization') || '' } } });
  const { data: isStaff, error: se } = await caller.rpc('bp_is_staff');
  if (se || isStaff !== true) return json({ error: 'forbidden' }, 403);
  let b: any = {};
  try { b = await req.json(); } catch { return json({ error: 'bad json' }, 400); }
  const ids = (Array.isArray(b.ids) ? b.ids : []).map(Number).filter((n: number) => Number.isInteger(n) && n > 0).slice(0, 12);
  const title = String(b.title || '').slice(0, 100);
  if (!ids.length || !title) return json({ error: 'no target' }, 400);
  const payload = JSON.stringify({ title, body: String(b.body || '').slice(0, 160), tag: 'bpsq', ring: 1 });
  const { data: subs } = await admin.from('push_subscriptions').select('id,endpoint,p256dh,auth').in('id', ids);
  let sent = 0;
  await Promise.all((subs || []).map(async (s: any) => {
    try {
      await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload, { TTL: 90, urgency: 'high' });
      sent++;
    } catch (e: any) {
      if (e.statusCode === 404 || e.statusCode === 410) await admin.from('push_subscriptions').delete().eq('id', s.id);
      else console.error('push', e.statusCode || String(e).slice(0, 120));
    }
  }));
  return json({ sent, total: (subs || []).length });
});
