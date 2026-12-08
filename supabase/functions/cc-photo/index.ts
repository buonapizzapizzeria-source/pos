// cc-photo: foto allegata dal cliente al reclamo fatto dalla pagina di tracking (b38.121).
// Una sola foto per reclamo, max 200 KB, solo con il token dell'ordine. Nessuna lettura dei dati.
import { createClient } from "npm:@supabase/supabase-js@2";

const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const out = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } });
const BUCKET = "reclami-photos";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return out({ ok: false }, 405);
  if (Number(req.headers.get("content-length") || 0) > 300_000) return out({ ok: false, error: "BIG" }, 413);
  try {
    const { ping, token, reason, image } = await req.json();
    if (ping) return out({ ok: true });
    if (typeof token !== "string" || token.length < 12 || typeof reason !== "string" || typeof image !== "string" || image.length > 280_000) {
      return out({ ok: false, error: "BAD_INPUT" }, 400);
    }
    const m = image.match(/^data:image\/(webp|jpeg);base64,([A-Za-z0-9+/=]+)$/);
    if (!m) return out({ ok: false, error: "BAD_IMAGE" }, 400);
    const bytes = Uint8Array.from(atob(m[2]), (c) => c.charCodeAt(0));
    const tag = (a: number, b: number) => String.fromCharCode(...bytes.slice(a, b));
    const isWebp = m[1] === "webp" && tag(0, 4) === "RIFF" && tag(8, 12) === "WEBP";
    const isJpeg = m[1] === "jpeg" && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
    if ((!isWebp && !isJpeg) || bytes.length > 204_800) return out({ ok: false, error: "BAD_IMAGE" }, 400);

    const { data: o } = await sb.from("orders").select("id").eq("track_token", token).maybeSingle();
    if (!o) return out({ ok: false, error: "BAD_TOKEN" }, 404);
    const { data: r } = await sb.from("complaint_reasons").select("id").eq("code", reason).maybeSingle();
    if (!r) return out({ ok: false, error: "BAD_REASON" }, 404);
    const { data: c } = await sb.from("customer_complaints").select("id")
      .eq("order_id", o.id).eq("reason_id", r.id).neq("status", "rejected_abuse").is("photo_url", null)
      .gte("created_at", new Date(Date.now() - 3 * 86_400_000).toISOString())
      .limit(1).maybeSingle();
    if (!c) return out({ ok: false, error: "NO_COMPLAINT" }, 409);

    const path = `c/${Date.now().toString(36)}-${crypto.randomUUID().slice(0, 13)}.${isWebp ? "webp" : "jpg"}`;
    const up = await sb.storage.from(BUCKET).upload(path, bytes, { contentType: `image/${m[1]}`, upsert: false });
    if (up.error) throw up.error;
    const done = await sb.from("customer_complaints").update({ photo_url: path }).eq("id", c.id).is("photo_url", null).select("id");
    if (done.error || !done.data?.length) {
      await sb.storage.from(BUCKET).remove([path]);
      return out({ ok: false, error: "NOT_SAVED" }, 409);
    }
    return out({ ok: true });
  } catch (e) {
    console.log("cc-photo", String(e));
    return out({ ok: false, error: "ERROR" }, 500);
  }
});
