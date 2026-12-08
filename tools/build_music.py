#!/usr/bin/env python3
"""Sottofondo della schermata sala: un valzer originale (mandolino, chitarra, basso) sintetizzato da zero.
Nessun campione e nessuna melodia presa da brani esistenti. Uso: python3 tools/build_music.py  -> sounds/musica.mp3
(servono numpy e ffmpeg). Cambia SEED per un'altra melodia."""
import os, subprocess, tempfile, wave
import numpy as np

SR, BPM, SEED = 22050, 96, 8
BEAT = 60.0 / BPM
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'sounds', 'musica.mp3')
rng = np.random.default_rng(SEED)

CHORDS = {'C': [48, 52, 55], 'G': [43, 47, 50], 'Am': [45, 48, 52], 'F': [41, 45, 48], 'Dm': [50, 53, 57], 'E': [40, 44, 47]}
A = ['C', 'C', 'G', 'G', 'Dm', 'G', 'C', 'C']
B = ['Am', 'Am', 'E', 'E', 'F', 'C', 'G', 'G']
FORM = [('a', A), ('a', A), ('b', B), ('a', A)]

def pluck(midi, dur, decay=0.996, bright=0.5):
    """Corda pizzicata (Karplus-Strong)."""
    f = 440.0 * 2 ** ((midi - 69) / 12)
    n = int(SR / f)
    buf = rng.uniform(-1, 1, n)
    for _ in range(int((1 - bright) * 6)):
        buf = (buf + np.roll(buf, 1)) / 2
    buf -= buf.mean()
    out = np.empty(int(SR * dur))
    for i in range(len(out)):
        out[i] = buf[i % n]
        buf[i % n] = decay * 0.5 * (buf[i % n] + buf[(i + 1) % n])
    fade = min(len(out), int(SR * 0.04))
    out[-fade:] *= np.linspace(1, 0, fade)
    return out

def phrase(chords):
    """Melodia: note dell'accordo sul primo tempo, passi vicini sugli altri."""
    scale = [m for m in range(67, 85) if m % 12 in (0, 2, 4, 5, 7, 9, 11)]
    last, notes = 72, []
    for bar, ch in enumerate(chords):
        tones = [m for m in range(67, 85) if m % 12 in [c % 12 for c in CHORDS[ch]]]
        first = min(tones, key=lambda m: abs(m - last) + rng.random() * 5)
        if bar == len(chords) - 1:
            notes.append((bar, 0, first, 3)); last = first; continue
        rhythm = [(0, 2), (2, 1)] if rng.random() < 0.5 else [(0, 1), (1, 1), (2, 1)]
        last = first
        for beat, length in rhythm:
            if beat:
                i = min(range(len(scale)), key=lambda k: abs(scale[k] - last))
                last = scale[int(np.clip(i + rng.choice([-2, -1, 1, 2]), 0, len(scale) - 1))]
            notes.append((bar, beat, last, length))
    return notes

def main():
    bars = sum(len(c) for _, c in FORM)
    total = int(SR * BEAT * 3 * bars)
    mix = np.zeros(total)
    def add(t, sig, gain):
        i = int(t * SR) % total
        idx = (np.arange(len(sig)) + i) % total          # la coda torna all'inizio: giro senza stacco
        np.add.at(mix, idx, sig * gain)
    tunes, bar0 = {}, 0
    for name, chords in FORM:
        tunes.setdefault(name, phrase(chords))
        for k, ch in enumerate(chords):
            t = (bar0 + k) * 3 * BEAT
            root = CHORDS[ch][0]
            add(t, pluck(root - 12 if root > 44 else root, BEAT * 2.2, 0.998, 0.15), 0.55)
            for beat in (1, 2):
                for j, m in enumerate(CHORDS[ch]):
                    add(t + beat * BEAT + j * 0.014, pluck(m + 12, BEAT * 0.9, 0.994, 0.35), 0.16)
        for bar, beat, midi, length in tunes[name]:
            t = (bar0 + bar) * 3 * BEAT + beat * BEAT
            if length >= 2:                                   # tremolo del mandolino sulle note lunghe
                step = BEAT / 5
                for r in range(int(length * 5) - 1):
                    add(t + r * step, pluck(midi, step * 2, 0.992, 0.8), 0.17 + 0.03 * np.sin(r))
            else:
                add(t, pluck(midi, BEAT * 1.3, 0.995, 0.8), 0.3)
        bar0 += len(chords)
    # un filo di eco per l'ambiente
    mix = mix + 0.22 * np.roll(mix, int(SR * 0.23)) + 0.1 * np.roll(mix, int(SR * 0.41))
    mix *= 0.8 / np.abs(mix).max()
    with tempfile.TemporaryDirectory() as tmp:
        w = os.path.join(tmp, 'm.wav')
        with wave.open(w, 'wb') as f:
            f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR)
            f.writeframes((mix * 32767).astype('<i2').tobytes())
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', w, '-af', 'lowpass=f=7000', '-b:a', '64k', OUT], check=True)
    print('%.0f s ->' % (total / SR), OUT)

if __name__ == '__main__':
    main()
