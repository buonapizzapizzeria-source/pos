package app.consegne;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.job.JobInfo;
import android.app.job.JobParameters;
import android.app.job.JobScheduler;
import android.app.job.JobService;
import android.content.ComponentName;
import android.content.Context;
import android.content.SharedPreferences;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Date;
import java.util.Locale;
import java.util.TimeZone;
import org.json.JSONArray;
import org.json.JSONObject;

/** Meteo ogni mezz'ora (MET Norway, CC BY 4.0) alla posizione del locale, e avviso prima della pioggia. Gira anche con l'app chiusa. */
public class Rain extends JobService {
  private static final int LOOP = 71, ONCE = 72;
  private volatile Thread run;

  static void setup(Context c, JSONObject o) {
    double la = o.optDouble("lat"), lo = o.optDouble("lon"); if (Double.isNaN(la) || Double.isNaN(lo) || (la == 0 && lo == 0) || Math.abs(la) > 90 || Math.abs(lo) > 180) return;
    SharedPreferences p = Widget.sp(c); String q = String.format(Locale.US, "lat=%.2f&lon=%.2f", la, lo); boolean ch = !q.equals(p.getString("wq", "")); p.edit().putString("wq", q).putBoolean("rain", o.optBoolean("on")).apply();
    JobScheduler j = (JobScheduler) c.getSystemService(JOB_SCHEDULER_SERVICE);
    if (j.getPendingJob(LOOP) == null) j.schedule(new JobInfo.Builder(LOOP, new ComponentName(c, Rain.class)).setPeriodic(30 * 60000L).setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY).build());
    if (ch || old(p)) now(c);
  }
  private static boolean old(SharedPreferences p) { return System.currentTimeMillis() - p.getLong("wAt", 0) > 25 * 60000L; }
  static void now(Context c) {
    SharedPreferences p = Widget.sp(c); if (p.getString("wq", "").isEmpty() || !old(p)) return;
    try { ((JobScheduler) c.getSystemService(JOB_SCHEDULER_SERVICE)).schedule(new JobInfo.Builder(ONCE, new ComponentName(c, Rain.class)).setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY).setOverrideDeadline(15000).build()); } catch (RuntimeException ignored) { }
  }

  @Override public boolean onStartJob(JobParameters j) {
    Context c = getApplicationContext(); run = new Thread(() -> { boolean ok = !old(Widget.sp(c)) || load(c); if (run != Thread.currentThread()) return; if (ok) { Live.draw(c, Live.MeteoW.class); warn(c); } jobFinished(j, false); }); run.start(); return true;
  }
  @Override public boolean onStopJob(JobParameters j) { run = null; return true; }

  private static boolean load(Context c) {
    HttpURLConnection h = null;
    try {
      h = (HttpURLConnection) new URL("https://api.met.no/weatherapi/locationforecast/2.0/compact?" + Widget.sp(c).getString("wq", "")).openConnection(); h.setConnectTimeout(12000); h.setReadTimeout(12000);
      h.setRequestProperty("User-Agent", BuildConfig.APPLICATION_ID + "/" + BuildConfig.VERSION_NAME + " " + BuildConfig.OWNER_MAIL); if (h.getResponseCode() != 200) return false;
      ByteArrayOutputStream b = new ByteArrayOutputStream(); byte[] z = new byte[8192]; try (InputStream i = h.getInputStream()) { for (int n; (n = i.read(z)) > 0 && b.size() < 2_000_000; ) b.write(z, 0, n); }
      JSONArray t = new JSONObject(b.toString("UTF-8")).getJSONObject("properties").getJSONArray("timeseries"), o = new JSONArray(); SimpleDateFormat f = new SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss'Z'", Locale.US); f.setTimeZone(TimeZone.getTimeZone("UTC"));
      for (int i = 0; i < Math.min(16, t.length()); i++) {
        JSONObject x = t.getJSONObject(i), d = x.getJSONObject("data"), k = d.getJSONObject("instant").getJSONObject("details"), n = d.optJSONObject("next_1_hours"), y = n == null ? null : n.optJSONObject("details"), s = n == null ? null : n.optJSONObject("summary");
        o.put(new JSONObject().put("t", f.parse(x.getString("time")).getTime()).put("c", k.getDouble("air_temperature")).put("w", k.optDouble("wind_speed", 0) * 3.6).put("u", k.optDouble("relative_humidity", 0)).put("r", y == null ? 0 : y.optDouble("precipitation_amount", 0)).put("s", s == null ? "" : s.optString("symbol_code")));
      }
      Widget.sp(c).edit().putString("wh", o.toString()).putLong("wAt", System.currentTimeMillis()).commit(); return true;
    } catch (Exception e) { return false; } finally { if (h != null) h.disconnect(); }
  }

  static JSONArray hours(Context c) {
    JSONArray a = Live.arr(Widget.sp(c).getString("wh", "[]")), o = new JSONArray(); long n = System.currentTimeMillis(); if (n - Widget.sp(c).getLong("wAt", 0) > 5 * 3600000L) return o;
    for (int i = 0; i < a.length(); i++) if (a.optJSONObject(i).optLong("t") > n - 3600000L) o.put(a.optJSONObject(i)); return o;
  }
  static String icon(JSONObject h) { String s = h.optString("s"); return s.contains("thunder") ? "⛈️" : s.contains("snow") || s.contains("sleet") ? "🌨️" : s.contains("rain") ? "🌧️" : s.contains("fog") ? "🌫️" : s.startsWith("cloudy") ? "☁️" : s.contains("partly") ? "⛅" : s.contains("night") ? "🌙" : s.isEmpty() ? "🌡️" : "☀️"; }
  static String at(long t) { return new SimpleDateFormat("HH:mm", Locale.ITALY).format(new Date(t)); }
  static String tip(Context c, JSONArray a) {
    int k = Math.min(4, a.length()); for (int i = 0; i < k; i++) { String s = a.optJSONObject(i).optString("s"); if (s.contains("snow") || s.contains("sleet")) return Live.L(c, "neve verso le ", "تلج على ") + at(a.optJSONObject(i).optLong("t")); }
    for (int i = 0; i < k; i++) { JSONObject o = a.optJSONObject(i); if (o.optDouble("c") <= 1 && (o.optDouble("r") >= .1 || o.optDouble("u") >= 90)) return Live.L(c, "rischio ghiaccio", "ممكن جليد"); }
    for (int i = 0; i < k; i++) if (a.optJSONObject(i).optDouble("r") >= .2) return i == 0 ? Live.L(c, "piove", "بتمطر") : Live.L(c, "pioggia verso le ", "مطر على ") + at(a.optJSONObject(i).optLong("t"));
    for (int i = 0; i < k; i++) if (a.optJSONObject(i).optString("s").contains("fog")) return Live.L(c, "nebbia", "شبورة"); return Live.L(c, "strada tranquilla", "الجو هادي");
  }

  /** Una volta sola per ogni pioggia, tra 10:00 e 23:30, e solo se adesso è asciutto. */
  private static void warn(Context c) {
    SharedPreferences p = Widget.sp(c); if (!p.getBoolean("rain", false)) return; Calendar k = Calendar.getInstance(); int m = k.get(Calendar.HOUR_OF_DAY) * 60 + k.get(Calendar.MINUTE); if (m < 600 || m > 1410) return;
    JSONArray a = hours(c); if (a.length() < 2 || a.optJSONObject(0).optDouble("r") >= .2) return; JSONObject f = null; long n = System.currentTimeMillis();
    for (int i = 1; i < a.length(); i++) { JSONObject o = a.optJSONObject(i); if (o.optLong("t") - n > 2 * 3600000L) break; if (o.optDouble("r") >= .2) { f = o; break; } }
    if (f == null || n - p.getLong("told", 0) < 5 * 3600000L) return; NotificationManager q = (NotificationManager) c.getSystemService(NOTIFICATION_SERVICE); if (!q.areNotificationsEnabled()) return;
    q.createNotificationChannel(new NotificationChannel("meteo_1", Live.L(c, "Pioggia in arrivo", "تنبيه المطر"), NotificationManager.IMPORTANCE_DEFAULT)); boolean snow = f.optString("s").contains("snow");
    String x = Live.L(c, "Avvisa i rider e allunga i tempi di consegna. 💧 ", "بلّغ السواقين وزوّد وقت التوصيل. 💧 ") + String.format(Locale.ITALY, "%.1f", f.optDouble("r")) + " mm · " + Math.round(f.optDouble("c")) + "°";
    q.notify("meteo", 1, new Notification.Builder(c, "meteo_1").setSmallIcon(R.drawable.ic_stat).setColor(0xFF1D4ED8).setContentTitle((snow ? "🌨️ " + Live.L(c, "Neve verso le ", "تلج على الساعة ") : "🌧️ " + Live.L(c, "Pioggia verso le ", "مطر على الساعة ")) + at(f.optLong("t"))).setContentText(x).setStyle(new Notification.BigTextStyle().bigText(x)).setAutoCancel(true).setContentIntent(Widget.go(c, "cons")).build());
    p.edit().putLong("told", n).apply();
  }
}
