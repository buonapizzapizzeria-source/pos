package app.consegne;

import android.annotation.SuppressLint;
import android.content.Intent;
import android.os.Build;
import android.service.quicksettings.TileService;

/** Tasto nelle Impostazioni rapide: apre l'ordine a voce. */
public class VoiceTile extends TileService {
  @SuppressLint("StartActivityAndCollapseDeprecated")
  @Override public void onClick() {
    Runnable r = () -> { if (Build.VERSION.SDK_INT >= 34) startActivityAndCollapse(Widget.go(this, "voce")); else startActivityAndCollapse(new Intent(this, MainActivity.class).putExtra("go", "voce").addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); };
    if (isLocked()) unlockAndRun(r); else r.run();
  }
}
