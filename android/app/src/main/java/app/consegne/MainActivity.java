package app.consegne;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.app.AlertDialog;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.Message;
import android.os.PowerManager;
import android.provider.MediaStore;
import android.provider.Settings;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.view.Gravity;
import android.view.View;
import android.view.WindowManager;
import android.webkit.GeolocationPermissions;
import android.webkit.PermissionRequest;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.ServiceWorkerClient;
import android.webkit.ServiceWorkerController;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;
import androidx.core.content.FileProvider;
import androidx.webkit.WebViewCompat;
import androidx.webkit.WebViewFeature;
import java.io.File;
import java.lang.ref.WeakReference;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import org.json.JSONObject;

public class MainActivity extends Activity {
  private static final int RQ_TRACK = 1, RQ_WEB = 2, RQ_FILE = 3, RQ_GEO = 4, RQ_BT = 5, RQ_ALERT = 6, RQ_MIC = 7, RQ_OVEN = 8, RQ_CALLS = 9;
  static volatile boolean front = false;
  private static WeakReference<MainActivity> self = new WeakReference<>(null);
  private final Handler h = new Handler(Looper.getMainLooper());
  private final Uri start = Uri.parse(BuildConfig.START_URL);
  private final String origin = start.getScheme() + "://" + start.getAuthority();
  private final String base = start.getPath() == null ? "/" : start.getPath().substring(0, start.getPath().lastIndexOf('/') + 1);
  private FrameLayout root;
  private Page web;
  private View err;
  private TextToSpeech tts;
  private boolean ttsOk = false, failed = false, battAsked = false;
  private PermissionRequest webAsk;
  private GeolocationPermissions.Callback geoAsk;
  private ValueCallback<Uri[]> fileCb;
  private Uri photo;
  private String btAsk;
  private Speech speech;
  private JSONObject micAsk;
  private WebView paper;
  private View full;
  private WebChromeClient.CustomViewCallback fullCb;
  private boolean keep = false;
  private String go; /* tasto del widget da aprire appena il gestionale è pronto */

  /** Durante le consegne la pagina resta «visibile» anche con Google Maps davanti: avvisi e voce continuano. */
  static class Page extends WebView {
    Page(Context c) { super(c); }
    @Override protected void onWindowVisibilityChanged(int v) { super.onWindowVisibilityChanged(TrackService.running || AlertService.running ? View.VISIBLE : v); }
  }

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    self = new WeakReference<>(this);
    root = new FrameLayout(this); setContentView(root);
    speech = new Speech(this, (id, k, j) -> js("window.__bpSr&&__bpSr(" + id + ",'" + k + "'," + j + ")"));
    tts = new TextToSpeech(this, s -> { ttsOk = s == TextToSpeech.SUCCESS; if (ttsOk) js("window.__bpTtsReady&&__bpTtsReady(" + voices() + ")"); });
    tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
      @Override public void onStart(String id) { js("window.__bpTtsEv&&__bpTtsEv(" + id + ",'start')"); }
      @Override public void onDone(String id) { js("window.__bpTtsEv&&__bpTtsEv(" + id + ",'end')"); }
      @Override public void onError(String id) { js("window.__bpTtsEv&&__bpTtsEv(" + id + ",'error')"); }
    });
    wants(getIntent()); page();
  }

  /** Solo chiavi conosciute: la pagina decide poi con i permessi della persona. */
  private void wants(Intent i) { String k = i == null ? null : i.getStringExtra("go"); if (k != null && Widget.find(k) >= 0) { go = k; i.removeExtra("go"); } }
  private void goNow() { if (go == null || web == null) return; String k = go; web.evaluateJavascript("window.__bpGo?(__bpGo('" + k + "'),1):0", x -> { if ("1".equals(x) && k.equals(go)) go = null; }); }
  @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); setIntent(i); wants(i); goNow(); }

  @SuppressLint("SetJavaScriptEnabled")
  private void page() {
    if (web != null) { root.removeView(web); web.destroy(); }
    web = new Page(this); web.setBackgroundColor(getColor(R.color.brand));
    root.addView(web, 0, new FrameLayout.LayoutParams(-1, -1));
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setMediaPlaybackRequiresUserGesture(false); s.setGeolocationEnabled(true);
    s.setAllowFileAccess(false); s.setAllowContentAccess(false); s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
    s.setSupportMultipleWindows(true); s.setJavaScriptCanOpenWindowsAutomatically(true); s.setTextZoom(100);
    s.setUserAgentString(s.getUserAgentString() + " BPApp/" + BuildConfig.VERSION_NAME + (Speech.available(this) ? " BPSr/1" : ""));
    /* ponte: solo per le pagine del gestionale, mai per altri siti */
    Set<String> only = Collections.singleton(origin);
    if (WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER))
      WebViewCompat.addWebMessageListener(web, "BPNative", only, (v, m, from, main, reply) -> { if (main && m.getData() != null) h.post(() -> onMsg(m.getData())); });
    else Toast.makeText(this, "Aggiorna «Android System WebView» dal Play Store · حدّث WebView من بلاي ستور", Toast.LENGTH_LONG).show();
    if (WebViewFeature.isFeatureSupported(WebViewFeature.DOCUMENT_START_SCRIPT)) WebViewCompat.addDocumentStartJavaScript(web, Tts.JS, only);
    ServiceWorkerController.getInstance().setServiceWorkerClient(new ServiceWorkerClient() { @Override public WebResourceResponse shouldInterceptRequest(WebResourceRequest r) { return font(r); } });
    web.setWebViewClient(new WebViewClient() {
      @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) { return font(r); }
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
        if (!r.isForMainFrame()) return false;
        if (inside(r.getUrl())) return false;
        link(r.getUrl().toString()); return true;
      }
      @Override public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) { if (r.isForMainFrame()) { failed = true; why = e.getDescription() + " (" + e.getErrorCode() + ")"; again(); } }
      @Override public void onPageStarted(WebView v, String u, android.graphics.Bitmap f) { failed = false; if (inside(Uri.parse(u)) && !WebViewFeature.isFeatureSupported(WebViewFeature.DOCUMENT_START_SCRIPT)) v.evaluateJavascript(Tts.JS, null); }
      @Override public void onPageFinished(WebView v, String u) { if (!failed) { tries = 0; offline(false); } if (ttsOk) js("window.__bpTtsReady&&__bpTtsReady(" + voices() + ")"); }
      @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { h.post(MainActivity.this::page); return true; }
    });
    web.setWebChromeClient(new WebChromeClient() {
      @Override public boolean onCreateWindow(WebView v, boolean dialog, boolean gesture, Message out) {
        WebView t = new WebView(MainActivity.this);
        t.setWebViewClient(new WebViewClient() {
          @Override public boolean shouldOverrideUrlLoading(WebView x, WebResourceRequest r) { link(r.getUrl().toString()); x.post(x::destroy); return true; }
        });
        ((WebView.WebViewTransport) out.obj).setWebView(t); out.sendToTarget(); return true;
      }
      @Override public void onShowCustomView(View v, CustomViewCallback c) { if (full != null) { c.onCustomViewHidden(); return; } full = v; fullCb = c; root.addView(v, new FrameLayout.LayoutParams(-1, -1)); bars(); }
      @Override public void onHideCustomView() { if (full == null) return; root.removeView(full); full = null; fullCb = null; bars(); }
      @Override public void onPermissionRequest(PermissionRequest r) { h.post(() -> webPerm(r)); }
      @Override public void onGeolocationPermissionsShowPrompt(String o, GeolocationPermissions.Callback c) {
        if (!same(o)) { c.invoke(o, false, false); return; }
        if (granted(Manifest.permission.ACCESS_FINE_LOCATION)) c.invoke(o, true, false);
        else { geoAsk = c; requestPermissions(new String[]{Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION}, RQ_GEO); }
      }
      @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) { return choose(cb, p); }
    });
    web.setDownloadListener((u, ua, cd, mt, len) -> { if (u.startsWith("https:")) link(u); else if (u.startsWith("blob:")) js("window.__bpDl&&__bpDl(" + JSONObject.quote(u) + "," + JSONObject.quote(android.webkit.URLUtil.guessFileName(u, cd, mt)) + ")"); else Toast.makeText(this, "Per scaricare file usa Chrome · نزّل الملفات من كروم", Toast.LENGTH_LONG).show(); });
    web.loadUrl(BuildConfig.START_URL);
  }

  private boolean same(String o) { return o != null && (o.equals(origin) || o.equals(origin + "/")); }
  private boolean inside(Uri u) { return start.getScheme().equals(u.getScheme()) && start.getHost().equalsIgnoreCase(u.getHost()) && u.getPath() != null && u.getPath().startsWith(base); }
  private boolean granted(String p) { return checkSelfPermission(p) == PackageManager.PERMISSION_GRANTED; }
  private void js(String s) { h.post(() -> { if (web != null) web.evaluateJavascript(s, null); }); }
  static void toPage(boolean ok, String msg) { MainActivity a = self.get(); if (a != null) a.js("window.__bpAppLoc&&__bpAppLoc(" + ok + "," + JSONObject.quote(msg) + ")"); }
  static void askToken() { MainActivity a = self.get(); if (a != null) a.js("window.__bpAppToken&&__bpAppToken()"); }

  /* ---------- messaggi dal gestionale ---------- */
  private void onMsg(String raw) {
    try {
      JSONObject o = new JSONObject(raw);
      switch (o.optString("t")) {
        case "track": if (o.optBoolean("on")) { take(o); beginTrack(); } else endTrack(); break;
        case "token": TrackService.token = o.optString("token"); TrackService.exp = o.optLong("exp"); break;
        case "next": Live.next(getApplicationContext(), o); TrackService.next = o; TrackService.lang = o.optString("lang", "it"); if (TrackService.running) TrackService.refresh(this, false); break;
        case "alerts": AlertService.lang = TrackService.lang = o.optString("lang", "it"); if (o.optBoolean("on")) beginAlerts(); else { if (AlertService.running) startService(new Intent(this, AlertService.class).setAction("stop")); alerts(false, ""); } break;
        case "notify": if (!AlertService.show(getApplicationContext(), o)) alerts(false, "blocked"); break;
        case "say": say(o); break;
        case "print": { String id = String.valueOf(o.optInt("id")); Printer.print(getApplicationContext(), o, (ok, m) -> prn(id, ok, m)); break; }
        case "btlist": btAsk = String.valueOf(o.optInt("id")); if (Printer.btOk(this)) btList(); else requestPermissions(new String[]{"android.permission.BLUETOOTH_CONNECT"}, RQ_BT); break;
        case "hush": if (tts != null) tts.stop(); break;
        case "sr": switch (o.optString("do")) { case "stop": speech.stop(o.optInt("id")); break; case "abort": speech.abort(o.optInt("id")); break; default: listen(o); } break;
        case "keep": keep = o.optBoolean("on"); awake(); break;
        case "oven": oven(o); break;
        case "ovenev": ovenEvents(); break;
        case "file": file(o); break;
        case "openfile": openFile(o); break;
        case "share": Intent s = Files.shareIntent(this, o); out(Intent.createChooser(s, null)); break;
        case "paper": paper(o); break;
        case "kiosk": TrackService.lang = o.optString("lang", "it"); if (o.optBoolean("on")) kioskOn(); else if (o.optBoolean("pin")) kioskOff(this::newPin); else kioskOff(null); break;
        case "info": info(); break;
        case "widget": Widget.stat(getApplicationContext(), o); break;
        case "goready": goNow(); break;
        case "meteo": Rain.setup(getApplicationContext(), o); break;
        case "wpin": if (!Live.pin(this, o.optString("w"))) js("window.__bpPinKo&&__bpPinKo()"); break;
        case "calls": callsMsg(o); break;
        case "exit": if (!kiosk()) moveTaskToBack(true); break;
        case "ask": ask(o.optString("what")); break;
        default: break;
      }
    } catch (Exception ignored) { }
  }

  /* ---------- chiamate (1.8) ---------- */
  static void calls() { MainActivity a = self.get(); if (a != null) a.callsInfo(); }
  private void callsInfo() { Context c = getApplicationContext(); Calls.X.execute(() -> { try { js("window.__bpCalls&&__bpCalls(" + Calls.info(c) + ")"); } catch (Exception ignored) { } }); }
  private void callsMsg(JSONObject o) {
    Context c = getApplicationContext();
    switch (o.optString("do")) {
      case "set": TrackService.lang = o.optString("lang", "it"); Calls.set(c, o); callsInfo(); if (o.optBoolean("on")) callsPerm(); break;
      case "perm": callsPerm(); break;
      case "secret": callsSecret(); break;
      case "test": Calls.test(c); break;
      case "flush": Calls.X.execute(() -> { if (!Calls.flush(c)) Calls.later(c); calls(); }); break;
      default: callsInfo();
    }
  }
  private void callsPerm() {
    List<String> p = new ArrayList<>(); for (String x : new String[]{Manifest.permission.READ_PHONE_STATE, Manifest.permission.READ_CALL_LOG, Calls.audioPerm()}) if (!granted(x)) p.add(x);
    if (Build.VERSION.SDK_INT >= 33 && !granted(Manifest.permission.POST_NOTIFICATIONS)) p.add(Manifest.permission.POST_NOTIFICATIONS);
    if (p.isEmpty()) { battery(); return; } requestPermissions(p.toArray(new String[0]), RQ_CALLS);
  }
  /** La chiave si scrive qui, in una finestra dell'app: la pagina non la vede mai. */
  private void callsSecret() {
    android.widget.EditText e = new android.widget.EditText(this); e.setInputType(android.text.InputType.TYPE_CLASS_TEXT | android.text.InputType.TYPE_TEXT_VARIATION_PASSWORD); e.setGravity(Gravity.CENTER);
    AlertDialog d = new AlertDialog.Builder(this).setTitle(TrackService.tr("Chiave delle chiamate", "مفتاح المكالمات")).setMessage(TrackService.tr("La stessa «x-call-secret» che hai in MacroDroid. Incollala qui: resta cifrata su questo telefono.", "نفس «x-call-secret» اللي عندك في MacroDroid. الزقه هنا، وبيتحفظ مشفّر على التليفون ده بس."))
        .setView(e).setPositiveButton("OK", (x, w) -> { String v = e.getText().toString().trim(); if (v.length() < 20) { Toast.makeText(this, TrackService.tr("Chiave troppo corta", "المفتاح ناقص"), Toast.LENGTH_LONG).show(); return; } try { Calls.secret(getApplicationContext(), v); Calls.test(getApplicationContext()); } catch (Exception z) { Toast.makeText(this, String.valueOf(z.getMessage()), Toast.LENGTH_LONG).show(); } })
        .setNegativeButton(TrackService.tr("Annulla", "إلغاء"), null).create(); d.show();
  }

  /* ---------- dettatura ---------- */
  private void listen(JSONObject o) {
    if (!granted(Manifest.permission.RECORD_AUDIO)) { micAsk = o; requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, RQ_MIC); return; }
    speech.start(o);
  }

  /* ---------- sveglia del forno ---------- */
  static void ovenEvents() { MainActivity a = self.get(); if (a != null && a.web != null) a.h.post(() -> { if (a.web != null) a.web.evaluateJavascript("!!window.__bpOven", r -> { if ("true".equals(r)) a.js("__bpOven(" + Oven.events(a.getApplicationContext()) + ")"); }); }); }
  private void oven(JSONObject o) {
    org.json.JSONArray l = o.optJSONArray("list"); if (l == null) return;
    if (l.length() > 0 && Build.VERSION.SDK_INT >= 33 && !granted(Manifest.permission.POST_NOTIFICATIONS)) requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, RQ_OVEN);
    Oven.sync(getApplicationContext(), l, o.optString("lang", "it"));
  }

  /* ---------- file e stampa ---------- */
  private void file(JSONObject o) {
    String id = String.valueOf(o.optInt("id"));
    new Thread(() -> {
      try { Uri u = Files.save(this, o); js("window.__bpFile&&__bpFile(" + id + ",true," + JSONObject.quote(u.toString()) + ")"); }
      catch (Exception | OutOfMemoryError e) { js("window.__bpFile&&__bpFile(" + id + ",false," + JSONObject.quote(String.valueOf(e.getMessage())) + ")"); }
    }).start();
  }
  private void openFile(JSONObject o) {
    Uri u = Uri.parse(o.optString("uri")); if (!"content".equals(u.getScheme()) || !("media".equals(u.getAuthority()) || (getPackageName() + ".files").equals(u.getAuthority()))) return;
    String m = getContentResolver().getType(u); Intent i = new Intent(o.optBoolean("share") ? Intent.ACTION_SEND : Intent.ACTION_VIEW).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
    if (o.optBoolean("share")) { i.setType(m).putExtra(Intent.EXTRA_STREAM, u); i = Intent.createChooser(i, null); } else i.setDataAndType(u, m);
    try { out(i); } catch (android.content.ActivityNotFoundException e) { Toast.makeText(this, TrackService.tr("Nessuna app apre questo file: usa «Condividi»", "مفيش تطبيق يفتح الملف ده: استخدم «ابعت»"), Toast.LENGTH_LONG).show(); }
  }
  /** Stampa di Android (A4, PDF): la pagina intera o il foglio preparato dal gestionale. */
  private void paper(JSONObject o) {
    String name = o.optString("title", "Stampa"), html = o.optString("html"); if (html.isEmpty()) { sheet(web, name); return; }
    paper = new WebView(this); paper.getSettings().setAllowFileAccess(false); paper.getSettings().setAllowContentAccess(false); /* JavaScript spento: e' solo un foglio */
    paper.setWebViewClient(new WebViewClient() { private boolean done; @Override public void onPageFinished(WebView v, String u) { if (!done) { done = true; v.postDelayed(() -> sheet(v, name), 300); } } });
    paper.loadDataWithBaseURL(origin + base, html, "text/html", "UTF-8", null);
  }
  private void sheet(WebView v, String name) { ((android.print.PrintManager) getSystemService(PRINT_SERVICE)).print(name, v.createPrintDocumentAdapter(name), new android.print.PrintAttributes.Builder().build()); }

  /* ---------- schermo fisso sul gestionale ---------- */
  private android.content.SharedPreferences sp() { return getSharedPreferences("app", MODE_PRIVATE); }
  private boolean kiosk() { return sp().getBoolean("kiosk", false); }
  private boolean pinned() { return ((android.app.ActivityManager) getSystemService(ACTIVITY_SERVICE)).getLockTaskModeState() != android.app.ActivityManager.LOCK_TASK_MODE_NONE; }
  private void awake() { if (keep || kiosk() || TrackService.running) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); }
  @SuppressWarnings("deprecation")
  private void bars() { getWindow().getDecorView().setSystemUiVisibility(kiosk() || full != null ? View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE : View.SYSTEM_UI_FLAG_VISIBLE); }
  private static String hash(String salt, String pin) {
    try {
      javax.crypto.SecretKeyFactory f = javax.crypto.SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256");
      return android.util.Base64.encodeToString(f.generateSecret(new javax.crypto.spec.PBEKeySpec(pin.toCharArray(), salt.getBytes(java.nio.charset.StandardCharsets.UTF_8), 60000, 256)).getEncoded(), android.util.Base64.NO_WRAP);
    } catch (Exception e) { throw new IllegalStateException(e); }
  }
  private interface Pin { void got(String p); }
  private void askPin(String title, String msg, Pin k) {
    android.widget.EditText e = new android.widget.EditText(this); e.setInputType(android.text.InputType.TYPE_CLASS_NUMBER | android.text.InputType.TYPE_NUMBER_VARIATION_PASSWORD); e.setTextSize(28); e.setGravity(Gravity.CENTER); e.setFilters(new android.text.InputFilter[]{new android.text.InputFilter.LengthFilter(8)});
    AlertDialog d = new AlertDialog.Builder(this).setTitle(title).setMessage(msg).setView(e).setPositiveButton("OK", (x, w) -> k.got(e.getText().toString().trim())).setNegativeButton(TrackService.tr("Annulla", "إلغاء"), null).setOnDismissListener(x -> bars()).create();
    d.getWindow().setSoftInputMode(WindowManager.LayoutParams.SOFT_INPUT_STATE_VISIBLE); d.show(); e.requestFocus();
  }
  private void kioskOn() {
    if (sp().contains("pin")) kioskSet(true); else newPin();
  }
  private void newPin() {
    askPin(TrackService.tr("Scegli un PIN", "اختار رقم سري"), TrackService.tr("Da 4 a 8 cifre. Serve per togliere il blocco: ricordalo.", "من 4 لـ8 أرقام. هتحتاجه عشان تفك القفل، افتكره."), a -> {
      if (a.length() < 4) { Toast.makeText(this, TrackService.tr("Almeno 4 cifre", "4 أرقام على الأقل"), Toast.LENGTH_LONG).show(); return; }
      askPin(TrackService.tr("Ripeti il PIN", "اكتبه تاني"), "", b -> {
        if (!a.equals(b)) { Toast.makeText(this, TrackService.tr("I due PIN sono diversi", "الرقمين مش زي بعض"), Toast.LENGTH_LONG).show(); return; }
        String salt = java.util.UUID.randomUUID().toString(); sp().edit().putString("salt", salt).putString("pin", hash(salt, a)).apply(); kioskSet(true);
      });
    });
  }
  private void kioskOff(Runnable then) {
    if (then == null && !kiosk()) return; long wait = sp().getLong("wait", 0) - System.currentTimeMillis();
    if (wait > 0 && wait <= 60_000) { Toast.makeText(this, TrackService.tr("Troppi tentativi: aspetta ", "محاولات كتير: استنى ") + (wait / 1000 + 1) + "s", Toast.LENGTH_LONG).show(); return; }
    askPin(then == null ? TrackService.tr("PIN per sbloccare", "الرقم السري لفك القفل") : TrackService.tr("PIN attuale", "الرقم السري الحالي"), "", p -> {
      if (java.security.MessageDigest.isEqual(hash(sp().getString("salt", ""), p).getBytes(), sp().getString("pin", "").getBytes())) { sp().edit().remove("bad").remove("wait").apply(); if (then == null) kioskSet(false); else { sp().edit().remove("pin").apply(); then.run(); } return; }
      int bad = sp().getInt("bad", 0) + 1; sp().edit().putInt("bad", bad >= 5 ? 0 : bad).putLong("wait", bad >= 5 ? System.currentTimeMillis() + 60_000 : 0).apply();
      Toast.makeText(this, TrackService.tr("PIN sbagliato", "الرقم غلط"), Toast.LENGTH_LONG).show();
    });
  }
  private void kioskSet(boolean on) { sp().edit().putBoolean("kiosk", on).apply(); try { if (on) startLockTask(); else if (pinned()) stopLockTask(); } catch (RuntimeException ignored) { } bars(); awake(); info(); }
  /** Maps, WhatsApp, telefono: con lo schermo fisso si esce un momento, al ritorno si blocca di nuovo. */
  private void out(Intent i) { step(); startActivity(i); }
  private void link(String u) { step(); Links.open(this, u); }
  private void step() { if (kiosk() && pinned()) try { stopLockTask(); } catch (RuntimeException ignored) { } }

  /* ---------- stato dell'app per la schermata «App» ---------- */
  private void info() {
    try {
      PowerManager p = (PowerManager) getSystemService(POWER_SERVICE); android.app.NotificationManager m = (android.app.NotificationManager) getSystemService(NOTIFICATION_SERVICE);
      js("window.__bpAppInfo&&__bpAppInfo(" + new JSONObject().put("v", BuildConfig.VERSION_NAME).put("own", BuildConfig.OWNER).put("mail", BuildConfig.OWNER_MAIL).put("mic", granted(Manifest.permission.RECORD_AUDIO)).put("sr", Speech.available(this)).put("notif", m.areNotificationsEnabled())
          .put("exact", Oven.exact(this)).put("full", Oven.full(this)).put("batt", p.isIgnoringBatteryOptimizations(getPackageName())).put("cam", granted(Manifest.permission.CAMERA)).put("kiosk", kiosk()).put("pinned", pinned()) + ")");
    } catch (Exception ignored) { }
  }
  private void ask(String w) {
    Uri pkg = Uri.parse("package:" + getPackageName()); String perm = "mic".equals(w) ? Manifest.permission.RECORD_AUDIO : "cam".equals(w) ? Manifest.permission.CAMERA : "notif".equals(w) && Build.VERSION.SDK_INT >= 33 ? Manifest.permission.POST_NOTIFICATIONS : null;
    try {
      if (perm != null && !granted(perm) && (!sp().getBoolean("a_" + w, false) || shouldShowRequestPermissionRationale(perm))) { sp().edit().putBoolean("a_" + w, true).apply(); requestPermissions(new String[]{perm}, 0); return; }
      switch (w) {
        case "batt": out(new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, pkg)); break;
        case "notif": out(new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, getPackageName())); break;
        case "full": if (Build.VERSION.SDK_INT >= 34) out(new Intent(Settings.ACTION_MANAGE_APP_USE_FULL_SCREEN_INTENT, pkg)); break;
        case "exact": if (Build.VERSION.SDK_INT >= 31) out(new Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM, pkg)); break;
        case "pin": out(new Intent(Settings.ACTION_SECURITY_SETTINGS)); break;
        default: out(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, pkg));
      }
    } catch (RuntimeException e) { out(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, pkg)); }
  }

  private void prn(String id, boolean ok, String m) { js("window.__bpPrn&&__bpPrn(" + id + "," + ok + "," + JSONObject.quote(m) + ")"); }
  private void btList() { String id = btAsk; btAsk = null; if (id == null) return; try { prn(id, true, Printer.btList(this)); } catch (Exception e) { prn(id, false, String.valueOf(e.getMessage())); } }

  /* ---------- font delle ricevute dentro l'app: subito pronti e senza rete ---------- */
  private WebResourceResponse font(WebResourceRequest r) {
    Uri u = r.getUrl(); if (!inside(u)) return null; String p = u.getPath().substring(base.length());
    if (!p.matches("fonts/[a-z0-9-]+\\.woff2")) return null;
    try { return new WebResourceResponse("font/woff2", null, 200, "OK", Collections.singletonMap("Cache-Control", "max-age=31536000"), getAssets().open(p)); } catch (Exception e) { return null; }
  }

  private void take(JSONObject o) {
    String u = o.optString("url");
    TrackService.url = u.startsWith("https://") ? u : ""; TrackService.key = o.optString("key"); TrackService.email = o.optString("email");
    TrackService.token = o.optString("token"); TrackService.exp = o.optLong("exp"); TrackService.lang = o.optString("lang", "it");
  }

  private void beginTrack() {
    if (TrackService.url.isEmpty() || TrackService.token.isEmpty()) { toPage(false, "accesso non valido"); return; }
    if (!granted(Manifest.permission.ACCESS_FINE_LOCATION)) {
      new AlertDialog.Builder(this).setTitle(TrackService.tr("La tua posizione", "مكانك وإنت بتوصّل"))
          .setMessage(TrackService.tr("Serve per mostrare al cliente dove sei, solo durante le consegne. Continua anche con Google Maps aperto e si ferma da sola alla fine.", "عشان الزبون يشوفك جاي، وقت التوصيل بس. بيفضل شغال وإنت فاتح جوجل مابس، وبيقف لوحده لما تخلّص."))
          .setPositiveButton(TrackService.tr("Va bene", "تمام"), (d, w) -> {
            List<String> p = new ArrayList<>(); p.add(Manifest.permission.ACCESS_FINE_LOCATION); p.add(Manifest.permission.ACCESS_COARSE_LOCATION);
            if (Build.VERSION.SDK_INT >= 33) p.add(Manifest.permission.POST_NOTIFICATIONS);
            requestPermissions(p.toArray(new String[0]), RQ_TRACK);
          }).setNegativeButton(TrackService.tr("Non ora", "مش دلوقتي"), (d, w) -> toPage(false, "posizione non consentita")).show();
      return;
    }
    android.location.LocationManager lm = (android.location.LocationManager) getSystemService(LOCATION_SERVICE);
    if (Build.VERSION.SDK_INT >= 28 && !lm.isLocationEnabled()) {
      toPage(false, TrackService.tr("Accendi il GPS del telefono", "افتح الـ GPS من الموبايل"));
      startActivity(new Intent(Settings.ACTION_LOCATION_SOURCE_SETTINGS)); return;
    }
    startForegroundService(new Intent(this, TrackService.class));
    getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    battery();
  }

  static void alerts(boolean on, String msg) { MainActivity a = self.get(); if (a != null) a.js("window.__bpAppAlerts&&__bpAppAlerts(" + on + "," + JSONObject.quote(msg) + ")"); }
  /* ---------- avvisi ordini ---------- */
  private void beginAlerts() {
    android.app.NotificationManager m = (android.app.NotificationManager) getSystemService(NOTIFICATION_SERVICE);
    if (Build.VERSION.SDK_INT >= 33 && !granted(Manifest.permission.POST_NOTIFICATIONS)) { requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, RQ_ALERT); return; }
    if (!m.areNotificationsEnabled()) { alerts(false, "blocked"); return; }
    try { startForegroundService(new Intent(this, AlertService.class)); battery(); } catch (RuntimeException e) { alerts(false, e.getClass().getSimpleName()); }
  }

  private void endTrack() {
    if (TrackService.running) startService(new Intent(this, TrackService.class).setAction("stop"));
    if (!keep && !kiosk()) getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
  }

  @SuppressLint("BatteryLife")
  private void battery() {
    PowerManager p = (PowerManager) getSystemService(POWER_SERVICE);
    if (battAsked || p.isIgnoringBatteryOptimizations(getPackageName())) return; battAsked = true;
    new AlertDialog.Builder(this).setTitle(TrackService.tr("Ultimo passo", "آخر خطوة"))
        .setMessage(TrackService.tr("Tocca «Consenti» nella prossima schermata: così il telefono non chiude l'app quando lo schermo è spento.", "في الشاشة الجاية دوس «Consenti / سماح»، عشان الموبايل ما يقفلش التطبيق والشاشة مقفولة."))
        .setPositiveButton("OK", (d, w) -> { try { startActivity(new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, Uri.parse("package:" + getPackageName()))); } catch (Exception ignored) { } }).show();
  }

  /* ---------- voce (la WebView di Android non ha speechSynthesis) ---------- */
  private String voices() {
    StringBuilder b = new StringBuilder("[");
    for (String l : new String[]{"it-IT", "ar-EG", "ar-SA", "ar"}) { try { if (tts.isLanguageAvailable(Locale.forLanguageTag(l)) >= TextToSpeech.LANG_AVAILABLE) b.append(b.length() > 1 ? "," : "").append('"').append(l).append('"'); } catch (Exception ignored) { } }
    return b.append("]").toString();
  }
  private void say(JSONObject o) {
    String id = String.valueOf(o.optInt("id"));
    if (!ttsOk) { js("window.__bpTtsEv&&__bpTtsEv(" + id + ",'error')"); return; }
    Locale l = Locale.forLanguageTag(o.optString("lang", "it-IT"));
    if (tts.setLanguage(l) < TextToSpeech.LANG_AVAILABLE) { js("window.__bpTtsEv&&__bpTtsEv(" + id + ",'error')"); return; }
    tts.setSpeechRate((float) Math.max(.5, Math.min(2, o.optDouble("rate", 1))));
    Bundle p = new Bundle(); p.putFloat(TextToSpeech.Engine.KEY_PARAM_VOLUME, (float) Math.max(0, Math.min(1, o.optDouble("vol", 1))));
    tts.speak(o.optString("text"), TextToSpeech.QUEUE_ADD, p, id);
  }

  /* ---------- permessi, foto, file ---------- */
  private void webPerm(PermissionRequest r) {
    if (!same(r.getOrigin().toString())) { r.deny(); return; }
    List<String> need = new ArrayList<>();
    for (String x : r.getResources()) {
      if (PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(x)) need.add(Manifest.permission.RECORD_AUDIO);
      else if (PermissionRequest.RESOURCE_VIDEO_CAPTURE.equals(x)) need.add(Manifest.permission.CAMERA);
      else { r.deny(); return; }
    }
    boolean all = true; for (String n : need) all &= granted(n);
    if (all) r.grant(r.getResources()); else { webAsk = r; requestPermissions(need.toArray(new String[0]), RQ_WEB); }
  }

  @Override public void onRequestPermissionsResult(int rq, String[] p, int[] g) {
    boolean ok = g.length > 0; for (int i = 0; i < g.length; i++) if (!Manifest.permission.POST_NOTIFICATIONS.equals(p[i]) && !Manifest.permission.ACCESS_COARSE_LOCATION.equals(p[i])) ok &= g[i] == PackageManager.PERMISSION_GRANTED;
    if (rq == RQ_TRACK) {
      if (ok) beginTrack();
      else { toPage(false, "posizione non consentita");
        if (!shouldShowRequestPermissionRationale(Manifest.permission.ACCESS_FINE_LOCATION)) startActivity(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getPackageName()))); }
    } else if (rq == RQ_WEB && webAsk != null) { if (ok) webAsk.grant(webAsk.getResources()); else webAsk.deny(); webAsk = null; }
    else if (rq == RQ_ALERT) {
      if (granted(Manifest.permission.POST_NOTIFICATIONS)) beginAlerts();
      else { alerts(false, "denied");
        if (!shouldShowRequestPermissionRationale(Manifest.permission.POST_NOTIFICATIONS)) startActivity(new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, getPackageName())); }
    }
    else if (rq == RQ_MIC && micAsk != null) { JSONObject o = micAsk; micAsk = null; if (ok) speech.start(o); else { String i = String.valueOf(o.optInt("id")); js("window.__bpSr&&(__bpSr(" + i + ",'error','not-allowed'),__bpSr(" + i + ",'end',null))"); } }
    else if (rq == RQ_CALLS) { callsInfo(); if (granted(Manifest.permission.READ_PHONE_STATE)) battery(); else if (!shouldShowRequestPermissionRationale(Manifest.permission.READ_PHONE_STATE)) startActivity(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getPackageName()))); }
    else if (rq == 0) info();
    else if (rq == RQ_BT) btList();
    else if (rq == RQ_GEO && geoAsk != null) { geoAsk.invoke(origin, ok, false); geoAsk = null; }
  }

  private boolean choose(ValueCallback<Uri[]> cb, WebChromeClient.FileChooserParams p) {
    if (fileCb != null) fileCb.onReceiveValue(null); fileCb = cb; photo = null;
    Intent pick = p.createIntent(); if (p.getMode() == WebChromeClient.FileChooserParams.MODE_OPEN_MULTIPLE) pick.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
    Intent all = Intent.createChooser(pick, null);
    boolean img = false; for (String t : p.getAcceptTypes()) img |= t.startsWith("image") || t.startsWith(".jp") || t.startsWith(".png");
    if (img && granted(Manifest.permission.CAMERA)) try {
      File d = new File(getCacheDir(), "foto"); d.mkdirs();
      photo = FileProvider.getUriForFile(this, getPackageName() + ".files", new File(d, "f" + System.currentTimeMillis() + ".jpg"));
      Intent cam = new Intent(MediaStore.ACTION_IMAGE_CAPTURE).putExtra(MediaStore.EXTRA_OUTPUT, photo).addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_READ_URI_PERMISSION);
      if (p.isCaptureEnabled()) all = cam; else all.putExtra(Intent.EXTRA_INITIAL_INTENTS, new Intent[]{cam});
    } catch (Exception e) { photo = null; }
    else if (img) requestPermissions(new String[]{Manifest.permission.CAMERA}, 0); /* dalla prossima volta c'e' anche la fotocamera */
    try { startActivityForResult(all, RQ_FILE); return true; } catch (Exception e) { fileCb = null; return false; }
  }

  @Override protected void onActivityResult(int rq, int res, Intent d) {
    if (rq != RQ_FILE || fileCb == null) return;
    Uri[] r = null;
    if (res == RESULT_OK) {
      if (d != null && d.getClipData() != null) { r = new Uri[d.getClipData().getItemCount()]; for (int i = 0; i < r.length; i++) r[i] = d.getClipData().getItemAt(i).getUri(); }
      else if (d != null && d.getData() != null) r = new Uri[]{d.getData()};
      else if (photo != null) r = new Uri[]{photo};
    }
    fileCb.onReceiveValue(r); fileCb = null;
  }

  /* ---------- senza rete ---------- */
  /** Appena installata o con il Wi-Fi che si sta collegando il primo caricamento può fallire: riprova da sola prima di dire «nessuna connessione». */
  private int tries = 0; private String why = "";
  private void again() {
    if (tries < 4) { int n = ++tries; if (err == null && n == 1) splash(); h.postDelayed(() -> { if (failed && web != null) web.loadUrl(BuildConfig.START_URL); }, 500L * n * n); return; }
    if (err != null) { root.removeView(err); err = null; } offline(true); h.postDelayed(() -> { if (failed && err != null && web != null) { tries = 3; web.loadUrl(BuildConfig.START_URL); } }, 8000);
  }
  private void splash() {
    LinearLayout l = new LinearLayout(this); l.setOrientation(LinearLayout.VERTICAL); l.setGravity(Gravity.CENTER); l.setBackgroundColor(getColor(R.color.brand));
    android.widget.ProgressBar p = new android.widget.ProgressBar(this); p.setIndeterminateTintList(android.content.res.ColorStateList.valueOf(0xFFFFFFFF)); l.addView(p); TextView t = new TextView(this); t.setText("\nApro il gestionale…\nبيفتح…"); t.setTextSize(19); t.setTextColor(0xFFFFFFFF); t.setGravity(Gravity.CENTER); l.addView(t);
    err = l; root.addView(l, new FrameLayout.LayoutParams(-1, -1));
  }

  private void offline(boolean on) {
    if (!on) { if (err != null) { root.removeView(err); err = null; } return; }
    if (err != null) return;
    LinearLayout l = new LinearLayout(this); l.setOrientation(LinearLayout.VERTICAL); l.setGravity(Gravity.CENTER); l.setBackgroundColor(getColor(R.color.brand)); l.setPadding(60, 60, 60, 60);
    TextView t = new TextView(this); t.setText("📡\n\nNessuna connessione\nمفيش نت\n\nRiprovo da sola…\nبجرّب لوحدي كل شوية\n\n" + why); t.setTextSize(22); t.setTextColor(0xFFFFFFFF); t.setGravity(Gravity.CENTER); l.addView(t);
    Button b = new Button(this); b.setText("Riprova · جرّب تاني"); b.setOnClickListener(v -> { tries = 0; web.loadUrl(BuildConfig.START_URL); }); LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(-2, -2); lp.topMargin = 60; l.addView(b, lp);
    err = l; root.addView(l, new FrameLayout.LayoutParams(-1, -1));
  }

  @Override public void onBackPressed() {
    if (full != null) { if (fullCb != null) fullCb.onCustomViewHidden(); return; }
    if (web == null) { if (!kiosk()) moveTaskToBack(true); return; }
    if (err != null) { if (!kiosk()) moveTaskToBack(true); return; }
    web.evaluateJavascript("(function(){try{if(window.bpBack){bpBack();return 1}}catch(e){}return 0})()", r -> {
      if ("1".equals(r) || web == null) return;
      if (web.canGoBack()) web.goBack(); else if (!kiosk()) moveTaskToBack(true);
    });
  }
  @Override protected void onResume() { super.onResume(); front = true; Oven.hush(getApplicationContext()); ovenEvents(); js("window.__bpAppFront&&__bpAppFront()"); awake(); bars(); info(); }
  @Override protected void onPause() { front = false; super.onPause(); }
  @Override public void onWindowFocusChanged(boolean f) { super.onWindowFocusChanged(f); if (f) bars(); }
  @Override protected void onStop() { super.onStop(); if (web != null && !TrackService.running && !AlertService.running) web.onPause(); }
  @Override protected void onStart() { super.onStart(); if (web != null) web.onResume(); if (kiosk()) h.postDelayed(() -> { if (front && kiosk() && !pinned()) try { startLockTask(); } catch (RuntimeException ignored) { } }, 600); }
  @Override protected void onDestroy() { speech.stopNow(); if (tts != null) tts.shutdown(); if (web != null) { root.removeView(web); web.destroy(); web = null; } super.onDestroy(); }
}
