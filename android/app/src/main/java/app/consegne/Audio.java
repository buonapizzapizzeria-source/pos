package app.consegne;

import android.media.AudioFormat;
import android.media.MediaCodec;
import android.media.MediaCodecInfo;
import android.media.MediaExtractor;
import android.media.MediaFormat;
import android.media.MediaMuxer;
import android.os.SystemClock;
import java.io.File;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;

/** Registrazione piu' leggera per il viaggio: voce mono 16 kHz a 40 kbps (la telefonata non ha niente sopra gli 8 kHz). L'originale sul telefono non si tocca. */
final class Audio {
  static final int RATE = 16000, BPS = 40000;
  private Audio() { }

  /** Il file e' completo solo quando si riesce a leggerne la traccia (l'indice viene scritto per ultimo). */
  static boolean ready(File f) {
    MediaExtractor x = new MediaExtractor();
    try { x.setDataSource(f.getPath()); return track(x) >= 0 && x.getSampleTime() >= -1; } catch (Exception e) { return false; } finally { x.release(); }
  }
  private static int track(MediaExtractor x) { for (int i = 0; i < x.getTrackCount(); i++) { String m = x.getTrackFormat(i).getString(MediaFormat.KEY_MIME); if (m != null && m.startsWith("audio/")) return i; } return -1; }

  /** Media pesata (finestra triangolare) sui campioni attorno a ogni punto: niente fischi quando si scende a 16 kHz, piu' un filtro che toglie solo il rombo sotto i 70 Hz. */
  static final class Down {
    private final double r; private final int ch; private short[] h = new short[8192]; private int n = 0; private double pos = 0; private double px = 0, py = 0; private final double a;
    Down(int rate, int ch) { this.r = rate / (double) RATE; this.ch = Math.max(1, ch); this.a = RATE / (RATE + 2 * Math.PI * 70); }
    int feed(ByteBuffer b, int bytes, ByteBuffer out) {
      java.nio.ShortBuffer s = b.order(ByteOrder.nativeOrder()).asShortBuffer(); int f = bytes / 2 / ch; if (n + f > h.length) h = java.util.Arrays.copyOf(h, Math.max(h.length * 2, n + f));
      for (int i = 0; i < f; i++) { int v = 0; for (int c = 0; c < ch; c++) v += s.get(i * ch + c); h[n++] = (short) (v / ch); }
      double w = Math.max(1, r); int start = out.position();
      while (pos + w < n) {
        double sum = 0, ws = 0; int lo = Math.max(0, (int) Math.ceil(pos - w)), hi = (int) Math.floor(pos + w);
        for (int k = lo; k <= hi; k++) { double q = 1 - Math.abs(k - pos) / w; if (q > 0) { sum += h[k] * q; ws += q; } }
        double v = ws > 0 ? sum / ws : 0; py = a * (py + v - px); px = v; out.putShort((short) Math.max(-32768, Math.min(32767, Math.round(py)))); pos += r;
      }
      int cut = Math.max(0, (int) Math.floor(pos - w) - 1); if (cut > 0) { cut = Math.min(cut, n); System.arraycopy(h, cut, h, 0, n - cut); n -= cut; pos -= cut; }
      return out.position() - start;
    }
  }

  static boolean shrink(File in, File out, long limit) {
    long end = SystemClock.elapsedRealtime() + limit; MediaExtractor x = new MediaExtractor(); MediaCodec d = null, e = null; MediaMuxer m = null; boolean started = false, ok = false;
    try {
      x.setDataSource(in.getPath()); int t = track(x); if (t < 0) return false; x.selectTrack(t); MediaFormat f = x.getTrackFormat(t);
      d = MediaCodec.createDecoderByType(f.getString(MediaFormat.KEY_MIME)); d.configure(f, null, null, 0); d.start();
      MediaFormat g = MediaFormat.createAudioFormat(MediaFormat.MIMETYPE_AUDIO_AAC, RATE, 1); g.setInteger(MediaFormat.KEY_AAC_PROFILE, MediaCodecInfo.CodecProfileLevel.AACObjectLC); g.setInteger(MediaFormat.KEY_BIT_RATE, BPS); g.setInteger(MediaFormat.KEY_MAX_INPUT_SIZE, 65536);
      e = MediaCodec.createEncoderByType(MediaFormat.MIMETYPE_AUDIO_AAC); e.configure(g, null, null, MediaCodec.CONFIGURE_FLAG_ENCODE); e.start(); m = new MediaMuxer(out.getPath(), MediaMuxer.OutputFormat.MUXER_OUTPUT_MPEG_4);
      int rate = f.getInteger(MediaFormat.KEY_SAMPLE_RATE), ch = f.getInteger(MediaFormat.KEY_CHANNEL_COUNT), tr = -1; Down w = null; long sent = 0; boolean inEnd = false, decEnd = false, encIn = false; MediaCodec.BufferInfo b = new MediaCodec.BufferInfo();
      ByteBuffer o = ByteBuffer.allocate(1 << 19).order(ByteOrder.nativeOrder()); int i;
      while (true) {
        if (SystemClock.elapsedRealtime() > end) return false; boolean moved = false;
        while (!inEnd && (i = d.dequeueInputBuffer(0)) >= 0) { moved = true; int n = x.readSampleData(d.getInputBuffer(i), 0); if (n < 0) { d.queueInputBuffer(i, 0, 0, 0, MediaCodec.BUFFER_FLAG_END_OF_STREAM); inEnd = true; } else { d.queueInputBuffer(i, 0, n, x.getSampleTime(), 0); x.advance(); } }
        while (!decEnd && o.position() < 65536 && (i = d.dequeueOutputBuffer(b, 0)) != MediaCodec.INFO_TRY_AGAIN_LATER) {
          moved = true;
          if (i == MediaCodec.INFO_OUTPUT_FORMAT_CHANGED) { MediaFormat q = d.getOutputFormat(); rate = q.getInteger(MediaFormat.KEY_SAMPLE_RATE); ch = q.getInteger(MediaFormat.KEY_CHANNEL_COUNT); if (q.containsKey(MediaFormat.KEY_PCM_ENCODING) && q.getInteger(MediaFormat.KEY_PCM_ENCODING) != AudioFormat.ENCODING_PCM_16BIT) return false; w = null; }
          else if (i >= 0) {
            if (b.size > 0) { if (w == null) w = new Down(rate, ch); ByteBuffer s = d.getOutputBuffer(i); s.position(b.offset); s.limit(b.offset + b.size); w.feed(s.slice(), b.size, o); }
            if ((b.flags & MediaCodec.BUFFER_FLAG_END_OF_STREAM) != 0) decEnd = true; d.releaseOutputBuffer(i, false);
          }
        }
        /* all'encoder pezzi grandi (almeno 8 KB): molti meno passaggi */
        while (!encIn && (o.position() >= 8192 || decEnd) && (i = e.dequeueInputBuffer(0)) >= 0) {
          moved = true; ByteBuffer s = e.getInputBuffer(i); s.clear(); o.flip(); int n = Math.min(s.remaining() & ~1, o.remaining()); int lim = o.limit(); o.limit(o.position() + n); s.put(o); o.limit(lim); long us = sent * 1000000L / RATE; sent += n / 2; o.compact();
          boolean fin = decEnd && o.position() == 0; e.queueInputBuffer(i, 0, n, us, fin ? MediaCodec.BUFFER_FLAG_END_OF_STREAM : 0); encIn = fin;
        }
        while ((i = e.dequeueOutputBuffer(b, moved ? 0 : 1000)) != MediaCodec.INFO_TRY_AGAIN_LATER) {
          moved = true; if (i == MediaCodec.INFO_OUTPUT_FORMAT_CHANGED) { tr = m.addTrack(e.getOutputFormat()); m.start(); started = true; }
          else if (i >= 0) { if ((b.flags & MediaCodec.BUFFER_FLAG_CODEC_CONFIG) == 0 && b.size > 0 && started) m.writeSampleData(tr, e.getOutputBuffer(i), b); boolean fin = (b.flags & MediaCodec.BUFFER_FLAG_END_OF_STREAM) != 0; e.releaseOutputBuffer(i, false); if (fin) { ok = sent > RATE; return ok; } }
        }
      }
    } catch (Exception er) { ok = false; return false; }
    finally {
      x.release(); for (MediaCodec k : new MediaCodec[]{d, e}) if (k != null) { try { k.stop(); } catch (RuntimeException ignored) { } k.release(); }
      if (m != null) { try { if (started) m.stop(); } catch (RuntimeException ignored) { } m.release(); }
    }
  }
}
