#!/usr/bin/env python3
"""Misura quanto sono mappate le ZTL in OpenStreetMap (solo informativo, non cambia l'app).

Uso: misura_ztl.py estratto.osm.pbf rapporto.md

Conta:
- le aree ZTL (boundary=limited_traffic_zone) e se hanno nome e orari in qualche tag;
- per ogni area, quante strade percorribili in auto ci stanno dentro e quante hanno un divieto
  leggibile dal navigatore: orario (*:conditional) o fisso (access/motor_vehicle = no, private, permit, destination...);
- in tutta Italia, quante strade hanno un divieto con orario e quali sono i valori più comuni.
"""
import re, sys
from collections import Counter, defaultdict

import osmium
from shapely import wkb as shwkb
from shapely.geometry import Point
from shapely.strtree import STRtree

# stessi tipi di strada del livello L di index.html / costruisci_strade.py
AUTO = set('motorway trunk primary secondary tertiary unclassified residential living_street '
           'motorway_link trunk_link primary_link secondary_link tertiary_link'.split())
COND_KEYS = ('motor_vehicle:conditional', 'motorcar:conditional', 'vehicle:conditional', 'access:conditional')
FIX_KEYS = ('motor_vehicle', 'motorcar', 'vehicle', 'access')
RESTR = {'no', 'private', 'permit', 'permissive_no', 'destination', 'delivery', 'customers', 'designated', 'agricultural'}
TIME_HINT = re.compile(r'\d{1,2}:\d{2}')
fab = osmium.geom.WKBFactory()


def has_time_tag(t):
    for k, v in t:
        if k in ('opening_hours', 'access:conditional', 'motor_vehicle:conditional') or TIME_HINT.search(v):
            return True
    return False


class Aree(osmium.SimpleHandler):
    def __init__(self):
        super().__init__()
        self.zone = []  # (nome, tag, geometria)

    def area(self, a):
        if a.tags.get('boundary') != 'limited_traffic_zone':
            return
        try:
            g = shwkb.loads(fab.create_multipolygon(a), hex=True)
        except Exception:
            return
        t = [(x.k, x.v) for x in a.tags]
        self.zone.append((a.tags.get('name', ''), t, g, ('r' if not a.from_way() else 'w') + str(a.orig_id())))


class Strade(osmium.SimpleHandler):
    def __init__(self, zone):
        super().__init__()
        self.zone = zone
        self.tree = STRtree([z[2] for z in zone])
        self.per_zona = defaultdict(Counter)
        self.tot = Counter()
        self.valori = Counter()
        self.esempi = {}
        self.bs = []   # strade nel centro di Brescia con qualche divieto o nome (per la ZTL inserita a mano)

    def way(self, w):
        t = w.tags
        if t.get('highway') not in AUTO or len(w.nodes) < 2:
            return
        cond = [k for k in COND_KEYS if k in t]
        fix = any(t.get(k) in RESTR for k in FIX_KEYS)
        self.tot['strade'] += 1
        if cond:
            self.tot['con_orario'] += 1
            for k in cond:
                v = re.sub(r'\s+', ' ', t[k])[:90]
                self.valori[f'{k}={v}'] += 1
        if fix:
            self.tot['divieto_fisso'] += 1
        n = w.nodes[len(w.nodes) // 2]
        if n.location.valid() and 45.528 < n.location.lat < 45.548 and 10.205 < n.location.lon < 10.240:
            acc = {k: v for k, v in t if k.split(':')[0] in FIX_KEYS or k in COND_KEYS}
            self.bs.append((w.id, t.get('name', ''), t.get('highway'), round(n.location.lat, 5), round(n.location.lon, 5), acc))
        if not self.zone:
            return
        if not n.location.valid():
            return
        p = Point(n.location.lon, n.location.lat)
        for i in self.tree.query(p, predicate='within'):
            c = self.per_zona[int(i)]
            c['strade'] += 1
            if cond:
                c['con_orario'] += 1
            elif fix:
                c['solo_fisso'] += 1
            else:
                c['nessuno'] += 1


def main(pbf, out):
    a = Aree()
    a.apply_file(pbf, locations=True)
    zone = a.zone
    print(len(zone), 'aree ZTL', flush=True)
    s = Strade(zone)
    s.apply_file(pbf, locations=True)

    righe = []
    for i, (nome, t, g, oid) in enumerate(zone):
        c = s.per_zona[i]
        n = c['strade']
        perc = (100 * c['con_orario'] / n) if n else 0
        c0 = g.centroid
        righe.append((n, nome or '(senza nome)', oid, 'sì' if has_time_tag(t) else 'no', n, c['con_orario'], c['solo_fisso'], c['nessuno'], perc, c0.y, c0.x))
    righe.sort(reverse=True)

    n_zone = len(zone)
    con_nome = sum(1 for z in zone if z[0])
    con_ore = sum(1 for z in zone if has_time_tag(z[1]))
    zone_strade = [r for r in righe if r[4] > 0]
    buone = [r for r in zone_strade if r[8] >= 50]
    nulle = [r for r in zone_strade if r[5] == 0 and r[6] == 0]
    tot_in = sum(r[4] for r in righe); tot_or = sum(r[5] for r in righe); tot_fx = sum(r[6] for r in righe)

    L = ['# Copertura delle ZTL in OpenStreetMap', '',
         f'Aree `boundary=limited_traffic_zone`: **{n_zone}** ({con_nome} con nome, {con_ore} con orari in qualche tag dell\'area).', '',
         f'Strade per auto dentro le aree: **{tot_in}**. Con divieto a orario (`*:conditional`): **{tot_or}** '
         f'({100*tot_or/max(tot_in,1):.0f}%). Con solo divieto fisso (no/private/permit/destination...): **{tot_fx}** ({100*tot_fx/max(tot_in,1):.0f}%).', '',
         f'Aree con almeno metà delle strade con orario: **{len(buone)}** su {len(zone_strade)}. '
         f'Aree dove nessuna strada ha un divieto: **{len(nulle)}**.', '',
         f'In tutto l\'estratto: {s.tot["strade"]} strade per auto, {s.tot["con_orario"]} con divieto a orario, {s.tot["divieto_fisso"]} con divieto fisso.', '',
         '## Valori più comuni dei divieti a orario', '', '| quante | tag |', '|---:|---|']
    for v, k in s.valori.most_common(40):
        L.append(f'| {k} | `{v.replace("|", "/")}` |')
    L += ['', '## Aree ZTL (le più grandi per numero di strade)', '',
          '| area | oggetto OSM | orari sull\'area | strade | con orario | solo fisso | nessun divieto | % orario | posizione |',
          '|---|---|---|---:|---:|---:|---:|---:|---|']
    for r in righe[:400]:
        L.append(f'| {r[1].replace("|", "/")} | {r[2]} | {r[3]} | {r[4]} | {r[5]} | {r[6]} | {r[7]} | {r[8]:.0f}% | {r[9]:.4f},{r[10]:.4f} |')
    L += ['', '## Tag delle aree ZTL', '']
    for nome, t, g, oid in zone:
        L.append(f'- {oid} {nome}: ' + '; '.join(f'{k}={v}' for k, v in t if k not in ('type', 'boundary')))
    L += ['', '## Strade nel centro di Brescia', '', '| way | nome | tipo | posizione | divieti |', '|---|---|---|---|---|']
    for wid, nome, hw, la, lo, acc in sorted(s.bs, key=lambda r: r[1]):
        L.append(f'| {wid} | {nome} | {hw} | {la},{lo} | ' + '; '.join(f'{k}={v}' for k, v in acc.items()).replace('|', '/') + ' |')
    open(out, 'w').write('\n'.join(L) + '\n')
    print('\n'.join(L[:12]))


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
