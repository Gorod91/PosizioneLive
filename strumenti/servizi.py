#!/usr/bin/env python3
"""Aree di servizio in autostrada per l'app, da un estratto OpenStreetMap (.osm.pbf): in guida si vedono le prossime due.

Prende le aree highway=services in Italia e, per ogni carreggiata, cerca lo svincolo che ci porta davvero: dall'autostrada
si segue la rampa nel verso di marcia finché entra nell'area, senza ripassare dall'autostrada né da un casello. Così ogni
voce vale solo per il verso giusto. Le aree di sosta senza servizi (highway=rest_area) restano fuori.
Cambiano di rado: servizi.json sta nel progetto e si rifà a mano, con strade.osm.pbf della release "strade-sorgente".

Uso: servizi.py estratto.osm.pbf italy.poly servizi.json   (serve osmium-tool: le strade sono ritagliate attorno alle aree,
tutte insieme non stanno in memoria)

Uscita: {"creato": ms, "v": [[lat, lon, direzione, nome, lat area, lon area], ...]}
  lat, lon   dove la rampa si stacca dall'autostrada
  direzione  verso di marcia in gradi
  nome       vuoto se in OSM non c'è
"""
import heapq, json, math, os, re, subprocess, sys, tempfile, time
from collections import defaultdict

import osmium
from shapely.geometry import Point, Polygon, box, mapping
from shapely.ops import unary_union
from shapely.prepared import prep

from costruisci_strade import read_poly

RAMPA = 1800      # m: strada massima dallo svincolo all'area
BORDO = 15        # m: tolleranza attorno all'area disegnata
RAGGIO = 60       # m: area segnata con un punto solo
CELLA = .02       # gradi: si leggono solo le strade vicine a un'area
STRADE = {'motorway', 'motorway_link', 'trunk_link', 'service', 'services', 'unclassified', 'tertiary', 'residential', 'road'}


def nome(t):
    """nome italiano, senza "Area di servizio" davanti e senza la parte in tedesco"""
    n = t.get('name:it') or t.get('name') or ''
    n = re.sub(r'\s*\(.*?\)', '', n.split(' - ')[0].split(' / ')[0]).strip()
    n = re.sub(r"^(area|stazione)\s+(di\s+)?(servizio|sosta|ristoro)\s*", '', n, flags=re.I)
    n = re.sub(r"^(area di|a\.?d\.?s\.?|autogrill)\s+", '', n, flags=re.I).strip(' -"')
    n = n[:1].upper() + n[1:]
    return re.sub(r'\b(nord|sud|est|ovest)\b', lambda m: m[0].capitalize(), n, flags=re.I)


def metri(a, b):
    return (b[1] - a[1]) * 111195 * math.cos(math.radians(a[0])), (b[0] - a[0]) * 111195


def main(pbf, poly, uscita):
    italia = prep(read_poly(poly))
    aree, celle, pos = [], defaultdict(list), {}
    F = osmium.filter.TagFilter
    def aggiungi(t, g):
        c = g.representative_point()
        if italia.contains(c):
            aree.append((nome(t), g, (c.y, c.x)))
    grado = 1 / 111195
    # le aree disegnate, poi quelle segnate con un punto solo
    vie = [(dict(w.tags), [n.ref for n in w.nodes]) for w in osmium.FileProcessor(pbf, osmium.osm.WAY).with_filter(F(('highway', 'services')))]
    serve = {i for _, q in vie for i in q}
    punti = {n.id: (n.location.lon, n.location.lat) for n in osmium.FileProcessor(pbf, osmium.osm.NODE).with_filter(osmium.filter.IdFilter(serve))}
    for t, q in vie:
        p = [punti[i] for i in q if i in punti]
        if len(p) > 3:
            aggiungi(t, Polygon(p).buffer(BORDO * grado))
    for n in osmium.FileProcessor(pbf, osmium.osm.NODE).with_filter(F(('highway', 'services'))):
        x = Point(n.location.lon, n.location.lat)
        if not any(g.contains(x) for _, g, _ in aree):
            aggiungi(dict(n.tags), x.buffer(RAGGIO * grado))
    for k, (_, g, _) in enumerate(aree):
        x0, y0, x1, y1 = g.bounds
        for i in range(int(y0 / CELLA) - 1, int(y1 / CELLA) + 2):
            for j in range(int(x0 / CELLA) - 1, int(x1 / CELLA) + 2):
                celle[i, j].append(k)
    caselli = {n.id for n in osmium.FileProcessor(pbf, osmium.osm.NODE).with_filter(F(('barrier', 'toll_booth')))}

    adj, auto = defaultdict(list), defaultdict(list)     # auto: nodo dell'autostrada → [(prima, dopo)]
    tmp = tempfile.mkdtemp()
    ritaglio, zone = os.path.join(tmp, 'vicino.osm.pbf'), os.path.join(tmp, 'zone.geojson')
    quadri = unary_union([box(j * CELLA, i * CELLA, (j + 1) * CELLA, (i + 1) * CELLA) for i, j in celle])
    with open(zone, 'w') as f:
        json.dump({'type': 'Feature', 'properties': {}, 'geometry': mapping(quadri)}, f)
    subprocess.run(['osmium', 'extract', '-p', zone, '-s', 'complete_ways', pbf, '-o', ritaglio], check=True)
    for w in osmium.FileProcessor(ritaglio).with_locations().with_filter(osmium.filter.EntityFilter(osmium.osm.WAY)).with_filter(osmium.filter.KeyFilter('highway')):
        h = w.tags['highway']
        if h not in STRADE:
            continue
        if h != 'motorway' and w.tags.get('access') in ('no', 'private') and w.tags.get('motorcar') != 'yes':
            continue
        q = [(n.ref, n.lat, n.lon) for n in w.nodes if n.location.valid()]
        if len(q) < 2 or not any((int(a / CELLA), int(o / CELLA)) in celle for _, a, o in q):
            continue
        for i, a, o in q:
            pos[i] = (a, o)
        ids, one = [x[0] for x in q], w.tags.get('oneway')
        if one == '-1':
            ids.reverse()
        solo = one in ('yes', '1', 'true', '-1') or (h == 'motorway' and one != 'no') or w.tags.get('junction') == 'roundabout'
        if h == 'motorway':
            for k, i in enumerate(ids):
                auto[i].append((ids[k - 1] if k else None, ids[k + 1] if k + 1 < len(ids) else None))
            continue
        for a, b in zip(ids, ids[1:]):
            d = math.hypot(*metri(pos[a], pos[b]))
            adj[a].append((b, d))
            if not solo:
                adj[b].append((a, d))

    def dentro(p):
        x = Point(p[1], p[0])
        return next((k for k in celle.get((int(p[0] / CELLA), int(p[1] / CELLA)), ()) if aree[k][1].contains(x)), None)

    trovate = {}       # (area, svincolo) → (strada, riga)
    for s in auto:
        if s not in adj:
            continue
        dist, coda, visti = {s: 0}, [(0, s)], set()
        while coda:
            d, v = heapq.heappop(coda)
            if v in visti:
                continue
            visti.add(v)
            if v != s and (v in auto or v in caselli):
                continue
            k = dentro(pos[v]) if v != s else None
            if k is not None:
                a = next((x for x, _ in auto[s] if x), None)
                b = next((x for _, x in auto[s] if x), None)
                x, y = metri(pos[a or s], pos[b or s])
                if a or b:
                    trovate[k, s] = (d, round(math.degrees(math.atan2(x, y))) % 360)
                break          # la prima area che si incontra
            for u, l in adj[v]:
                if d + l < dist.get(u, RAMPA):
                    dist[u] = d + l
                    heapq.heappush(coda, (d + l, u))

    # più svincoli della stessa carreggiata verso la stessa area: vale il primo che si incontra
    righe, prese = [], defaultdict(list)
    for (k, s), (d, h) in trovate.items():
        prese[k].append((s, h, d))
    for k, l in prese.items():
        for s, h, d in l:
            ux, uy = math.sin(math.radians(h)), math.cos(math.radians(h))
            def prima(t, g):
                x, y = metri(pos[s], pos[t])
                return t != s and abs((g - h + 180) % 360 - 180) < 60 and x * ux + y * uy < 0
            if not any(prima(t, g) for t, g, _ in l):
                n, _, c = aree[k]
                righe.append([round(pos[s][0], 6), round(pos[s][1], 6), h, n, round(c[0], 5), round(c[1], 5)])
    righe.sort()
    with open(uscita, 'w', encoding='utf-8') as f:
        f.write('{"creato":%d,"v":[\n' % (time.time() * 1000) + ',\n'.join(json.dumps(r, ensure_ascii=False, separators=(',', ':')) for r in righe) + '\n]}\n')
    print('aree in Italia:', len(aree), 'raggiunte dall\'autostrada:', len(prese), 'voci:', len(righe), 'senza nome:', sum(not r[3] for r in righe))


if __name__ == '__main__':
    main(*sys.argv[1:4])
