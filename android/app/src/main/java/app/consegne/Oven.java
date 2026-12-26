package app.consegne;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.media.AudioAttributes;
import android.media.AudioManager;
import android.media.RingtoneManager;
import android.os.Build;
import org.json.JSONArray;
import org.json.JSONObject;

/** Sveglia del forno: suona anche con lo schermo bloccato. Con il gestionale davanti suona la pagina, qui si tace. */
public class Oven extends BroadcastReceiver {
  private static final String CH = "forno_1", RING = "ring", DONE = "done", PLUS = "plus";
  private static int volume = -1;

  private static SharedPreferences sp(Context c) { return c.getSharedPreferences("forno", Context.MODE_PRIVATE); }
  private static JSONArray arr(Context c, String k) { try { return new JSONArray(sp(c).getString(k, "[]")); } catch (Exception e) { return new JSONArray(); } }
  private static NotificationManager nm(Context c) { return (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE); }
  private static int code(String id) { return id.hashCode() & 0xfffffff; }
  static JSONArray list(Context c) { return arr(c, "l"); }
  static JSONObject find(Context c, String id) { JSONArray a = arr(c, "l"); for (int i = 0; i < a.length(); i++) if (id.equals(a.optJSONObject(i).optString("id"))) return a.optJSONObject(i); return null; }

  private static PendingIntent pi(Context c, String act, String id) {
    return PendingIntent.getBroadcast(c, code(id), new Intent(c, Oven.class).setAction(act).putExtra("id", id), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
  }

  /** La pagina manda ogni volta tutti i timer: quelli spariti si cancellano. */
  static synchronized void sync(Context c, JSONArray n, String lang) {
    JSONArray old = arr(c, "l"); AlarmManager m = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
    for (int i = 0; i < old.length(); i++) {
      String id = old.optJSONObject(i).optString("id"); boolean keep = false; long end = 0;
      for (int k = 0; k < n.length(); k++) if (id.equals(n.optJSONObject(k).optString("id"))) { keep = true; end = n.optJSONObject(k).optLong("end"); }
      if (!keep) m.cancel(pi(c, RING, id));
      if (!keep || end > System.currentTimeMillis()) quiet(c, id);
    }
    sp(c).edit().putString("l", n.toString()).putString("lang", lang).commit();
    for (int k = 0; k < n.length(); k++) set(c, m, n.optJSONObject(k));
    Live.draw(c, Live.OvenW.class);
  }

  private static void set(Context c, AlarmManager m, JSONObject o) {
    long end = o.optLong("end"); if (end <= System.currentTimeMillis()) return;
    PendingIntent p = pi(c, RING, o.optString("id"));
    try { m.setAlarmClock(new AlarmManager.AlarmClockInfo(end, home(c)), p); }
    catch (SecurityException e) { m.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, end, p); }
  }
  private static PendingIntent home(Context c) { return PendingIntent.getActivity(c, 21, new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK), PendingIntent.FLAG_IMMUTABLE); }

  @Override public void onReceive(Context c, Intent i) {
    String id = i.getStringExtra("id"), a = i.getAction(); if (id == null || a == null) return;
    if (RING.equals(a)) ring(c, id); else if (DONE.equals(a)) act(c, id, 0); else if (PLUS.equals(a)) act(c, id, 1);
  }

  private static void ring(Context c, String id) {
    Live.draw(c, Live.OvenW.class); JSONObject o = find(c, id); if (o == null || MainActivity.front) return;
    String lg = sp(c).getString("lang", "it"); boolean ar = "ar".equals(lg);
    NotificationChannel ch = new NotificationChannel(CH, ar ? "منبه الفرن" : "Sveglia del forno", NotificationManager.IMPORTANCE_HIGH);
    ch.setSound(RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM), new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build());
    ch.enableVibration(true); ch.setVibrationPattern(new long[]{0, 700, 200, 700, 200, 700}); ch.setBypassDnd(true); ch.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC); nm(c).createNotificationChannel(ch);
    loud(c);
    PendingIntent full = PendingIntent.getActivity(c, code(id), new Intent(c, OvenActivity.class).putExtra("id", id).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_NO_USER_ACTION), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    Notification n = new Notification.Builder(c, CH).setSmallIcon(R.drawable.ic_stat).setColor(0xFFC0392B).setCategory(Notification.CATEGORY_ALARM).setVisibility(Notification.VISIBILITY_PUBLIC).setOngoing(true)
        .setContentTitle((o.optBoolean("call") ? "📣 " : "🔥 ") + o.optString("title", ar ? "طلّعه من الفرن!" : "Togli dal forno!")).setContentText(o.optString("name")).setContentIntent(full).setFullScreenIntent(full, true)
        .addAction(new Notification.Action.Builder(null, "✓ " + o.optString("ok", ar ? "طلّعته" : "L'ho tolto"), pi(c, DONE, id)).build())
        .addAction(new Notification.Action.Builder(null, o.optBoolean("call") ? (ar ? "دقيقتين" : "2 minuti") : ar ? "+1 دقيقة" : "+1 min", pi(c, PLUS, id)).build()).build();
    n.flags |= Notification.FLAG_INSISTENT; nm(c).notify("forno", code(id), n);
  }

  /** Durante la sveglia il volume «sveglia» non puo' essere troppo basso; dopo torna com'era. */
  private static void loud(Context c) {
    AudioManager m = (AudioManager) c.getSystemService(Context.AUDIO_SERVICE); int v = m.getStreamVolume(AudioManager.STREAM_ALARM), min = Math.round(m.getStreamMaxVolume(AudioManager.STREAM_ALARM) * .8f);
    if (v >= min) return; try { m.setStreamVolume(AudioManager.STREAM_ALARM, min, 0); if (volume < 0) volume = v; } catch (SecurityException ignored) { }
  }
  private static void quiet(Context c, String id) {
    nm(c).cancel("forno", code(id)); OvenActivity.gone(id);
    if (volume >= 0) { try { ((AudioManager) c.getSystemService(Context.AUDIO_SERVICE)).setStreamVolume(AudioManager.STREAM_ALARM, volume, 0); } catch (SecurityException ignored) { } volume = -1; }
  }

  /** 0 = tolto, n = altri n minuti. La pagina riceve la scelta, anche se si riapre dopo. */
  static synchronized void act(Context c, String id, int min) {
    JSONArray a = arr(c, "l"), b = new JSONArray(), ev = arr(c, "ev"); long end = System.currentTimeMillis() + min * 60_000L;
    AlarmManager m = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
    try {
      for (int i = 0; i < a.length(); i++) { JSONObject o = a.getJSONObject(i); if (!id.equals(o.optString("id"))) b.put(o); else if (min > 0) { o.put("end", end); b.put(o); set(c, m, o); } }
      ev.put(new JSONObject().put("id", id).put("end", min > 0 ? end : 0));
    } catch (Exception ignored) { }
    if (min == 0) m.cancel(pi(c, RING, id));
    sp(c).edit().putString("l", b.toString()).putString("ev", ev.toString()).commit();
    quiet(c, id); Live.draw(c, Live.OvenW.class); MainActivity.ovenEvents();
  }
  static synchronized String events(Context c) { String e = sp(c).getString("ev", "[]"); if (!"[]".equals(e)) sp(c).edit().remove("ev").commit(); return e; }
  /** Il gestionale e' tornato davanti: suona lui. */
  static void hush(Context c) { JSONArray a = arr(c, "l"); for (int i = 0; i < a.length(); i++) if (a.optJSONObject(i).optLong("end") <= System.currentTimeMillis()) quiet(c, a.optJSONObject(i).optString("id")); }

  static boolean exact(Context c) { return Build.VERSION.SDK_INT < 31 || ((AlarmManager) c.getSystemService(Context.ALARM_SERVICE)).canScheduleExactAlarms(); }
  static boolean full(Context c) { return Build.VERSION.SDK_INT < 34 || nm(c).canUseFullScreenIntent(); }
  static String lang(Context c) { return sp(c).getString("lang", "it"); }
}
