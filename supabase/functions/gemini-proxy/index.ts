// supabase/functions/gemini-proxy/index.ts
// Secret richiesto: GEMINI_API_KEY. La chiave resta sul server.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const MAX_BODY = 12_000_000; // ~12 MB: foto/audio normali, blocca richieste enormi

const cors = {
  'Access-Control-Allow-Origin': 'https://buonapizzapizzeria-source.github.io',
    'Access-Control-Allow-Headers': 'authorization, apikey, content-type',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Vary': 'Origin',
        };
        const json = (b: unknown, status = 200) =>
          new Response(JSON.stringify(b), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

          Deno.serve(async (req) => {
            if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });

              // 0) rifiuta subito richieste troppo grandi
                if (Number(req.headers.get('content-length') ?? 0) > MAX_BODY) {
                    return json({ error: 'richiesta troppo grande' }, 413);
                      }

                        const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, {
                            global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } },
                              });

                                // 1) utente loggato
                                  const { data: { user } } = await sb.auth.getUser();
                                    if (!user) return json({ error: 'non autenticato' }, 401);

                                      // 2) deve essere staff registrato
                                        const { data: role } = await sb.rpc('bp_role');
                                          if (!role) return json({ error: 'non autorizzato' }, 403);

                                            // leggi il corpo con controllo della dimensione reale
                                              const raw = await req.text();
                                                if (raw.length > MAX_BODY) return json({ error: 'richiesta troppo grande' }, 413);
                                                  let payload: any = {};
                                                    try { payload = JSON.parse(raw); } catch { payload = {}; }

                                                      // ping dell'app: verifica che la funzione esista, senza chiamare Gemini
                                                        if (payload && payload.ping) return json({ ok: true });

                                                          // 3) solo modelli Gemini
                                                            const { model, body } = payload;
                                                              if (!/^gemini-[\w.\-]+$/.test(String(model))) return json({ error: 'modello non valido' }, 400);

                                                                const r = await fetch(
                                                                    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
                                                                        {
                                                                              method: 'POST',
                                                                                    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': Deno.env.get('GEMINI_API_KEY')! },
                                                                                          body: JSON.stringify(body),
                                                                                              },
                                                                                                );
                                                                                                  return new Response(await r.text(), { status: r.status, headers: { ...cors, 'Content-Type': 'application/json' } });
                                                                                                  });