// security-notify: avvisi di sicurezza solo al telefono del titolare (trigger bp_private.sec_*). sql/security_01.sql
import webpush from "npm:web-push@3.6.7";
import { createClient } from "npm:@supabase/supabase-js@2";

const env = (k: string) => (Deno.env.get(k) || "").trim();
webpush.setVapidDetails(env("VAPID_SUBJECT"), env("VAPID_PUBLIC_KEY"), env("VAPID_PRIVATE_KEY"));
const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

async function okSecret(h: string | null) {
  if (!h) return false;
  const { data } = await sb.from("bp_hooks").select("value").eq("key", "webhook_secret").maybeSingle();
  return !!data?.value && h === data.value;
}

Deno.serve(async (req) => {
  if (!(await okSecret(req.headers.get("x-webhook-secret")))) return new Response("unauthorized", { status: 401 });
  const { title, body, tag, subs } = await req.json();
  const payload = JSON.stringify({ title, body, tag });
  let sent = 0;
  await Promise.all((subs || []).map(async (s: { endpoint: string; p256dh: string; auth: string }) => {
    try {
      await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload, { urgency: "high" });
      sent++;
    } catch (e) {
      console.log("push error", (e as { statusCode?: number }).statusCode);
    }
  }));
  return new Response(JSON.stringify({ sent }), { headers: { "Content-Type": "application/json" } });
});
