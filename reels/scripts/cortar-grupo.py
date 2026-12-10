"""Corta el audio de un grupo de reels y escribe tiempos por tramo.
Uso: python3 -I reels/scripts/cortar-grupo.py <audio.mp3> <alineacion.json> <carpeta_salida_wav>
Escribe <salida>/NN.wav (mono 24 kHz) y reels/datos/tiempos/NN.json (tiempos relativos al corte)."""
import sys, json, wave, subprocess, os, tempfile, array
mp3, ali, sal = sys.argv[1:4]
A = json.load(open(ali)); os.makedirs(sal, exist_ok=True)
tmp = tempfile.mkdtemp(); w = os.path.join(tmp, 'g.wav')
subprocess.run(['afconvert', '-f', 'WAVE', '-d', 'LEI16@24000', '-c', '1', mp3, w], check=True)
wf = wave.open(w); SR = wf.getframerate(); datos = array.array('h'); datos.frombytes(wf.readframes(wf.getnframes())); dur = len(datos) / SR
claves = list(A['reels']); lim = []
for k in claves:
    tr = [t for t in A['reels'][k]['tramos'] if t]; lim.append((tr[0][0], tr[-1][1]))
raiz = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
for i, k in enumerate(claves):
    n = int(k[1:]); a, b = lim[i]
    ini = max(0.0, a - 0.35) if i == 0 else max((lim[i - 1][1] + a) / 2, a - 0.35)
    fin = min(dur, b + 0.6) if i == len(claves) - 1 else min((b + lim[i + 1][0]) / 2, b + 0.6)
    seg = datos[int(ini * SR):int(fin * SR)]
    o = wave.open(os.path.join(sal, f'{n:02d}.wav'), 'wb'); o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR); o.writeframes(seg.tobytes()); o.close()
    tr = [[round(t[0] - ini, 2), round(t[1] - ini, 2)] if t else None for t in A['reels'][k]['tramos']]
    json.dump({'n': n, 'dur': round(len(seg) / SR, 2), 'tramos': tr, 'ratio': A['reels'][k]['ratio']}, open(os.path.join(raiz, 'datos', 'tiempos', f'{n:02d}.json'), 'w'))
    print(n, 'dur', round(len(seg) / SR, 1), 'tramos', len([t for t in tr if t]), '/', len(tr), 'ratio min', min(A['reels'][k]['ratio']))
