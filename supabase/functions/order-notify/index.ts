// order-notify: push al telefono dello staff per ogni nuovo ordine (trigger notify_new_order).
import webpush from "npm:web-push@3.6.7";
import { createClient } from "npm:@supabase/supabase-js@2";

const env = (k: string) => (Deno.env.get(k) || "").trim();
webpush.setVapidDetails(env("VAPID_SUBJECT"), env("VAPID_PUBLIC_KEY"), env("VAPID_PRIVATE_KEY"));
const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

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
  const o = await req.json();
  const euro = o.total != null ? " · € " + Number(o.total).toFixed(2) : "";
  const payload = JSON.stringify({
    title: o.online_pending ? "🌐 Ordine online da confermare" : "🍕 Nuovo ordine #" + o.id,
    body: [o.order_type, o.customer_name].filter(Boolean).join(" · ") + euro,
    tag: "ordine-" + o.id,
  });
  const { data: subs } = await sb.from("push_subscriptions").select("*");
  let sent = 0;
  await Promise.all((subs || []).map(async (s) => {
    try {
      await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload);
      sent++;
    } catch (e) {
      const code = (e as { statusCode?: number }).statusCode;
      if (code === 404 || code === 410) await sb.from("push_subscriptions").delete().eq("id", s.id);
    }
  }));
  return new Response(JSON.stringify({ sent }), { headers: { "Content-Type": "application/json" } });
});
