#!/usr/bin/env python3
"""Arma la narración de cada reel (tramos) a partir de datos/guiones.json + planning.json.
Escribe datos/voz/NN.json con los tramos (texto para la voz y texto para pantalla) y el texto completo que se manda a la voz."""
import json, re, os
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
P = {r['n']: r for r in json.load(open(f'{ROOT}/datos/planning.json', encoding='utf-8'))['reels']}
G = {int(k): v for k, v in json.load(open(f'{ROOT}/datos/guiones.json', encoding='utf-8')).items()}
G[28]['puntos'].insert(3, "Ese orden hace que tu reclamo se entienda a la primera: tus datos, los hechos con fechas, la norma incumplida, tu petición y tu contacto.")
CIERRES = ["Calcula tu fecha límite gratis en [[tramitía punto org||tramitia.org]]. Guarda este video y compártelo con quien cuide de sus papás. Si conoces a alguien que está pasando por esto, mándaselo.",
           "Encuentra la guía paso a paso, gratis, en [[tramitía punto org||tramitia.org]]. Guarda este video para cuando lo necesites y mándaselo a quien esté pasando por esto.",
           "Tienes la guía completa y gratis en [[tramitía punto org||tramitia.org]]. Compártelo con tu familia, guárdalo para tu próximo trámite y mándaselo a quien lo necesite."]
AVISO = "Esta es información general basada en fuentes oficiales. No reemplaza asesoría jurídica ni médica."

def fuente_voz(f):
    if 'FUENTES.md' in f or 'SEGURIDAD' in f:
        return "las normas y canales verificados por [[Tramitía||Tramitia]]"
    f = re.sub(r'\([^)]*\)', '', f)
    f = re.sub(r'Circular Externa [\d-]+ de 2023', 'Circular Externa de 2023', f)
    f = f.replace('arts.', 'artículos').replace('art.', 'artículo').replace('par.', 'parágrafo')
    f = f.replace('Supersalud – Contáctenos', 'Supersalud, página Contáctenos').replace(' – ', ', ')
    return re.sub(r'\s+', ' ', f).replace(' ,', ',').strip(' ,')

def voz(t): return re.sub(r'\[\[(.*?)\|\|.*?\]\]', r'\1', t)
def pant(t):
    t = re.sub(r'\[\[.*?\|\|(.*?)\]\]', r'\1', t)
    return t.replace('Tramitía', 'Tramitia').replace('tramitía', 'tramitia')

os.makedirs(f'{ROOT}/datos/voz', exist_ok=True)
for n, g in sorted(G.items()):
    r = P[n]
    fuentes = [fuente_voz(f) for f in r['fuentes']]
    ft = "Las fuentes: " + (fuentes[0] if len(fuentes) == 1 else ', '.join(fuentes[:-1]) + ' y ' + fuentes[-1]) + ". " + AVISO
    tramos = [('gancho', g['gancho']), ('situacion', g['situacion'])]
    tramos += [(f'punto{i+1}', t) for i, t in enumerate(g['puntos'])]
    tramos += [('resumen', g['resumen']), ('fuentes', ft), ('cierre', CIERRES[n % 3])]
    out = [{'id': i, 'voz': voz(t), 'pantalla': pant(t)} for i, t in tramos]
    full = '\n\n'.join(x['voz'] for x in out)
    json.dump({'n': n, 'tramos': out, 'texto': full, 'palabras': len(full.split())}, open(f'{ROOT}/datos/voz/{n:02d}.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(n, len(full.split()), 'palabras ≈', round(len(full.split()) / 2.8), 's', len(full), 'letras')
