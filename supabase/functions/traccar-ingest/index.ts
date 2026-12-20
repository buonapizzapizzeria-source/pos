// Supabase Edge Function: traccar-ingest
// Riceve le posizioni da Traccar Client e le scrive in public.driver_locations
// (stessa tabella usata dal pulsante "Condividi posizione" del POS).
//
// Secrets da impostare (Edge Functions -> Secrets):
//   TRACCAR_SECRET  = stringa lunga casuale (finisce nell'URL)
//   DRIVER_EMAILS   = email dei fattorini separate da virgola (minuscole)
// SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY sono gia' disponibili in automatico.
//
// Deploy SENZA verifica JWT (Traccar non invia l'header Authorization).

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SECRET = Deno.env.get("TRACCAR_SECRET") ?? "";
const ALLOWED = (Deno.env.get("DRIVER_EMAILS") ?? "")
  .split(",")
    .map((s) => s.trim().toLowerCase())
      .filter(Boolean);

      const sb = createClient(
        Deno.env.get("SUPABASE_URL")!,
          Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
          );

          const KNOTS_TO_MS = 0.514444;

          function num(v: unknown): number | null {
            if (v === undefined || v === null || v === "") return null;
              const n = Number(v);
                return Number.isFinite(n) ? n : null;
                }

                // Appiattisce query string + body (form o JSON, anche formato annidato "location.coords")
                async function readParams(req: Request): Promise<Record<string, string>> {
                  const p: Record<string, string> = {};
                    new URL(req.url).searchParams.forEach((v, k) => (p[k.toLowerCase()] = v));

                      if (req.method === "POST") {
                          const raw = await req.text().catch(() => "");
                              if (raw) {
                                    try {
                                            const j = JSON.parse(raw);
                                                    const flat = (o: any, prefix = "") => {
                                                              for (const k in o) {
                                                                          const val = o[k];
                                                                                      if (val && typeof val === "object") flat(val, prefix + k + ".");
                                                                                                  else p[(prefix + k).toLowerCase()] = String(val);
                                                                                                            }
                                                                                                                    };
                                                                                                                            flat(j);
                                                                                                                                    // formato annidato: location.coords.latitude ecc.
                                                                                                                                            p.lat ??= p["location.coords.latitude"];
                                                                                                                                                    p.lon ??= p["location.coords.longitude"];
                                                                                                                                                            p.speed ??= p["location.coords.speed"];
                                                                                                                                                                    p.bearing ??= p["location.coords.heading"];
                                                                                                                                                                            p.accuracy ??= p["location.coords.accuracy"];
                                                                                                                                                                                    p.timestamp ??= p["location.timestamp"];
                                                                                                                                                                                            p.id ??= p["device_id"];
                                                                                                                                                                                                  } catch {
                                                                                                                                                                                                          new URLSearchParams(raw).forEach((v, k) => (p[k.toLowerCase()] = v));
                                                                                                                                                                                                                }
                                                                                                                                                                                                                    }
                                                                                                                                                                                                                      }
                                                                                                                                                                                                                        return p;
                                                                                                                                                                                                                        }

                                                                                                                                                                                                                        function parseTs(v: string | undefined): number | null {
                                                                                                                                                                                                                          if (!v) return null;
                                                                                                                                                                                                                            const n = Number(v);
                                                                                                                                                                                                                              if (Number.isFinite(n)) return n < 1e12 ? n * 1000 : n; // secondi o millisecondi
                                                                                                                                                                                                                                const d = Date.parse(v);
                                                                                                                                                                                                                                  return Number.isFinite(d) ? d : null;
                                                                                                                                                                                                                                  }

                                                                                                                                                                                                                                  Deno.serve(async (req) => {
                                                                                                                                                                                                                                    // Il segreto e' l'ultimo segmento del percorso: /traccar-ingest/<SECRET>
                                                                                                                                                                                                                                      const last = new URL(req.url).pathname.split("/").filter(Boolean).pop() ?? "";
                                                                                                                                                                                                                                        if (!SECRET || last !== SECRET) return new Response("forbidden", { status: 403 });

                                                                                                                                                                                                                                          const p = await readParams(req);

                                                                                                                                                                                                                                            const email = (p.id ?? p.deviceid ?? "").trim().toLowerCase();
                                                                                                                                                                                                                                              if (!email || !ALLOWED.includes(email)) {
                                                                                                                                                                                                                                                  return new Response("unknown device", { status: 403 });
                                                                                                                                                                                                                                                    }

                                                                                                                                                                                                                                                      let lat = num(p.lat);
                                                                                                                                                                                                                                                        let lng = num(p.lon ?? p.lng);
                                                                                                                                                                                                                                                          if ((lat === null || lng === null) && p.location) {
                                                                                                                                                                                                                                                              const [a, b] = p.location.split(",");
                                                                                                                                                                                                                                                                  lat = num(a);
                                                                                                                                                                                                                                                                      lng = num(b);
                                                                                                                                                                                                                                                                        }
                                                                                                                                                                                                                                                                          if (lat === null || lng === null || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
                                                                                                                                                                                                                                                                              return new Response("bad position", { status: 400 });
                                                                                                                                                                                                                                                                                }

                                                                                                                                                                                                                                                                                  // Posizioni vecchie (buffer offline) non devono sovrascrivere quella attuale
                                                                                                                                                                                                                                                                                    const ts = parseTs(p.timestamp);
                                                                                                                                                                                                                                                                                      if (ts !== null && Date.now() - ts > 120000) {
                                                                                                                                                                                                                                                                                          return new Response("ok (old, skipped)", { status: 200 });
                                                                                                                                                                                                                                                                                            }

                                                                                                                                                                                                                                                                                              const speedKnots = num(p.speed);
                                                                                                                                                                                                                                                                                                const row = {
                                                                                                                                                                                                                                                                                                    email,
                                                                                                                                                                                                                                                                                                        lat,
                                                                                                                                                                                                                                                                                                            lng,
                                                                                                                                                                                                                                                                                                                accuracy: num(p.accuracy),
                                                                                                                                                                                                                                                                                                                    heading: num(p.bearing ?? p.heading),
                                                                                                                                                                                                                                                                                                                        speed: speedKnots === null ? null : speedKnots * KNOTS_TO_MS, // m/s come il POS
                                                                                                                                                                                                                                                                                                                            active: true,
                                                                                                                                                                                                                                                                                                                                updated_at: new Date().toISOString(),
                                                                                                                                                                                                                                                                                                                                  };

                                                                                                                                                                                                                                                                                                                                    const { error } = await sb.from("driver_locations").upsert(row, { onConflict: "email" });
                                                                                                                                                                                                                                                                                                                                      if (error) return new Response("db error: " + error.message, { status: 500 });

                                                                                                                                                                                                                                                                                                                                        return new Response("ok", { status: 200 });
                                                                                                                                                                                                                                                                                                                                        });
                                                                                                                                                                                                                                                                                                                                        