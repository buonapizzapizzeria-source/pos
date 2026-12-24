// call-draft: riceve la registrazione di una chiamata da MacroDroid, la trascrive con Gemini e salva una BOZZA d'ordine.
// Auth: header x-call-secret (stesso segreto di incoming_calls, in bp_hooks). Secret richiesto: GEMINI_API_KEY.
// v4: x-file-name opzionale. v5: analisi in background (202), timeout per modello, rielaborazione con x-redo-id.
// v6: prompt piu' rigoroso (conta ogni articolo, quantita' ripetute, controlli incrociati) + controlli lato server sulla confidenza. supabase-js fissato a 2.45.4.
// v7: durante l'analisi status='new' con draft NULL (il vincolo call_drafts_status_check non ammette 'processing'); l'app nasconde le bozze senza draft.
// v12: call_cfg (bp36_data) من إعدادات المدير: 'backup' = موديل واحد والتاني احتياطي؛ غير كده موديلين مع بعض.
// v11: «حلّل تاني» dal POS (JWT del titolare/manager, CORS) oltre al segreto del telefono; 5o modello di riserva.
// v10: due modelli subito in parallelo; regola piu' severa per i "senza".
// v9: velocita' (thinking 'low', modelli in parallelo dopo 12s, pulizia in background), 409 sui doppioni, registro call_review, note call_hints.
// v8: numero di telefono affidabile. Prima era "l'ultima chiamata degli ultimi 40 minuti": con due chiamate ravvicinate la prima bozza prendeva il numero della seconda.
//     Ora: (1) numero nel nome file Samsung (Registrazione_chiamata__<num>_aammgg_hhmmss); (2) senza nome file: inizio chiamata = adesso - durata audio (atomo mvhd),
//     poi la chiamata 'answered' piu' vicina in incoming_calls; (3) vecchia logica solo come ultima spiaggia.
// v20: pizza meta' e meta' in "gusti" (mai una pizza mista o due righe), note di cottura/taglio/quantita' nel "note" del prodotto, notes = solo consegna. Rollback = v19.
// v18: banco: frasi brevi con articoli = ordine; trascrizione senza lettere (silenzio) = non ordine. Rollback = v17 (live17.ts).
// v17: il nome file banco-* viene timbrato dal server con -u<8 car. dell'id utente (la RLS mostra a ognuno solo le proprie registrazioni) e la bozza porta src {email, device}.
// v15: registrazione «al banco» (x-counter:1, file banco-*) da staff loggato. v16: banco con numero/tavolo/pagamento, chiave Gemini del dispositivo (x-gemini-key), cassiere puo' rianalizzare bozze del banco.
import { createClient } from 'npm:@supabase/supabase-js@2.45.4';

const MAX_BYTES = 15_000_000;
const PER_HOUR = 40;
const KEEP_DAYS = 7;
const MODEL_TIMEOUT_MS = 45_000;
const HEDGE_MS = 12_000; // v9: se il modello non risponde entro 12s parte anche il successivo; vince il primo valido
const MODELS = ['gemini-flash-latest', 'gemini-3.5-flash', 'gemini-3.8-flash', 'gemini-flash-lite-latest', 'gemini-3.5-flash-lite'];
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-redo-id, x-counter, x-file-name, x-gemini-key, x-device-id, x-client-info' };
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { 'Content-Type': 'application/json', ...CORS } });

// v17: utente (id + email) dal JWT, verificato da Supabase Auth
async function userInfo(req: Request): Promise<{ id: string; email: string }> {
  const auth = req.headers.get('authorization') ?? '';
  const tok = auth.replace(/^Bearer /, '');
  if (tok.length < 20) return { id: '', email: '' };
  const u = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, { auth: { persistSession: false } });
  const { data, error } = await u.auth.getUser(tok);
  return error ? { id: '', email: '' } : { id: String(data?.user?.id ?? ''), email: String(data?.user?.email ?? '').toLowerCase() };
}

// v11: dal POS si puo' solo rianalizzare, e solo con la sessione di un manager
async function isManager(req: Request): Promise<boolean> {
  const auth = req.headers.get('authorization') ?? '';
  if (!/^Bearer .{20,}/.test(auth)) return false;
  const u = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: auth } }, auth: { persistSession: false } });
  const { data, error } = await u.rpc('bp_is_manager');
  return !error && data === true;
}

// v15: staff (manager/cashier/...) loggato: puo' caricare una registrazione «al banco» (x-counter: 1)
async function isStaff(req: Request): Promise<boolean> {
  const auth = req.headers.get('authorization') ?? '';
  if (!/^Bearer .{20,}/.test(auth)) return false;
  const u = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: auth } }, auth: { persistSession: false } });
  const { data, error } = await u.rpc('bp_is_staff');
  return !error && data === true;
}

function romeOffsetMin(ms: number): number {
  const p = new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Rome', timeZoneName: 'shortOffset' }).formatToParts(new Date(ms)).find((x) => x.type === 'timeZoneName')?.value ?? 'GMT+1';
  const m = p.match(/GMT([+-])(\d+)(?::(\d+))?/);
  return m ? (m[1] === '-' ? -1 : 1) * (Number(m[2]) * 60 + Number(m[3] ?? 0)) : 60;
}
function fileTime(name: string): number | null {
  const m = name.match(/(\d{2})(\d{2})(\d{2})_(\d{2})(\d{2})(\d{2})/);
  if (!m) return null;
  const g = Date.UTC(2000 + +m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6]);
  return g - romeOffsetMin(g) * 60000;
}
// v8: numero dal nome file Samsung: Registrazione_chiamata__390000000000_261215_182316.m4a
function phoneFromName(name: string): string | null {
  const m = name.match(/_(\d{9,15})_\d{6}_\d{6}/);
  return m ? '+' + m[1] : null;
}
const key9 = (p: string | null | undefined) => String(p ?? '').replace(/\D/g, '').slice(-9);
// v8: durata (secondi) dall'atomo mvhd di un file m4a/mp4; null se non si legge
function audioDurSec(u: Uint8Array): number | null {
  try {
    const dv = new DataView(u.buffer, u.byteOffset, u.byteLength);
    for (let i = 4; i < u.length - 32; i++) {
      if (u[i] === 0x6d && u[i + 1] === 0x76 && u[i + 2] === 0x68 && u[i + 3] === 0x64) {
        if (u[i + 4] === 1) { const ts = dv.getUint32(i + 24); const d = Number(dv.getBigUint64(i + 28)); return ts ? d / ts : null; }
        const ts = dv.getUint32(i + 16), d = dv.getUint32(i + 20);
        return ts ? d / ts : null;
      }
    }
  } catch { /* non leggibile */ }
  return null;
}
function mime(name: string, h: string): string {
  if (/^audio\//.test(h)) return h;
  const e = (name.split('.').pop() || '').toLowerCase();
  return ({ m4a: 'audio/mp4', mp4: 'audio/mp4', aac: 'audio/aac', amr: 'audio/amr', mp3: 'audio/mpeg', wav: 'audio/wav', ogg: 'audio/ogg', webm: 'audio/webm', '3gp': 'audio/3gpp' } as Record<string, string>)[e] || 'audio/mp4';
}
function b64(u: Uint8Array): string {
  let s = ''; const c = 0x8000;
  for (let i = 0; i < u.length; i += c) s += String.fromCharCode(...u.subarray(i, i + c));
  return btoa(s);
}
async function sha16(u: Uint8Array): Promise<string> {
  const d = new Uint8Array(await crypto.subtle.digest('SHA-256', u));
  return Array.from(d.slice(0, 8)).map((x) => x.toString(16).padStart(2, '0')).join('');
}

// controlli lato server: unisce righe identiche, abbassa la confidenza se c'e' qualcosa di dubbio
function sanitize(out: any): any {
  const items: any[] = [];
  for (const it of Array.isArray(out.items) ? out.items : []) {
    const name = String(it?.name ?? '').trim(); if (!name) continue;
    const qty = Math.max(1, Math.min(50, Math.round(Number(it.qty) || 1)));
    const key = JSON.stringify([name.toLowerCase(), it.size || 'Normale', [...(it.removed || [])].sort(), [...(it.added || [])].sort(), it.note || '', it.gusti || []]);
    const ex = items.find((x) => x.__k === key);
    if (ex) ex.qty += qty; else items.push({ ...it, name, qty, __k: key });
  }
  items.forEach((x) => delete x.__k);
  out.items = items;
  const unc = Array.isArray(out.uncertain) ? out.uncertain.filter((x: any) => String(x || '').trim()) : [];
  out.uncertain = unc;
  let c = Math.max(0, Math.min(1, Number(out.confidence) || 0));
  if (out.is_order !== false) {
    if (!items.length) c = Math.min(c, 0.3);
    if (unc.length) c = Math.min(c, 0.7);
    if (unc.length >= 3) c = Math.min(c, 0.5);
    if (out.type === 'Consegna' && !String(out.address || '').trim()) { c = Math.min(c, 0.6); unc.push('manca l\'indirizzo'); }
  }
  out.confidence = c;
  return out;
}

async function askModel(model: string, parts: unknown, schema: unknown, signal: AbortSignal, apiKey = ''): Promise<any> {
  // thinkingLevel 'low' riduce l'attesa; se il modello non lo accetta si ripete senza
  for (const think of [true, false]) {
    const cfg: Record<string, unknown> = { responseMimeType: 'application/json', responseSchema: schema, temperature: 0.1 };
    if (think) cfg.thinkingConfig = { thinkingLevel: 'low' };
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, { method: 'POST', signal: AbortSignal.any([signal, AbortSignal.timeout(MODEL_TIMEOUT_MS)]), headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey || (Deno.env.get('GEMINI_API_KEY') ?? '') }, body: JSON.stringify({ contents: [{ parts }], generationConfig: cfg }) });
    const t = await r.text();
    if (think && r.status === 400 && /thinking/i.test(t)) continue;
    if (!r.ok) throw new Error(`${r.status} ${t.replace(/\s+/g, ' ').slice(0, 160)}`);
    const txt = JSON.parse(t)?.candidates?.[0]?.content?.parts?.map((p: any) => p.text ?? '').join('') ?? '';
    if (!txt) throw new Error(`empty ${t.replace(/\s+/g, ' ').slice(0, 160)}`);
    return JSON.parse(txt);
  }
}

// parte dal primo modello; aggiunge il successivo dopo HEDGE_MS di silenzio o subito se uno fallisce
// v14: se TUTTI i modelli rispondono 429/503 (quota o picco di richieste) si riprova l'intero giro dopo una breve attesa (6 s, poi 20 s) invece di salvare subito l'errore
const BUSY_RX = /\b(429|503)\b|RESOURCE_EXHAUSTED|high demand|overloaded/i;
async function firstAnswerRetry(parts: unknown, schema: unknown, backup = false, apiKey = ''): Promise<{ out: any; model: string; errs: string[] }> {
  let all: string[] = [];
  for (const wait of [0, 6000, 20000]) {
    if (wait) await new Promise((r) => setTimeout(r, wait));
    const r = await firstAnswer(parts, schema, backup, apiKey);
    all = all.concat(r.errs);
    if (r.out || !r.errs.length || !r.errs.every((e) => BUSY_RX.test(e))) return { ...r, errs: all };
  }
  return { out: null, model: '', errs: all };
}

function firstAnswer(parts: unknown, schema: unknown, backup = false, apiKey = ''): Promise<{ out: any; model: string; errs: string[] }> {
  return new Promise((resolve) => {
    const errs: string[] = [], stop = new AbortController();
    let next = 0, running = 0, done = false, timer: number | undefined;
    const finish = (out: any, model: string) => { if (done) return; done = true; clearTimeout(timer); stop.abort(); resolve({ out, model, errs }); };
    const launch = () => {
      clearTimeout(timer);
      if (done || next >= MODELS.length) return;
      const model = MODELS[next++]; running++;
      timer = setTimeout(launch, HEDGE_MS);
      askModel(model, parts, schema, stop.signal, apiKey).then((o) => finish(o, model)).catch((e) => {
        running--; if (done) return;
        errs.push(`${model} ${String(e?.message ?? e).slice(0, 180)}`);
        if (next < MODELS.length) launch(); else if (!running) finish(null, '');
      });
    };
    launch(); if (!backup) launch(); // v10: i primi due modelli partono insieme (v12: in 'backup' il secondo solo dopo HEDGE_MS o errore)
  });
}

// pulizia: file e bozze oltre 7 giorni (in background, non rallenta il caricamento)
async function cleanup(sb: any) {
  const cutoff = new Date(Date.now() - KEEP_DAYS * 86400000).toISOString();
  const { data: old } = await sb.from('call_drafts').select('id,file_path').lt('created_at', cutoff).limit(200);
  if (old?.length) {
    const paths = old.map((o: any) => o.file_path).filter(Boolean) as string[];
    if (paths.length) await sb.storage.from('call-recordings').remove(paths);
    await sb.from('call_drafts').delete().in('id', old.map((o: any) => o.id));
  }
}

// registro di revisione (tabella call_review): se la tabella non esiste l'errore viene ignorato
async function logReview(sb: any, row: Record<string, unknown>) {
  try { await sb.from('call_review').upsert(row, { onConflict: 'draft_id' }); } catch { /* il registro non deve mai fermare la bozza */ }
}

async function analyze(sb: any, id: number, buf: Uint8Array, mt: string, apiKey = '', src: any = null) {
  const t0 = Date.now();
  try {
    const { data: menu } = await sb.from('menu').select('name,category').eq('active', true).limit(400);
    const menuTxt = (menu ?? []).map((m: any) => `${m.name} [${m.category ?? ''}]`).join('; ');
    const prompt = `Sei l'assistente di una pizzeria italiana (pizza, kebab, panini, piadine, fritti, bibite). Ascolta la registrazione INTERA di una telefonata (puo' durare piu' di un minuto, con ripetizioni e correzioni) e ricava una BOZZA d'ordine. Il cliente parla italiano (a volte con accento straniero). Usa SOLO nomi del menu quando possibile.\nMENU: ${menuTxt}\n\nREGOLE:\n1) Prima trascrivi tutto in "transcript" (completo, fino alla fine della chiamata).\n2) Poi elenca OGNI articolo ordinato, senza saltarne nessuno: pizze, panini, fritti, bibite, acqua. Se il cliente ripete lo stesso articolo (es. "due Quattro Stagioni" oppure lo dice due volte di seguito) metti UNA riga con la quantita' giusta (qty). Se l'operatore ripete l'ordine per conferma, NON contare due volte: conta quello che il cliente vuole alla fine.\n3) Aggiunte ("con", "piu'") in "added" (es. patate fritte, acciughe), cose tolte ("senza") in "removed". Cerca nella trascrizione OGNI "senza"/"no" e ogni risposta a domande come "completo?" o "cipolla, piccante?": l'ingrediente rifiutato DEVE stare in "removed" dell'articolo giusto, anche se e' detto dopo. Se un articolo ha un extra che e' anche un prodotto (es. pizza con patate fritte), mettilo comunque nell'articolo come "added".\n3b) PIZZA META' E META' (REGOLA CRITICA): "meta' X e meta' Y", "mezza X mezza Y", "divisa a meta'", "una meta' ... e l'altra ..." = UNA SOLA riga: name = "Pizza meta' meta'", qty = numero di pizze intere, "gusti" = [{name: pizza del menu}, {name: pizza del menu}] con "removed"/"added" detti per QUELLA meta'. MAI due righe, MAI size = Meta', MAI una pizza che contiene i due ingredienti insieme ("meta' patatine e meta' wurstel" NON e' "Wurstel e Patatine": e' gusti Patatosa + Wurstel). "meta' patatine" su una pizza = Patatosa. Per tutte le altre righe lascia gusti vuoto.\n3c) NOTE DEL PRODOTTO: cottura, taglio, quantita' e preparazione vanno nel campo "note" della riga del prodotto a cui si riferiscono, separate da virgola, con queste parole quando possibile: Ben cotta, Poco cotta, Croccante, Tagliata, Non tagliata, Tagliata a meta', A quadretti, Bordo sottile, Doppio impasto, Impasto integrale, Senza glutine, Bianca, Rossa, Poca/Doppia mozzarella, Poco/Doppio pomodoro, Fuori cottura, Poco sale, Salsa a parte, Poca/Doppia carne, Solo carne, Senza salse, Poca/Doppia salsa bianca, Poca/Doppia salsa piccante, Doppio piccante, Poca insalata, Tostato. Se vale per tutte le pizze ("tutte ben cotte") ripetila su ogni pizza. Esempio: "una prosciutto ben cotta, poco pomodoro" => name Prosciutto, note "Ben cotta, Poco pomodoro".\n3d) "notes" (dell'ordine) contiene SOLO cose per la consegna o la cassa (citofono, scala, con quanto paga, chiamare all'arrivo). Non ripetere mai li' i prodotti o le loro modifiche.\n4) Se il cliente dice un numero totale ("tre pizze") e gli articoli elencati non tornano, scrivilo in "uncertain". Se corregge qualcosa, vale l'ultima versione.\n5) "type" = Consegna, Asporto o Tavolo. "time" = orario HH:MM FINALE concordato; se nella chiamata ci sono due orari diversi (es. 15:15 poi 15:00) usa l'ultimo e scrivi il dubbio in "uncertain". "address" = indirizzo se consegna. "customer" = nome solo se detto.\n6) Non inventare. Qualsiasi dubbio (nome articolo poco chiaro, quantita' incerta, orario ambiguo) va in "uncertain" (frase breve in italiano). "size" = Normale o Maxi. Se non e' un ordine metti is_order=false.\n7) "confidence" da 0 a 1: 0.9 o piu' SOLO se ogni articolo, quantita', orario e indirizzo sono chiari e non c'e' nessun dubbio.`;
    const schema = { type: 'OBJECT', properties: { is_order: { type: 'BOOLEAN' }, transcript: { type: 'STRING' }, customer: { type: 'STRING' }, phone: { type: 'STRING' }, table: { type: 'INTEGER' }, address: { type: 'STRING' }, type: { type: 'STRING' }, time: { type: 'STRING' }, payment: { type: 'STRING' }, notes: { type: 'STRING' }, items: { type: 'ARRAY', items: { type: 'OBJECT', properties: { name: { type: 'STRING' }, qty: { type: 'INTEGER' }, size: { type: 'STRING' }, removed: { type: 'ARRAY', items: { type: 'STRING' } }, added: { type: 'ARRAY', items: { type: 'STRING' } }, note: { type: 'STRING' }, gusti: { type: 'ARRAY', items: { type: 'OBJECT', properties: { name: { type: 'STRING' }, removed: { type: 'ARRAY', items: { type: 'STRING' } }, added: { type: 'ARRAY', items: { type: 'STRING' } } }, required: ['name'] } } }, required: ['name', 'qty'] } }, uncertain: { type: 'ARRAY', items: { type: 'STRING' } }, confidence: { type: 'NUMBER' } }, required: ['is_order', 'transcript', 'items', 'confidence'] };
    // frasi approvate dal titolare dopo la revisione (bp_hooks key='call_hints')
    const { data: hints } = await sb.from('bp_hooks').select('value').eq('key', 'call_hints').maybeSingle();
    let counterTxt = '', isCounter = false;
    try {
      const { data: dr } = await sb.from('call_drafts').select('file_name').eq('id', id).maybeSingle();
      if (/^banco-/.test(dr?.file_name ?? '')) { isCounter = true; counterTxt = `\n9) ATTENZIONE: questa NON e' una telefonata ma una conversazione AL BANCONE tra l'operatore (che prende l'ordine) e il cliente presente di persona; piu' voci, rumore di fondo e chiacchiere. Ignora tutto cio' che non e' ordine, tieni conto di ripensamenti e correzioni e ricava l'ordine FINALE.\n10) TIPO: se il cliente dice di mangiare qui (\"mangio qui\", \"mangiamo qui\", \"qui\", \"al tavolo\", \"sul posto\", \"dentro\") type = \"Tavolo\" (se dice un numero di tavolo mettilo in \"table\", altrimenti lascia vuoto); se dice \"da portare via\", \"porto via\", \"asporto\", \"d'asporto\", \"banco\" oppure non dice nulla type = \"Asporto\"; se chiede consegna a domicilio type = \"Consegna\" e riempi address, customer e phone.\n11) \"phone\" = numero di telefono detto a voce, SOLO cifre (compreso il prefisso se detto). Se le cifre non sono chiare o sono incomplete lascia phone vuoto e scrivilo in \"uncertain\". Non inventare mai un numero.\n13) FRASI BREVI: anche una frase corta come \"vorrei una coca\" o \"una margherita\" e' un ordine valido (is_order=true) se nomina almeno un articolo del menu. is_order=false solo se non c'e' nessun articolo.\n14) SILENZIO/RUMORE: se non si sente parlato comprensibile, \"transcript\" deve essere VUOTO (\"\"), is_order=false e items vuoto. Non scrivere mai \"...\", orari o numeri come 00:00 al posto del parlato.\n12) PAGAMENTO: \"payment\" = Contanti o Carta SOLO se il cliente dice come paga adesso. Se dice che paga dopo / alla consegna / piu' tardi lascia payment vuoto.`; }
    } catch { /* ignora */ }
    const extra = counterTxt + (hints?.value ? `\n8) Note della pizzeria (seguile):\n${String(hints.value).slice(0, 2000)}` : '');
    const { data: ccfg } = await sb.from('bp36_data').select('data').eq('key', 'call_cfg').maybeSingle();
    const res = await firstAnswerRetry([{ text: prompt + extra }, { inline_data: { mime_type: mt, data: b64(buf) } }], schema, ccfg?.data?.mode === 'backup', apiKey);
    const metrics = { draft_id: id, model: res.model || null, analyze_ms: Date.now() - t0, bytes: buf.length, dur_sec: audioDurSec(buf), tries: res.errs.join(' | ').slice(0, 800) || null };
    let out = res.out;
    if (!out) {
      await sb.from('call_drafts').update({ status: 'error', error: (res.errs.join(' | ') || 'gemini').slice(0, 1500) }).eq('id', id);
      await logReview(sb, { ...metrics, outcome: 'error' });
      return false;
    }
    out = sanitize(out);
    { // v18: niente trascrizioni fantasma ("...", 00:00 - 00:09) e frasi brevi con articoli = ordine
      const letters = String(out.transcript ?? '').replace(/[^\p{L}]/gu, '');
      if (letters.length < 3) { out.transcript = ''; out.is_order = false; out.items = []; }
      else if (isCounter && out.is_order === false && Array.isArray(out.items) && out.items.length > 0) { out.is_order = true; }
    }
    if (src) out.src = src; // v17: da quale account/dispositivo arriva la bozza del banco
    await logReview(sb, { ...metrics, confidence: out.confidence, draft_items: out.items });
    const upd: Record<string, unknown> = { transcript: String(out.transcript ?? '').slice(0, 6000), draft: out, confidence: out.confidence, error: null, status: out.is_order === false ? 'dismissed' : 'new' };
    if (isCounter) { // v16: numero detto a voce -> bozza (solo se plausibile: 8-13 cifre)
      const dg = String(out.phone ?? '').replace(/\D/g, '');
      if (dg.length >= 8 && dg.length <= 13) upd.phone = dg.length === 10 && dg.startsWith('3') ? '+39' + dg : '+' + dg.replace(/^\+/, '');
    }
    await sb.from('call_drafts').update(upd).eq('id', id);
    return true;
  } catch (e) {
    await sb.from('call_drafts').update({ status: 'error', error: ('crash ' + String(e)).slice(0, 500) }).eq('id', id);
    return false;
  }
}
function bg(p: Promise<unknown>) { try { (globalThis as any).EdgeRuntime.waitUntil(p); } catch { /* senza waitUntil: gira comunque */ } }

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json({ error: 'method' }, 405);
  const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);

  // durante il cambio del segreto valgono sia quello vecchio sia call_secret_next
  const { data: hooks } = await sb.from('bp_hooks').select('key,value').in('key', ['call_secret', 'call_secret_next']);
  const sent = req.headers.get('x-call-secret') ?? '';
  const match = (hooks ?? []).find((h) => h.value.length >= 20 && sent === h.value);
  const phoneOk = !!match;
  if (match && (hooks ?? []).length > 1) {
    await sb.from('bp_hooks').upsert({ key: 'seen_' + (match.key === 'call_secret' ? 'old' : 'new') + ':upload', value: new Date().toISOString() });
  }
  const counter = req.headers.get('x-counter') === '1';
  const redoId = Number(req.headers.get('x-redo-id') ?? 0);
  const mgrOk = !phoneOk && redoId > 0 ? await isManager(req) : false;
  const staffRedo = !phoneOk && !mgrOk && redoId > 0 ? await isStaff(req) : false; // v16: il cassiere puo' rianalizzare solo bozze del banco (controllo sotto)
  if (!phoneOk && !mgrOk && !staffRedo && !(counter && await isStaff(req))) return json({ error: 'unauthorized' }, 401);
  // v16: ogni dispositivo usa la PROPRIA chiave Gemini (x-gemini-key, usata solo per questa richiesta, mai salvata ne' loggata). Il cassiere senza chiave non usa quella del server.
  const userKey = (req.headers.get('x-gemini-key') ?? '').trim().slice(0, 120);
  if (!phoneOk && !mgrOk && !userKey && (counter || staffRedo) && !(await isManager(req))) return json({ error: 'no_key' }, 403);

  // rielaborazione di una bozza gia' salvata (file gia' nello storage)
  const redo = Number(req.headers.get('x-redo-id') ?? 0);
  if (redo) {
    const { data: d } = await sb.from('call_drafts').select('id,file_path,file_name,draft').eq('id', redo).maybeSingle();
    if (!d?.file_path) return json({ error: 'no file' }, 404);
    if (staffRedo && !/^banco-/.test(d.file_name ?? '')) return json({ error: 'unauthorized' }, 401);
    const dl = await sb.storage.from('call-recordings').download(d.file_path);
    if (dl.error || !dl.data) return json({ error: 'download' }, 500);
    const rb = new Uint8Array(await dl.data.arrayBuffer());
    await sb.from('call_drafts').update({ status: 'new', error: null, draft: null, transcript: null, confidence: null }).eq('id', d.id);
    const p = analyze(sb, d.id, rb, mime(d.file_name ?? 'rec.m4a', ''), userKey, d.draft?.src ?? null);
    bg(p);
    if (!(globalThis as any).EdgeRuntime) await p;
    return json({ ok: true, id: d.id, redo: true }, 202);
  }

  if (Number(req.headers.get('content-length') ?? 0) > MAX_BYTES) return json({ error: 'too large' }, 413);
  const buf = new Uint8Array(await req.arrayBuffer());
  const gotAt = Date.now();
  if (buf.length < 2000) return json({ error: 'empty' }, 400);
  if (buf.length > MAX_BYTES) return json({ error: 'too large' }, 413);

  // limite orario
  const { count } = await sb.from('call_drafts').select('id', { count: 'exact', head: true }).gte('created_at', new Date(Date.now() - 3600000).toISOString());
  if ((count ?? 0) >= PER_HOUR) return json({ error: 'rate limit' }, 429);

  let fname = '';
  const rawName = req.headers.get('x-file-name') ?? '';
  try { fname = decodeURIComponent(rawName); } catch { fname = rawName; }
  fname = fname.slice(0, 200);
  let src: any = null;
  if (counter && /^banco-/.test(fname)) {
    const ui = await userInfo(req); const uid = ui.id.replace(/-/g, '').slice(0, 8);
    if (!uid) return json({ error: 'unauthorized' }, 401);
    fname = fname.replace(/(\.[a-z0-9]+)$/i, `-u${uid}$1`);
    const did = (req.headers.get('x-device-id') ?? '').slice(0, 80);
    let dev = '';
    if (did) {
      const { data: dd } = await sb.from('staff_devices').select('name,dev_type,os,browser').eq('device_id', did).eq('email', ui.email).maybeSingle();
      if (dd) dev = String(dd.name || [dd.dev_type, dd.os, dd.browser].filter(Boolean).join(' · ') || '').slice(0, 80);
    }
    src = { email: ui.email, device: dev };
  }
  const hash = await sha16(buf);
  const named = !!fname;
  if (!named) fname = `rec-${hash}.m4a`;
  const ft = fileTime(fname);
  const mt = mime(fname, req.headers.get('content-type') ?? '');

  {
    const { data: dup } = await sb.from('call_drafts').select('id').eq('file_name', fname).limit(1);
    // v9: 409 invece di 200, cosi' la notifica di MacroDroid mostra che il file e' gia' stato caricato
    if (dup?.length) return json({ ok: false, dup: true, id: dup[0].id }, 409);
  }

  // v8: telefono. 1) dal nome file; 2) con nome file+orario: chiamata piu' vicina (dello stesso numero se noto);
  // 3) senza nome file: inizio = arrivo - durata audio -> chiamata 'answered' piu' vicina; 4) ultima spiaggia: vecchia logica
  let phone: string | null = counter ? null : phoneFromName(fname), calledAt: string | null = null;
  const dur = audioDurSec(buf);
  if (counter) { calledAt = new Date(dur && dur > 3 ? gotAt - dur * 1000 : gotAt - 30000).toISOString(); }
  else if (ft) {
    const { data: cs } = await sb.from('incoming_calls').select('phone,called_at,status').in('status', ['answered', 'ringing'])
      .gte('called_at', new Date(ft - 120000).toISOString()).lte('called_at', new Date(ft + 180000).toISOString());
    let best = Infinity;
    for (const c of cs ?? []) {
      if (phone && key9(c.phone) !== key9(phone)) continue;
      const d = Math.abs(new Date(c.called_at).getTime() - ft); if (d < best) { best = d; if (!phone) phone = c.phone; calledAt = c.called_at; }
    }
  } else if (dur && dur > 3) {
    const est = gotAt - dur * 1000 - 10000;
    const { data: cs } = await sb.from('incoming_calls').select('phone,called_at,status,duration_sec').eq('status', 'answered')
      .gte('called_at', new Date(est - 90000).toISOString()).lte('called_at', new Date(est + 60000).toISOString());
    let best = Infinity;
    for (const c of cs ?? []) {
      if (phone && key9(c.phone) !== key9(phone)) continue;
      // le righe senza duration_sec sono l'evento di risposta (inizio chiamata); quelle con duration_sec sono la fine: pesano di piu'
      const d = Math.abs(new Date(c.called_at).getTime() - est) + (c.duration_sec == null ? 0 : 45000);
      if (d < best) { best = d; if (!phone) phone = c.phone; calledAt = c.called_at; }
    }
  }
  if (!counter && !phone && !calledAt) {
    const { data: cs } = await sb.from('incoming_calls').select('phone,called_at,status').in('status', ['answered', 'ringing'])
      .gte('called_at', new Date(Date.now() - 40 * 60000).toISOString()).order('called_at', { ascending: false }).limit(1);
    if (cs?.length) { phone = cs[0].phone; calledAt = cs[0].called_at; }
  }
  if (!counter && !phone) { const m = fname.match(/\+?\d{8,15}/); if (m) phone = m[0]; }
  if (!calledAt) calledAt = ft ? new Date(ft).toISOString() : (dur && dur > 3 ? new Date(gotAt - dur * 1000 - 10000).toISOString() : new Date(Date.now() - 60000).toISOString());

  const path = `${new Date().toISOString().slice(0, 10)}/${crypto.randomUUID()}.${(fname.split('.').pop() || 'm4a').replace(/[^a-z0-9]/gi, '').slice(0, 5)}`;
  const up = await sb.storage.from('call-recordings').upload(path, buf, { contentType: mt });
  const { data: row, error: ie } = await sb.from('call_drafts').insert({ called_at: calledAt, phone, caller_label: named ? fname.replace(/\.[a-z0-9]+$/i, '').slice(0, 120) : null, file_path: up.error ? null : path, file_name: fname, status: 'new' }).select('id').single();
  if (ie || !row) return json({ error: 'db' }, 500);

  const p = analyze(sb, row.id, buf, mt, userKey, src);
  bg(p);
  bg(cleanup(sb));
  if (!(globalThis as any).EdgeRuntime) await p;
  return json({ ok: true, id: row.id, pending: true }, 202);
});
