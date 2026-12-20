// Buona Pizza · wallet-sync  (Supabase Edge Function, Deno)
// Aggiorna le carte GIÀ salvate in Google Wallet con le fette attuali (PATCH su loyaltyObject).
// La chiama il database (trigger su orders, via pg_net) ogni volta che un ordine cambia stato.
//
// Body: {"phone_key":"3475885867"}  -> aggiorna solo quella carta
//       {"all":true}                -> aggiorna tutte le carte salvate
// Header obbligatorio: x-sync-secret = secret WALLET_SYNC_SECRET
//
// Secrets: GOOGLE_WALLET_SA_JSON e WALLET_ASSET_BASE (gli stessi di wallet-issue), WALLET_SYNC_SECRET (una password lunga a scelta)
// Deploy SENZA verifica JWT:  supabase functions deploy wallet-sync --no-verify-jwt

import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

  const enc = new TextEncoder();
  const b64url = (data: ArrayBuffer | Uint8Array | string): string => {
    const bytes = typeof data === "string" ? enc.encode(data) : new Uint8Array(data as ArrayBuffer);
      let s = "";
        for (const b of bytes) s += String.fromCharCode(b);
          return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
          };

          async function signJwt(claims: Record<string, unknown>, pem: string): Promise<string> {
            const der = Uint8Array.from(
                atob(pem.replace(/-----BEGIN PRIVATE KEY-----|-----END PRIVATE KEY-----|\s+/g, "")),
                    (c) => c.charCodeAt(0),
                      );
                        const key = await crypto.subtle.importKey("pkcs8", der, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]);
                          const head = b64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
                            const body = b64url(JSON.stringify(claims));
                              const sig = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, enc.encode(`${head}.${body}`));
                                return `${head}.${body}.${b64url(sig)}`;
                                }

                                async function googleToken(sa: { client_email: string; private_key: string }): Promise<string> {
                                  const t0 = Math.floor(Date.now() / 1000);
                                    const assertion = await signJwt(
                                        { iss: sa.client_email, scope: "https://www.googleapis.com/auth/wallet_object.issuer",
                                              aud: "https://oauth2.googleapis.com/token", iat: t0, exp: t0 + 3600 },
                                                  sa.private_key,
                                                    );
                                                      const r = await fetch("https://oauth2.googleapis.com/token", {
                                                          method: "POST",
                                                              headers: { "Content-Type": "application/x-www-form-urlencoded" },
                                                                  body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion }),
                                                                    });
                                                                      const tk = await r.json();
                                                                        if (!tk.access_token) throw new Error("oauth " + JSON.stringify(tk));
                                                                          return tk.access_token;
                                                                          }

                                                                          // Stessa logica di wallet-issue, così la carta appare identica.
                                                                          // Il banner cambia con le fette: wallet-hero-0.jpg ... wallet-hero-5.jpg (in WALLET_ASSET_BASE).
                                                                          const tr = (v: string) => ({ defaultValue: { language: "it-IT", value: v } });
                                                                          function walletFields(loy: Record<string, unknown> | null, assets: string) {
                                                                            const pts = Number(loy?.pts) || 5;
                                                                              const valid = !!loy?.valid;
                                                                                const avail = valid ? Number(loy!.avail) || 0 : 0;
                                                                                  const cycle = valid ? Math.min(pts, Number(loy!.cycle) || 0) : 0;
                                                                                    const toNext = valid ? Math.max(0, Number(loy!.to_next) || pts - cycle) : pts;
                                                                                      const fette = `${toNext} ${toNext === 1 ? "fetta" : "fette"}`;
                                                                                        const hero = pts === 5 ? `${assets}/wallet-hero-${cycle}.jpg` : `${assets}/wallet-hero.jpg`;
                                                                                          return {
                                                                                              heroImage: { sourceUri: { uri: hero }, contentDescription: tr(`${cycle} fette su ${pts}`) },
                                                                                                  loyaltyPoints: { label: "Fette", balance: { string: `${cycle}/${pts}` } },
                                                                                                      secondaryLoyaltyPoints: { label: "Regali", balance: { int: avail } },
                                                                                                          textModulesData: [
                                                                                                                avail > 0
                                                                                                                        ? { id: "next", header: avail === 1 ? "Hai un regalo! 🎁" : `Hai ${avail} regali! 🎁`,
                                                                                                                                    body: `Chiedilo alla cassa al prossimo ritiro. E ti mancano solo ${fette} per il prossimo 🍕` }
                                                                                                                                            : { id: "next", header: "Prossimo regalo",
                                                                                                                                                        body: `Ancora ${fette} e la prossima pizza è tua! 🍕` },
                                                                                                                                                              { id: "rule", header: "Come funziona", body: "Le fette si contano sulle pizze ritirate in pizzeria." },
                                                                                                                                                                  ],
                                                                                                                                                                    };
                                                                                                                                                                    }

                                                                                                                                                                    Deno.serve(async (req) => {
                                                                                                                                                                      if (req.method !== "POST") return json({ error: "method" }, 405);
                                                                                                                                                                        const secret = Deno.env.get("WALLET_SYNC_SECRET");
                                                                                                                                                                          if (!secret || req.headers.get("x-sync-secret") !== secret) return json({ error: "forbidden" }, 403);

                                                                                                                                                                            try {
                                                                                                                                                                                const body = await req.json().catch(() => ({}));
                                                                                                                                                                                    const phoneKey = typeof body.phone_key === "string" ? body.phone_key.replace(/\D+/g, "") : "";
                                                                                                                                                                                        const all = body.all === true;
                                                                                                                                                                                            if (!all && phoneKey.length < 8) return json({ error: "phone_key" }, 400);

                                                                                                                                                                                                const saRaw = Deno.env.get("GOOGLE_WALLET_SA_JSON");
                                                                                                                                                                                                    const assets = (Deno.env.get("WALLET_ASSET_BASE") || "").replace(/\/+$/, "");
                                                                                                                                                                                                        if (!saRaw || !assets) return json({ error: "not_configured" }, 503);
                                                                                                                                                                                                            const sa = JSON.parse(saRaw);

                                                                                                                                                                                                                // il programma salva prima l'ordine e poi le righe: aspetta un attimo che ci siano tutte
                                                                                                                                                                                                                    if (!all) await new Promise((r) => setTimeout(r, 2500));

                                                                                                                                                                                                                        const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
                                                                                                                                                                                                                            let q = sb.from("wallet_cards").select("id, phone, phone_key, google_object_id").not("google_object_id", "is", null);
                                                                                                                                                                                                                                if (!all) q = q.eq("phone_key", phoneKey);
                                                                                                                                                                                                                                    const { data: cards, error } = await q;
                                                                                                                                                                                                                                        if (error) throw error;
                                                                                                                                                                                                                                            if (!cards || cards.length === 0) return json({ ok: true, updated: 0, note: "nessuna carta salvata in Wallet" });

                                                                                                                                                                                                                                                const H = { Authorization: `Bearer ${await googleToken(sa)}`, "Content-Type": "application/json" };
                                                                                                                                                                                                                                                    const base = "https://walletobjects.googleapis.com/walletobjects/v1/loyaltyObject/";
                                                                                                                                                                                                                                                        const results: unknown[] = [];

                                                                                                                                                                                                                                                            for (const c of cards) {
                                                                                                                                                                                                                                                                  const { data: loy } = await sb.rpc("get_loyalty_status", { p_phone: c.phone });
                                                                                                                                                                                                                                                                        const r = await fetch(base + encodeURIComponent(c.google_object_id), {
                                                                                                                                                                                                                                                                                method: "PATCH", headers: H, body: JSON.stringify(walletFields(loy, assets)),
                                                                                                                                                                                                                                                                                      });
                                                                                                                                                                                                                                                                                            // 404 = il cliente ha generato il link ma non ha mai premuto «Salva»: niente da aggiornare
                                                                                                                                                                                                                                                                                                  results.push({ phone_key: c.phone_key, status: r.status, err: r.ok ? undefined : await r.text().catch(() => "") });
                                                                                                                                                                                                                                                                                                      }
                                                                                                                                                                                                                                                                                                          return json({ ok: true, updated: results.filter((x: any) => x.status === 200).length, results });
                                                                                                                                                                                                                                                                                                            } catch (e) {
                                                                                                                                                                                                                                                                                                                console.error("[wallet-sync]", e);
                                                                                                                                                                                                                                                                                                                    return json({ error: String(e) }, 500);
                                                                                                                                                                                                                                                                                                                      }
                                                                                                                                                                                                                                                                                                                      });
                                                                                                                                                                                                                                                                                                                      