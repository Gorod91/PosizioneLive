#!/usr/bin/env python3
"""Ridisegna a mano i perimetri di alcune ZTL seguendo le strade chiuse, e li scrive in strumenti/ztl_manuali.json.

Uso: perimetri_da_strade.py zona.json w123,w456,...
zona.json viene da estrai_zona.py (workflow "Estrai una zona da OSM"). Per ogni area ZTL indicata:
le strade per auto che stanno nell'area (con un divieto sulla strada basta metà della via nel perimetro,
senza divieto metà della via deve stare 3 m dentro). Il perimetro nuovo è quello di OSM corretto lungo le vie:
si tolgono le vie libere che lo attraversano o lo costeggiano (larghe 12 m) e si aggiungono le vie chiuse
(larghe 14 m) rimaste fuori, così resta la forma dei settori ma le vie cadono dalla parte giusta.
Ogni voce salva anche la "firma" del perimetro OSM di oggi: se in futuro OSM lo cambia, costruisci_strade.py
torna a usare quello di OSM (vuol dire che qualcuno l'ha corretto).
"""
import json, math, os, sys
from shapely.geometry import LineString, Polygon, mapping, shape
from shapely.ops import unary_union, transform
import warnings; warnings.simplefilter('ignore', DeprecationWarning)

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from costruisci_strade import ALL, ZTL_MANUALI, firma_geo
from orari_ztl import rules_from_tags

zona, ids = sys.argv[1], sys.argv[2].split(',')
els = json.load(open(zona))
lat0 = 45.54
kx, ky = 111320 * math.cos(math.radians(lat0)), 111320
to_m = lambda g: transform(lambda x, y, z=None: (x * kx, y * ky), g)
to_deg = lambda g: transform(lambda x, y, z=None: (x / kx, y / ky), g)

areas = {}
for e in els:
    if e['tags'].get('boundary') == 'limited_traffic_zone' and e['type'] == 'way':
        ring = [(p['lon'], p['lat']) for p in e['geometry']]
        areas['w' + str(e['id'])] = Polygon(ring)
roads = []
for e in els:
    t = e['tags']
    if t.get('highway') not in ALL:
        continue
    ls = LineString([(p['lon'], p['lat']) for p in e['geometry']])
    rules, default, unknown, base = rules_from_tags(t.get)
    roads.append((e['id'], t, ls, base is not None and not default))

doc = json.load(open(ZTL_MANUALI, encoding='utf-8'))
by = {z['osm']: z for z in doc['zone']}
U = {i: to_m(areas[i]) for i in ids if i in areas}
for i in ids:
    if i not in areas:
        print('area non trovata:', i); continue
assign = {i: [] for i in U}
libere = []
for wid, t, ls, restr in roads:
    lm = to_m(ls)
    if lm.length == 0:
        continue
    parts = {}
    for i, A in U.items():
        g = A if restr else A.buffer(-3)
        f = lm.intersection(g).length / lm.length
        if f > 0:
            parts[i] = f
    if sum(parts.values()) >= .5:
        assign[max(parts, key=parts.get)].append((wid, t.get('name', ''), lm))
    elif not restr:
        libere.append(lm)
chiuse_tutte = unary_union([r[2].buffer(7) for rs in assign.values() for r in rs])
libere_buf = unary_union([l.buffer(6, cap_style='flat') for l in libere]).difference(chiuse_tutte)
for i, rs in assign.items():
    z = by.setdefault(i, {'osm': i})
    if i not in [x['osm'] for x in doc['zone']]:
        doc['zone'].append(z)
    if not rs:
        z.pop('geometria', None); z.pop('firma', None)
        print(i, 'nessuna strada: resta il perimetro di OSM'); continue
    chiuse = unary_union([r[2].buffer(7, cap_style='flat') for r in rs])
    g = U[i].difference(libere_buf).union(chiuse)
    g = g.buffer(-1.5).buffer(1.5)                      # via le schegge sottili rimaste dai tagli
    g = unary_union([p for p in getattr(g, 'geoms', [g]) if p.area > 150]).buffer(0)
    g = to_deg(g).simplify(0.000005)
    gj = mapping(g)
    rnd = lambda c: [round(c[0], 6), round(c[1], 6)] if isinstance(c[0], float) else [rnd(x) for x in c]
    z['geometria'] = {'type': gj['type'], 'coordinates': rnd(json.loads(json.dumps(gj['coordinates'])))}
    z['firma'] = firma_geo(areas[i])
    z['strade'] = sorted({r[1] for r in rs if r[1]})
    print(i, z.get('nome', ''), len(rs), 'strade:', ', '.join(z['strade']))
with open(ZTL_MANUALI, 'w', encoding='utf-8') as f:
    f.write(json.dumps(doc, ensure_ascii=False, indent=1) + '\n')
