import webpush from "npm:web-push@3.6.7";
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

/* shift-notify: يبعت Web Push لأجهزة «اللي شغالين النهاردة» بس (push_subscriptions.on_shift = true)
   ما عدا جهاز اللي عمل الحدث. للموظفين المسجّلين بس (bp_is_staff). */
const env = (k: string) => (Deno.env.get(k) || "").trim();
webpush.setVapidDetails(env("VAPID_SUBJECT"), env("VAPID_PUBLIC_KEY"), env("VAPID_PRIVATE_KEY"));
const URL_ = Deno.env.get("SUPABASE_URL")!;
const admin = createClient(URL_, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...CORS, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
  if (req.method !== "POST") return json({ error: "method" }, 405);
  const auth = req.headers.get("Authorization") || "";
  const caller = createClient(URL_, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: auth } } });
  const { data: isStaff, error: se } = await caller.rpc("bp_is_staff");
  if (se || isStaff !== true) return json({ error: "forbidden" }, 403);
  let b: any = {};
  try { b = await req.json(); } catch { return json({ error: "bad json" }, 400); }
  const title = String(b.title || "").slice(0, 100);
  const body = String(b.body || "").slice(0, 200);
  if (!title) return json({ error: "no title" }, 400);
  const except = String(b.except_endpoint || "");
  const payload = JSON.stringify({ title, body, tag: String(b.tag || "shift").slice(0, 60) });
  const { data: subs } = await admin.from("push_subscriptions").select("id,endpoint,p256dh,auth").eq("on_shift", true);
  let sent = 0, total = 0;
  await Promise.all((subs || []).filter((s: any) => s.endpoint !== except).map(async (s: any) => {
    total++;
    try {
      await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload);
      sent++;
    } catch (e: any) {
      if (e.statusCode === 404 || e.statusCode === 410) await admin.from("push_subscriptions").delete().eq("id", s.id);
    }
  }));
  return json({ sent, total });
});
