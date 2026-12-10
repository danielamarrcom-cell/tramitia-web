#!/usr/bin/env python3
"""Coloca los tramos de voz (mp3 de Higgsfield) en el segundo en que empieza cada escena.
Uso: mezclar-voz.py <carpeta con s0.mp3…s6.mp3> <salida.wav>   — imprime los tiempos para el GUION del reel."""
import subprocess, sys, wave, array, os, tempfile
INICIOS = [0.4, 9.2, 21.0, 34.1, 46.1, 58.1, 73.1]
SR, TOTAL = 24000, 83.5
carpeta, out = sys.argv[1], sys.argv[2]
tmp = tempfile.mkdtemp()
pista = array.array("h", [0] * int(SR * (TOTAL + 1)))
for i, ini in enumerate(INICIOS):
    w = f"{tmp}/s{i}.wav"
    subprocess.run(["afconvert", "-f", "WAVE", "-d", f"LEI16@{SR}", "-c", "1", f"{carpeta}/s{i}.mp3", w], check=True)
    with wave.open(w) as f: datos = array.array("h", f.readframes(f.getnframes()))
    o = int(ini * SR); pista[o:o + len(datos)] = datos[:len(pista) - o]
    print(f"tramo {i+1}: {ini:.1f} → {ini + len(datos)/SR:.2f} s")
with wave.open(out, "wb") as f:
    f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes(pista.tobytes())
