package app.consegne;

import android.content.Context;
import android.content.Intent;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import java.util.ArrayList;
import org.json.JSONArray;
import org.json.JSONObject;

/** Dettatura con il riconoscimento vocale di Android: la pagina la usa come webkitSpeechRecognition. Tutto sul thread principale. */
final class Speech {
  interface Out { void ev(int id, String kind, String json); }
  private final Context c; private final Out out; private final Handler h = new Handler(Looper.getMainLooper());
  private SpeechRecognizer r; private int id = 0; private boolean live = false;

  Speech(Context c, Out out) { this.c = c; this.out = out; }
  static boolean available(Context c) { return SpeechRecognizer.isRecognitionAvailable(c); }

  void start(JSONObject o) { stopNow(); go(o, 0); }

  private void go(JSONObject o, int attempt) {
    final int me = o.optInt("id"); id = me; live = true;
    if (r != null) { r.destroy(); r = null; }
    r = SpeechRecognizer.createSpeechRecognizer(c);
    r.setRecognitionListener(new RecognitionListener() {
      private boolean mine() { return live && id == me; }
      @Override public void onReadyForSpeech(Bundle b) { if (mine()) out.ev(me, "start", "null"); }
      @Override public void onBeginningOfSpeech() { if (mine()) out.ev(me, "speech", "null"); }
      @Override public void onRmsChanged(float v) { }
      @Override public void onBufferReceived(byte[] b) { }
      @Override public void onEndOfSpeech() { }
      @Override public void onEvent(int t, Bundle b) { }
      @Override public void onPartialResults(Bundle b) { String s = alts(b); if (mine() && s != null) out.ev(me, "partial", s); }
      @Override public void onResults(Bundle b) { if (!mine()) return; String s = alts(b); if (s != null) out.ev(me, "final", s); end(me); }
      @Override public void onError(int e) {
        if (!mine()) return;
        /* riconoscitore ancora occupato dalla frase prima: un attimo e si riprova */
        if ((e == SpeechRecognizer.ERROR_RECOGNIZER_BUSY || e == 11) && attempt < 3) { h.postDelayed(() -> { if (mine()) go(o, attempt + 1); }, 250); return; }
        out.ev(me, "error", JSONObject.quote(name(e))); end(me);
      }
    });
    Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
        .putExtra(RecognizerIntent.EXTRA_LANGUAGE, o.optString("lang", "it-IT")).putExtra(RecognizerIntent.EXTRA_CALLING_PACKAGE, c.getPackageName())
        .putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true).putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, Math.max(1, Math.min(10, o.optInt("max", 5))));
    try { r.startListening(i); } catch (RuntimeException e) { out.ev(me, "error", "\"service-not-allowed\""); end(me); }
  }

  /** Fine della frase: arrivano ancora i risultati. */
  void stop(int n) { if (live && n == id && r != null) r.stopListening(); }
  void abort(int n) { if (live && n == id) { stopNow(); out.ev(n, "end", "null"); } }
  void stopNow() { live = false; if (r != null) { r.cancel(); r.destroy(); r = null; } }
  private void end(int n) { live = false; out.ev(n, "end", "null"); }

  private static String alts(Bundle b) {
    ArrayList<String> l = b == null ? null : b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION); if (l == null || l.isEmpty() || l.get(0).trim().isEmpty()) return null;
    float[] f = b.getFloatArray(SpeechRecognizer.CONFIDENCE_SCORES); JSONArray a = new JSONArray();
    for (int i = 0; i < l.size(); i++) try { a.put(new JSONObject().put("transcript", l.get(i)).put("confidence", f != null && i < f.length && f[i] >= 0 ? (double) f[i] : 0)); } catch (Exception ignored) { }
    return a.toString();
  }
  private static String name(int e) {
    switch (e) {
      case SpeechRecognizer.ERROR_NO_MATCH: case SpeechRecognizer.ERROR_SPEECH_TIMEOUT: return "no-speech";
      case SpeechRecognizer.ERROR_AUDIO: case SpeechRecognizer.ERROR_RECOGNIZER_BUSY: return "audio-capture";
      case SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS: return "not-allowed";
      case SpeechRecognizer.ERROR_CLIENT: return "aborted";
      case 12: case 13: return "language-not-supported";
      default: return "network";
    }
  }
}
