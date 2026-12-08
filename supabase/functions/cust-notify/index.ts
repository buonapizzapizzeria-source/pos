// cust-notify: avvisa il telefono del cliente quando il suo ordine in sala è Pronto (sql/sala_06_push.sql).
import webpush from "npm:web-push@3.6.7";
import { createClient } from "npm:@supabase/supabase-js@2";

const env = (k: string) => (Deno.env.get(k) || "").trim();
webpush.setVapidDetails(env("VAPID_SUBJECT"), env("VAPID_PUBLIC_KEY"), env("VAPID_PRIVATE_KEY"));
const WEBHOOK_SECRET = env("WEBHOOK_SECRET");
const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

Deno.serve(async (req) => {
  if (!WEBHOOK_SECRET || req.headers.get("x-webhook-secret") !== WEBHOOK_SECRET) {
    return new Response("unauthorized", { status: 401 });
  }
  const { id } = await req.json();
  const { data: o } = await sb.from("orders").select("id,status,call_no,table_no,track_token,notes").eq("id", id).maybeSingle();
  if (!o || o.status !== "Pronto") return new Response(JSON.stringify({ sent: 0 }));
  const num = o.call_no || (String(o.notes || "").match(/\[SALA ([A-Z]\d+)\]/) || [])[1] || "";
  const payload = JSON.stringify({
    title: "🔔 È PRONTO! " + (o.table_no ? "Tavolo " + o.table_no : "Numero " + num),
    body: o.table_no ? "Sta arrivando al tuo tavolo" : "Vieni a ritirarlo al banco",
    t: o.track_token,
  });
  const { data: subs } = await sb.from("bp_cust_push").select("*").eq("order_id", o.id);
  let sent = 0, failed = 0;
  await Promise.all((subs || []).map(async (s) => {
    try {
      await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload, { TTL: 900, urgency: "high" });
      sent++;
    } catch (e) {
      failed++;
      const code = (e as { statusCode?: number }).statusCode;
      console.log("push error", code);
      if (code === 404 || code === 410) await sb.from("bp_cust_push").delete().eq("order_id", o.id).eq("endpoint", s.endpoint);
    }
  }));
  return new Response(JSON.stringify({ sent, failed }), { headers: { "Content-Type": "application/json" } });
});
