// Supabase Edge Function «tts-eg»: voce egiziana (Azure) + nomi italiani con voce italiana.
// Secrets richiesti: AZURE_SPEECH_KEY, AZURE_SPEECH_REGION (es. westeurope)
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      };
      const STAFF = ["manager", "cashier", "kitchen", "pizzaiolo", "driver"];
      const VOICES: Record<string, string> = {
        "ar-EG-ShakirNeural": "it-IT-DiegoNeural",
          "ar-EG-SalmaNeural": "it-IT-ElsaNeural",
          };

          function fail(status: number, error: string) {
            return new Response(JSON.stringify({ error }), { status, headers: { ...cors, "Content-Type": "application/json" } });
            }
            function xml(s: string) {
              return s.replace(/[<>&'"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" }[c]!));
              }

              Deno.serve(async (req) => {
                if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
                  if (req.method !== "POST") return fail(405, "Solo POST");

                    // solo personale che ha fatto login
                      const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
                          global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
                            });
                              const { data: role, error } = await sb.rpc("bp_role");
                                if (error || !STAFF.includes(String(role))) return fail(403, "Accesso negato");

                                  const key = Deno.env.get("AZURE_SPEECH_KEY");
                                    const region = Deno.env.get("AZURE_SPEECH_REGION");
                                      if (!key || !region) return fail(500, "Mancano AZURE_SPEECH_KEY / AZURE_SPEECH_REGION");

                                        let body: { segs?: { l?: string; t?: string }[]; voice?: string; rate?: number };
                                          try { body = await req.json(); } catch { return fail(400, "JSON non valido"); }

                                            const ar = VOICES[body.voice ?? ""] ? body.voice! : "ar-EG-ShakirNeural";
                                              const it = VOICES[ar];
                                                const segs = (Array.isArray(body.segs) ? body.segs : [])
                                                    .map((s) => ({ l: s?.l === "ar" ? "ar" : "it", t: String(s?.t ?? "").trim() }))
                                                        .filter((s) => s.t);
                                                          const chars = segs.reduce((n, s) => n + s.t.length, 0);
                                                            if (!segs.length || segs.length > 40 || chars > 1500) return fail(400, "Testo vuoto o troppo lungo");

                                                              const pct = Math.round((Math.min(1.3, Math.max(0.6, Number(body.rate) || 1)) - 1) * 100);
                                                                const rate = (pct >= 0 ? "+" : "") + pct + "%";
                                                                  const ssml =
                                                                      "<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xmlns:mstts='https://www.w3.org/2001/mstts' xml:lang='ar-EG'>" +
                                                                          segs.map((s) =>
                                                                                `<voice name='${s.l === "ar" ? ar : it}'>` +
                                                                                      "<mstts:silence type='Leading-exact' value='0ms'/><mstts:silence type='Tailing-exact' value='90ms'/>" +
                                                                                            `<prosody rate='${rate}'>${xml(s.t)}</prosody></voice>`
                                                                                                ).join("") +
                                                                                                    "</speak>";

                                                                                                      const r = await fetch(`https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`, {
                                                                                                          method: "POST",
                                                                                                              headers: {
                                                                                                                    "Ocp-Apim-Subscription-Key": key,
                                                                                                                          "Content-Type": "application/ssml+xml",
                                                                                                                                "X-Microsoft-OutputFormat": "audio-24khz-96kbitrate-mono-mp3",
                                                                                                                                      "User-Agent": "BuonaPizzaPOS",
                                                                                                                                          },
                                                                                                                                              body: ssml,
                                                                                                                                                });
                                                                                                                                                  if (!r.ok) return fail(502, `Azure ${r.status}`);
                                                                                                                                                    return new Response(r.body, { headers: { ...cors, "Content-Type": "audio/mpeg", "Cache-Control": "no-store" } });
                                                                                                                                                    });
                                                                                                                                                    