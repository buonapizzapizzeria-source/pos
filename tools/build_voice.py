#!/usr/bin/env python3
"""Voci della schermata sala (sala.html): genera sounds/it/*.mp3 con Piper.
  pip install piper-tts   (serve anche ffmpeg)
  python3 tools/build_voice.py it_IT-paola-medium.onnx [massimo=150]
Voce: it_IT-paola-medium (dataset CC0), da https://huggingface.co/rhasspy/piper-voices
File: n<N>.mp3 «Numero N!», t<N>.mp3 «Tavolo N, pronto!», ok.mp3 (prova audio all'avvio).
Se cambi il massimo, cambia anche VOICE_MAX in sala.html."""
import os, subprocess, sys, tempfile, wave
from piper import PiperVoice

OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'sounds', 'it')

def main():
    voice = PiperVoice.load(sys.argv[1])
    top = int(sys.argv[2]) if len(sys.argv) > 2 else 150
    os.makedirs(OUT, exist_ok=True)
    jobs = [('ok', 'Audio attivo.')]
    for n in range(1, top + 1):
        jobs += [('n%d' % n, 'Numero %d!' % n), ('t%d' % n, 'Tavolo %d, pronto!' % n)]
    with tempfile.TemporaryDirectory() as tmp:
        wav = os.path.join(tmp, 'a.wav')
        for name, text in jobs:
            with wave.open(wav, 'wb') as f:
                voice.synthesize_wav(text, f)
            subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-ac', '1', '-ar', '22050',
                            '-b:a', '48k', os.path.join(OUT, name + '.mp3')], check=True)
    print(len(jobs), 'file in', OUT)

if __name__ == '__main__':
    main()
