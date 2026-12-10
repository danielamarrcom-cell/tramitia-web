#!/usr/bin/env python3
"""Voz guía local (macOS `say`) para probar sincronía y mezcla antes de elegir la voz definitiva.
Uso: voz-local.py <salida.wav> [voz]   — coloca cada tramo del guion en el segundo en que empieza su escena."""
import subprocess, sys, wave, array, os, tempfile
SEG = [  # (inicio, fin disponible, texto)
 (0.3, 8.9, "¿Llamaste a tu EPS por una cita y te dijeron: «no hay agenda, llame el mes que viene»? Quédate, porque la norma dice otra cosa."),
 (9.4, 20.8, "A Marta, de 67 años, le pasó esto. Pidió cita con un especialista, le respondieron «no hay agenda» y colgó sin cita… sin saber que la ley le daba otra respuesta."),
 (21.2, 33.8, "Primero: las EPS deben tener agendas abiertas todos los días hábiles del año. Y no pueden negarse a recibir tu solicitud ni a fijarte la fecha. Lo dice la Resolución 1552 de 2013."),
 (34.2, 45.8, "Segundo: para medicina general u odontología, la cita debe darse en máximo tres días hábiles. Si la pides un lunes, vence el jueves, salvo que tú prefieras otra fecha."),
 (46.2, 57.8, "Tercero: si la cita necesita autorización, la EPS tiene máximo cinco días hábiles para responder. Y ese trámite lo hace la clínica con la EPS: no te toca a ti."),
 (58.2, 72.8, "¿Qué haces? Pide la cita por teléfono o internet. Anota el día, la hora y con quién hablaste. Si no cumplen, haz un reclamo por escrito. ¿Y si no responden? Acude a la Supersalud."),
 (73.2, 83.2, "Calcula tu fecha límite gratis en tramitia punto org. Guarda este video y compártelo con quien cuide de sus papás."),
]
out, voz = sys.argv[1], (sys.argv[2] if len(sys.argv) > 2 else "Paulina")
SR = 24000
def dur(p):
    r = subprocess.run(["afinfo", p], capture_output=True, text=True).stdout
    return float([l for l in r.splitlines() if "estimated duration" in l][0].split()[2])
tmp = tempfile.mkdtemp()
pista = array.array("h", [0] * int(SR * 84))
for i, (ini, fin, txt) in enumerate(SEG):
    rate = 175
    while True:
        a, w = f"{tmp}/s{i}.aiff", f"{tmp}/s{i}.wav"
        subprocess.run(["say", "-v", voz, "-r", str(rate), "-o", a, txt], check=True)
        subprocess.run(["afconvert", "-f", "WAVE", "-d", f"LEI16@{SR}", "-c", "1", a, w], check=True)
        d = dur(w)
        if d <= fin - ini or rate >= 260: break
        rate += 8
    print(f"tramo {i+1}: {d:.1f}s de {fin-ini:.1f}s disponibles (ritmo {rate})")
    with wave.open(w) as f: data = array.array("h", f.readframes(f.getnframes()))
    o = int(ini * SR); pista[o:o + len(data)] = data[:len(pista) - o]
with wave.open(out, "wb") as f:
    f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes(pista.tobytes())
