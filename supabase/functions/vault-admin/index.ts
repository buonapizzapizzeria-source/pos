// b38.238 · خزنة المالك: تغيير كلمة سر حساب. مسموح للمالك بس والخزنة مفتوحة
// (rpc bp_vault_accounts بتتنادى بتوكن المستخدم وبترفض غير كده).
import { createClient } from 'npm:@supabase/supabase-js@2.45.4';

const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info' };
const out = (status: number, body: Record<string, unknown>) => new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return out(405, { error: 'METHOD' });
  const auth = req.headers.get('Authorization') || '';
  const url = Deno.env.get('SUPABASE_URL')!;
  const user = createClient(url, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: auth } }, auth: { persistSession: false } });

  const gate = await user.rpc('bp_vault_accounts');
  if (gate.error) return out(403, { error: /LOCKED/.test(gate.error.message) ? 'LOCKED' : 'FORBIDDEN' });
  const me = await user.auth.getUser(auth.replace(/^Bearer\s+/i, ''));
  if (me.error || !me.data.user) return out(403, { error: 'FORBIDDEN' });

  let email = '', password = '', vault = '';
  try { const b = await req.json(); email = String(b.email || '').trim().toLowerCase(); password = String(b.password || ''); vault = String(b.vault || ''); } catch { return out(400, { error: 'BAD_BODY' }); }
  if (!email) return out(400, { error: 'BAD_BODY' });
  if (password.length < 8 || password.length > 72) return out(400, { error: 'LENGTH' });

  // كلمة سر الخزنة لازمة: بيها بتتشفّر النسخة اللي المالك يقدر يعرضها
  const chk = await user.rpc('bp_vault_check', { p_pass: vault });
  if (chk.error || !chk.data?.ok) return out(400, { error: chk.data?.reason === 'locked' ? 'VAULT_LOCKOUT' : 'VAULT' });

  const admin = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
  let target = '';
  for (let page = 1; page <= 20 && !target; page++) {
    const r = await admin.auth.admin.listUsers({ page, perPage: 200 });
    if (r.error) return out(500, { error: 'LIST_FAILED' });
    target = r.data.users.find((u) => (u.email || '').toLowerCase() === email)?.id || '';
    if (r.data.users.length < 200) break;
  }
  if (!target) return out(404, { error: 'NOT_FOUND' });
  // حساب المالك نفسه ما يتغيّرش من هنا
  if (target === me.data.user.id) return out(400, { error: 'SELF' });

  const up = await admin.auth.admin.updateUserById(target, { password });
  if (up.error) return out(400, { error: 'UPDATE_FAILED', detail: up.error.message });
  console.log('vault-admin: password changed for user', target);
  const note = await user.rpc('bp_vault_pw_note', { p_email: email, p_password: password, p_vault: vault });
  return out(200, { ok: true, saved: !note.error && !!note.data?.ok });
});
