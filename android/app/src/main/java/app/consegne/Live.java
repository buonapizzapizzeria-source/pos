package app.consegne;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.os.SystemClock;
import android.view.View;
import android.widget.RemoteViews;
import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Date;
import java.util.List;
import java.util.Locale;
import org.json.JSONArray;
import org.json.JSONObject;

/** Widget «vivi»: timer del forno, prossima consegna, meteo e numeri del locale. */
public abstract class Live extends AppWidgetProvider {
  static final Class<?>[] ALL = {OvenW.class, NextW.class, MeteoW.class, StatW.class};
  abstract RemoteViews view(Context c, int w, int h);

  static String L(Context c, String it, String ar) { return Widget.ar(c) ? ar : it; }
  static String iso(String s) { return "\u2068" + s + "\u2069"; }
  static JSONArray arr(String s) { try { return new JSONArray(s); } catch (Exception e) { return new JSONArray(); } }

  @Override public void onUpdate(Context c, AppWidgetManager m, int[] ids) { for (int id : ids) one(c, m, id); if (this instanceof MeteoW) Rain.now(c); }
  @Override public void onAppWidgetOptionsChanged(Context c, AppWidgetManager m, int id, Bundle o) { one(c, m, id); }
  private void one(Context c, AppWidgetManager m, int id) {
    Bundle o = m.getAppWidgetOptions(id); boolean land = c.getResources().getConfiguration().orientation == 2;
    int w = o.getInt(land ? AppWidgetManager.OPTION_APPWIDGET_MAX_WIDTH : AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 250), h = o.getInt(land ? AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT : AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, 110);
    RemoteViews v = view(c, w <= 0 ? 250 : w, h <= 0 ? 110 : h); v.setInt(android.R.id.background, "setLayoutDirection", Widget.ar(c) ? View.LAYOUT_DIRECTION_RTL : View.LAYOUT_DIRECTION_LTR); m.updateAppWidget(id, v);
  }
  static void draw(Context c, Class<? extends Live> k) {
    try { AppWidgetManager m = AppWidgetManager.getInstance(c); int[] ids = m.getAppWidgetIds(new ComponentName(c, k)); if (ids.length == 0) return; Live l = k.getDeclaredConstructor().newInstance(); for (int id : ids) l.one(c, m, id); } catch (Exception ignored) { }
  }
  static RemoteViews box(Context c, int id) { RemoteViews v = new RemoteViews(c.getPackageName(), id); return v; }
  static void photo(RemoteViews v, int img) { if (android.os.Build.VERSION.SDK_INT >= 31) v.setImageViewResource(R.id.ph, img); }
  static RemoteViews base(Context c, String t, String go, boolean horiz, int img) {
    RemoteViews v = box(c, R.layout.live); photo(v, img); v.removeAllViews(R.id.l_b); v.removeAllViews(R.id.l_h); v.setTextViewText(R.id.l_t, t); v.setViewVisibility(R.id.l_t, t.isEmpty() ? View.GONE : View.VISIBLE);
    v.setViewVisibility(R.id.l_b, horiz ? View.GONE : View.VISIBLE); v.setViewVisibility(R.id.l_h, horiz ? View.VISIBLE : View.GONE); v.setOnClickPendingIntent(android.R.id.background, Widget.go(c, go)); return v;
  }
  static RemoteViews cell(Context c, String a, String b, String d, boolean hot) {
    RemoteViews x = box(c, R.layout.live_cell); x.setTextViewText(R.id.c_a, a); x.setTextViewText(R.id.c_b, b); x.setTextViewText(R.id.c_c, d); if (d.isEmpty()) x.setViewVisibility(R.id.c_c, View.GONE);
    if (hot) { x.setInt(R.id.c_box, "setBackgroundResource", R.drawable.lv_hot); for (int i : new int[]{R.id.c_a, R.id.c_b, R.id.c_c}) x.setTextColor(i, 0xFFFFFFFF); } return x;
  }

  /** Il conto alla rovescia lo fa Android: nessun aggiornamento continuo, nessun consumo. */
  public static class OvenW extends Live {
    @Override RemoteViews view(Context c, int w, int h) {
      JSONArray a = Oven.list(c); List<JSONObject> l = new ArrayList<>(); long now = System.currentTimeMillis();
      for (int i = 0; i < a.length(); i++) { JSONObject o = a.optJSONObject(i); if (o != null && !o.optBoolean("call") && o.optLong("end") > now - 600000) l.add(o); }
      Collections.sort(l, (x, y) -> Long.compare(x.optLong("end"), y.optLong("end")));
      boolean top = h >= 100 || l.isEmpty(); int can = Math.max(1, (h - 20 - (top ? 24 : 0)) / 42), n = Math.min(can, l.size());
      RemoteViews v = base(c, !top ? "" : l.isEmpty() ? "🔥 " + L(c, "Nessun timer acceso", "مفيش تايمر شغال") : "🔥 " + L(c, "Forno", "الفرن") + "  ·  " + l.size(), "forno", false, R.drawable.ph_oven);
      for (int i = 0; i < n; i++) {
        JSONObject o = l.get(i); long left = o.optLong("end") - now; RemoteViews r = box(c, R.layout.live_timer); r.setTextViewText(R.id.t_i, o.optString("icon", "⏲️")); r.setTextViewText(R.id.t_n, o.optString("name"));
        r.setChronometerCountDown(R.id.t_c, true); r.setChronometer(R.id.t_c, SystemClock.elapsedRealtime() + left, null, true); if (left <= 0) r.setInt(R.id.t_row, "setBackgroundResource", R.drawable.lv_hot); v.addView(R.id.l_b, r);
      }
      return v;
    }
  }

  /** Solo sul telefono di chi consegna. Dopo 3 ore senza notizie l'indirizzo sparisce. */
  public static class NextW extends Live {
    @Override RemoteViews view(Context c, int w, int h) {
      JSONObject o = new JSONObject(); try { o = new JSONObject(Widget.sp(c).getString("next", "{}")); } catch (Exception ignored) { }
      int n = System.currentTimeMillis() - Widget.sp(c).getLong("nextAt", 0) < 3 * 3600000L ? o.optInt("n") : 0; RemoteViews v = box(c, R.layout.live_next); photo(v, R.drawable.ph_next); v.setOnClickPendingIntent(android.R.id.background, Widget.go(c, "cons"));
      String nav = o.optString("nav"), tel = o.optString("tel"); v.setViewVisibility(R.id.n_t, h < 95 && n > 0 ? View.GONE : View.VISIBLE);
      v.setTextViewText(R.id.n_t, n > 0 ? "🛵 " + L(c, n == 1 ? "Ultima consegna" : "Prossima · ne restano " + n, n == 1 ? "آخر توصيلة" : "الجاية · فاضل " + n) + "  ·  " + iso(o.optString("name")) + "  ·  " + iso(o.optString("sum")) : "🛵 " + L(c, "Consegne", "التوصيل"));
      v.setTextViewText(R.id.n_a, n > 0 ? "📍 " + iso(o.optString("addr")) : L(c, "Nessuna consegna in borsa", "مفيش توصيلات معاك"));
      boolean g = n > 0 && !nav.isEmpty(), t = n > 0 && !tel.isEmpty(); v.setViewVisibility(R.id.n_r, g || t ? View.VISIBLE : View.GONE); v.setViewVisibility(R.id.n_go, g ? View.VISIBLE : View.GONE); v.setViewVisibility(R.id.n_tel, t ? View.VISIBLE : View.GONE);
      v.setTextViewText(R.id.n_go, "🧭 " + L(c, "Portami lì", "وديني هناك")); v.setTextViewText(R.id.n_tel, "📞 " + L(c, "Chiama", "اتصل"));
      if (g) try { v.setOnClickPendingIntent(R.id.n_go, PendingIntent.getActivity(c, 31, Links.nav(c, Uri.parse(nav)), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE)); } catch (Exception e) { v.setViewVisibility(R.id.n_go, View.GONE); }
      if (t) v.setOnClickPendingIntent(R.id.n_tel, PendingIntent.getActivity(c, 32, new Intent(Intent.ACTION_DIAL, Uri.fromParts("tel", tel, null)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
      return v;
    }
  }

  public static class MeteoW extends Live {
    @Override RemoteViews view(Context c, int w, int h) {
      JSONArray a = Rain.hours(c); if (a.length() == 0) return base(c, "🌡️ " + L(c, "Apri l’app una volta per il meteo", "افتح التطبيق مرة عشان الجو يظهر"), "cons", false, R.drawable.ph_meteo);
      JSONObject n = a.optJSONObject(0); RemoteViews v = base(c, h < 95 ? "" : Rain.icon(n) + " " + Math.round(n.optDouble("c")) + "°  ·  " + Rain.tip(c, a), "cons", true, R.drawable.ph_meteo); int k = Math.min(a.length(), Math.max(2, Math.min(7, (w - 20) / 52)));
      SimpleDateFormat f = new SimpleDateFormat("HH:mm", Locale.ITALY);
      for (int i = 0; i < k; i++) { JSONObject o = a.optJSONObject(i); double r = o.optDouble("r"); v.addView(R.id.l_h, cell(c, i == 0 ? L(c, "Ora", "دلوقتي") : f.format(new Date(o.optLong("t"))), Rain.icon(o), Math.round(o.optDouble("c")) + "°" + (r >= .1 ? " 💧" : ""), false)); }
      return v;
    }
  }

  public static class StatW extends Live {
    @Override RemoteViews view(Context c, int w, int h) {
      android.content.SharedPreferences p = Widget.sp(c); boolean ok = System.currentTimeMillis() - p.getLong("at", 0) < 900000 && p.getInt("n", -1) >= 0; int late = p.getInt("late", 0), call = p.getInt("call", 0), out = p.getInt("out", 0); String x = "–";
      RemoteViews v = base(c, h < 95 ? "" : c.getString(R.string.app_name) + "  ·  " + (ok ? new SimpleDateFormat("HH:mm", Locale.ITALY).format(new Date(p.getLong("at", 0))) : L(c, "apri l’app per i numeri", "افتح التطبيق عشان الأرقام")), "ord", true, R.drawable.ph_stat);
      Object[][] q = {{"📋", "ord", L(c, "Ordini", "أوردرات"), p.getInt("n", 0), false}, {"⏰", "ord", L(c, "In ritardo", "متأخر"), late, late > 0}, {"🛵", "cons", L(c, "In giro", "في الطريق"), out, false}, {"📞", "call", L(c, "Bozze", "مسودات"), call, call > 0}};
      for (Object[] o : q) { RemoteViews r = cell(c, o[0] + " " + o[2], ok ? String.valueOf(o[3]) : x, "", ok && (Boolean) o[4]); r.setOnClickPendingIntent(R.id.c_box, Widget.go(c, (String) o[1])); v.addView(R.id.l_h, r); }
      return v;
    }
  }

  static void next(Context c, JSONObject o) { Widget.sp(c).edit().putString("next", o.toString()).putLong("nextAt", System.currentTimeMillis()).apply(); draw(c, NextW.class); }

  /** «Aggiungi alla Home» dalla schermata App: Android chiede conferma e lo mette. */
  static boolean pin(Context c, String k) {
    Class<?> x = "oven".equals(k) ? OvenW.class : "next".equals(k) ? NextW.class : "meteo".equals(k) ? MeteoW.class : "stat".equals(k) ? StatW.class : "grid".equals(k) ? Widget.class : "one".equals(k) ? Widget.One.class : "car".equals(k) ? Widget.Car.class : null;
    AppWidgetManager m = AppWidgetManager.getInstance(c); return x != null && m.isRequestPinAppWidgetSupported() && m.requestPinAppWidget(new ComponentName(c, x), null, null);
  }
}
