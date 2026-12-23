package app.consegne;

import android.app.Activity;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;
import androidx.core.content.FileProvider;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.util.ArrayList;
import org.json.JSONArray;
import org.json.JSONObject;

/** File creati dal gestionale: salvati nella cartella Download del telefono o condivisi. */
final class Files {
  private static final int MAX = 40 * 1024 * 1024;
  private Files() { }

  private static String clean(String n) { String s = n.replaceAll("[\\\\/:*?\"<>|\\p{Cntrl}]", "-").trim(); while (s.startsWith(".")) s = s.substring(1); if (s.isEmpty()) s = "file"; return s.length() > 120 ? s.substring(s.length() - 120) : s; }
  private static byte[] bytes(JSONObject o) throws IOException { byte[] b = Base64.decode(o.optString("data"), Base64.DEFAULT); if (b.length == 0 || b.length > MAX) throw new IOException("file non valido"); return b; }
  private static String mime(JSONObject o) { String m = o.optString("mime").split(";")[0].trim(); return m.matches("[a-z]+/[A-Za-z0-9.+-]+") ? m : "application/octet-stream"; }

  /** Ritorna l'indirizzo del file salvato. */
  static Uri save(Activity a, JSONObject o) throws IOException {
    byte[] b = bytes(o); String n = clean(o.optString("name"));
    if (Build.VERSION.SDK_INT < 29) return temp(a, n, b);
    ContentResolver r = a.getContentResolver(); ContentValues v = new ContentValues();
    v.put(MediaStore.Downloads.DISPLAY_NAME, n); v.put(MediaStore.Downloads.MIME_TYPE, mime(o)); v.put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS); v.put(MediaStore.Downloads.IS_PENDING, 1);
    Uri u = r.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, v); if (u == null) throw new IOException("Download non disponibile");
    try (OutputStream s = r.openOutputStream(u)) { s.write(b); } catch (IOException | RuntimeException e) { r.delete(u, null, null); throw new IOException("memoria piena?"); }
    v.clear(); v.put(MediaStore.Downloads.IS_PENDING, 0); r.update(u, v, null, null); return u;
  }
  private static Uri temp(Activity a, String n, byte[] b) throws IOException {
    File d = new File(a.getCacheDir(), "condivisi"); d.mkdirs(); File[] old = d.listFiles(); if (old != null) for (File f : old) if (System.currentTimeMillis() - f.lastModified() > 86400_000L) f.delete();
    File f = new File(d, n); try (FileOutputStream s = new FileOutputStream(f)) { s.write(b); }
    return FileProvider.getUriForFile(a, a.getPackageName() + ".files", f);
  }
  static Intent shareIntent(Activity a, JSONObject o) throws Exception {
    JSONArray l = o.optJSONArray("files"); ArrayList<Uri> us = new ArrayList<>(); String m = "text/plain";
    if (l != null) for (int i = 0; i < l.length(); i++) { JSONObject f = l.getJSONObject(i); us.add(temp(a, clean(f.optString("name")), bytes(f))); m = i == 0 || m.equals(mime(f)) ? mime(f) : "*/*"; }
    Intent s = new Intent(us.size() > 1 ? Intent.ACTION_SEND_MULTIPLE : Intent.ACTION_SEND).setType(m).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
    if (us.size() > 1) s.putParcelableArrayListExtra(Intent.EXTRA_STREAM, us); else if (us.size() == 1) s.putExtra(Intent.EXTRA_STREAM, us.get(0));
    String t = o.optString("text"), u = o.optString("url"); if (!u.isEmpty()) t = t.isEmpty() ? u : t + "\n" + u; if (!t.isEmpty()) s.putExtra(Intent.EXTRA_TEXT, t);
    if (!o.optString("title").isEmpty()) s.putExtra(Intent.EXTRA_SUBJECT, o.optString("title"));
    return s;
  }
}
