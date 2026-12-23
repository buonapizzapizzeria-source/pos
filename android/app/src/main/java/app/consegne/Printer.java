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
          default: lan(o.optString("ip"), o.optInt("port", 9100), b);
        }
        d.end(true, "ok");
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
  private static void lan(String ip, int port, byte[] b) throws Exception {
    if (port != 9100 && (port < 9101 || port > 9109)) throw new IOException("porta non valida");
    InetAddress a = local(ip); Socket s = null;
    for (int i = 0; s == null; i++) {
      Socket t = new Socket();
      try { t.connect(new InetSocketAddress(a, port), 4000); s = t; }
      catch (IOException e) { t.close(); if (i >= 2) throw new IOException("stampante " + ip + " non raggiungibile"); Thread.sleep(700); }
    }
    try {
      s.setTcpNoDelay(true); s.setSoTimeout(1500); OutputStream o = s.getOutputStream();
      for (int i = 0; i < b.length; i += 2048) o.write(b, i, Math.min(2048, b.length - i));
      o.flush(); s.shutdownOutput();
      try { byte[] x = new byte[64]; while (s.getInputStream().read(x) >= 0) { /* la stampante chiude quando ha ricevuto tutto */ } } catch (IOException ignored) { }
    } finally { s.close(); }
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
