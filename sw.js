/* Service worker del POS (index.html).
 * v496: b38.209 (bozze chiamata: ogni chiamata e' indipendente).
 * v497: b38.210 (bozze chiamata: pannello mobile, numero dal nome file).
 * v498: b38.211 (bozze chiamata: ripristino anche delle bozze nascoste).
 * v499: b38.212 (pulsanti flottanti: si nascondono sul bordo).
 * v500: b38.213 (voce: «o la coca» = «e una coca»).
 * v501: b38.214 (voce: microfono continuo sperimentale + log tempi).
 * v502: b38.215 (voce: opzioni prova «scrittura più veloce» + «microfono continuo» nel microfono di Nuovo).
 * v503: b38.216 (avviso forte per ordini online).
 * v504: b38.217 (Copia dispositivo: esporta/importa impostazioni).
 * v505: b38.218 (campanello online: sblocco audio + fallback).
 * v506: b38.219 (campanello online piu forte + voce «Ordine online»).
 * v507: b38.220 (controllo cassa: riepilogo + online da confermare; copia dispositivo solo impostazioni).
 * v508: b38.221 (tessera «Versione» dentro Strumenti).
 * v427: b38.140 (Carrello PRO: Ripeti + categorie).
 * v426: b38.139 (Carrello PRO: tutta l'area).
 * v425: b38.138 (Carrello PRO: piede + orizzontale).
 * v424: b38.137 (Carrello PRO: scroll + Vista).
 * v423: b38.136 (Carrello PRO).
 * v422: b38.135 (Strumenti: tessere grandi con nome).
 * v421: b38.134 (recensioni: invio con immagine).
 * v420: b38.133 (Automazioni nuovo look, Indietro chiude la finestra).
 * v419: b38.132 (scheda numero e QR rifatta).
 * v418: b38.131 (campagna recensioni: nuovo look).
 * v417: b38.130 (pagina recensione rifatta).
 * v416: b38.129 (messaggio recensione con scheda).
 * v415: b38.128 (Reclami: n° ordine apre lo Storico).
 * v414: b38.127 (Esauriti: finestra flottante ingredienti).
 * v413: b38.126 (Esauriti: scroll + scelta prodotto/ingrediente).
 * v412: b38.125 (Esauriti: prodotti interi, non solo ingredienti).
 * v411: b38.124 (preset 3 volti nella campagna recensioni).
 * v410: b38.123 (campagna recensioni: nuovo script nel POS).
 * v409: b38.122 (avviso reclami online: 3 giorni).
 * v408: b38.121 (fascia reclamo apribile).
 * v407: b38.120 (allineamento versione).
 * v406: b38.119 (festa in Ordini: lega, slega, riporta).
 * v405: b38.118 (scheda chiusa in Ordini, comandi della festa, barra richiudibile).
 * v404: b38.117 (festa: Chiama/Richiama sempre presente in Ordini).
 * v403: b38.116 (Richiama in fondo alla scheda; segni della festa sempre presenti).
 * v665: b38.378 (lib/ maplibre locale + precache; fix fallback jsdelivr che serviva supabase-js al posto di altre librerie).
 * v664: b38.377 (map3d.js: mappa 3D autisti/tracking).
 * v663: b38.376 (refresh resta sulla stessa tab, shopLat/shopLng, diagnosi mappa vettoriale).
 * v662: b38.375 (fix marker Leaflet a larghezza 0, foto negozio, fallback vettoriale).
 * v661: b38.374 (foto pizzeria sulla mappa).
 * v660: b38.373 (mappa vettoriale + nomi autisti + display senza overflow).
 * v659: b38.372 (mappa autisti/tracking: moto animata + segui + tema sotto la mappa).
 * v658: b38.371 (display.html: pulsante schermo intero + installabile).
 * v657: b38.370 (schermo cliente: personalizzazione estesa + figure animate).
 * v656: b38.369 (display.html: schermo cliente + schermata conferma).
 * v655: b38.368 (allineamento versione: sostituzione gratis nelle metà online).
 * v654: b38.367 (allineamento versione: voce metà e metà online).
 * v653: b38.366 (sostituzione gratis 1:1 degli esauriti nella Pizza a gusti, avviso Decidi corretto).
 * v652: b38.365 (Pizza a gusti: voce nella fetta attiva, riquadri).
 * v651: b38.364 (Pizza a gusti: ricerca unificata).
 * v650: b38.363 (allineamento versione).
 * v649: b38.362 (allineamento versione).
 * v648: b38.361 (allineamento versione).
 * v647: b38.360 (allineamento versione).
 * v646: b38.359 (allineamento versione).
 * v645: b38.358 (allineamento versione).
 * v644: b38.357 (allineamento versione).
 * v643: b38.356 (allineamento versione).
 * v642: b38.355 (allineamento versione).
 * v641: b38.354 (allineamento versione).
 * v640: b38.353 (Pizza a gusti: layout piu' compatto).
 * v639: b38.352 (order.html: formato Baby).
 * v638: b38.351 (order.html: impasto per tutta la pizza a gusti).
 * v637: b38.350 (Baby: scarico magazzino 85% della ricetta Normale).
 * v636: b38.349 (gusti: Integrale / Senza glutine / Senza lattosio).
 * v635: b38.348 (reclamo: ordine rosa forte con pulsazione).
 * v634: b38.347 (rate.html: nota reclamo fino a 800 caratteri).
 * v633: b38.346 (gusti: tocco lungo = Personalizza).
 * v632: b38.345 (📞 registro chiamate al posto di 🗂️).
 * v631: b38.344 (metà pizza: stessa finestra Personalizza).
 * v630: b38.343 (Personalizza: scorrimento unico).
 * v629: b38.342 (In consegna: GPS condiviso in automatico).
 * v628: b38.341 (Pizza Kebab: salse/insalata; chip bibita nel carrello).
 * v627: b38.340 (config/template.config.js: معالج الفرع + حزمة tenant.js).
 * v626: b38.339 (suggerimento bibita/patatine nel carrello; bibita del menu da voce; «e patatine» = riga Patatine Fritte; nuovo modulo 384).
 * v625: b38.338 (telefono senza nome: va nelle note e non in rubrica; nota per articolo anche nella card ordine).
 * v624: b38.337 (voce: bibite coca/coca zero/coca grande al prodotto giusto; «kebab piadina» = Piadina Kebab; nuovo modulo 383).
 * v623: b38.336 (opzioni rapide kebab: Poca/Doppia salsa bianca e piccante + Poca insalata su pizza kebab, panino e piadina).
 * v622: b38.335 (note per articolo: la nota dell'ordine scende sotto l'articolo giusto su comanda e scontrino; nuovo modulo 382).
 * v621: b38.334 (log foto piattaforme: nuovo modulo 381, si accende solo dopo sql/delivery_photo_log_01.sql).
 * v620: b38.333 (bibita del menu diversa da Coca = riga a parte su scontrino, termica, ordini e cucina).
 * v619: b38.332 (menu kebab a voce: il gemello MENÙ si usa con gli ingredienti; bpMenuTwin non piu' sovrascritta).
 * v618: b38.331 (kebab: «Solo carne» tiene carne e base pom/mozz; «salsa di pomodoro» = pom; log voce).
 * v617: b38.330 (voce: acqua senza formato = 0.5L).
 * v616: b38.329 (borsa LTR nel dettaglio ordine; trascinamento touch dei pulsanti laterali).
 * v615: b38.328 (borsa: ordine numeri LTR anche in arabo).
 * v614: b38.327 (giro: foglio Contanti/Carta come auto; pulsanti mobili trascinabili, ancorabili al bordo, anti-sovrapposizione).
 * v613: b38.326 (giro: pulsante icona ✅ Consegnato (piccola, accanto a 🧭 e 📞) con conferma incasso).
 * v612: b38.325 (modalita' auto: intestazione su due righe, tasto X grande sempre visibile).
 * v611: b38.324 (barra chiamata: appare anche per telefoni con solo macro 'answered').
 * v610: b38.323 (modalita' auto: SMS In arrivo con riepilogo e importo, orario e totale piu' grandi).
 * v609: b38.322 (banco: timeout WAV/invio, sblocco pulsante se resta bloccato).
 * v608: b38.321 (cassa: dettaglio fattura anche per le spese vecchie).
 * v607: b38.320 (bozze vecchie: pulsante rianalizza anche per bozze esistenti, stessa bozza).
 * v606: b38.319 (cassa: nota acquisti completa, 600 caratteri).
 * v605: b38.318 (mappa live: movimento continuo, tema chiaro/scuro, finestra 15 min prima dell'orario, sparisce alla chiusura).
 * v604: b38.317 (bozze: permesso 'drafts' dal vault, origine dispositivo/account sulle bozze).
 * v603: b38.316 (pulsante banco piu' grande su tablet; il cassiere vede solo le bozze registrate dal proprio dispositivo).
 * v602: b38.315 (banco: cassiere, telefono/tavolo/pagamento, chiave Gemini del dispositivo, parole mangio qui/porto via).
 * v601: b38.314 (pulsante banco: posizione in alto a sinistra, piu' visibile).
 * v600: b38.313 (modalita' banco: registra la conversazione -> bozza ordine).
 * v599: b38.312 (chiamate: filtro/indirizzo/esauriti/tracking, preset kebab, il solito, voce glutine, foto zucchine+aglio).
 * v598: b38.311 (ripristino bozze chiamate piu' vecchie di 12 h).
 * v597: b38.310 (piastrelle piu grandi).
 * v596: b38.309 (voce + microfono + bozze chiamate + order.html tile).
 * v595: b38.308 (piastrelle personalizza a meta', Extra sopra).
 * v594: b38.307 (carta ordine online leggibile).
 * v593: b38.306 (schermata modifica unificata con foto, order.html incluso).
 * v592: b38.305 (foto Zola).
 * v591: b38.304 (foto 3 pizze).
 * v590: b38.303 (bag sync).
 * v589: b38.302 (alias foto bevande).
 * v588: b38.301 (fix tinta scura tipo ordine).
 * v587: b38.300 (colore per tipo ordine).
 * v586: b38.299 (insalate/salse groups).
 * v585: b38.298 (Gemini post-fix vs product base).
 * v584: b38.297 (Gemini post-process stage).
 * v583: b38.296 (Gemini dough + review select).
 * v582: b38.295 (Zen dough-type split).
 * v581: b38.294 (receipt scan race).
 * v580: b38.293 (receipt camera + gallery).
 * v579: b38.292 (lang toggle).
 * v578: b38.291 (dough last in Zen).
 * v577: b38.290 (Zen z-index fix).
 * v576: b38.289 (Zen cover fix).
 * v575: b38.288 (Zen default + folded tools).
 * v574: b38.287 (Zen button in pz head).
 * v573: b38.286 (urgency banner fold).
 * v572: b38.285 (camera + dough weekly).
 * v571: b38.284 (Pizzaiolo Zen).
 * v570: b38.283 (رسائل اقتراب السواق من الإعدادات).
 * v569: b38.282 (رسالة الاقتراب مضغوطة).
 * v568: b38.281 (إصلاح خريطة الزبون).
 * v567: b38.280 (تبديل سولو⇄منيو + خريطة OSM داكنة).
 * v566: b38.279 (لوحة الإملاء → دايرة).
 * v565: b38.278 (زرار ترجيع الخريطة).
 * v564: b38.277 (خريطة تتبع فخمة + مفتاح live_track).
 * v563: b38.276 (📡 المدير يشارك موقعه + خريطة الزبون في track.html + تبويب السواقين مطوي).
 * v562: b38.275 (📷 مسح الفاتورة من الخزنة: يربط + يسجّل الشراء والمصروف).
 * v561: b38.274 (🥤 المشروب في الوصل الحراري/HTML وشنطة السواق + تعديل الطلب).
 * v560: b38.273 (🥤 اختيار مشروب المنيو: كوكا افتراضي/فانتا/سبرايت/كوكا زيرو + خصم المخزون).
 * v559: b38.272 (🧰 Centro ordine، كومبو، تراجع حساب السواقين، Chiusura مضغوطة).
 * v558: b38.271 (📷 Scansiona scontrino: foto → righe → magazzino).
 * v557: b38.270 (conta mattino impasto; integrale/senza glutine/senza lattosio scalano il loro articolo; avviso «Finito»).
 * v556: b38.269 (calcolatrice confezioni si apre da sola; sinonimi negli abbinamenti).
 * v555: b38.268 (⚖️ calcolatrice confezioni nelle righe acquisto).
 * v554: b38.267 (🌙 Chiusura serale: impasto/incasso/costo/da comprare; Collega tutti i suggeriti).
 * v553: b38.266 (✨ Compila ricette: ricette/impasti/scatole/scorte automatici; scatole solo Asporto/Consegna).
 * v552: b38.265 (iPhone: switchTab sulla stessa scheda non riporta la pagina in cima).
 * v551: b38.264 (Resa conti: registro delle consegne di contanti per autista, driver_handovers).
 * v550: b38.263 (Resa conti: i contanti «PAGATO» segnati dall'autista restano da riconsegnare).
 * v549: b38.262 (Autisti: Resa conti, contanti da riconsegnare per autista, sola lettura).
 * v548: b38.261 (Clienti inattivi: solo chi ha dato il consenso marketing).
 * v547: b38.260 (suggerimenti di vendita: le regole restano salvate dopo il refresh).
 * v546: b38.259 (carta suggerimenti di vendita sempre visibile in Impostazioni).
 * v545: b38.258 (suggerimenti di vendita nel carrello della cassa, spenti di default).
 * v544: b38.257 (iPhone: lo scroll di Nuovo non torna in alto dopo un tocco).
 * v543: b38.256 (Ordini: pulsanti secondari raccolti in «Altro»; iPhone: griglia Nuovo senza tremolio).
 * v542: b38.255 (cassa: nuovo reclamo per reparto).
 * v541: b38.254 (rate.html: sondaggio in 3 passi).
 * v540: b38.253 (track.html / rate.html: foto menu per reparto).
 * v539: b38.252 (track.html / rate.html: problemi a tessere).
 * v538: b38.251 (track.html / rate.html: reclamo per area).
 * v402: b38.115 (insieme a track.html: Richiama risuona).
 * v401: b38.114 (Richiama nella scheda in Ordini).
 * v400: b38.113 (config: chiave pubblica delle notifiche cliente).
 * v399: b38.112 (tagliando compatto, aggiungi alla festa attivo).
 * v398: b38.111 (festa <-> ordine normale dalla scheda).
 * v397: b38.110 (fascia degli ordini della festa in Ordini e Storico).
 * v396: b38.109 (tagliando cliente staccato, MAXI/BABY in barra, modifiche distinte, nome festa).
 * v395: b38.108 (WhatsApp: scelte ricordate, solo ordini di oggi).
 * v394: b38.107 (Cassa: ridisegno solo se cambia qualcosa, niente ombre, sala ferma).
 * v393: b38.106 (penna leggera in Ibrido 1, touchmove bloccante solo durante il trascinamento).
 * v392: b38.105 (ingredienti sulla TV a scelta, pulsante QR sulla scheda sala).
 * v391: b38.104 (musica della TV caricata dalla cassa; tolto il brano generato).
 * v390: b38.103 (sala: QR recensione come immagine, sulla TV usciva bianco).
 * v389: b38.102 (sala: musica, scena dolci, QR recensione, tasto 🎵 nei modi).
 * v388: b38.101 (sala.html: nuove scene d'attesa).
 * v387: b38.100 (sala: voce più lenta, legge l'ordine, tempo dalla prima chiamata, foto grandi sulla TV; config/brand/voice usata solo dalla TV, non in precache).
 * v386: b38.99 (sala.html: voce registrata in sounds/it, menu TV senza prezzi a zero). Le voci non sono in precache: le usa solo la TV.
 * v385: b38.98 (sala silenziosa nello Storico).
 * v384: b38.97 (modi sala: tutto/nessuno e filtro categorie; sala.html a schermo intero).
 * v383: b38.96 (cassa rapida sul menu normale, slega numeri).
 * v382: b38.95 (cassa rapida sala, modi salvati, TV con menu e giochi).
 * v381: b38.94 (modalità evento unica per tutti i dispositivi).
 * v380: b38.93 (modalità sala: numeri di chiamata, sala.html).
 * v379: b38.92 (guida: le icone del diagramma aprono la sezione): solo nuovo nome cache.
 * v378: b38.91 (guida: nuove sezioni, blocco titolo, pagina docs/guide): solo nuovo nome cache.
 * v377: b38.90 (traduzione araba: voci mancanti delle funzioni b38.16-b38.88): solo nuovo nome cache.
 * v376: b38.89 (index.html diviso in src/ + tools/bpsrc.py, nessun cambio di comportamento): solo nuovo nome cache.
 * v375: b38.88 (bottone «Aggiungi lo scanner alla Home» nello scanner e nelle impostazioni buoni): solo nuovo nome cache.
 * v374: b38.87 (collegamento diretto allo scanner buoni ?scan=1 + scorciatoia nel manifest): solo nuovo nome cache.
 * v373: b38.86 (iPhone: guardia per la Dynamic Island nelle schermate a tutto schermo): solo nuovo nome cache.
 * v372: b38.85 (Gift Card: riga sotto il codice modificabile): solo nuovo nome cache.
 * v371: b38.84 (tolti logo.png e favicon.png dalla radice, restano in config/brand/): nuovo nome cache.
 * v370: b38.83 (foto-menu.js spostato in img/): solo nuovo nome cache.
 * v369: b38.82 (BP_BUILD e titolo allineati): solo nuovo nome cache.
 * v367: b38.80 (bottone Unifica ingredienti nell'admin menu): solo nuovo nome cache.
 * v366: b38.79 (bpRecipeSwap con forma canonica: Pom/mozz, prosciutto cotto, wurstel): solo nuovo nome cache.
 * v365: b38.78 (lettore vocale: prosciutto wurstel = Miami Beach, beach non e' Bacio): solo nuovo nome cache.
 * v364: b38.77 (voce: merge ricetta anche dal microfono, Miami Beach non lascia 'beach'): solo nuovo nome cache.
 * v363: b38.76 (ricetta uguale: carrello + voce): solo nuovo nome cache.
 * v362: b38.75 (ricetta uguale a pizza a listino = quella pizza; penna tutto o niente): solo nuovo nome cache.
 * v361: b38.74 (Ibrido 1: ricevuta + comanda sotto 14,5 KB, penna ridotta in automatico): solo nuovo nome cache.
 * v360: b38.73 (penna solo per Senza/Extra/Note, budget piu' ampio): solo nuovo nome cache.
 * v359: b38.72 (Baby nella scheda rapida e in Metà/Gusti): solo nuovo nome cache.
 * v358: b38.71 (budget penna ridotto, stampa piu' sicura): solo nuovo nome cache.
 * v357: b38.70 (penna piu' piccola + budget byte): solo nuovo nome cache.
 * v356: b38.69 (Ibrido 1: PRIMA/DOPO FORNO e glutine/allergie a penna): solo nuovo nome cache.
 * v355: b38.68 (Ibrido 1: BORSA di nuovo in testo grande, penna solo Senza/Extra): solo nuovo nome cache.
 * v354: b38.67 (Ibrido 1: barre sezione piu' grandi): solo nuovo nome cache.
 * v353: b38.66 (Ibrido 1: BORSA a penna, righe Senza/Extra piu' grandi): solo nuovo nome cache.
 * v352: b38.65 («baby» non e' piu' una parola sconosciuta): solo nuovo nome cache.
 * v351: b38.63 (Ibrido 1 = Ibrido 2 + Senza/Extra/Note a penna): solo nuovo nome cache.
 * v350: b38.62 (voce: Baby in Personalizza + correzioni dal registro voce): solo nuovo nome cache.
 * v349: b38.61 (Baby nella finestra Personalizza): solo nuovo nome cache.
 * v318: b38.43 (stampa termica passo 1: coda unica, invio a pezzi, registro stampe): solo nuovo nome cache.
 * v312: b38.37 (giro consegne): solo nuovo nome cache.
 * v311: b38.36 (POS solo promemoria): solo nuovo nome cache.
 * v310: b38.35 (PAGATO / PAGATO CON POS): solo nuovo nome cache.
 * v309: b38.34 (cassa: contanti incassati): solo nuovo nome cache.
 * v308: b38.33 (cassa: carta incassata): solo nuovo nome cache.
 * v307: b38.32 (consegne: carta incassata): solo nuovo nome cache.
 * v306: b38.31 (passaggio consegne): solo nuovo nome cache.
 * v305: b38.30 (clienti esenti consegna): solo nuovo nome cache.
 * v304: b38.29 (schede ordini comprimibili): solo nuovo nome cache.
 * v303: b38.28 (ricerca a voce in rubrica, nomi per primi nella pizza a gusti): solo nuovo nome cache.
 * v302: b38.27 (strumenti rubrica): solo nuovo nome cache.
 * v301: b38.26 (grafiche dei buoni in config/brand/, in cache).
 * v300: b38.25 (rubrica protetta): solo nuovo nome cache.
 * v299: b38.24 (promemoria ordini paralleli): solo nuovo nome cache.
 * v298: b38.23 (buoni e regali): solo nuovo nome cache.
 * v297: b38.22 (foto del reclamo): solo nuovo nome cache.
 * v296: numeri di esempio nei commenti di index.html: solo nuovo nome cache.
 * v289: b38.16 (reclami clienti): solo nuovo nome cache.
 * v288: config/tenant.js (numero di esempio fittizio): solo nuovo nome cache.
 * v287: b38.15 (traduzione araba lotto 4): solo nuovo nome cache.
 * v286: b38.14 (traduzione araba lotto 3: acquisti e magazzino, fedeltà e promo, gestione menu, crediti, accesso): solo nuovo nome cache.
 * v285: b38.13 (traduzione araba lotto 2: ordini, consegne, Giro, chiamate, cucina/pizzaiolo): solo nuovo nome cache.
 * v284: b38.12 (traduzione araba lotto 1: arabo standard, niente parola per parola, testi doppi = una lingua): solo nuovo nome cache.
 * v283: b38.11 («cancellare tutto» = solo prodotti; prima il menu anche se non identico): solo nuovo nome cache.
 * v282: b38.10 (parser/voce ore di punta, Cancella tutto): solo nuovo nome cache.
 * v281: b38.9 (microfono: dizionario tipo ordine; pulsanti Pulisci/Svuota log separati): solo nuovo nome cache.
 * v280: b38.8 (impostazioni predefiniti/dizionario vocale, shop_settings con sessione dipendente): solo nuovo nome cache, stessa logica di v279.
 * v279: precache di config/ (template.config.js, tenant.js, tenant.sample.js, brand/logo.png, brand/favicon.png),
 *       cache vecchie del POS cancellate all'attivazione (solo bp-pos-*, non quelle di sw-order.js),
 *       rete lenta: pagina (6 s) e file (4 s) con timeout e copia in cache, pagina "offline" leggibile invece della schermata bianca.
 * v272: @supabase/supabase-js@2.119.2 fissato (uguale a index.html).
 * Il nome della cache deve cambiare a ogni modifica di questo file: è così che i telefoni prendono la versione nuova. */
const CACHE = 'bp-pos-v863';
const BUILD = 'voice-v2026-12-22-b38.576'; // scritto da tools/bpsrc.py build: ogni build cambia sw.js, quindi i telefoni scaricano la versione nuova
/* b38.38 (v313): le foto sono file in img/ (nome = impronta del contenuto, non cambiano mai). Stanno in una cache a parte
 * che NON viene cancellata a ogni versione: si scarica solo quello che manca. */
const IMG_CACHE = 'bpimg-v1';
const PREFIX = 'bp-pos-';
const CDN = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.119.2';
const ASSETS = [
  'index.html', 'sala.html', 'display.html', 'map3d.js?v=b541', 'lib/mapbox-gl-3.9.4.js', 'lib/mapbox-gl-3.9.4.css', 'config/maps.js', 'lib/maplibre-gl-4.7.1.js', 'lib/maplibre-gl-4.7.1.css', 'lib/leaflet-maplibre-gl-0.1.4.js',
  'img/mg/alluminio.webp', 'img/mg/aperta.webp', 'img/mg/burger.webp', 'img/mg/calzone.webp', 'img/mg/cheddar.webp', 'img/mg/chiusa.webp', 'img/mg/farina.webp', 'img/mg/impasto-pane.webp', 'img/mg/impasto-pizza.webp', 'img/mg/maxi.webp', 'img/mg/olio-semi.webp', 'img/mg/pane-burger.webp', 'img/mg/panna.webp', 'img/nv/pasta.jpg', 'img/nv/salsa.webp', 'img/nv/mozz.webp', 'img/nv/bianca.webp', 'img/nv/siciliana.webp', 'img/nv/crostab.webp', 'img/nv/crosta.webp', 'img/nv/macchia.webp', 'img/nv/mano.webp', 'img/nv/mestolo.webp', 'img/nv/pezzi.webp', 'img/nv/ingr.webp', 'fonts/roboto-condensed.woff2',
  'images.js?v=b167', 'manifest.json', 'apple-touch-icon.png', 'icon-192.png',
  'config/template.config.js', 'config/tenant.js', 'config/tenant.sample.js',
  'config/brand/logo.png', 'config/brand/favicon.png', 'config/brand/shop.jpg',
  'config/brand/voucher-art.json', 'config/brand/voucher-sconto.jpg', 'config/brand/voucher-sconto-base.jpg', 'config/brand/voucher-gift.jpg', 'config/brand/voucher-gift-base.jpg'
];
const DOC_TIMEOUT = 6000;    // pagina: se la rete non risponde entro 6 s si usa la copia salvata
const ASSET_TIMEOUT = 4000;  // config, script, immagini, supabase-js: idem dopo 4 s (solo se c'è già una copia)

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    // un file che manca non blocca l'installazione
    for (const a of ASSETS) { try { const r = await fetch(new Request(a, { cache: 'reload' })); if (r && r.ok) await c.put(a, r); } catch (err) {} }
    // senza la pagina nuova non si sostituisce quella vecchia (si riprova alla prossima apertura)
    if (!(await c.match('index.html'))) throw new Error('index.html non scaricata');
    try { const r = await fetch(new Request(CDN, { mode: 'no-cors' })); await c.put(CDN, r); } catch (err) {}
    self.skipWaiting();
    await syncImages();   // dopo skipWaiting: la versione nuova non aspetta le foto
  })());
});

async function syncImages() {
  try {
    const r = await fetch('images.js?v=b167', { cache: 'no-cache' });
    if (!r.ok) return;
    const list = [...new Set((await r.text()).match(/img\/[0-9a-f]{10}\.(?:jpg|webp|png)/g) || [])];
    if (!list.length) return;
    const c = await caches.open(IMG_CACHE);
    const have = new Set((await c.keys()).map((q) => new URL(q.url).pathname));
    const want = new Set(list.map((a) => new URL(a, self.location).pathname));
    const todo = list.filter((a) => !have.has(new URL(a, self.location).pathname));
    let i = 0;
    const one = async () => { while (i < todo.length) { const a = todo[i++]; try { const x = await fetch(a); if (x.ok) await c.put(a, x); } catch (err) {} } };
    await Promise.all([one(), one(), one(), one()]);
    for (const q of await c.keys()) if (!want.has(new URL(q.url).pathname)) await c.delete(q);   // foto non piu' usate
  } catch (err) {}
}

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((ks) => Promise.all(ks.filter((k) => k.indexOf(PREFIX) === 0 && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

function keep(req, r) {
  // in cache solo risposte buone: mai un 404/500 al posto di un file
  if (r && (r.ok || r.type === 'opaque')) { const c = r.clone(); caches.open(CACHE).then((ca) => ca.put(req, c)).catch(() => {}); }
  return r;
}
function wait(ms) { return new Promise((res) => setTimeout(res, ms)); }

const OFFLINE_HTML = '<!doctype html><html lang="it"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
  '<title>Offline</title></head><body style="font:18px/1.5 system-ui,sans-serif;text-align:center;padding:40px 20px">' +
  '<h1 style="font-size:24px">📴 Nessuna connessione</h1><p>La pagina non è ancora salvata su questo telefono.<br>Controlla internet e riprova.</p>' +
  '<p dir="rtl">مفيش إنترنت والصفحة مش متخزنة على الموبايل. اتأكد من الإنترنت وجرب تاني.</p>' +
  '<button onclick="location.reload()" style="font-size:18px;padding:12px 24px;border-radius:12px;border:0;background:#c62828;color:#fff">Riprova</button></body></html>';

self.addEventListener('fetch', (e) => {
  const req = e.request;
  // b38.189: «Condividi» di una registrazione verso l'app: si salva il file e si apre la cassa
  if (req.method === 'POST' && new URL(req.url).origin === location.origin && /\/share-audio$/.test(new URL(req.url).pathname)) {
    e.respondWith((async () => {
      try {
        const fd = await req.formData();
        const c = await caches.open('bp-share');
        let i = 0;
        for (const f of fd.getAll('audio')) {
          if (!f || !f.size) continue;
          await c.put(new Request('shared/' + Date.now() + '-' + (i++)), new Response(f, { headers: { 'content-type': f.type || 'audio/mp4', 'x-name': encodeURIComponent(f.name || 'call.m4a') } }));
        }
      } catch (err) {}
      return Response.redirect('./?shared=1', 303);
    })());
    return;
  }
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const same = url.origin === location.origin;
  const isDoc = same && (req.mode === 'navigate' || url.pathname.endsWith('.html') || url.pathname.endsWith('/'));
  const isLib = url.hostname === 'cdn.jsdelivr.net';
  const isAsset = same && !isDoc && !/sw(-order)?\.js$/.test(url.pathname) && /\.(js|json|png|webp|jpg|jpeg|svg|woff2?|mp3)$/i.test(url.pathname) && (!/\.mp3$/.test(url.pathname) || /\/sounds\/forno\//.test(url.pathname)); // b38.536: voci del timer anche senza rete
  if (!isDoc && !isLib && !isAsset) return;                       // mai toccare Supabase / Gemini / API

  if (same && /\/img\/[0-9a-f]{10}\.(jpg|webp|png)$/.test(url.pathname)) {   // foto: prima la cache
    e.respondWith((async () => {
      const c = await caches.open(IMG_CACHE);
      const m = await c.match(req, { ignoreSearch: true });
      if (m) return m;
      const r = await fetch(req);
      if (r.ok) c.put(req, r.clone()).catch(() => {});
      return r;
    })());
    return;
  }

  // b38.171: pagina della cassa e file precaricati = subito dalla copia salvata (la versione nuova arriva con un sw.js nuovo, in sottofondo)
  const home = same && /\/(index\.html)?$/.test(url.pathname);
  const pre = url.href === CDN || (same && isAsset && ASSETS.some((a) => new URL(a, self.location).href === url.href));
  if (home || pre) {
    e.respondWith((async () => {
      const c = await caches.open(CACHE);
      const m = await c.match(home ? 'index.html' : req);
      if (m) return m;
      return keep(req, await fetch(req));
    })().catch(async () => (await caches.match(req, { ignoreSearch: true })) || Response.error()));
    return;
  }

  e.respondWith((async () => {
    const net = (isDoc ? fetch(req, { cache: 'no-store' }) : fetch(req)).then((r) => keep(req, r));
    const limit = isDoc ? DOC_TIMEOUT : ASSET_TIMEOUT;
    try {
      if (limit) {
        // rete lenta: dopo il timeout, se c'è una copia la mostriamo subito (la rete continua e aggiorna la cache)
        const r = await Promise.race([net, wait(limit).then(() => null)]);
        if (r) return r;
        const m = (await caches.match(req, { ignoreSearch: true })) || (isLib && /supabase-js/.test(url.pathname) ? await caches.match(CDN) : null);
        if (m) { net.catch(() => {}); return m; }
      }
      return await net;
    } catch (err) {
      const m = await caches.match(req, { ignoreSearch: true });
      if (m) return m;
      if (isDoc) {
        // solo la pagina del POS ripiega su index; le altre pagine non devono aprire la cassa
        const home = /\/(index\.html)?$/.test(url.pathname) ? ((await caches.match('./')) || (await caches.match('index.html'))) : null;
        return home || new Response(OFFLINE_HTML, { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
      }
      if (isLib && /supabase-js/.test(url.pathname)) return (await caches.match(CDN)) || Response.error();
      return Response.error();   // mai una pagina HTML al posto di uno script
    }
  })());
});

// ---- Push notifiche nuovi ordini ----
self.addEventListener('push', function(e){
  var d = {}; try{ d = e.data ? e.data.json() : {}; }catch(_){ d = {body: e.data && e.data.text()}; }
  e.waitUntil(caches.open('bp-dnd').then(function(c){ return c.match('bp-dnd-flag'); }).then(function(r){ return r && r.json(); }).catch(function(){ return null; }).then(async function(st){
    var dnd = false;
    if(st){
      var mm = function(h){ var p = String(h || '').split(':'); return (+p[0] || 0) * 60 + (+p[1] || 0); };
      var n = new Date(), m = n.getHours() * 60 + n.getMinutes(), a = mm(st.from), b = mm(st.to);
      dnd = !!(st.on || st.until > Date.now() || (st.sched && Date.now() >= st.skip && a !== b && (a < b ? (m >= a && m < b) : (m >= a || m < b))));
    }
    var o = { body: d.body || '', tag: d.tag || 'nuovo-ordine', renotify: true, requireInteraction: true,
      icon: 'apple-touch-icon.png', badge: 'apple-touch-icon.png', data: {url: d.url || './'} };
    if(dnd && st.ex && st.ex.web) dnd = false; /* b38.487: الأوردر الأونلاين مستثنى */
    if(d.ring){ dnd = false; o.vibrate = [600,200,600,200,900,300,600,200,600,200,900]; } /* b38.552: «رن على حد» */
    if(dnd) o.silent = true; else o.vibrate = [300,150,300,150,300];  /* «Non disturbare»: la notifica arriva muta */
    var vis = await clients.matchAll({type: 'window', includeUncontrolled: true}).catch(function(){ return []; });
    if(vis.some(function(w){ return w.visibilityState === 'visible'; })){ o.requireInteraction = false; o.renotify = false; o.silent = true; delete o.vibrate; } /* b38.542 */
    return self.registration.showNotification(d.title || '🍕 Nuovo ordine', o);
  }));
});
self.addEventListener('notificationclick', function(e){
  e.notification.close();
  var url = (e.notification.data && e.notification.data.url) || './';
  e.waitUntil(clients.matchAll({type:'window', includeUncontrolled:true}).then(function(list){
    for(var i=0;i<list.length;i++){ if('focus' in list[i]) return list[i].focus(); }
    return clients.openWindow(url);
  }));
});
