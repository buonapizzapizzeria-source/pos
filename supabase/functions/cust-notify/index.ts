// cust-notify: avvisa il telefono del cliente quando il suo ordine in sala è Pronto (sql/sala_06_push.sql).
import webpush from "npm:web-push@3.6.7";
import { createClient } from "npm:@supabase/supabase-js@2";

const env = (k: string) => (Deno.env.get(k) || "").trim();
webpush.setVapidDetails(env("VAPID_SUBJECT"), env("VAPID_PUBLIC_KEY"), env("VAPID_PRIVATE_KEY"));
const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

declare const EdgeRuntime: { waitUntil(p: Promise<unknown>): void };
const TIMES = 4, GAP = 3000; // come uno squillo: 4 avvisi di seguito
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function ring(id: number) {
  let call: number | null = null;
  for (let i = 0; i < TIMES; i++) {
    const { data: o } = await sb.from("orders").select("id,status,call_no,call_count,table_no,track_token,notes").eq("id", id).maybeSingle();
    if (!o || o.status !== "Pronto") return; // ritirato: basta
    if (call === null) call = o.call_count;
    else if (o.call_count !== call) return; // c'è un «Richiama» più nuovo, squilla quello
    const num = o.call_no || (String(o.notes || "").match(/\[SALA ([A-Z]\d+)\]/) || [])[1] || "";
    const payload = JSON.stringify({
      title: "🔔 È PRONTO! " + (o.table_no ? "Tavolo " + o.table_no : "Numero " + num),
      body: o.table_no ? "Sta arrivando al tuo tavolo" : "Vieni a ritirarlo al banco",
      t: o.track_token,
      c: call,
    });
    const { data: subs } = await sb.from("bp_cust_push").select("*").eq("order_id", o.id);
    if (!subs || !subs.length) return;
    await Promise.all(subs.map(async (s) => {
      try {
        await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload, { TTL: 120, urgency: "high" });
      } catch (e) {
        const code = (e as { statusCode?: number }).statusCode;
        console.log("push error", code);
        if (code === 404 || code === 410) await sb.from("bp_cust_push").delete().eq("order_id", o.id).eq("endpoint", s.endpoint);
      }
    }));
    if (i < TIMES - 1) await wait(GAP);
  }
}

// Il segreto sta in bp_hooks (webhook_secret). WEBHOOK_SECRET (env) vale solo durante il passaggio.
async function okSecret(h: string | null) {
  if (!h) return false;
  const { data } = await sb.from("bp_hooks").select("value").eq("key", "webhook_secret").maybeSingle();
  if (data?.value && h === data.value) return true;
  const old = env("WEBHOOK_SECRET");
  return !!old && h === old;
}

Deno.serve(async (req) => {
  if (!(await okSecret(req.headers.get("x-webhook-secret")))) {
    return new Response("unauthorized", { status: 401 });
  }
  const { id } = await req.json();
  EdgeRuntime.waitUntil(ring(Number(id)).catch((e) => console.log("ring error", String(e))));
  return new Response(JSON.stringify({ ok: true }), { headers: { "Content-Type": "application/json" } });
});
