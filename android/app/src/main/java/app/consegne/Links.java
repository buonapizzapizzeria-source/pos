package app.consegne;

import android.content.ActivityNotFoundException;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.widget.Toast;

/** Tutto cio' che non e' il gestionale si apre fuori: Maps, WhatsApp, telefono, SMS, stampa RawBT, browser. */
final class Links {
  static final String MAPS = "com.google.android.apps.maps";
  private Links() { }

  static boolean hasMaps(Context c) { try { c.getPackageManager().getPackageInfo(MAPS, 0); return true; } catch (PackageManager.NameNotFoundException e) { return false; } }

  /** Una sola destinazione = navigazione gia' avviata; piu' tappe = percorso normale di Google Maps. */
  static Intent nav(Context c, Uri u) {
    Uri out = u; String d = u.isHierarchical() ? u.getQueryParameter("destination") : null;
    boolean maps = hasMaps(c);
    if (maps && d != null && u.getQueryParameter("waypoints") == null) out = Uri.parse("google.navigation:q=" + Uri.encode(d) + "&mode=d");
    Intent i = new Intent(Intent.ACTION_VIEW, out).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
    if (maps) i.setPackage(MAPS);
    return i;
  }

  static boolean isMapsDir(Uri u) { return "https".equals(u.getScheme()) && "www.google.com".equals(u.getHost()) && u.getPath() != null && u.getPath().startsWith("/maps/dir"); }

  static void open(Context c, String s) {
    Intent i;
    try {
      Uri u = Uri.parse(s); String sc = u.getScheme() == null ? "" : u.getScheme().toLowerCase();
      switch (sc) {
        case "intent":
          i = Intent.parseUri(s, Intent.URI_INTENT_SCHEME); i.addCategory(Intent.CATEGORY_BROWSABLE); i.setComponent(null); i.setSelector(null); break;
        case "tel": i = new Intent(Intent.ACTION_DIAL, u); break;
        case "sms": case "smsto": case "mailto": i = new Intent(Intent.ACTION_SENDTO, u); break;
        case "http": case "https": i = isMapsDir(u) ? nav(c, u) : new Intent(Intent.ACTION_VIEW, u); break;
        case "geo": case "google.navigation": case "whatsapp": case "rawbt": i = new Intent(Intent.ACTION_VIEW, u); break;
        default: return;
      }
      i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK); c.startActivity(i);
    } catch (ActivityNotFoundException e) { Toast.makeText(c, "Nessuna app per aprire questo link · مفيش تطبيق يفتح ده", Toast.LENGTH_LONG).show(); }
    catch (Exception ignored) { }
  }
}
