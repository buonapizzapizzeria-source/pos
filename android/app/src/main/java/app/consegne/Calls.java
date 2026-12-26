package app.consegne;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.job.JobInfo;
import android.app.job.JobParameters;
import android.app.job.JobScheduler;
import android.app.job.JobService;
import android.content.BroadcastReceiver;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.os.Build;
import android.os.Environment;
import android.os.SystemClock;
import android.provider.CallLog;
import android.provider.MediaStore;
import android.security.keystore.KeyGenParameterSpec;
import android.security.keystore.KeyProperties;
import android.telephony.TelephonyManager;
import android.util.Base64;
import java.io.File;
import java.io.FileInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.StandardCopyOption;
import java.security.KeyStore;
import java.text.SimpleDateFormat;
import java.util.Collections;
import java.util.Date;
import java.util.HashSet;
import java.util.Locale;
import java.util.Set;
import java.util.TimeZone;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import javax.crypto.Cipher;
import javax.crypto.KeyGenerator;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * Chiamate del locale (1.8), al posto di MacroDroid: segna chi chiama, chi risponde e quanto dura, e appena si riaggancia
 * manda la registrazione fatta dal telefono (l'app non registra nulla da sola). La chiave segreta la scrive il titolare nell'app ed e' cifrata dal telefono.
 */
public final class Calls extends BroadcastReceiver {
  static final ExecutorService X = Executors.newCachedThreadPool();
  private static final String KEY = "bp_calls";
  static final Set<String> busy = Collections.synchronizedSet(new HashSet<>());

  static SharedPreferences sp(Context c) { return c.getSharedPreferences("calls", Context.MODE_PRIVATE); }
  static boolean has(Context c, String p) { return c.checkSelfPermission(p) == PackageManager.PERMISSION_GRANTED; }
  static String audioPerm() { return Build.VERSION.SDK_INT >= 33 ? "android.permission.READ_MEDIA_AUDIO" : Manifest.permission.READ_EXTERNAL_STORAGE; }
  static boolean on(Context c) { return sp(c).getBoolean("on", false); }

  /* ---------- stato del telefono ---------- */
  @Override public void onReceive(Context c0, Intent i) {
    if (!TelephonyManager.ACTION_PHONE_STATE_CHANGED.equals(i.getAction())) return;
    Context c = c0.getApplicationContext(); if (!on(c)) return;
    String s = i.getStringExtra(TelephonyManager.EXTRA_STATE); @SuppressWarnings("deprecation") String n = i.getStringExtra(TelephonyManager.EXTRA_INCOMING_NUMBER);
    step(c, s, n == null ? "" : n.trim(), System.currentTimeMillis());
  }

  /** Android manda lo stesso stato due volte (senza e con il numero): si completa, non si ripete. */
  static synchronized void step(Context c, String s, String n, long now) {
    SharedPreferences p = sp(c); int st = p.getInt("st", 0); if (st != 0 && now - p.getLong("t0", now) > 6 * 3600_000L) st = 0;
    if (TelephonyManager.EXTRA_STATE_RINGING.equals(s)) {
      if (st == 0) { p.edit().putInt("st", 1).putBoolean("in", true).putString("num", n).putLong("t0", now).putLong("off", 0).putString("rung", "").commit(); keep(c); st = 1; }
      if (!n.isEmpty()) {
        if (st == 1 && p.getString("num", "").isEmpty()) p.edit().putString("num", n).commit();
        if (!p.getString("rung", "").contains("|" + n)) { p.edit().putString("rung", p.getString("rung", "") + "|" + n).commit(); row(c, n, "ringing", -1); }
      }
    } else if (TelephonyManager.EXTRA_STATE_OFFHOOK.equals(s)) {
      if (st == 0) { p.edit().putInt("st", 2).putBoolean("in", false).putString("num", n).putLong("t0", now).putLong("off", now).putString("rung", "").putBoolean("ans", false).commit(); keep(c); }
      else if (st == 1) { p.edit().putInt("st", 2).putLong("off", now).putBoolean("ans", false).commit(); }
      if (!n.isEmpty() && p.getString("num", "").isEmpty()) p.edit().putString("num", n).commit();
      String num = p.getString("num", ""); if (p.getBoolean("in", false) && !num.isEmpty() && !p.getBoolean("ans", false)) { p.edit().putBoolean("ans", true).commit(); row(c, num, "answered", -1); }
    } else if (TelephonyManager.EXTRA_STATE_IDLE.equals(s) && st != 0) {
      p.edit().putInt("st", 0).commit();
      String num = p.getString("num", "").isEmpty() ? n : p.getString("num", ""); boolean in = p.getBoolean("in", false); long t0 = p.getLong("t0", now), off = p.getLong("off", 0); String rung = p.getString("rung", "");
      X.execute(() -> { try { end(c, in, num, t0, off, now, rung); } finally { free(c); } });
    }
  }

  static void end(Context c, boolean in, String num, long t0, long off, long now, String rung) {
    SharedPreferences p = sp(c); boolean talk = off > 0; int dur = talk ? (int) Math.max(1, Math.round((now - off) / 1000.0)) : 0;
    boolean send = talk && dur >= 3 && p.getBoolean("up", true) && (in || p.getBoolean("out", true));
    Future<?> up = null;
    if (send) { X.execute(() -> warm(c)); final String fn = num; up = X.submit(() -> record(c, fn, t0, off, now)); }
    if (in && talk && !num.isEmpty()) row(c, num, "answered", dur);
    /* le chiamate fatte da noi non hanno una riga: il registro del gestionale tiene solo quelle in arrivo */
    /* il registro del telefono dice con certezza chi e' rimasto senza risposta (anche la seconda chiamata arrivata mentre si parlava) */
    if (in && (!talk || rung.indexOf('|', 1) > 0)) missed(c, in && talk ? num : "", num, t0);
    if (up != null) try { up.get(); } catch (Exception ignored) { }
  }

  private static void missed(Context c, String skip, String num, long t0) {
    Set<String> done = new HashSet<>(); if (!skip.isEmpty()) done.add(k9(skip));
    if (has(c, Manifest.permission.READ_CALL_LOG)) for (int k = 0; k < 12; k++) {
      SystemClock.sleep(300);
      try (Cursor q = c.getContentResolver().query(CallLog.Calls.CONTENT_URI, new String[]{CallLog.Calls.NUMBER, CallLog.Calls.TYPE}, CallLog.Calls.DATE + ">=?", new String[]{String.valueOf(t0 - 4000)}, CallLog.Calls.DATE + " DESC")) {
        while (q != null && q.moveToNext()) {
          String n = q.getString(0); int ty = q.getInt(1); if (n == null || n.isEmpty() || !done.add(k9(n))) continue;
          if (ty == CallLog.Calls.MISSED_TYPE) row(c, n, "missed", -1); else if (ty == CallLog.Calls.REJECTED_TYPE || ty == CallLog.Calls.BLOCKED_TYPE) row(c, n, "rejected", -1);
        }
      } catch (RuntimeException e) { break; }
      if (done.size() > (skip.isEmpty() ? 0 : 1)) return;
    }
    if (skip.isEmpty() && !num.isEmpty() && done.isEmpty()) row(c, num, "missed", -1);
  }
  static String k9(String n) { String d = n.replaceAll("\\D", ""); return d.length() > 9 ? d.substring(d.length() - 9) : d; }

  /** Una riga in incoming_calls: 3 tentativi veloci. */
  static void row(Context c, String num, String status, int dur) {
    if (num.length() < 5 || num.length() > 20) return;
    X.execute(() -> {
      try {
        JSONObject o = new JSONObject().put("phone", num).put("status", status); if (dur >= 0) o.put("duration_sec", dur); byte[] b = o.toString().getBytes(StandardCharsets.UTF_8); int code = 0;
        for (int k = 0; k < 3; k++) { code = post(c, "/rest/v1/incoming_calls", b, null, "application/json", null); if (code > 0 && code < 500) break; SystemClock.sleep(900 * (k + 1)); }
        sp(c).edit().putInt("rowCode", code).putLong("rowT", System.currentTimeMillis()).apply(); MainActivity.calls();
      } catch (Exception ignored) { }
    });
  }

  /* ---------- registrazione ---------- */
  private static final String[] DIRS = {"Recordings/Call", "Call", "Recordings/Call Recordings", "Recordings/CallRecordings", "MIUI/sound_recorder/call_rec", "Music/Recordings/Call Recordings", "Record/PhoneRecord", "Sounds/CallRecord", "Recordings"};
  private static boolean audio(String n) { return n.toLowerCase(Locale.ROOT).matches(".*\\.(m4a|mp4|aac|amr|mp3|wav|3gp|ogg)$"); }

  static File newest(Context c, long from) {
    File best = null; File root = Environment.getExternalStorageDirectory();
    for (String d : DIRS) { File[] l = new File(root, d).listFiles(); if (l == null) continue; for (File f : l) if (f.isFile() && audio(f.getName()) && f.lastModified() >= from && f.length() > 0 && (best == null || f.lastModified() > best.lastModified())) best = f; if (best != null) return best; }
    try (Cursor q = c.getContentResolver().query(MediaStore.Audio.Media.EXTERNAL_CONTENT_URI, new String[]{MediaStore.Audio.Media.DATA}, MediaStore.Audio.Media.DATE_MODIFIED + ">=? AND " + MediaStore.Audio.Media.DATA + " LIKE '%all%'", new String[]{String.valueOf(from / 1000)}, MediaStore.Audio.Media.DATE_MODIFIED + " DESC")) {
      if (q != null && q.moveToFirst()) { File f = new File(q.getString(0)); if (f.canRead()) return f; }
    } catch (RuntimeException ignored) { }
    return null;
  }

  static String name(String num, long t0, String ext) {
    SimpleDateFormat f = new SimpleDateFormat("yyMMdd_HHmmss", Locale.ROOT); f.setTimeZone(TimeZone.getTimeZone("Europe/Rome")); String d = num.replaceAll("\\D", "");
    if (d.length() == 10 && d.startsWith("3") || d.startsWith("0") && !d.startsWith("00")) d = "39" + d; else if (d.startsWith("00")) d = d.substring(2);
    String w = f.format(new Date(t0)); /* prima l'ora: il server legge il primo gruppo «6 cifre_6 cifre» come data, e il numero attaccato alla data lo confondeva */
    return "Registrazione_chiamata_" + w + (d.length() >= 9 ? "__" + d + "_" + w : "") + "." + ext;
  }
  private static volatile long find = 0, ready = 0, sent = 0;
  static File box(Context c) { File d = new File(c.getFilesDir(), "chiamate"); d.mkdirs(); return d; }

  /** Il telefono chiude il file circa mezzo secondo dopo la fine: si parte appena e' completo, senza attese fisse. */
  private static void record(Context c, String num, long t0, long off, long now) {
    long s0 = SystemClock.elapsedRealtime(), size = -1; File f = null; String last = sp(c).getString("lastFile", "");
    while (SystemClock.elapsedRealtime() - s0 < 25_000) {
      File g = newest(c, off - 3000);
      if (g != null && !g.getPath().equals(last)) { long z = g.length(); if (f != null && f.equals(g) && z == size && Audio.ready(g)) break; f = g; size = z; }
      SystemClock.sleep(150);
    }
    if (f == null || !Audio.ready(f)) { note(c, "", 0, f == null ? -10 : -11, 0, 0); return; }
    long found = SystemClock.elapsedRealtime() - s0; sp(c).edit().putString("lastFile", f.getPath()).commit(); long raw = f.length(); String x = f.getName().substring(f.getName().lastIndexOf('.') + 1).toLowerCase(Locale.ROOT); File out = null;
    File tmp = new File(c.getCacheDir(), "c" + now + ".m4a");
    try {
      /* si alleggerisce solo se cosi' arriva prima: velocita' della linea e del telefono misurate sulle chiamate precedenti (byte al ms, ms per MB) */
      float net = sp(c).getFloat("net", 600), cpu = sp(c).getFloat("cpu", 900); double plain = raw / net, light = raw / 1048576.0 * cpu + raw * .3 / net; boolean small = false;
      if (raw > 250_000 && light < plain * .9) { long q = SystemClock.elapsedRealtime(); small = Audio.shrink(f, tmp, (long) (600 + plain)); float took = (SystemClock.elapsedRealtime() - q) * 1048576f / raw; sp(c).edit().putFloat("cpu", small ? cpu * .4f + took * .6f : Math.max(cpu * 1.6f, took * 1.3f)).apply(); }
      if (small && tmp.length() > 2000 && tmp.length() < raw * .8) { out = new File(box(c), name(num, t0, "m4a")); Files.move(tmp.toPath(), out.toPath(), StandardCopyOption.REPLACE_EXISTING); }
      else { out = new File(box(c), name(num, t0, x)); Files.copy(f.toPath(), out.toPath(), StandardCopyOption.REPLACE_EXISTING); }
    } catch (IOException e) { note(c, "", 0, -12, raw, 0); return; } finally { tmp.delete(); }
    ready = SystemClock.elapsedRealtime() - s0 - found; find = found; if (!upload(c, out, raw, s0)) later(c);
  }

  /** true = finito (arrivato o inutile riprovare). Il file resta in coda finche' il server non risponde. */
  static boolean upload(Context c, File f, long raw, long s0) {
    if (!busy.add(f.getName())) return true;
    try {
      if (!f.exists()) return true; long kb = f.length(); int code = 0; boolean m4a = f.getName().endsWith(".m4a") || f.getName().endsWith(".mp4");
      long u0 = SystemClock.elapsedRealtime();
      for (int k = 0; k < 2; k++) { u0 = SystemClock.elapsedRealtime(); code = post(c, "/functions/v1/call-draft", null, f, m4a ? "audio/mp4" : "application/octet-stream", f.getName()); if (code > 0 && code < 500 && code != 429) break; SystemClock.sleep(700); }
      sent = SystemClock.elapsedRealtime() - u0; if (code >= 200 && code < 300 && kb > 60_000) { float v = kb / (float) Math.max(1, sent); sp(c).edit().putFloat("net", sp(c).getFloat("net", v) * .4f + v * .6f).apply(); }
      note(c, f.getName(), s0 > 0 ? SystemClock.elapsedRealtime() - s0 : 0, code, raw, kb);
      boolean end = code >= 200 && code < 300 || code == 409 || code == 400 || code == 413; if (end) f.delete();
      return end || code == 401; /* chiave sbagliata: il file aspetta, si rimanda quando la chiave e' corretta */
    } finally { busy.remove(f.getName()); }
  }
  static boolean flush(Context c) {
    boolean all = true; File[] l = box(c).listFiles(); if (l == null) return true;
    for (File f : l) { if (System.currentTimeMillis() - f.lastModified() > 2 * 86400_000L) { f.delete(); continue; } all &= upload(c, f, 0, 0); } return all;
  }
  static void later(Context c) {
    c.getSystemService(JobScheduler.class).schedule(new JobInfo.Builder(771, new ComponentName(c, Retry.class)).setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY).setBackoffCriteria(10_000, JobInfo.BACKOFF_POLICY_LINEAR).build());
  }
  /** Riprova da solo quando torna la rete. */
  public static final class Retry extends JobService {
    @Override public boolean onStartJob(JobParameters p) { X.execute(() -> { boolean ok = flush(getApplicationContext()); jobFinished(p, !ok); }); return true; }
    @Override public boolean onStopJob(JobParameters p) { return true; }
  }

  /* ---------- rete ---------- */
  private static HttpURLConnection open(Context c, String path) throws IOException {
    String u = sp(c).getString("url", ""); if (!u.startsWith("https://")) throw new IOException("manca l'indirizzo");
    HttpURLConnection h = (HttpURLConnection) new URL(u + path).openConnection(); h.setConnectTimeout(6000); h.setReadTimeout(20_000); return h;
  }
  /** Apre la linea sicura e sveglia la funzione mentre il file si prepara. */
  static void warm(Context c) { try { HttpURLConnection h = open(c, "/functions/v1/call-draft"); h.setRequestMethod("OPTIONS"); h.getResponseCode(); eat(h); } catch (Exception ignored) { } }
  private static void eat(HttpURLConnection h) { try (InputStream i = h.getResponseCode() < 400 ? h.getInputStream() : h.getErrorStream()) { byte[] b = new byte[2048]; while (i != null && i.read(b) >= 0) { /* la connessione resta riutilizzabile */ } } catch (IOException ignored) { } }

  static int post(Context c, String path, byte[] body, File f, String type, String name) {
    try {
      String sec = secret(c); if (sec.isEmpty()) return 401; HttpURLConnection h = open(c, path); h.setRequestMethod("POST"); h.setDoOutput(true); h.setRequestProperty("x-call-secret", sec); h.setRequestProperty("Content-Type", type);
      if (f == null) { String k = sp(c).getString("key", ""); h.setRequestProperty("apikey", k); h.setRequestProperty("Prefer", "return=minimal"); if (k.startsWith("ey")) h.setRequestProperty("Authorization", "Bearer " + k); }
      if (name != null) h.setRequestProperty("x-file-name", name);
      h.setFixedLengthStreamingMode(f == null ? body.length : f.length());
      try (OutputStream o = h.getOutputStream()) { if (f == null) o.write(body); else try (FileInputStream in = new FileInputStream(f)) { byte[] b = new byte[32768]; int n; while ((n = in.read(b)) > 0) o.write(b, 0, n); } }
      int code = h.getResponseCode(); eat(h); return code;
    } catch (Exception e) { return 0; }
  }

  /* ---------- chiave segreta: cifrata con il Keystore del telefono ---------- */
  private static SecretKey aes() throws Exception {
    KeyStore k = KeyStore.getInstance("AndroidKeyStore"); k.load(null); SecretKey s = (SecretKey) k.getKey(KEY, null); if (s != null) return s;
    KeyGenerator g = KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, "AndroidKeyStore");
    g.init(new KeyGenParameterSpec.Builder(KEY, KeyProperties.PURPOSE_ENCRYPT | KeyProperties.PURPOSE_DECRYPT).setBlockModes(KeyProperties.BLOCK_MODE_GCM).setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE).build()); return g.generateKey();
  }
  static void secret(Context c, String v) throws Exception {
    Cipher x = Cipher.getInstance("AES/GCM/NoPadding"); x.init(Cipher.ENCRYPT_MODE, aes()); byte[] e = x.doFinal(v.trim().getBytes(StandardCharsets.UTF_8));
    sp(c).edit().putString("sec", Base64.encodeToString(x.getIV(), Base64.NO_WRAP) + ":" + Base64.encodeToString(e, Base64.NO_WRAP)).commit();
  }
  static String secret(Context c) {
    String s = sp(c).getString("sec", ""); int i = s.indexOf(':'); if (i < 0) return "";
    try { Cipher x = Cipher.getInstance("AES/GCM/NoPadding"); x.init(Cipher.DECRYPT_MODE, aes(), new GCMParameterSpec(128, Base64.decode(s.substring(0, i), Base64.NO_WRAP))); return new String(x.doFinal(Base64.decode(s.substring(i + 1), Base64.NO_WRAP)), StandardCharsets.UTF_8); } catch (Exception e) { return ""; }
  }

  /* ---------- cosa vede il titolare nella schermata «App» ---------- */
  private static synchronized void note(Context c, String name, long ms, int code, long raw, long kb) {
    try {
      JSONArray a = new JSONArray(sp(c).getString("log", "[]")), b = new JSONArray(); b.put(new JSONObject().put("t", System.currentTimeMillis()).put("ms", ms).put("code", code).put("raw", raw).put("size", kb).put("find", find).put("comp", ready).put("send", sent));
      for (int i = 0; i < a.length() && i < 7; i++) b.put(a.get(i)); sp(c).edit().putString("log", b.toString()).commit();
    } catch (Exception ignored) { }
    MainActivity.calls();
  }
  static JSONObject info(Context c) throws Exception {
    SharedPreferences p = sp(c); File[] q = box(c).listFiles(); File rec = has(c, audioPerm()) ? newest(c, 0) : null;
    return new JSONObject().put("on", on(c)).put("up", p.getBoolean("up", true)).put("out", p.getBoolean("out", true)).put("phone", has(c, Manifest.permission.READ_PHONE_STATE)).put("log", has(c, Manifest.permission.READ_CALL_LOG)).put("audio", has(c, audioPerm()))
        .put("sec", !secret(c).isEmpty()).put("url", !p.getString("url", "").isEmpty()).put("queue", q == null ? 0 : q.length).put("row", p.getInt("rowCode", 0)).put("test", p.getInt("test", 0)).put("rec", rec == null ? 0 : rec.lastModified()).put("last", new JSONArray(p.getString("log", "[]")));
  }
  static void set(Context c, JSONObject o) {
    SharedPreferences.Editor e = sp(c).edit(); for (String k : new String[]{"on", "up", "out"}) if (o.has(k)) e.putBoolean(k, o.optBoolean(k));
    String u = o.optString("url"); if (u.matches("https://[a-z0-9-]+\\.supabase\\.co")) e.putString("url", u); if (!o.optString("key").isEmpty()) e.putString("key", o.optString("key")); if (o.has("lang")) e.putString("lang", o.optString("lang")); e.commit();
  }
  /** Prova la chiave senza creare niente: un corpo vuoto riceve 400 se la chiave e' giusta e 401 se e' sbagliata. */
  static void test(Context c) { X.execute(() -> { int k = post(c, "/functions/v1/call-draft", new byte[1], null, "audio/mp4", null); sp(c).edit().putInt("test", k == 400 ? 200 : k == 0 ? -1 : k).commit(); if (k == 400) flush(c); MainActivity.calls(); }); }

  /* ---------- processo sveglio durante la chiamata ---------- */
  @SuppressLint("NewApi") private static void keep(Context c) { try { c.startForegroundService(new Intent(c, CallService.class)); } catch (RuntimeException e) { /* senza «Batteria senza limiti» Android puo' rifiutare: si lavora lo stesso, e la coda riprova */ } }
  private static void free(Context c) { if (sp(c).getInt("st", 0) == 0) CallService.stop(); File[] q = box(c).listFiles(); if (q != null && q.length > 0) later(c); }
}
