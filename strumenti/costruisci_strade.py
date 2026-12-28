#!/usr/bin/env python3
"""Prepara i riquadri delle strade per l'app, da un estratto OpenStreetMap (.osm.pbf, per esempio Geofabrik).

Fa in anticipo, una volta sola, quello che l'app chiedeva ai server Overpass riquadro per riquadro:
per ogni riquadro (stessa griglia e stessi tipi di strada dei livelli L, M, P, T di index.html) le strade
percorribili in auto (con le frecce delle corsie, turn:lanes), i loro nodi (con semafori, stop, precedenze e passaggi a livello) e i divieti di svolta. Ogni riquadro diventa un piccolo
file binario compresso (vedi FORMATO in fondo) che l'app scarica da GitHub Pages. In più il livello S (griglia di L)
con le sole strade di servizio aperte, che l'app usa solo attorno a partenza e meta (accessi ai parcheggi), e il
livello C (griglia di L): quello che serve in più a disegnare le corsie (numero di corsie, larghezza, strisce pedonali...),
scaricato solo da chi accende la "Guida da vicino" nelle Impostazioni.

Uso: costruisci_strade.py estratto.osm.pbf cartella_uscita copre1.poly,copre2.poly,... vicino1.poly,vicino2.poly,...
I confini (.poly di Geofabrik) servono a pubblicare solo i riquadri completi: un riquadro è pubblicato se tocca
i paesi dell'estratto ("copre") e la parte che ne resta fuori non tocca nessun paese vicino non scaricato
(lì ci sarebbero strade che l'estratto non ha). Per gli altri riquadri l'app continua a usare Overpass.
"""
import gzip, json, math, os, sys, time
from collections import defaultdict

import numpy as np
import osmium
from shapely import wkb as shwkb
from shapely.geometry import LineString, Point, Polygon, MultiPolygon, box, mapping, shape
from shapely.ops import unary_union
from shapely.prepared import prep
from shapely.strtree import STRtree

from orari_ztl import way_rule, area_rule

ZTL_MANUALI = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ztl_manuali.json')

# deve restare uguale a LEVELS in index.html
LEVELS = {
    'L': ('motorway|trunk|primary|secondary|tertiary|unclassified|residential|living_street|motorway_link|trunk_link|primary_link|secondary_link|tertiary_link', .05, .07),
    'M': ('motorway|trunk|primary|secondary|tertiary|motorway_link|trunk_link|primary_link|secondary_link|tertiary_link', .15, .2),
    'P': ('motorway|trunk|primary|motorway_link|trunk_link|primary_link', .3, .4),
    'T': ('motorway|trunk|motorway_link|trunk_link', .8, 1.1),
}
# livello S (stessa griglia di L, vedi SRV in index.html): solo le strade di servizio aperte (accessi ai
# parcheggi dei negozi, corsie, controstrade). Non entrano nel percorso: l'app le aggiunge solo attorno a
# partenza e meta, per arrivare davvero nel parcheggio invece che sulla via pubblica più vicina.
# Stesso filtro della richiesta Overpass dei parcheggi (parkQuery in index.html).
SERVICE_LEVEL = ('service', .05, .07)
SERVICE_SKIP = ('driveway', 'drive-through', 'emergency_access')
TILE_LEVELS = {**LEVELS, 'S': SERVICE_LEVEL}
ALL = set(LEVELS['L'][0].split('|'))
LEVEL_SETS = {lv: set(c.split('|')) for lv, (c, _, _) in TILE_LEVELS.items()}
# turn:lanes*: frecce disegnate sulle corsie (es. "left|through|through;right"), per dire in che corsia stare
# quando la tua direzione è permessa solo da alcune corsie
WAY_KEYS = ('highway', 'oneway', 'junction', 'name', 'ref', 'maxspeed', 'toll', 'service', 'turn:lanes', 'turn:lanes:forward', 'turn:lanes:backward')
# livello C: solo per disegnare la carreggiata (corsie-dati.js nell'app), non per il percorso
DRAW_KEYS = ('lanes', 'lanes:forward', 'lanes:backward', 'width', 'lane_markings', 'overtaking', 'layer', 'bridge', 'tunnel',
             'sidewalk', 'sidewalk:both', 'sidewalk:left', 'sidewalk:right', 'shoulder')
REL_KEYS = ('type', 'restriction', 'restriction:motorcar', 'except')
BAD_ACCESS = ('private', 'no')


def segno(t):
    """segnaletica di un nodo per il disegno: 1 strisce pedonali, 2 semaforo, 4 stop, 8 precedenza, 16 isola, 32/64 vale solo
    nel verso della via / nel verso opposto. 0 se non serve o se basta quello che c'è già nei riquadri L"""
    hw, cr, cm = t.get('highway'), t.get('crossing', ''), t.get('crossing:markings', '')
    strisce = hw == 'crossing' and cr not in ('unmarked', 'informal', 'no') and 'no' not in cm.split(';') \
        and bool(cm or cr in ('uncontrolled', 'marked', 'zebra', 'traffic_signals'))
    verso = t.get('direction') or t.get('traffic_signals:direction') or ''
    k = 32 if verso == 'forward' else 64 if verso == 'backward' else 0
    if not strisce and not (k and hw in ('traffic_signals', 'stop', 'give_way')):
        return 0
    if strisce:
        k |= 1 | (16 if t.get('crossing:island') == 'yes' else 0)
    if hw == 'traffic_signals' or strisce and (cr == 'traffic_signals' or t.get('crossing:signals') == 'yes'):
        k |= 2
    return k | (4 if hw == 'stop' else 8 if hw == 'give_way' else 0)


def log(*a):
    print(time.strftime('%H:%M:%S'), *a, flush=True)


def read_poly(path):
    rings, cur, name_line = [], None, True
    with open(path) as f:
        lines = [l.strip() for l in f]
    polys = []  # (esterno, [buchi])
    i = 1
    while i < len(lines):
        head = lines[i]
        if head == 'END' or head == '':
            i += 1
            continue
        hole = head.startswith('!')
        pts = []
        i += 1
        while lines[i] != 'END':
            x, y = lines[i].split()[:2]
            pts.append((float(x), float(y)))
            i += 1
        i += 1
        if hole and polys:
            polys[-1][1].append(pts)
        else:
            polys.append((pts, []))
    return MultiPolygon([Polygon(e, h) for e, h in polys])


def firma_geo(g):
    """impronta di un perimetro: i suoi vertici arrotondati (non dipende dall'ordine né dal verso)"""
    import hashlib
    pts = set()
    for p in getattr(g, 'geoms', [g]):
        for ring in [p.exterior, *p.interiors]:
            pts.update((round(x, 6), round(y, 6)) for x, y in ring.coords)
    return hashlib.sha1(json.dumps(sorted(pts)).encode()).hexdigest()[:16]


class AreeZTL(osmium.SimpleHandler):
    """aree boundary=limited_traffic_zone di OSM (perimetro, nome, orari se ci sono)"""
    def __init__(self):
        super().__init__()
        self.zone = []   # dict: id, nome, tag, geometria
        self.fab = osmium.geom.WKBFactory()

    def area(self, a):
        if a.tags.get('boundary') != 'limited_traffic_zone':
            return
        try:
            g = shwkb.loads(self.fab.create_multipolygon(a), hex=True)
        except Exception:
            return
        if g.is_empty:
            return
        oid = ('w' if a.from_way() else 'r') + str(a.orig_id())
        self.zone.append({'id': oid, 'nome': a.tags.get('name', ''), 'tag': {t.k: t.v for t in a.tags}, 'geo': g})


def zone_ztl(pbf):
    """aree ZTL di OSM più quelle scritte a mano (strumenti/ztl_manuali.json), con la regola oraria di ciascuna"""
    A = AreeZTL()
    A.apply_file(pbf, locations=True, idx='flex_mem')
    zone = A.zone
    man = json.load(open(ZTL_MANUALI, encoding='utf-8'))['zone'] if os.path.exists(ZTL_MANUALI) else []
    by_id = {z['id']: z for z in zone}
    for m in man:
        z = by_id.get(m.get('osm'))
        if z is None and m.get('firma'):
            log('ZTL a mano: in OSM non c\'è più, la tolgo:', m.get('osm'), m.get('nome'))
            continue
        if z is None and (m.get('poligono') or m.get('geometria')):
            g = shape(m['geometria']) if m.get('geometria') else shape({'type': 'Polygon', 'coordinates': [m['poligono']]})
            z = {'id': m.get('osm') or 'm' + str(len(zone)), 'nome': '', 'tag': {}, 'geo': g}
            zone.append(z)
        if z is None:
            log('ZTL a mano non trovata in OSM:', m.get('osm'), m.get('nome'))
            continue
        if m.get('geometria'):
            # perimetro ridisegnato a mano: vale finché quello di OSM resta com'era quando l'abbiamo ridisegnato
            if not m.get('firma') or m['firma'] == firma_geo(z['geo']):
                z['geo'] = shape(m['geometria'])
            else:
                log('ZTL a mano: il perimetro in OSM è cambiato, uso quello di OSM:', m.get('osm'), m.get('nome'))
        if m.get('nome'):
            z['nome'] = m['nome']
        if m.get('opening_hours'):
            z['tag'] = {**{k: v for k, v in z['tag'].items() if not k.endswith(':conditional')}, 'opening_hours': m['opening_hours']}
        z['manuale'] = True
    for z in zone:
        z['regola'] = area_rule(z['tag'])
    return zone


class Reader(osmium.SimpleHandler):
    def __init__(self, zone=()):
        super().__init__()
        self.zone = list(zone)
        self.tree = STRtree([z['geo'] for z in self.zone]) if self.zone else None
        for z in self.zone:   # perimetro ristretto di ~3 m (i gradi di longitudine valgono ~0,7 di quelli di latitudine qui)
            z['dentro'] = z['geo'].buffer(-0.000027)
        self.zrule = [json.dumps(z['regola'], separators=(',', ':')) for z in self.zone]
        self.nztl = defaultdict(int)
        self.signals = set()
        self.stops, self.yields = set(), set()   # cartelli di stop e di dare precedenza (solo per la mappa dell'app)
        self.crossings = set()                   # passaggi a livello (railway=level_crossing, non quelli del tram)
        self.segni = {}                          # nodo → segno(), per il livello C
        self.way_draw = []
        self.way_id, self.way_tags, self.way_start = [], [], [0]
        self.nid, self.lat, self.lon = [], [], []
        self.rels = []

    def node(self, n):
        hw = n.tags.get('highway')
        if hw == 'traffic_signals':
            self.signals.add(n.id)
        elif hw == 'stop':
            self.stops.add(n.id)
        elif hw == 'give_way':
            self.yields.add(n.id)
        if n.tags.get('railway') == 'level_crossing':
            self.crossings.add(n.id)
        k = segno(n.tags)
        if k:
            self.segni[n.id] = k

    def way(self, w):
        t = w.tags
        hw = t.get('highway')
        if hw not in ALL and not (hw == 'service' and t.get('service') not in SERVICE_SKIP):
            return
        # divieti a orario (ZTL, chiusure stagionali): la strada resta, con la regola nel tag "ztl"
        rule, default, base = way_rule(t)
        if rule is None and (t.get('access') in BAD_ACCESS or t.get('motor_vehicle') in BAD_ACCESS):
            return
        ids, la, lo = [], [], []
        for n in w.nodes:
            if not n.location.valid():
                continue
            ids.append(n.ref)
            la.append(n.location.y)   # interi in 1e-7 gradi
            lo.append(n.location.x)
        if len(ids) < 2:
            return
        extra = ()
        zi = None
        if self.tree is not None:
            # Quando una strada è nella ZTL. I perimetri di OSM sono poco precisi e spesso passano proprio sopra
            # le vie libere (Brescia: Via Fratelli Lombardi, Via Trieste corrono sul bordo dei settori), mentre
            # le vie davvero nella ZTL hanno di solito il divieto scritto sulla strada (motorcar=private...).
            # Quindi: con un divieto sulla strada basta che metà della via stia nel perimetro (bordo compreso);
            # senza divieto metà della via deve stare almeno 3 m all'interno del perimetro.
            ls = LineString([(x / 1e7, y / 1e7) for x, y in zip(lo, la)])
            hit = self.tree.query(ls, predicate='intersects') if ls.length > 0 else []
            if len(hit):
                restr = base is not None and not default
                geo = (lambda i: self.zone[i]['geo']) if restr else (lambda i: self.zone[i]['dentro'])
                parts = {int(i): ls.intersection(geo(int(i))).length / ls.length for i in hit}
                if sum(parts.values()) >= .5:
                    zi = max(parts, key=parts.get)
        if rule is not None:
            extra = (('ztl', json.dumps(rule, separators=(',', ':'))),)
            self.nztl['orario strada'] += 1
        elif zi is not None and base not in ('yes', 'permissive', 'designated'):
            # dentro un'area ZTL, senza orari propri e senza un "si passa" esplicito: valgono gli orari dell'area
            extra = (('ztl', self.zrule[zi]),)
            self.nztl['orario area'] += 1
        if extra and zi is not None and self.zone[zi]['nome']:
            extra += (('ztlz', self.zone[zi]['nome']),)
        self.way_id.append(w.id)
        self.way_tags.append(tuple((k, t[k]) for k in WAY_KEYS if k in t) + extra)
        self.way_draw.append(tuple((k, t[k]) for k in DRAW_KEYS if k in t))
        self.nid.extend(ids); self.lat.extend(la); self.lon.extend(lo)
        self.way_start.append(len(self.nid))

    def relation(self, r):
        t = r.tags
        if t.get('type') != 'restriction' or not (t.get('restriction') or t.get('restriction:motorcar')):
            return
        mem = [(m.type, m.ref, m.role) for m in r.members]
        self.rels.append((r.id, tuple((k, t[k]) for k in REL_KEYS if k in t), mem))


# ---------- formato binario ----------
def uvar(out, v):
    while True:
        b = v & 0x7f
        v >>= 7
        if v:
            out.append(b | 0x80)
        else:
            out.append(b)
            return


def svar(out, v):
    uvar(out, (v << 1) if v >= 0 else ((-v << 1) - 1))


def encode_tile(ways, R, rels):
    """ways: indici nell'elenco delle strade di R; rels: relazioni (id, tags, membri)."""
    strings, sidx = [], {}

    def s(x):
        i = sidx.get(x)
        if i is None:
            i = sidx[x] = len(strings)
            strings.append(x)
        return i

    # nodi nell'ordine in cui le strade li percorrono: coordinate e id vicini fra loro, numeri piccoli
    node_order, node_pos = [], {}
    way_refs = []
    for w in ways:
        a, b = R.way_start[w], R.way_start[w + 1]
        refs = []
        for k in range(a, b):
            nid = R.nid_arr[k]
            p = node_pos.get(nid)
            if p is None:
                p = node_pos[nid] = len(node_order)
                node_order.append(k)
            refs.append(p)
        way_refs.append(refs)

    body = bytearray()
    # nodi
    uvar(body, len(node_order))
    pid = plat = plon = 0
    sig, stp, gw, lc = [], [], [], []
    for i, k in enumerate(node_order):
        nid, la, lo = int(R.nid_arr[k]), int(R.lat_arr[k]), int(R.lon_arr[k])
        svar(body, nid - pid); svar(body, la - plat); svar(body, lo - plon)
        pid, plat, plon = nid, la, lo
        if nid in R.signals:
            sig.append(i)
        elif nid in R.stops:
            stp.append(i)
        elif nid in R.yields:
            gw.append(i)
        if nid in R.crossings:
            lc.append(i)
    uvar(body, len(sig))
    prev = 0
    for i in sig:
        uvar(body, i - prev); prev = i
    # strade
    uvar(body, len(ways))
    pid = 0
    for w, refs in zip(ways, way_refs):
        wid = R.way_id[w]
        svar(body, wid - pid); pid = wid
        tags = R.way_tags[w]
        uvar(body, len(tags))
        for k, v in tags:
            uvar(body, s(k)); uvar(body, s(v))
        uvar(body, len(refs))
        pr = 0
        for r in refs:
            svar(body, r - pr); pr = r
    # divieti di svolta
    uvar(body, len(rels))
    pid = 0
    for rid, tags, mem in rels:
        svar(body, rid - pid); pid = rid
        uvar(body, len(tags))
        for k, v in tags:
            uvar(body, s(k)); uvar(body, s(v))
        uvar(body, len(mem))
        for typ, ref, role in mem:
            uvar(body, 'nwr'.index(typ)); uvar(body, ref); uvar(body, s(role))
    # stop, dare precedenza e passaggi a livello: in fondo, così le versioni vecchie dell'app (che si fermano prima) li ignorano
    for lst in (stp, gw, lc):
        uvar(body, len(lst))
        prev = 0
        for i in lst:
            uvar(body, i - prev); prev = i

    head = bytearray(b'PLS1')
    uvar(head, len(strings))
    for x in strings:
        e = x.encode('utf-8')
        uvar(head, len(e)); head += e
    return gzip.compress(bytes(head + body), 9, mtime=0)


def encode_draw(ways, R):
    """livello C: per le strade del riquadro (per id crescente) i tag del disegno, e i nodi con segnaletica"""
    strings, sidx, sets, setidx = [], {}, [], {}

    def s(x):
        if x not in sidx:
            sidx[x] = len(strings); strings.append(x)
        return sidx[x]
    body, n, prev = bytearray(), 0, 0
    nodes = set()
    for w in ways:
        for nid in R.nid_arr[R.way_start[w]:R.way_start[w + 1]].tolist():
            if nid in R.segni:
                nodes.add(nid)
        t = R.way_draw[w]
        if not t:
            continue
        if t not in setidx:
            setidx[t] = len(sets); sets.append([(s(k), s(v)) for k, v in t])
        uvar(body, R.way_id[w] - prev); prev = R.way_id[w]
        uvar(body, setidx[t]); n += 1
    head = bytearray(b'PLC1')
    uvar(head, len(strings))
    for x in strings:
        e = x.encode('utf-8'); uvar(head, len(e)); head += e
    uvar(head, len(sets))
    for t in sets:
        uvar(head, len(t))
        for k, v in t:
            uvar(head, k); uvar(head, v)
    uvar(head, n)
    uvar(body, len(nodes)); prev = 0
    for nid in sorted(nodes):
        uvar(body, nid - prev); prev = nid
        uvar(body, R.segni[nid])
    return gzip.compress(bytes(head + body), 9, mtime=0)


def main(pbf, outdir, copre, vicini):
    t0 = time.time()
    cover = unary_union([read_poly(p) for p in copre.split(',')])
    near = unary_union([read_poly(p) for p in vicini.split(',') if p]) if vicini else None
    cover_p, near_p = prep(cover), (prep(near) if near is not None else None)

    def complete(b):
        if not cover_p.intersects(b):
            return False
        if near_p is None or cover_p.contains(b):
            return True
        rest = b.difference(cover)
        return rest.is_empty or not near_p.intersects(rest)
    zone = zone_ztl(pbf)
    log(f'aree ZTL: {len(zone)} ({sum(1 for z in zone if not z["regola"].get("u"))} con orari, {sum(1 for z in zone if z.get("manuale"))} corrette a mano)')
    R = Reader(zone)
    R.apply_file(pbf, locations=True, idx='flex_mem')
    log('strade con divieti a orario:', dict(R.nztl))
    R.nid_arr = np.array(R.nid, dtype=np.int64); del R.nid
    R.lat_arr = np.array(R.lat, dtype=np.int64); del R.lat
    R.lon_arr = np.array(R.lon, dtype=np.int64); del R.lon
    NW = len(R.way_id)
    log(f'letti: {NW} strade, {len(R.nid_arr)} riferimenti a nodi, {len(R.rels)} divieti, {len(R.signals)} semafori, {len(R.stops)} stop, {len(R.yields)} precedenze, {len(R.crossings)} passaggi a livello')

    starts = np.array(R.way_start, dtype=np.int64)
    way_of = np.repeat(np.arange(NW), np.diff(starts))
    hw_of = [dict(t)['highway'] for t in R.way_tags]
    lat = R.lat_arr / 1e7
    lon = R.lon_arr / 1e7

    # divieti per strada: un divieto va nei riquadri di ogni strada che lo riguarda
    rels_by_way = defaultdict(list)
    for r in R.rels:
        for typ, ref, role in r[2]:
            if typ == 'w':
                rels_by_way[ref].append(r)

    index = {'creato': time.strftime('%Y-%m-%d'), 'creato_ms': int(time.time() * 1000), 'fonte': os.path.basename(pbf), 'livelli': {}}
    total_bytes = 0
    for lv, (_, dlat, dlon) in TILE_LEVELS.items():
        keep = np.array([h in LEVEL_SETS[lv] for h in hw_of], dtype=bool)
        sel = keep[way_of]
        ci = np.floor(lat / dlat).astype(np.int64)
        cj = np.floor(lon / dlon).astype(np.int64)
        # riquadri di ogni nodo...
        pairs = set(zip(way_of[sel].tolist(), ci[sel].tolist(), cj[sel].tolist()))
        # ...più quelli attraversati da un tratto che salta da un riquadro all'altro
        same_way = way_of[1:] == way_of[:-1]
        jump = same_way & sel[1:] & ((ci[1:] != ci[:-1]) | (cj[1:] != cj[:-1]))
        for k in np.nonzero(jump)[0].tolist():
            w = int(way_of[k])
            for i in range(min(ci[k], ci[k + 1]), max(ci[k], ci[k + 1]) + 1):
                for j in range(min(cj[k], cj[k + 1]), max(cj[k], cj[k + 1]) + 1):
                    pairs.add((w, i, j))
        tiles = defaultdict(list)
        for w, i, j in pairs:
            tiles[(i, j)].append(w)
        # riquadri interamente dentro il confine dell'estratto (anche quelli senza strade: mare, monti)
        minx, miny, maxx, maxy = cover.bounds
        inside = []
        for i in range(math.floor(miny / dlat), math.floor(maxy / dlat) + 1):
            for j in range(math.floor(minx / dlon), math.floor(maxx / dlon) + 1):
                if complete(box(j * dlon, i * dlat, (j + 1) * dlon, (i + 1) * dlat)):
                    inside.append((i, j))
        os.makedirs(os.path.join(outdir, lv), exist_ok=True)
        nb = nc = 0
        if lv == 'L':
            os.makedirs(os.path.join(outdir, 'C'), exist_ok=True)
        for (i, j) in inside:
            ways = sorted(tiles.get((i, j), []), key=lambda w: R.way_id[w])
            seen, rels = set(), []
            for w in ways:
                for r in rels_by_way.get(R.way_id[w], ()):
                    if r[0] not in seen:
                        seen.add(r[0]); rels.append(r)
            rels.sort(key=lambda r: r[0])
            data = encode_tile(ways, R, rels)
            with open(os.path.join(outdir, lv, f'{i}_{j}.bin'), 'wb') as f:
                f.write(data)
            nb += len(data)
            if lv == 'L':
                data = encode_draw(ways, R)
                with open(os.path.join(outdir, 'C', f'{i}_{j}.bin'), 'wb') as f:
                    f.write(data)
                nc += len(data)
        total_bytes += nb
        index['livelli'][lv] = [f'{i}_{j}' for i, j in inside]
        log(f'livello {lv}: {len(inside)} riquadri, {nb / 1048576:.1f} MB')
        if nc:
            total_bytes += nc
            index['corsie'] = 1   # c'è anche il livello C, stessi riquadri di L
            log(f'livello C: {nc / 1048576:.1f} MB')
    # perimetri delle ZTL per la mappa dell'app (sempre visibili), con la regola oraria per colorarle
    os.makedirs(outdir, exist_ok=True)
    feats = []
    for z in zone:
        g = z['geo'].simplify(0.00002, preserve_topology=True)
        if g.is_empty:
            continue
        gj = json.loads(json.dumps(mapping(g)))
        def rnd(c):
            return [round(c[0], 5), round(c[1], 5)] if isinstance(c[0], (int, float)) else [rnd(x) for x in c]
        gj['coordinates'] = rnd(gj['coordinates'])
        feats.append({'type': 'Feature', 'id': len(feats), 'properties': {'n': z['nome'], 'o': z['id'], 'z': json.dumps(z['regola'], separators=(',', ':'))}, 'geometry': gj})
    with open(os.path.join(outdir, 'ztl.json'), 'w') as f:
        json.dump({'type': 'FeatureCollection', 'features': feats}, f, separators=(',', ':'))
    index['ztl'] = len(feats)
    with open(os.path.join(outdir, 'indice.json'), 'w') as f:
        json.dump(index, f, separators=(',', ':'))
    log(f'fatto in {time.time() - t0:.0f} s, totale {total_bytes / 1048576:.1f} MB')


if __name__ == '__main__':
    main(*sys.argv[1:5])
