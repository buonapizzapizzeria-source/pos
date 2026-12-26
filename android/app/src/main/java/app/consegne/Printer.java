package app.consegne;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.PendingIntent;
import android.bluetooth.BluetoothAdapter;
import android.bluetooth.BluetoothDevice;
import android.bluetooth.BluetoothManager;
import android.bluetooth.BluetoothSocket;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.PackageManager;
import android.hardware.usb.UsbConstants;
import android.hardware.usb.UsbDevice;
import android.hardware.usb.UsbDeviceConnection;
import android.hardware.usb.UsbEndpoint;
import android.hardware.usb.UsbInterface;
import android.hardware.usb.UsbManager;
import android.os.Build;
import android.util.Base64;
import java.io.IOException;
import java.io.OutputStream;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.net.Socket;
import java.util.UUID;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import org.json.JSONArray;
import org.json.JSONObject;

/** Stampa ESC/POS diretta: rete (9100), Bluetooth classico, USB. Un lavoro alla volta, in ordine. */
final class Printer {
  interface Done { void end(boolean ok, String msg); }
  private static final ExecutorService Q = Executors.newSingleThreadExecutor();
  private static final UUID SPP = UUID.fromString("00001101-0000-1000-8000-00805F9B34FB");
  private static final int MAX = 2 * 1024 * 1024;
  private Printer() { }

  static void print(Context c, JSONObject o, Done d) {
    Q.execute(() -> {
      try {
        byte[] b = Base64.decode(o.optString("data"), Base64.DEFAULT);
        if (b.length == 0 || b.length > MAX) throw new IOException("lavoro non valido");
        switch (o.optString("kind")) {
          case "bt": bt(c, o.optString("addr"), b); break;
          case "usb": usb(c, b); break;
          default: lan(o.optString("ip"), o.optInt("port", 9100), b, Math.max(2048, o.optInt("win", 12288)), o.optInt("rate", 40000), o.optString("mode"));
        }
        d.end(true, "lan".equals(o.optString("kind", "lan")) && !stat.isEmpty() ? stat : "ok");
      } catch (Exception e) { d.end(false, e.getMessage() == null ? e.getClass().getSimpleName() : e.getMessage()); }
    });
  }

  /** Solo indirizzi numerici della rete locale: la pagina non puo' usare l'app per parlare con altri server. */
  private static InetAddress local(String ip) throws IOException {
    if (!ip.matches("\\d{1,3}(\\.\\d{1,3}){3}")) throw new IOException("IP non valido");
    InetAddress a = InetAddress.getByName(ip);
    if (!a.isSiteLocalAddress() && !a.isLinkLocalAddress()) throw new IOException("IP non della rete locale");
    return a;
  }
  /* ---------- rete (1.8): si va al passo della stampante ----------
     La stampante del locale (WiFi) perde byte se li riceve piu' in fretta di quanto li stampa: il foglio si ferma a meta' e il lavoro dopo esce come lettere.
     Il lavoro parte a pezzi, sempre fra un comando e l'altro. Dopo ogni pezzo le si chiede lo stato e non si mandano mai piu' di «win» byte senza risposta:
       A = GS r 1  (risponde quando ha ESEGUITO tutto cio' che viene prima) · B = DLE EOT 1 (risponde quando ha ricevuto) · C = non risponde: ritmo fisso «rate».
     La linea resta aperta fra un foglio e l'altro: tutto arriva in ordine. */
  private static Socket line; private static String lineIp = "", mode = "", modeIp = ""; private static long keep = 0; static volatile String stat = "";
  private static void drop() { Socket s = line; line = null; keep = 0; if (s != null) try { s.close(); } catch (IOException ignored) { } }
  private static final java.util.concurrent.ScheduledExecutorService T = Executors.newSingleThreadScheduledExecutor();
  private static final byte[] GSR = {0x1D, 0x72, 1}, EOT = {0x10, 4, 1};

  /** Lunghezza del comando che comincia in i: un'immagine non va mai spezzata da una domanda di stato. */
  static int cmd(byte[] u, int i) {
    int a = u[i] & 255, l = u.length - i, b = l > 1 ? u[i + 1] & 255 : 0, n = 1;
    if (a == 0x1D) { if (b == 0x76 && l > 7) n = 8 + ((u[i + 4] & 255) + (u[i + 5] & 255) * 256) * ((u[i + 6] & 255) + (u[i + 7] & 255) * 256); else if (b == 0x28 && l > 4) n = 5 + (u[i + 3] & 255) + (u[i + 4] & 255) * 256; else n = b == 0x56 && l > 2 && u[i + 2] > 1 ? 4 : 3; }
    else if (a == 0x1B) { if (b == 0x40 || b == 0x32) n = 2; else if (b == 0x26 && l > 5) { n = 5; for (int q = u[i + 3] & 255; q <= (u[i + 4] & 255) && i + n < u.length; q++) n += 1 + (u[i + n] & 255) * (u[i + 2] & 255); } else n = 3; }
    else if (a == 0x1C) n = 2; else if (a == 0x10) n = 3;
    return Math.min(n, l);
  }
  /** Righe di carta del lavoro in millisecondi: serve solo quando la stampante non risponde. */
  static long paperMs(byte[] u) {
    long n = 0; for (int i = 0; i < u.length; i += cmd(u, i)) { int a = u[i] & 255, b = i + 1 < u.length ? u[i + 1] & 255 : 0; if (a == 0x1D && b == 0x76 && i + 7 < u.length) n += (u[i + 6] & 255) + (u[i + 7] & 255) * 256; else if (a == 0x1B && b == 0x4A && i + 2 < u.length) n += u[i + 2] & 255; else if (a == 0x0A) n += 34; }
    return Math.min(25_000, 600 + Math.round(n / .8));
  }
  /** Una lettura: quante risposte (0 = silenzio per «ms»), -1 = ha chiuso lei. */
  private static int read(Socket s, int ms) throws IOException { s.setSoTimeout(Math.max(1, ms)); try { return s.getInputStream().read(new byte[256]); } catch (java.net.SocketTimeoutException e) { return 0; } }
  private static boolean probe(Socket s, byte[] ask) throws IOException { while (read(s, 5) > 0) { /* vecchie risposte */ } OutputStream o = s.getOutputStream(); o.write(ask); o.flush(); long t = System.currentTimeMillis(); while (System.currentTimeMillis() - t < 900) { int r = read(s, 300); if (r > 0) return true; if (r < 0) throw new IOException("linea chiusa"); } return false; }

  private static void lan(String ip, int port, byte[] b, int win, int rate, String force) throws Exception {
    if (port != 9100 && (port < 9101 || port > 9109)) throw new IOException("porta non valida");
    InetAddress a = local(ip); String id = ip + ":" + port; long t0 = System.currentTimeMillis();
    if (line != null && (!id.equals(lineIp) || line.isClosed())) drop();
    if (line != null) try { int r; while ((r = read(line, 5)) > 0) { /* risposte in ritardo */ } if (r < 0) drop(); } catch (IOException e) { drop(); }
    for (int i = 0; line == null; i++) {
      Socket t = new Socket();
      try { t.setSendBufferSize(8192); t.connect(new InetSocketAddress(a, port), 4000); t.setTcpNoDelay(true); t.setKeepAlive(true); line = t; lineIp = id; }
      catch (IOException e) { t.close(); if (i >= 2) throw new IOException("stampante " + ip + " non raggiungibile"); Thread.sleep(500); }
    }
    Socket s = line; boolean ok = false; long t1 = System.currentTimeMillis();
    try {
      OutputStream o = s.getOutputStream(); int i = 0; byte[] zero = new byte[0];
      while (i < b.length && b[i] == 0) i++; if (i > 0) { zero = java.util.Arrays.copyOf(b, i); o.write(zero); o.flush(); } /* prima di tutto si chiude un'eventuale immagine rimasta a meta' */
      if (!force.isEmpty()) mode = force; else if (!id.equals(modeIp) || mode.isEmpty()) { o.write(new byte[]{0x1B, 0x40}); mode = probe(s, GSR) ? "A" : probe(s, EOT) ? "B" : "C"; o.write(new byte[]{0x1B, 0x40}); } modeIp = id;
      byte[] ask = "A".equals(mode) ? GSR : EOT; boolean asks = !"C".equals(mode); java.util.ArrayDeque<Integer> wait = new java.util.ArrayDeque<>(); int open = 0, sent = 0, max = 0; long clock = System.currentTimeMillis();
      while (i < b.length) {
        int j = i; while (j < b.length) { int n = cmd(b, j); if (j > i && j - i + n > 2048) break; j += n; }
        while (asks && open > 0 && open + (j - i) > win) { /* si aspetta che abbia stampato un pezzo */
          long q = System.currentTimeMillis(); int r = read(s, 12_000); if (r < 0) throw new IOException("la stampante ha chiuso la linea");
          if (r == 0) { if (System.currentTimeMillis() - q > 11_000) throw new IOException("la stampante si e' fermata: controlla carta e coperchio"); }
          for (; r > 0 && !wait.isEmpty(); r--) open -= wait.poll();
        }
        for (int k = i; k < j; k += 1024) { int n = Math.min(1024, j - k); o.write(b, k, n); sent += n; if (!"A".equals(mode)) { o.flush(); /* B dice solo «ricevuto», non «stampato»: serve anche il ritmo */ long due = clock + sent * 1000L / Math.max(5000, rate) - System.currentTimeMillis(); if (due > 0) Thread.sleep(due); } }
        if (asks) { o.write(ask); wait.add(j - i); open += j - i; max = Math.max(max, open); } o.flush(); i = j;
      }
      long end = System.currentTimeMillis(); while (asks && !wait.isEmpty() && System.currentTimeMillis() - end < 12_000) { int r = read(s, 3000); if (r <= 0) break; for (; r > 0 && !wait.isEmpty(); r--) wait.poll(); }
      long now = System.currentTimeMillis(), w = wait.isEmpty() && asks ? 0 : Math.max(0, paperMs(b) - (now - t1));
      stat = "modo " + mode + " · " + b.length / 1024 + " KB · collegata " + (t1 - t0) + " ms · stampa " + (now - t1) + " ms" + (wait.isEmpty() ? "" : " · senza risposta " + wait.size());
      ok = true; keep = Math.max(keep, now + w) + 3000; long mark = keep; T.schedule(() -> Q.execute(() -> { if (keep == mark) drop(); }), keep - now, java.util.concurrent.TimeUnit.MILLISECONDS);
    } finally { if (!ok) { drop(); modeIp = ""; } }
  }

  static boolean btOk(Context c) { return Build.VERSION.SDK_INT < 31 || c.checkSelfPermission(Manifest.permission.BLUETOOTH_CONNECT) == PackageManager.PERMISSION_GRANTED; }
  private static BluetoothAdapter ad(Context c) throws IOException {
    BluetoothManager m = (BluetoothManager) c.getSystemService(Context.BLUETOOTH_SERVICE); BluetoothAdapter a = m == null ? null : m.getAdapter();
    if (a == null) throw new IOException("Bluetooth non disponibile"); if (!a.isEnabled()) throw new IOException("accendi il Bluetooth"); if (!btOk(c)) throw new IOException("Bluetooth non consentito"); return a;
  }
  @SuppressLint("MissingPermission")
  static String btList(Context c) throws Exception {
    JSONArray r = new JSONArray();
    for (BluetoothDevice d : ad(c).getBondedDevices()) { boolean p = d.getBluetoothClass() != null && d.getBluetoothClass().getMajorDeviceClass() == 0x600; r.put(new JSONObject().put("name", d.getName() == null ? d.getAddress() : d.getName()).put("addr", d.getAddress()).put("printer", p)); }
    return r.toString();
  }
  @SuppressLint("MissingPermission")
  private static void bt(Context c, String addr, byte[] b) throws Exception {
    BluetoothAdapter a = ad(c); if (!BluetoothAdapter.checkBluetoothAddress(addr)) throw new IOException("scegli la stampante Bluetooth");
    BluetoothDevice d = a.getRemoteDevice(addr); BluetoothSocket s = d.createRfcommSocketToServiceRecord(SPP);
    try { s.connect(); } catch (IOException e) { s.close(); s = d.createInsecureRfcommSocketToServiceRecord(SPP); try { s.connect(); } catch (IOException e2) { s.close(); throw new IOException("stampante Bluetooth non raggiungibile"); } }
    try { OutputStream o = s.getOutputStream(); for (int i = 0; i < b.length; i += 990) { o.write(b, i, Math.min(990, b.length - i)); o.flush(); } Thread.sleep(400 + b.length / 60); } finally { s.close(); }
  }

  private static void usb(Context c, byte[] b) throws Exception {
    UsbManager m = (UsbManager) c.getSystemService(Context.USB_SERVICE); UsbDevice dev = null; UsbInterface f = null; UsbEndpoint out = null;
    for (UsbDevice d : m.getDeviceList().values()) for (int i = 0; i < d.getInterfaceCount(); i++) {
      UsbInterface x = d.getInterface(i); if (x.getInterfaceClass() != UsbConstants.USB_CLASS_PRINTER) continue;
      for (int k = 0; k < x.getEndpointCount(); k++) { UsbEndpoint e = x.getEndpoint(k); if (e.getType() == UsbConstants.USB_ENDPOINT_XFER_BULK && e.getDirection() == UsbConstants.USB_DIR_OUT) { dev = d; f = x; out = e; } }
    }
    if (dev == null) throw new IOException("nessuna stampante USB collegata");
    if (!m.hasPermission(dev)) ask(c, m, dev);
    UsbDeviceConnection n = m.openDevice(dev); if (n == null) throw new IOException("USB non apribile");
    try {
      if (!n.claimInterface(f, true)) throw new IOException("USB occupata");
      for (int i = 0; i < b.length; ) { int w = n.bulkTransfer(out, b, i, Math.min(4096, b.length - i), 15000); if (w <= 0) throw new IOException("USB: invio interrotto"); i += w; }
      n.releaseInterface(f);
    } finally { n.close(); }
  }
  private static void ask(Context c, UsbManager m, UsbDevice d) throws Exception {
    String act = c.getPackageName() + ".USB"; Object lock = new Object();
    BroadcastReceiver r = new BroadcastReceiver() { @Override public void onReceive(Context x, Intent i) { synchronized (lock) { lock.notifyAll(); } } };
    if (Build.VERSION.SDK_INT >= 33) c.registerReceiver(r, new IntentFilter(act), Context.RECEIVER_NOT_EXPORTED); else c.registerReceiver(r, new IntentFilter(act));
    try { synchronized (lock) { m.requestPermission(d, PendingIntent.getBroadcast(c, 0, new Intent(act).setPackage(c.getPackageName()), Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0)); lock.wait(30000); } } finally { c.unregisterReceiver(r); }
    if (!m.hasPermission(d)) throw new IOException("USB non consentita");
  }
}
