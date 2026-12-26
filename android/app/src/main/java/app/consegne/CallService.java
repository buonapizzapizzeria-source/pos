package app.consegne;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.Service;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.os.Build;
import android.os.IBinder;
import android.os.PowerManager;

/** Tiene sveglia l'app solo mentre si telefona e finche' la registrazione e' partita. */
public class CallService extends Service {
  private static volatile CallService me;
  private PowerManager.WakeLock wake;
  static void stop() { CallService s = me; if (s != null) { s.stopForeground(STOP_FOREGROUND_REMOVE); s.stopSelf(); } }
  @Override public IBinder onBind(Intent i) { return null; }
  @Override public int onStartCommand(Intent i, int flags, int id) {
    me = this; boolean it = "it".equals(Calls.sp(this).getString("lang", "it")); NotificationManager m = getSystemService(NotificationManager.class);
    m.createNotificationChannel(new NotificationChannel("chiamate", it ? "Chiamate" : "المكالمات", NotificationManager.IMPORTANCE_LOW));
    Notification n = new Notification.Builder(this, "chiamate").setSmallIcon(R.drawable.ic_stat).setColor(getColor(R.color.brand)).setOngoing(true).setShowWhen(false).setContentTitle(it ? "Chiamata in corso" : "مكالمة شغالة").setContentText(it ? "A fine chiamata la bozza parte da sola" : "أول ما تقفل المسودة بتتبعت لوحدها").build();
    try { if (Build.VERSION.SDK_INT >= 34) startForeground(9, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE); else startForeground(9, n); } catch (RuntimeException e) { stopSelf(); return START_NOT_STICKY; }
    if (wake == null) { wake = getSystemService(PowerManager.class).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "consegne:chiamata"); wake.setReferenceCounted(false); } wake.acquire(2 * 3600_000L);
    if (Calls.sp(this).getInt("st", 0) == 0) { stopForeground(STOP_FOREGROUND_REMOVE); stopSelf(); }
    return START_NOT_STICKY;
  }
  @Override public void onDestroy() { if (me == this) me = null; if (wake != null && wake.isHeld()) wake.release(); super.onDestroy(); }
}
