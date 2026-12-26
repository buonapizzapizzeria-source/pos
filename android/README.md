# App Android per le consegne
Apre il gestionale (stesse schermate, stesso accesso) e in più manda la posizione **anche con Google Maps davanti**, solo durante le consegne.

- Altra pizzeria: si cambia solo `brand.properties`; l'icona è `../icon-maskable-512.png`.
- Build: `ANDROID_HOME=… gradle assembleRelease` → `app/build/outputs/apk/release/app-release.apk`.
- Firma: variabili d'ambiente `KEYSTORE_FILE`, `KEYSTORE_PASSWORD`, `KEY_ALIAS`. **La chiave non va mai nel repository.** Senza, si usa la chiave di prova del computer che compila.
- A ogni nuova versione aumentare `versionCode`.
- Il token di accesso resta solo in memoria; nessuna chiave è scritta nell'app (le riceve dalla pagina dopo il login).
- Avvisi ordini (1.2): «Strumenti › Notifiche» dentro l'app accende un servizio che tiene viva la pagina a schermo spento; ordini nuovi e bozze da chiamata diventano notifiche Android. Si ferma se l'app viene tolta dalle recenti.
- Versione 1.3 (cassa): dettatura con il riconoscimento di Android, sveglia del forno a schermo bloccato, schermo fisso con PIN, file in Download, condivisione, stampa A4/PDF. Il codice della pagina e' in `src/js/002e-bpappbase.js` (motore) e `src/js/408-bpapp.js` (schermata «App»).
- Limiti: la dettatura richiede l'app «Google» sul telefono; lo schermo fisso usa il blocco app di Android, quindi va attivato anche «Chiedi PIN prima di sbloccare» nelle impostazioni di sicurezza.
- Versione 1.6: widget per la Home (`Widget.java`, `Live.java`), avviso pioggia (`Rain.java`, MET Norway), tasto nelle Impostazioni rapide (`VoiceTile.java`). Dalla schermata «App» si aggiungono con un tocco (`wpin`). `owner` e `ownerMail` in `brand.properties` compaiono nella firma.
