#!/usr/bin/env python3
"""Scarica da Overpass strade (con geometria e tutti i tag) e aree ZTL di un riquadro, per preparare a mano
strumenti/ztl_manuali.json. Uso: estrai_zona.py sud,ovest,nord,est uscita.json"""
import json, sys, urllib.parse, urllib.request

bb, out = sys.argv[1], sys.argv[2]
q = f'[out:json][timeout:120];(way["highway"]({bb});way["boundary"="limited_traffic_zone"]({bb});rel["boundary"="limited_traffic_zone"]({bb}););out tags geom;'
import time
els = None
for attempt in range(3):
    for url in ('https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter'):
        try:
            req = urllib.request.Request(url, data=urllib.parse.urlencode({'data': q}).encode(), headers={'User-Agent': 'PosizioneLive-build'})
            els = json.load(urllib.request.urlopen(req, timeout=300))['elements']
            break
        except Exception as e:
            print(url, 'errore:', e, flush=True)
    if els is not None:
        break
    time.sleep(30)
if els is None:
    sys.exit('nessun server Overpass ha risposto')
json.dump(els, open(out, 'w'), separators=(',', ':'))
print(len(els), 'elementi')
