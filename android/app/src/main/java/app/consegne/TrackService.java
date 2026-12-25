package app.consegne;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.pm.ServiceInfo;
import android.location.Location;
import android.location.LocationListener;
import android.location.LocationManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;
import com.google.android.gms.location.FusedLocationProviderClient;
import com.google.android.gms.location.LocationCallback;
import com.google.android.gms.location.LocationRequest;
import com.google.android.gms.location.LocationResult;
import com.google.android.gms.location.LocationServices;
import com.google.android.gms.location.Priority;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;
import java.util.TimeZone;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicReference;
import org.json.JSONObject;

/** Posizione in sottofondo: legge il GPS e la scrive nella stessa riga (driver_locations) usata dal gestionale. Vive solo durante le consegne. */
public class TrackService extends Service {
  static final int ID = 7;
  static final String CH = "consegne";
  /** Solo in memoria: il token scade da solo e non viene mai salvato sul telefono. */
  static volatile String url = "", key = "", email = "", token = "", lang = "it";
  static volatile long exp = 0;
  static volatile boolean running = false;
  static volatile JSONObject next = new JSONObject();

  private final ExecutorService net = Executors.newSingleThreadExecutor();
  private final AtomicReference<Location> pending = new AtomicReference<>();
  private final Handler ui = new Handler(Looper.getMainLooper());
  private FusedLocationProviderClient fused;
  private LocationCallback cb;
  private LocationManager lm;
  private LocationListener ll;
  private PowerManager.WakeLock wake;
  private long lastAsk = 0, lastOk = 0;
  private boolean problem = false;
  private Location sent;

  static String tr(String it, String ar) { return "it".equals(lang) ? it : ar; }

  @Override public IBinder onBind(Intent i) { return null; }

  @Override public int onStartCommand(Intent i, int flags, int startId) {
    if (i != null && "stop".equals(i.getAction())) { finish(); return START_NOT_STICKY; }
    try {
      if (Build.VERSION.SDK_INT >= 29) startForeground(ID, notif(this), ServiceInfo.FOREGROUND_SERVICE_TYPE_LOCATION);
      else startForeground(ID, notif(this));
    } catch (RuntimeException e) { MainActivity.toPage(false, "GPS: " + e.getClass().getSimpleName()); stopSelf(); return START_NOT_STICKY; }
    if (cb == null) begin();
    return START_NOT_STICKY;
  }

  private void begin() {
    if (checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) != PackageManager.PERMISSION_GRANTED) { finish(); return; }
    running = true;
    wake = ((PowerManager) getSystemService(POWER_SERVICE)).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "consegne:gps");
    wake.setReferenceCounted(false); wake.acquire(4 * 3600_000L);
    fused = LocationServices.getFusedLocationProviderClient(this);
    cb = new LocationCallback() {
      @Override public void onLocationResult(LocationResult r) {
        got(r.getLastLocation());
      }
    };
    fused.requestLocationUpdates(new LocationRequest.Builder(Priority.PRIORITY_HIGH_ACCURACY, 1000).setMinUpdateIntervalMillis(900).setMaxUpdateDelayMillis(0).build(), cb, Looper.getMainLooper())
        .addOnFailureListener(e -> { if (running) gps(); });
  }

  private void got(Location l) {
    if (l == null || !running) return;
    if (l.hasAccuracy() && l.getAccuracy() > 100 && System.currentTimeMillis() - lastOk < 10_000) return;
    /* fermo = un invio ogni 8 s invece di 1 al secondo: la rete del telefono riposa */
    if (sent != null && sent.distanceTo(l) < 4 && l.getSpeed() < .6f && System.currentTimeMillis() - lastOk < 8_000) return;
    sent = l;
    if (pending.getAndSet(l) == null) net.execute(this::flush); /* sempre e solo l'ultima: niente coda se la rete e' lenta */
  }

  /** Riserva: GPS diretto del telefono quando i servizi di posizione Google non rispondono. */
  @SuppressLint("MissingPermission")
  private void gps() {
    lm = (LocationManager) getSystemService(LOCATION_SERVICE);
    ll = new LocationListener() {
      @Override public void onLocationChanged(Location l) { got(l); }
      @Override public void onProviderEnabled(String p) { }
      @Override public void onProviderDisabled(String p) { MainActivity.toPage(false, tr("Accendi il GPS del telefono", "افتح الـ GPS من الموبايل")); }
      @Override public void onStatusChanged(String p, int s, Bundle b) { }
    };
    try { lm.requestLocationUpdates(LocationManager.GPS_PROVIDER, 1000, 0, ll, Looper.getMainLooper()); }
    catch (RuntimeException e) { MainActivity.toPage(false, tr("GPS non disponibile", "الـ GPS مش متاح")); finish(); }
  }

  private void unlisten() {
    if (cb != null && fused != null) fused.removeLocationUpdates(cb);
    if (ll != null && lm != null) lm.removeUpdates(ll);
    cb = null; ll = null;
  }

  private void flush() {
    Location l = pending.getAndSet(null); if (l == null) return;
    if (exp > 0 && exp * 1000 - System.currentTimeMillis() < 120_000) askToken();
    try {
      JSONObject o = new JSONObject().put("email", email).put("active", true).put("updated_at", iso(l.getTime()))
          .put("lat", l.getLatitude()).put("lng", l.getLongitude()).put("accuracy", l.hasAccuracy() ? l.getAccuracy() : JSONObject.NULL)
          .put("heading", l.hasBearing() && l.getSpeed() > 1 ? l.getBearing() : JSONObject.NULL).put("speed", l.hasSpeed() ? l.getSpeed() : JSONObject.NULL);
      int code = send(o);
      if (code >= 200 && code < 300) { lastOk = System.currentTimeMillis(); state(false); MainActivity.toPage(true, ""); }
      else { if (code == 401 || code == 403) askToken(); state(true); MainActivity.toPage(false, "errore " + code); }
    } catch (Exception e) { state(true); MainActivity.toPage(false, "Offline: riprovo…"); }
  }

  private void state(boolean bad) {
    boolean p = bad && System.currentTimeMillis() - lastOk > 20_000;
    if (p != problem) { problem = p; ui.post(() -> { if (running) refresh(this, problem); }); }
  }

  private void askToken() {
    if (System.currentTimeMillis() - lastAsk < 10_000) return;
    lastAsk = System.currentTimeMillis(); MainActivity.askToken();
  }

  static String iso(long t) { SimpleDateFormat f = new SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss.SSS'Z'", Locale.US); f.setTimeZone(TimeZone.getTimeZone("UTC")); return f.format(new Date(t)); }

  private static int send(JSONObject o) throws Exception {
    HttpURLConnection c = (HttpURLConnection) new URL(url + "/rest/v1/driver_locations?on_conflict=email").openConnection();
    try {
      c.setRequestMethod("POST"); c.setConnectTimeout(6000); c.setReadTimeout(6000); c.setDoOutput(true);
      c.setRequestProperty("apikey", key); c.setRequestProperty("Authorization", "Bearer " + token);
      c.setRequestProperty("Content-Type", "application/json"); c.setRequestProperty("Prefer", "resolution=merge-duplicates,return=minimal");
      try (OutputStream s = c.getOutputStream()) { s.write(o.toString().getBytes(StandardCharsets.UTF_8)); }
      return c.getResponseCode();
    } finally { c.disconnect(); }
  }

  private void finish() {
    running = false;
    unlisten(); pending.set(null);
    if (wake != null && wake.isHeld()) wake.release();
    if (!token.isEmpty()) net.execute(() -> { try { send(new JSONObject().put("email", email).put("active", false).put("updated_at", iso(System.currentTimeMillis()))); } catch (Exception ignored) { } });
    stopForeground(STOP_FOREGROUND_REMOVE); stopSelf();
  }

  /** App chiusa dalla lista delle app recenti: con consegne in corso la posizione continua (finche' vale l'accesso, circa un'ora); senza consegne si ferma. */
  @Override public void onTaskRemoved(Intent i) { if (next.optInt("n") > 0 && exp * 1000 > System.currentTimeMillis() + 60_000) return; finish(); }
  @Override public void onDestroy() { running = false; unlisten(); if (wake != null && wake.isHeld()) wake.release(); net.shutdown(); super.onDestroy(); }

  static void refresh(Context c, boolean bad) {
    NotificationManager m = (NotificationManager) c.getSystemService(NOTIFICATION_SERVICE);
    m.notify(ID, build(c, bad));
  }
  private static Notification notif(Context c) { return build(c, false); }

  private static Notification build(Context c, boolean bad) {
    NotificationManager m = (NotificationManager) c.getSystemService(NOTIFICATION_SERVICE);
    m.createNotificationChannel(new NotificationChannel(CH, tr("Consegne in corso", "التوصيل شغال"), NotificationManager.IMPORTANCE_LOW));
    int f = PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE;
    Intent home = new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_NEW_TASK);
    int n = next.optInt("n"); String name = next.optString("name"), addr = next.optString("addr"), nav = next.optString("nav"), tel = next.optString("tel");
    String title = bad ? tr("⚠️ Posizione non inviata: controlla la rete", "⚠️ المكان مش بيتبعت، شوف النت") : n > 0 ? "🛵 " + name + (n > 1 ? "  (1/" + n + ")" : "") : tr("🛵 Posizione condivisa", "🛵 مكانك بيتبعت");
    String text = n > 0 ? addr + " · " + next.optString("sum") : tr("Tocca per tornare all'app", "دوس ترجع للتطبيق");
    Notification.Builder b = new Notification.Builder(c, CH).setSmallIcon(R.drawable.ic_stat).setColor(c.getColor(R.color.brand)).setContentTitle(title).setContentText(text)
        .setOngoing(true).setOnlyAlertOnce(true).setShowWhen(false).setCategory(Notification.CATEGORY_NAVIGATION).setVisibility(Notification.VISIBILITY_PRIVATE)
        .setContentIntent(PendingIntent.getActivity(c, 1, home, f));
    if (Build.VERSION.SDK_INT >= 31) b.setForegroundServiceBehavior(Notification.FOREGROUND_SERVICE_IMMEDIATE);
    if (n > 0 && !nav.isEmpty()) b.addAction(new Notification.Action.Builder(null, tr("🧭 Naviga", "🧭 الملاحة"), PendingIntent.getActivity(c, 2, Links.nav(c, Uri.parse(nav)), f)).build());
    if (n > 0 && !tel.isEmpty()) b.addAction(new Notification.Action.Builder(null, tr("📞 Chiama", "📞 اتصل"), PendingIntent.getActivity(c, 3, new Intent(Intent.ACTION_DIAL, Uri.fromParts("tel", tel, null)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK), f)).build());
    b.addAction(new Notification.Action.Builder(null, tr("✅ Apri", "✅ افتح"), PendingIntent.getActivity(c, 4, home, f)).build());
    return b.build();
  }
}
