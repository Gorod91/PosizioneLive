#!/usr/bin/env python3
"""Scarica da Overpass strade (con geometria e tutti i tag) e aree ZTL di un riquadro, per preparare a mano
strumenti/ztl_manuali.json. Uso: estrai_zona.py sud,ovest,nord,est uscita.json"""
import json, sys, urllib.parse, urllib.request

bb, out = sys.argv[1], sys.argv[2]
q = f'[out:json][timeout:120];(way["highway"]({bb});way["boundary"="limited_traffic_zone"]({bb});rel["boundary"="limited_traffic_zone"]({bb}););out tags geom;'
req = urllib.request.Request('https://overpass-api.de/api/interpreter', data=urllib.parse.urlencode({'data': q}).encode(), headers={'User-Agent': 'PosizioneLive-build'})
els = json.load(urllib.request.urlopen(req, timeout=300))['elements']
json.dump(els, open(out, 'w'), separators=(',', ':'))
print(len(els), 'elementi')
