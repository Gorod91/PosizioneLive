#!/usr/bin/env python3
"""Autovelox fissi e Tutor per l'app, da un estratto OpenStreetMap (.osm.pbf).

Prende i nodi highway=speed_camera e gli apparecchi (ruolo "device") delle relazioni type=enforcement di
velocità (maxspeed) o velocità media (average_speed, Tutor). Le telecamere dei semafori sono escluse.
Ogni punto viene appoggiato alla strada che controlla, così l'app può capire se è davvero sul tuo percorso.

Quelli che in OSM mancano si aggiungono a mano in strumenti/autovelox_manuali.json.

Solo l'Italia: in Svizzera, Germania e Francia le app che avvisano degli autovelox sono vietate.

Uso: autovelox.py estratto.osm.pbf italy.poly uscita.json [rapporto.md area1.poly,area2.poly,...]

Uscita: {"creato": ms, "v": [[lat, lon, direzione, verso, limite, tipo], ...]}
  direzione  gradi della strada in quel punto (-1 = nessuna strada vicina: solo sulla mappa)
  verso      1 = controlla solo chi va in quella direzione, 0 = non si sa o tutte e due
  limite     km/h (0 = non scritto)      tipo  0 = autovelox, 1 = Tutor (velocità media)
"""
import json, math, os, re, sys, time
from collections import Counter, defaultdict

import osmium
from shapely.geometry import Point
from shapely.prepared import prep

from costruisci_strade import ALL, read_poly

SPEED = {'maxspeed': 0, 'average_speed': 1}
MANUALI = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'autovelox_manuali.json')
MAX_D = 60       # m: oltre, la strada controllata non si sa
KY = 111195.0
CELL = .002      # gradi: griglia per cercare i tratti di strada vicini


def leggi(pbf, cosa, *filtri, posizioni=False):
    """oggetti OSM già scremati da osmium (il file ha milioni di nodi: passarli tutti a Python è lentissimo)"""
    f = osmium.FileProcessor(pbf, cosa | (osmium.osm.NODE if posizioni else cosa))
    if posizioni:
        f = f.with_locations('flex_mem')
    for x in filtri:
        f = f.with_filter(x)
    return f


def punto(n):
    return n.location.lat, n.location.lon, {t.k: t.v for t in n.tags}, n.timestamp.year


def tratti(pbf, cells):
    """tratti di strada vicini agli apparecchi, per cella della griglia"""
    seg = defaultdict(list)
    for w in leggi(pbf, osmium.osm.WAY, osmium.filter.EntityFilter(osmium.osm.WAY), osmium.filter.TagFilter(*(('highway', h) for h in sorted(ALL))), posizioni=True):
        t = w.tags
        pts = [(n.location.lat, n.location.lon) for n in w.nodes if n.location.valid()]
        one = t.get('oneway')
        verso = -1 if one == '-1' else 1 if one in ('yes', 'true', '1') or t.get('junction') == 'roundabout' or t['highway'] == 'motorway' else 0
        for a, b in zip(pts, pts[1:]):
            for c in celle(a, b):
                if c in cells:
                    seg[c].append((a, b, verso, w.id, t.get('maxspeed')))
    return seg


def celle(a, b):
    i0, i1 = sorted((math.floor(a[0] / CELL), math.floor(b[0] / CELL)))
    j0, j1 = sorted((math.floor(a[1] / CELL), math.floor(b[1] / CELL)))
    return [(i, j) for i in range(i0, i1 + 1) for j in range(j0, j1 + 1)]


def intorno(p):
    i, j = math.floor(p[0] / CELL), math.floor(p[1] / CELL)
    return [(i + a, j + b) for a in (-1, 0, 1) for b in (-1, 0, 1)]


def metri(a, b):
    return (b[1] - a[1]) * KY * math.cos(math.radians(a[0])), (b[0] - a[0]) * KY


def proietta(p, a, b):
    """distanza (m) di p dal tratto a-b e punto più vicino"""
    bx, by = metri(a, b)
    px, py = metri(a, p)
    l2 = bx * bx + by * by
    t = max(0, min(1, (px * bx + py * by) / l2)) if l2 else 0
    return math.hypot(px - t * bx, py - t * by), (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)


def rotta(a, b):
    x, y = metri(a, b)
    return math.degrees(math.atan2(x, y)) % 360


def diff(a, b):
    return abs((a - b + 180) % 360 - 180)


def limite(*vals):
    for v in vals:
        m = re.match(r'\s*(\d+)', v or '')
        if m and 10 <= int(m[1]) <= 130:
            return int(m[1])
    return 0


def main(pbf, poly, uscita, rapporto=None, aree=''):
    # apparecchi e relazioni di controllo
    telecamere = {n.id: punto(n) for n in leggi(pbf, osmium.osm.NODE, osmium.filter.TagFilter(('highway', 'speed_camera')))}
    relazioni = [({t.k: t.v for t in r.tags}, [(m.type, m.ref, m.role) for m in r.members])
                 for r in leggi(pbf, osmium.osm.RELATION, osmium.filter.TagFilter(('type', 'enforcement')))]
    ruoli = defaultdict(set)              # apparecchio → tipi di controllo delle sue relazioni
    capi, lim_rel, serve = {}, {}, set()
    for tags, mem in relazioni:
        k = tags.get('enforcement')
        dev = [m[1] for m in mem if m[0] == 'n' and m[2] == 'device']
        da = [m[1] for m in mem if m[0] == 'n' and m[2] == 'from']
        a = [m[1] for m in mem if m[0] == 'n' and m[2] == 'to']
        for d in dev:
            ruoli[d].add(k)
            if k in SPEED:
                serve.add(d)
                lim_rel.setdefault(d, tags.get('maxspeed'))
                # verso: dal punto "from" al punto "to" (o all'apparecchio, se manca). Due relazioni = due versi
                if da:
                    capi.setdefault(d, []).append((da[0], a[0] if a else d))
                    serve.update((da[0], a[0] if a else d))
    # apparecchi citati solo nelle relazioni, e punti d'inizio e fine del controllo
    altri = {n.id: punto(n) for n in leggi(pbf, osmium.osm.NODE, osmium.filter.IdFilter(serve))} if serve else {}
    italia = prep(read_poly(poly))
    cams = {}
    for i in set(telecamere) | {d for d in ruoli if ruoli[d] & set(SPEED)}:
        c = telecamere.get(i) or altri.get(i)
        if not c or (ruoli[i] and not ruoli[i] & set(SPEED)) or c[2].get('enforcement', 'maxspeed') not in SPEED:
            continue                      # solo semaforo, altezza, distanza...
        if italia.contains(Point(c[1], c[0])):
            cams[i] = c
    for k, m in enumerate(json.load(open(MANUALI, encoding='utf-8'))['autovelox']):
        p = (m['lat'], m['lon'])
        if any(math.hypot(*metri(p, c)) < m['raggio'] for i, c in cams.items() if i > 0):
            print('a mano: ora in OSM c\'è, uso quello:', m['nome'])
            continue
        cams[-1 - k] = (*p, {'maxspeed': str(m.get('limite', ''))}, time.gmtime().tm_year)
        print('a mano: aggiunto', m['nome'])
    seg = tratti(pbf, {x for c in cams.values() for x in intorno(c)})

    righe, conta, anni = [], Counter(), Counter()
    for i, (la, lo, tags, anno) in sorted(cams.items()):
        p = (la, lo)
        vicini = {}
        for x in intorno(p):
            for a, b, verso, wid, ms in seg.get(x, ()):
                d, q = proietta(p, a, b)
                if d <= MAX_D and (wid not in vicini or d < vicini[wid][0]):
                    vicini[wid] = (d, q, rotta(a, b), verso, ms)
        vic = sorted(vicini.values())
        tipo = 1 if 'average_speed' in ruoli[i] or tags.get('enforcement') == 'average_speed' else 0
        rotte = [rotta(altri[f], altri[t]) for f, t in capi.get(i, ()) if f in altri and t in altri and altri[f][:2] != altri[t][:2]]
        q, h, uno, ms = p, -1, 0, None
        if vic:
            best = vic[0]
            if rotte:                     # la strada più vicina che va davvero in quella direzione
                best = next((v for v in vic if min(diff(v[2], rotte[0]), diff(v[2] + 180, rotte[0])) < 40 and (not v[3] or diff(v[2] + (180 if v[3] < 0 else 0), rotte[0]) < 40)), best)
            d, q, h, verso, ms = best
            if len(rotte) == 1:
                uno = 1
                if diff(h, rotte[0]) > 90:
                    h += 180
            elif not rotte and verso:
                # carreggiata a senso unico; se l'apparecchio è a metà fra due carreggiate il verso resta ignoto.
                # Il tag direction non si usa: dice dove guarda la telecamera, che può riprendere davanti o da dietro.
                if verso < 0:
                    h += 180
                uno = 0 if any(v is not best and v[0] < d + 6 and 140 < diff(v[2] + (180 if v[3] < 0 else 0), h) for v in vic) else 1
        l = limite(tags.get('maxspeed'), lim_rel.get(i), ms)
        righe.append([round(q[0], 6), round(q[1], 6), round(h) % 360 if h != -1 else -1, uno, l, tipo])
        conta['tutor' if tipo else 'autovelox'] += 1
        conta['con strada'] += h != -1
        conta['con verso'] += uno
        conta['con limite scritto'] += bool(limite(tags.get('maxspeed'), lim_rel.get(i)))
        conta['con limite (anche della strada)'] += bool(l)
        anni[anno] += 1
    with open(uscita, 'w') as f:
        json.dump({'creato': int(time.time() * 1000), 'v': righe}, f, separators=(',', ':'))
    print('autovelox:', len(righe), dict(conta))
    if rapporto:
        with open(rapporto, 'w') as f:
            f.write(f'# Autovelox fissi in OpenStreetMap, Italia ({time.strftime("%Y-%m-%d")})\n\nTotale: {len(righe)}\n\n')
            f.writelines(f'- {k}: {v}\n' for k, v in conta.items())
            f.write('\n## Anno dell\'ultima modifica in OSM\n\n')
            f.writelines(f'- {k}: {v}\n' for k, v in sorted(anni.items()))
            f.write('\n## Per zona\n\n')
            for z in filter(None, aree.split(',')):
                g = prep(read_poly(z))
                f.write(f'- {z.split("/")[-1][:-5]}: {sum(g.contains(Point(r[1], r[0])) for r in righe)}\n')


if __name__ == '__main__':
    main(*sys.argv[1:6])
