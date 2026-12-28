#!/usr/bin/env python3
"""Caselli autostradali per l'app, da un estratto OpenStreetMap (.osm.pbf): in guida sono annunciati come una svolta.

Prende i nodi barrier=toll_booth che stanno su autostrade, superstrade e loro rampe, in Italia.
I caselli cambiano di rado: caselli.json sta nel progetto e si rifà a mano, con strade.osm.pbf della release "strade-sorgente".

Uso: caselli.py estratto.osm.pbf italy.poly caselli.json

Uscita: {"creato": ms, "v": [[lat, lon, direzione, nome], ...]}
  direzione  verso di marcia in gradi (-1 = la strada è a doppio senso: vale per tutti e due)
  nome       vuoto se in OSM non c'è neanche sul casello accanto
"""
import json, math, re, sys, time
from collections import defaultdict

import osmium
from shapely.geometry import Point
from shapely.prepared import prep

from costruisci_strade import read_poly

VICINI = 200     # m: le file di porte più vicine di così sono la stessa stazione


def leggi(pbf, cosa, filtro):
    return osmium.FileProcessor(pbf, cosa).with_filter(filtro)


def metri(a, b):
    return (b[1] - a[1]) * 111195 * math.cos(math.radians(a[0])), (b[0] - a[0]) * 111195


def nome(t):
    """nome italiano, senza la parte in tedesco o fra parentesi"""
    n = t.get('name:it') or t.get('name') or ''
    n = re.sub(r'\s*\(.*?\)', '', n.split(' - ')[0].split(' _ ')[0]).strip()
    return re.sub(r'^Casello (autostradale )?(di |del |della )?', '', n)


def main(pbf, poly, uscita):
    italia = prep(read_poly(poly))
    nodi = {n.id: ((n.location.lat, n.location.lon), nome(n.tags)) for n in leggi(pbf, osmium.osm.NODE, osmium.filter.TagFilter(('barrier', 'toll_booth')))}
    nodi = {i: n for i, n in nodi.items() if italia.contains(Point(n[0][1], n[0][0]))}
    vie = defaultdict(list)          # casello → [(doppio senso, nodo prima, nodo dopo)] nel verso di marcia
    tipi = [('highway', h + l) for h in ('motorway', 'trunk') for l in ('', '_link')]
    for w in leggi(pbf, osmium.osm.WAY, osmium.filter.TagFilter(*tipi)):
        q = [n.ref for n in w.nodes]
        one = w.tags.get('oneway')
        if one == '-1':
            q.reverse()
        doppio = one == 'no' or (one is None and w.tags['highway'] != 'motorway')
        for k, i in enumerate(q):
            if i in nodi:
                vie[i].append((doppio, q[k - 1] if k else None, q[k + 1] if k + 1 < len(q) else None))
    serve = {x for v in vie.values() for _, a, b in v for x in (a, b) if x}
    pos = {n.id: (n.location.lat, n.location.lon) for n in leggi(pbf, osmium.osm.NODE, osmium.filter.IdFilter(serve))}

    righe = []
    for i, v in vie.items():
        p, n = nodi[i]
        a = next((pos[a] for _, a, _ in v if a), p)
        b = next((pos[b] for _, _, b in v if b), p)
        x, y = metri(a, b)
        h = -1 if all(d for d, _, _ in v) else round(math.degrees(math.atan2(x, y))) % 360
        righe.append([round(p[0], 6), round(p[1], 6), h, n])
    # senza nome: quello del casello accanto (spesso il nome sta solo sull'entrata o solo sull'uscita)
    for r in righe:
        if not r[3]:
            vic = [(math.hypot(*metri(r, q)), q[3]) for q in righe if q[3] and abs(q[0] - r[0]) < .003]
            d, n = min(vic, default=(1e9, ''))
            if d < VICINI:
                r.append(n)
    righe = sorted(r[:3] + [r[4] if len(r) > 4 else r[3]] for r in righe)
    with open(uscita, 'w', encoding='utf-8') as f:
        f.write('{"creato":%d,"v":[\n' % (time.time() * 1000) + ',\n'.join(json.dumps(r, ensure_ascii=False, separators=(',', ':')) for r in righe) + '\n]}\n')
    print('caselli:', len(righe), 'senza nome:', sum(not r[3] for r in righe), 'a doppio senso:', sum(r[2] < 0 for r in righe))


if __name__ == '__main__':
    main(*sys.argv[1:4])
