package app.consegne;

import android.app.Activity;
import android.content.Intent;
import android.graphics.drawable.GradientDrawable;
import android.os.Build;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.view.WindowManager;
import android.widget.LinearLayout;
import android.widget.TextView;
import java.lang.ref.WeakReference;
import org.json.JSONObject;

/** Schermata rossa sopra il blocco schermo. Mostra solo che cosa togliere dal forno: niente dati degli ordini. */
public class OvenActivity extends Activity {
  private static WeakReference<OvenActivity> self = new WeakReference<>(null);
  private String id = "";

  static void gone(String id) { OvenActivity a = self.get(); if (a != null && id.equals(a.id)) a.finishAndRemoveTask(); }

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b); self = new WeakReference<>(this);
    if (Build.VERSION.SDK_INT >= 27) { setShowWhenLocked(true); setTurnScreenOn(true); }
    else getWindow().addFlags(WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED | WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON);
    getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); draw(getIntent());
  }
  @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); draw(i); }

  private void draw(Intent i) {
    id = String.valueOf(i.getStringExtra("id")); JSONObject o = Oven.find(this, id); if (o == null) { finishAndRemoveTask(); return; }
    boolean ar = "ar".equals(Oven.lang(this)); float d = getResources().getDisplayMetrics().density;
    LinearLayout l = new LinearLayout(this); l.setOrientation(LinearLayout.VERTICAL); l.setGravity(Gravity.CENTER); l.setBackgroundColor(0xFFC0392B); int p = (int) (24 * d); l.setPadding(p, p, p, p);
    text(l, o.optString("icon", "🔥"), 76, 0); text(l, o.optString("title", ar ? "طلّعه من الفرن!" : "Togli dal forno!"), 30, 6); String nm = o.optString("name"); text(l, nm, nm.length() > 60 ? 26 : nm.length() > 24 ? 32 : 42, 4);
    button(l, "✓ " + o.optString("ok", ar ? "طلّعته" : "L'ho tolto"), 28, 84, 0xFFFFFFFF, 0xFFC0392B, d, v -> Oven.act(getApplicationContext(), id, 0));
    LinearLayout r = new LinearLayout(this); r.setLayoutDirection(View.LAYOUT_DIRECTION_LTR); l.addView(r, new LinearLayout.LayoutParams(-1, -2));
    for (int m = o.optBoolean("call") ? 2 : 1; m <= 2; m++) { final int n = m; button(r, (o.optBoolean("call") ? "" : "+") + m + (ar ? " دقيقة" : " min"), 20, 62, 0x33FFFFFF, 0xFFFFFFFF, d, v -> Oven.act(getApplicationContext(), id, n)); }
    setContentView(l);
  }
  private void text(LinearLayout l, String s, int sp, int top) { TextView t = new TextView(this); t.setText(s); t.setTextSize(sp); t.setTextColor(0xFFFFFFFF); t.setGravity(Gravity.CENTER); t.setTypeface(null, 1); t.setPadding(0, top * 3, 0, 0); l.addView(t); }
  private void button(LinearLayout l, String s, int sp, int h, int bg, int fg, float d, View.OnClickListener k) {
    TextView t = new TextView(this); t.setText(s); t.setTextSize(sp); t.setTextColor(fg); t.setGravity(Gravity.CENTER); t.setTypeface(null, 1); t.setClickable(true); t.setFocusable(true);
    GradientDrawable g = new GradientDrawable(); g.setColor(bg); g.setCornerRadius(20 * d); t.setBackground(g); t.setOnClickListener(k);
    boolean row = l.getOrientation() == LinearLayout.HORIZONTAL; LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(row ? 0 : -1, (int) (h * d), row ? 1 : 0); p.topMargin = (int) ((row ? 12 : 34) * d); if (row) { p.leftMargin = p.rightMargin = (int) (5 * d); } l.addView(t, p);
  }
  @Override public void onBackPressed() { /* si chiude solo con una scelta */ }
}
