package app.consegne;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Bundle;
import android.view.View;
import android.widget.RemoteViews;
import java.util.ArrayList;
import java.util.List;
import org.json.JSONObject;

/** Widget della schermata Home: ogni tasto apre la sua schermata del gestionale. Nessun dato dei clienti: solo numeri e meteo. */
public class Widget extends AppWidgetProvider {
  static final String[][] A = {
    {"new", "🛒", "wt_c2410c", "Nuovo", "أوردر جديد"},
    {"voce", "🎙️", "wt_b3261e", "A voce", "بالصوت"},
    {"foto", "📷", "wt_1b7a4b", "Foto", "صوّر أوردر"},
    {"scan", "🎟️", "wt_6941c6", "Scan QR", "سكان الكود"},
    {"car", "🚗", "wt_1d4ed8", "Auto", "العربية"},
    {"giro", "🧭", "wt_0f766e", "Vai a…", "روح لعنوان"},
    {"cons", "🛵", "wt_0f766e", "Consegne", "التوصيل"},
    {"auto", "🤖", "wt_5925dc", "Messaggi", "رسايل الزباين"},
    {"call", "📞", "wt_1b7a4b", "Chiamate", "المكالمات"},
    {"ord", "📋", "wt_7a4a12", "Ordini", "الأوردرات"},
    {"forno", "🍕", "wt_a93226", "Forno", "البيتزايولو"},
    {"plan", "📅", "wt_1d4ed8", "Piano", "الخطة"},
    {"cust", "👤", "wt_7a4a12", "Clienti", "الزباين"},
    {"ring", "📣", "wt_c2410c", "Chiama", "رن على حد"},
    {"cassa", "💶", "wt_1b7a4b", "Cassa", "الكاسا"},
    {"buy", "🧾", "wt_0f766e", "Acquisti", "المشتريات"},
    {"mag", "📦", "wt_7a4a12", "Magazzino", "المخزن"},
    {"frigo", "❄️", "wt_1d4ed8", "Frighi", "التلاجات"},
    {"haccp", "🗂️", "wt_5925dc", "HACCP", "ملف التفتيش"},
    {"promo", "🏷️", "wt_c2410c", "Promo", "العروض"},
    {"voti", "⭐", "wt_b7791f", "Voti", "التقييمات"},
    {"cerca", "🔎", "wt_3b2e20", "Cerca", "بحث"}};
  static final int[] BG = {
    R.drawable.wt_c2410c,
    R.drawable.wt_b3261e,
    R.drawable.wt_1b7a4b,
    R.drawable.wt_6941c6,
    R.drawable.wt_1d4ed8,
    R.drawable.wt_0f766e,
    R.drawable.wt_0f766e,
    R.drawable.wt_5925dc,
    R.drawable.wt_1b7a4b,
    R.drawable.wt_7a4a12,
    R.drawable.wt_a93226,
    R.drawable.wt_1d4ed8,
    R.drawable.wt_7a4a12,
    R.drawable.wt_c2410c,
    R.drawable.wt_1b7a4b,
    R.drawable.wt_0f766e,
    R.drawable.wt_7a4a12,
    R.drawable.wt_1d4ed8,
    R.drawable.wt_5925dc,
    R.drawable.wt_c2410c,
    R.drawable.wt_b7791f,
    R.drawable.wt_3b2e20};
  public static class One extends Widget { @Override String def() { return "scan"; } }
  public static class Car extends Widget { @Override String def() { return "car,giro,cons,call"; } }
  String def() { return "new,voce,foto,scan,call,auto,cons,car"; }

  static SharedPreferences sp(Context c) { return c.getSharedPreferences("widget", Context.MODE_PRIVATE); }
  static int find(String k) { for (int i = 0; i < A.length; i++) if (A[i][0].equals(k)) return i; return -1; }
  static boolean ar(Context c) { return "ar".equals(sp(c).getString("lang", java.util.Locale.getDefault().getLanguage())); }
  static final Class<?>[] ALL = {Widget.class, One.class, Car.class};

  static String def(Context c, int id) {
    android.appwidget.AppWidgetProviderInfo f = AppWidgetManager.getInstance(c).getAppWidgetInfo(id); String n = f == null ? "" : f.provider.getClassName();
    return (n.endsWith("$One") ? new One() : n.endsWith("$Car") ? new Car() : new Widget()).def();
  }
  static List<Integer> keys(Context c, int id) {
    return idx(sp(c).getString("k" + id, def(c, id)));
  }

  static PendingIntent go(Context c, String k) {
    Intent i = new Intent(c, MainActivity.class).setAction("app.consegne.GO").setData(Uri.parse("bpgo:" + k)).putExtra("go", k).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
    return PendingIntent.getActivity(c, 0, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
  }

  static void draw(Context c, int id) {
    AppWidgetManager m = AppWidgetManager.getInstance(c); Bundle o = m.getAppWidgetOptions(id); boolean land = c.getResources().getConfiguration().orientation == 2;
    int w = o.getInt(land ? AppWidgetManager.OPTION_APPWIDGET_MAX_WIDTH : AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 250), h = o.getInt(land ? AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT : AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, 110);
    if (w <= 0) w = 250; if (h <= 0) h = 110;
    m.updateAppWidget(id, make(c, w, h, keys(c, id), def(c, id).startsWith("car")));
  }
  static List<Integer> idx(String s) { List<Integer> l = new ArrayList<>(); for (String k : s.split(",")) { int i = find(k); if (i >= 0) l.add(i); } return l; }
  static RemoteViews make(Context c, int w, int h, List<Integer> l, boolean car) {
    boolean ar = ar(c), one = l.size() == 1 || (w < 110 && h < 110); String t = one || h < 105 ? "" : top(c, ar);
    int cols = Math.max(1, Math.min(l.size(), (w - 16) / 62)), can = Math.max(1, (h - 16 - (t.isEmpty() ? 0 : 24)) / 54), rows = Math.min(can, (l.size() + cols - 1) / cols), n = Math.min(l.size(), rows * cols);
    if (rows > 1 && n < rows * cols) cols = (n + rows - 1) / rows;
    RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget); v.removeAllViews(R.id.w_rows);
    v.setInt(android.R.id.background, "setLayoutDirection", ar ? View.LAYOUT_DIRECTION_RTL : View.LAYOUT_DIRECTION_LTR);
    if (one) { v.setInt(android.R.id.background, "setBackgroundColor", 0); v.setViewPadding(R.id.body, 0, 0, 0, 0); v.setViewVisibility(R.id.scrim, View.GONE); } else Live.photo(v, car ? R.drawable.ph_car : R.drawable.ph_grid);
    v.setViewVisibility(R.id.w_top, t.isEmpty() ? View.GONE : View.VISIBLE); v.setTextViewText(R.id.w_top, t); v.setOnClickPendingIntent(R.id.w_top, go(c, "ord"));
    for (int r = 0; r < rows; r++) {
      RemoteViews row = new RemoteViews(c.getPackageName(), R.layout.widget_row);
      for (int k = 0; k < cols; k++) {
        int p = r * cols + k; if (p >= n) { row.addView(R.id.w_row, new RemoteViews(c.getPackageName(), R.layout.widget_gap)); continue; }
        int a = l.get(p); String s = A[a][ar ? 4 : 3]; RemoteViews i = new RemoteViews(c.getPackageName(), R.layout.widget_item);
        i.setTextViewText(R.id.w_ic, A[a][1]); i.setTextViewText(R.id.w_tx, s); i.setInt(R.id.w_item, "setBackgroundResource", BG[a]); i.setContentDescription(R.id.w_item, s); i.setOnClickPendingIntent(R.id.w_item, go(c, A[a][0])); row.addView(R.id.w_row, i);
      }
      v.addView(R.id.w_rows, row);
    }
    return v;
  }

  /** Riga in alto: ordini, ritardi e meteo. Dopo 15 minuti senza notizie dal gestionale i numeri spariscono: meglio niente che un numero vecchio. */
  private static String top(Context c, boolean ar) {
    SharedPreferences p = sp(c); long age = System.currentTimeMillis() - p.getLong("at", 0); StringBuilder b = new StringBuilder(c.getString(R.string.app_name)); int n = p.getInt("n", -1), late = p.getInt("late", 0);
    if (age >= 0 && age < 900000 && n >= 0) { b.append("  ·  📋 ").append(n); if (late > 0) b.append("  ⏰ ").append(late); }
    String met = p.getString("met", ""); if (age >= 0 && age < 3600000 && !met.isEmpty()) b.append("  ·  ").append(met);
    return b.toString();
  }

  static void stat(Context c, JSONObject o) {
    SharedPreferences p = sp(c); String lang = "ar".equals(o.optString("lang")) ? "ar" : "it", met = o.optString("met"); if (met.length() > 60) met = met.substring(0, 60);
    p.edit().putString("lang", lang).putInt("n", o.optInt("n", -1)).putInt("late", o.optInt("late", 0)).putInt("call", o.optInt("call", 0)).putInt("out", o.optInt("out", 0)).putString("met", met).putLong("at", System.currentTimeMillis()).apply(); all(c); Live.draw(c, Live.StatW.class);
  }
  static void all(Context c) { AppWidgetManager m = AppWidgetManager.getInstance(c); for (Class<?> k : ALL) for (int id : m.getAppWidgetIds(new ComponentName(c, k))) draw(c, id); }

  @Override public void onUpdate(Context c, AppWidgetManager m, int[] ids) { for (int id : ids) draw(c, id); }
  @Override public void onAppWidgetOptionsChanged(Context c, AppWidgetManager m, int id, Bundle o) { draw(c, id); }
  @Override public void onDeleted(Context c, int[] ids) { SharedPreferences.Editor e = sp(c).edit(); for (int id : ids) e.remove("k" + id); e.apply(); }
}
