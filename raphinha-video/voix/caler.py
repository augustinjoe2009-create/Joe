"""Cale un enregistrement continu sur le film : (début source, fin source, position dans la vidéo), en secondes.
Usage : python caler.py source.wav sortie.wav   (aucun changement de vitesse, seuls les silences changent)"""
import sys
import numpy as np
import soundfile as sf

CUES = [
    (0.13, 5.97, 0.13),    # scène 1
    (6.73, 12.46, 6.18),   # scène 2
    (13.02, 13.47, 12.12), (13.87, 14.84, 12.78), (15.27, 15.86, 13.98), (16.12, 16.65, 14.75),
    (17.22, 18.22, 15.50), (18.46, 19.03, 16.70),  # scène 3
    (19.42, 22.76, 18.35), (23.10, 24.08, 22.15),  # scène 4
    (24.44, 27.26, 24.30), (27.63, 28.66, 27.60),  # scène 5
    (28.91, 29.66, 30.40), (29.93, 30.54, 32.30), (30.77, 31.24, 34.00), (31.54, 34.17, 34.70),  # scène 6
    (34.57, 39.37, 37.60),  # scène 7
    (39.67, 40.53, 43.30), (40.83, 41.36, 44.55), (41.69, 42.76, 45.75), (43.04, 43.93, 48.07),  # scène 8
    (44.22, 46.31, 50.20), (46.71, 49.10, 52.52),  # scène 9
    (49.49, 50.53, 55.20), (50.97, 51.52, 56.55), (51.92, 52.45, 57.40), (52.75, 53.25, 58.15), (53.56, 54.23, 58.85),  # scène 10
]
a, sr = sf.read(sys.argv[1])
out = np.zeros(60 * sr)
last = 0
for s, e, t in CUES:
    x = a[int(max(0, s - 0.07) * sr):int((e + 0.11) * sr)].copy()
    n1, n2 = int(0.03 * sr), int(0.05 * sr)
    x[:n1] *= np.linspace(0, 1, n1)
    x[-n2:] *= np.linspace(1, 0, n2)
    p = int(max(0, t - min(s, 0.07)) * sr)
    assert p >= last, f'chevauchement à {t}s'
    out[p:p + len(x)] += x
    last = p + len(x)
sf.write(sys.argv[2], out, sr)
