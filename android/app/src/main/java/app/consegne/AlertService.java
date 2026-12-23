package app.consegne;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.media.AudioAttributes;
import android.media.RingtoneManager;
import android.os.Build;
import android.os.IBinder;
import android.os.PowerManager;
import org.json.JSONObject;

/** Avvisi degli ordini: tiene sveglio il gestionale anche con un'altra app davanti o lo schermo spento. Nessun dato salvato e nessuna chiave: gli ordini li riceve la pagina, come sempre. */
public class AlertService extends Service {
  static final int ID = 8;
  static final String CH = "avvisi_on", CH_ORD = "ordini_1", CH_ONL = "ordini_online_1";
  static volatile boolean running = false;
  static volatile String lang = "it";
  private PowerManager.WakeLock wake;

  static String tr(String it, String ar) { return "it".equals(lang) ? it : ar; }

  @Override public IBinder onBind(Intent i) { return null; }

  @Override public int onStartCommand(Intent i, int flags, int startId) {
    try {
      if (Build.VERSION.SDK_INT >= 34) startForeground(ID, on(this), ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE);
      else startForeground(ID, on(this));
    } catch (RuntimeException e) { MainActivity.alerts(false, e.getClass().getSimpleName()); stopSelf(); return START_NOT_STICKY; }
    if (i == null || "stop".equals(i.getAction())) { stopForeground(STOP_FOREGROUND_REMOVE); stopSelf(); return START_NOT_STICKY; }
    if (wake == null) { wake = ((PowerManager) getSystemService(POWER_SERVICE)).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "consegne:avvisi"); wake.setReferenceCounted(false); }
    wake.acquire(16 * 3600_000L); running = true; MainActivity.alerts(true, "");
    return START_NOT_STICKY;
  }

  /** App tolta dalle recenti: la pagina non c'e' piu', quindi l'avviso fisso non deve far credere il contrario. */
  @Override public void onTaskRemoved(Intent i) { stopForeground(STOP_FOREGROUND_REMOVE); stopSelf(); }
  @Override public void onDestroy() { running = false; if (wake != null && wake.isHeld()) wake.release(); super.onDestroy(); }

  private static PendingIntent home(Context c, int rq) {
    return PendingIntent.getActivity(c, rq, new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_NEW_TASK), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
  }

  private static Notification on(Context c) {
    NotificationManager m = (NotificationManager) c.getSystemService(NOTIFICATION_SERVICE);
    m.createNotificationChannel(new NotificationChannel(CH, tr("Avvisi attivi", "الإشعارات شغالة"), NotificationManager.IMPORTANCE_LOW));
    Notification.Builder b = new Notification.Builder(c, CH).setSmallIcon(R.drawable.ic_stat).setColor(c.getColor(R.color.brand)).setOngoing(true).setShowWhen(false)
        .setContentTitle(tr("Avvisi ordini attivi", "إشعارات الأوردرات شغالة")).setContentText(tr("Non chiudere l'app dalle recenti", "ما تقفلش التطبيق من قايمة البرامج")).setContentIntent(home(c, 11));
    if (Build.VERSION.SDK_INT >= 31) b.setForegroundServiceBehavior(Notification.FOREGROUND_SERVICE_IMMEDIATE);
    return b.build();
  }

  private static void channel(NotificationManager m, String id, String name, int sound, long[] v) {
    NotificationChannel ch = new NotificationChannel(id, name, NotificationManager.IMPORTANCE_HIGH);
    ch.enableVibration(true); ch.setVibrationPattern(v); ch.enableLights(true); ch.setLockscreenVisibility(Notification.VISIBILITY_PRIVATE);
    ch.setSound(RingtoneManager.getDefaultUri(sound), new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_NOTIFICATION_EVENT).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build());
    m.createNotificationChannel(ch);
  }

  static boolean show(Context c, JSONObject o) {
    NotificationManager m = (NotificationManager) c.getSystemService(NOTIFICATION_SERVICE);
    if (!m.areNotificationsEnabled()) return false;
    boolean onl = o.optBoolean("online");
    channel(m, CH_ORD, tr("Nuovi ordini", "أوردرات جديدة"), RingtoneManager.TYPE_NOTIFICATION, new long[]{0, 250, 120, 250});
    channel(m, CH_ONL, tr("Ordini online", "أوردرات أونلاين"), RingtoneManager.TYPE_NOTIFICATION, new long[]{0, 500, 150, 500, 150, 800});
    String id = onl ? CH_ONL : CH_ORD, t = o.optString("title"), x = o.optString("text");
    Notification pub = new Notification.Builder(c, id).setSmallIcon(R.drawable.ic_stat).setColor(c.getColor(R.color.brand)).setContentTitle(t).build(); /* schermo bloccato: niente nome del cliente */
    Notification.Builder b = new Notification.Builder(c, id).setSmallIcon(R.drawable.ic_stat).setColor(c.getColor(R.color.brand)).setContentTitle(t).setContentText(x).setStyle(new Notification.BigTextStyle().bigText(x))
        .setCategory(onl ? Notification.CATEGORY_CALL : Notification.CATEGORY_MESSAGE).setVisibility(Notification.VISIBILITY_PRIVATE).setPublicVersion(pub).setAutoCancel(true).setContentIntent(home(c, 12));
    m.notify("ord", Math.abs(o.optString("id").hashCode() % 100000), b.build());
    return true;
  }
}
