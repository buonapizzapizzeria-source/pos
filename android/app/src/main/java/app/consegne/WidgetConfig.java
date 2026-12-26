package app.consegne;

import android.app.Activity;
import android.appwidget.AppWidgetManager;
import android.content.Intent;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.widget.Button;
import android.widget.GridLayout;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import java.util.ArrayList;
import java.util.List;

/** Scelta dei tasti: l'ordine in cui si toccano è l'ordine nel widget. */
public class WidgetConfig extends Activity {
  private final List<Integer> pick = new ArrayList<>(); private TextView[] cell; private Button ok; private int id; private boolean one, ar;

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b); setResult(RESULT_CANCELED); id = getIntent().getIntExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, 0); if (id == 0) { finish(); return; }
    ar = Widget.ar(this); one = Widget.def(this, id).indexOf(',') < 0; pick.addAll(Widget.keys(this, id)); int d = (int) getResources().getDisplayMetrics().density;
    LinearLayout r = new LinearLayout(this); r.setOrientation(LinearLayout.VERTICAL); r.setBackgroundColor(0xFFFFF8EE); r.setFitsSystemWindows(true); r.setPadding(12 * d, 12 * d, 12 * d, 12 * d); r.setLayoutDirection(ar ? View.LAYOUT_DIRECTION_RTL : View.LAYOUT_DIRECTION_LTR);
    TextView t = new TextView(this); t.setText(one ? (ar ? "اختار الزرار" : "Scegli il tasto") : (ar ? "اختار الزراير بالترتيب اللي تحبه" : "Scegli i tasti, nell’ordine che vuoi")); t.setTextSize(22); t.setTypeface(Typeface.DEFAULT_BOLD); t.setTextColor(0xFF2B2119); t.setPadding(4 * d, 4 * d, 4 * d, 10 * d); r.addView(t);
    int cols = Math.max(3, getResources().getConfiguration().screenWidthDp / 118); GridLayout g = new GridLayout(this); g.setColumnCount(cols); cell = new TextView[Widget.A.length];
    for (int i = 0; i < cell.length; i++) {
      final int k = i; TextView c = cell[i] = new TextView(this); c.setGravity(Gravity.CENTER); c.setTextSize(15); c.setTypeface(Typeface.DEFAULT_BOLD); c.setMinHeight(84 * d); c.setOnClickListener(v -> tap(k));
      GridLayout.LayoutParams p = new GridLayout.LayoutParams(GridLayout.spec(GridLayout.UNDEFINED), GridLayout.spec(GridLayout.UNDEFINED, 1f)); p.width = 0; p.setMargins(4 * d, 4 * d, 4 * d, 4 * d); g.addView(c, p);
    }
    ScrollView s = new ScrollView(this); s.addView(g); r.addView(s, new LinearLayout.LayoutParams(-1, 0, 1));
    ok = new Button(this); ok.setTextSize(19); ok.setTextColor(0xFFFFFFFF); GradientDrawable o = new GradientDrawable(); o.setColor(0xFF1F6B43); o.setCornerRadius(20 * d); ok.setBackground(o); ok.setAllCaps(false); ok.setOnClickListener(v -> save());
    LinearLayout.LayoutParams q = new LinearLayout.LayoutParams(-1, 60 * d); q.topMargin = 10 * d; r.addView(ok, q); setContentView(r); show();
  }
  private void tap(int k) { if (one) { pick.clear(); pick.add(k); } else if (!pick.remove((Integer) k) && pick.size() < 12) pick.add(k); show(); }
  private void show() {
    int d = (int) getResources().getDisplayMetrics().density;
    for (int i = 0; i < cell.length; i++) {
      int n = pick.indexOf(i); GradientDrawable o = new GradientDrawable(); o.setCornerRadius(18 * d); o.setColor(n >= 0 ? 0xFF1F6B43 : 0xFFF1E7D1); cell[i].setBackground(o); cell[i].setTextColor(n >= 0 ? 0xFFFFFFFF : 0xFF2B2119); cell[i].setSelected(n >= 0);
      cell[i].setText((n >= 0 ? (one ? "✓ " : (n + 1) + " ") : "") + Widget.A[i][1] + "\n" + Widget.A[i][ar ? 4 : 3]);
    }
    ok.setEnabled(!pick.isEmpty()); ok.setAlpha(pick.isEmpty() ? .5f : 1); ok.setText("✓ " + (ar ? "تمام" : "Fatto"));
  }
  private void save() {
    StringBuilder s = new StringBuilder(); for (int i : pick) s.append(s.length() > 0 ? "," : "").append(Widget.A[i][0]);
    Widget.sp(this).edit().putString("k" + id, s.toString()).commit(); Widget.draw(this, id); setResult(RESULT_OK, new Intent().putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, id)); finish();
  }
}
