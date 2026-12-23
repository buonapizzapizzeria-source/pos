# App Android per le consegne
Apre il gestionale (stesse schermate, stesso accesso) e in più manda la posizione **anche con Google Maps davanti**, solo durante le consegne.

- Altra pizzeria: si cambia solo `brand.properties`; l'icona è `../icon-maskable-512.png`.
- Build: `ANDROID_HOME=… gradle assembleRelease` → `app/build/outputs/apk/release/app-release.apk`.
- Firma: variabili d'ambiente `KEYSTORE_FILE`, `KEYSTORE_PASSWORD`, `KEY_ALIAS`. **La chiave non va mai nel repository.** Senza, si usa la chiave di prova del computer che compila.
- A ogni nuova versione aumentare `versionCode`.
- Il token di accesso resta solo in memoria; nessuna chiave è scritta nell'app (le riceve dalla pagina dopo il login).
- Avvisi ordini (1.2): «Strumenti › Notifiche» dentro l'app accende un servizio che tiene viva la pagina a schermo spento; ordini nuovi e bozze da chiamata diventano notifiche Android. Si ferma se l'app viene tolta dalle recenti.
- Limiti: niente dettatura vocale dentro l'app (WebView), la cassa resta in Chrome.
