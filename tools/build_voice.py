#!/usr/bin/env python3
"""Voci della schermata sala (sala.html), generate con Piper.
  pip install piper-tts   (serve anche ffmpeg)
  python3 tools/build_voice.py it_IT-paola-medium.onnx
Voce: it_IT-paola-medium (dataset CC0), da https://huggingface.co/rhasspy/piper-voices
- sounds/it/ (comune a tutti i locali): n<N> «Numero N», t<N> «Tavolo N, pronto», q<N> quantità, maxi, baby, altro, ok.
- config/brand/voice/ (del locale): i nomi del menu, letti da config/brand/voice/menu.json, + index.json per sala.html.
  Prodotto nuovo: aggiungilo in menu.json e rilancia. Se cambi MAX, cambia anche VOICE_MAX in sala.html."""
import json, os, re, subprocess, sys, tempfile, unicodedata, wave
from piper import PiperVoice, SynthesisConfig

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
COMMON = os.path.join(ROOT, 'sounds', 'it')
SHOP = os.path.join(ROOT, 'config', 'brand', 'voice')
MAX = 150
SLOW = 1.18          # 1.0 = velocità normale della voce, più alto = più lento
QTY = 'due tre quattro cinque sei sette otto nove dieci undici dodici tredici quattordici quindici sedici diciassette diciotto diciannove venti'.split()
TRIM = 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,apad=pad_dur=0.05'

def key(name):
    return re.sub(r'\s+', ' ', name).strip().lower()

def slug(name):
    s = unicodedata.normalize('NFKD', key(name)).encode('ascii', 'ignore').decode()
    return re.sub(r'[^a-z0-9]+', '-', s).strip('-')

def main():
    voice = PiperVoice.load(sys.argv[1])
    cfg = SynthesisConfig(length_scale=SLOW)
    os.makedirs(COMMON, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        wav = os.path.join(tmp, 'a.wav')
        def make(folder, name, text):
            with wave.open(wav, 'wb') as f:
                voice.synthesize_wav(text, f, syn_config=cfg)
            subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-af', TRIM, '-ac', '1', '-ar', '22050',
                            '-b:a', '48k', os.path.join(folder, name + '.mp3')], check=True)
        make(COMMON, 'ok', 'Audio attivo.')
        make(COMMON, 'maxi', 'maxi.')
        make(COMMON, 'baby', 'bèbi.')
        make(COMMON, 'altro', 'e altro.')
        for i, w in enumerate(QTY):
            make(COMMON, 'q%d' % (i + 2), w)
        for n in range(1, MAX + 1):
            make(COMMON, 'n%d' % n, 'Numero %d.' % n)
            make(COMMON, 't%d' % n, 'Tavolo %d, pronto.' % n)

        menu = os.path.join(SHOP, 'menu.json')
        if not os.path.exists(menu):
            return
        data = json.load(open(menu, encoding='utf8'))
        words = data.get('words', {})
        def spoken(text):
            for a in sorted(words, key=len, reverse=True):
                text = re.sub(r'\b%s\b' % re.escape(a), words[a], text, flags=re.I)
            return text
        index = {}
        for it in data['items']:
            s = slug(it['name'])
            text = spoken(it.get('say') or it['name'])
            make(SHOP, s, text + '.')                       # dopo la quantità: «due» + nome
            make(SHOP, s + '_1', it.get('art', '') + text + '.')   # quantità 1: con l'articolo
            index[key(it['name'])] = s
        json.dump(index, open(os.path.join(SHOP, 'index.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=0, sort_keys=True)
        assert len(set(index.values())) == len(index), 'due prodotti con lo stesso nome file'
        print(len(index), 'prodotti')

if __name__ == '__main__':
    main()
