// Campi agricoli: lo stile "3D" della mappa li disegna con solchi e bordi. Usato da index.html con creaCampi(app).
// - Forma e tipo (campo, vigneto, frutteto) vengono da OpenStreetMap, dagli stessi riquadri della mappa. Dove OpenStreetMap non li
//   ha si usano quelli riconosciuti dal satellite (campi-riquadri.js), che però non dicono il tipo. Il colore di ogni
//   campo e i solchi sono inventati: nessuno sa cosa c'è seminato. Dipendono solo dal numero del campo, quindi non cambiano mai.
// - Il colore è un normale livello della mappa (dallo zoom 13: più lontano i riquadri perdono i campi piccoli e verrebbe a macchie); solchi e bordi si aggiungono da vicino.
// I dati li prepara citta3d-dati.js insieme alle case, gli alberi dei frutteti li disegna citta3d.js.
/* global maplibregl, campiRiquadri */
function creaCampi(app) {
  // quattro tinte di campo più vigneto e frutteto; poi il bordo
  const TINTE = {
    light: ['#b3a97f', '#8fa677', '#a3917f', '#a0b184', '#a39a78', '#86a380', '#6f8f6c', '#6c8d4f'],
    dark: ['#47443a', '#37473a', '#40393a', '#3e4a3b', '#3f3d36', '#30463b', '#232f2c', '#294430'],
  };
  const N = 4, VIGNA = 4, FRUTTA = 5, BORDO = 6;   // posti nella tavolozza; 7 sono le viti
  const tinte = () => TINTE[app.scuro() ? 'dark' : 'light'], rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
  const media = (a, b) => { const B = rgb(b); return `rgb(${rgb(a).map((x, i) => Math.round(255 * (x * .55 + B[i] * .45)))})`; };   // il vigneto da lontano: terra e viti insieme
  let map = null, gl = null, G = null, caricato = null, protocollo = false, segnato = null, stesi = null;

  const VS = `#version 300 es
  precision highp float; uniform mat4 M; layout(location=0) in vec4 a; layout(location=1) in float t;
  out vec2 u; out vec2 q; flat out int k; void main(){ u = a.zw; q = a.xy; k = int(t + .5); gl_Position = M * vec4(a.xy, 0., 1.); }`;
  const FS = `#version 300 es
  precision highp float; uniform vec3 tinte[8]; uniform vec2 centro; uniform float forza, cresce, raggio; in vec2 u; in vec2 q; flat in int k; out vec4 col;
  // riga larga l ogni p metri, ammorbidita quanto serve; quando diventa più fitta dei punti dello schermo sfuma nella sua media, così non sfarfalla
  float riga(float x, float p, float l){ float w = fwidth(x) / p, f = abs(fract(x / p) - .5) * 2., s = l / p; return mix(smoothstep(1. - s - w * 2., 1. - s + w * 2., f), s, smoothstep(.25, .6, w)); }
  void main(){
    vec3 c = tinte[k]; float v = cresce * (1. - smoothstep(raggio * .72, raggio * .95, distance(q, centro)));
    if (k == ${BORDO}) { col = vec4(c, 1.) * v * .8; return; }
    float s;
    if (k == ${VIGNA}) {   // terra chiara, filari a ciuffi e la loro ombra
      float w = fwidth(u.y) / 3.5, ciuffi = mix(.5 + .5 * cos(u.y * 6.2832 / 3.5 + floor(u.x / 7. + .5) * 2.4), .5, smoothstep(.2, .5, w));
      float r = riga(u.x, 7., 2.5 + 1.5 * ciuffi), o = riga(u.x + 1.3, 7., 3.2);
      c = mix(mix(c, tinte[7], .45), mix(c * (1. - .16 * o), tinte[7] * (.94 + .12 * ciuffi), r), v); s = 1.; }
    else if (k == ${FRUTTA}) s = 1.;                                                                      // qui ci sono gli alberi veri e propri
    else s = 1. + .5 - riga(u.x, 6., 3.) - .9 * riga(u.x, 36., 2.4);                                    // solchi, e ogni tanto il passaggio del trattore
    col = vec4(c * (1. + (s - 1.) * forza * v), 1.) * smoothstep(0., .02, v);
  }`;
  const programma = () => {
    const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); }
    gl.linkProgram(p); const U = {}; for (const k of ['M', 'tinte', 'centro', 'forza', 'cresce', 'raggio']) U[k] = gl.getUniformLocation(p, k); return {p, U};
  };
  function libera() { if (!G) return; gl.deleteBuffer(G.b); gl.deleteBuffer(G.i); gl.deleteVertexArray(G.v); gl.deleteProgram(G.P.p); G = null; caricato = null; }
  // satellite e OpenStreetMap sono due livelli: fra l'uno e l'altro si ripulisce quello che dal satellite sborda
  const livello = (id, osm) => ({id, type: 'custom',
    onAdd(m, g) { if (G && gl === g) return; libera(); gl = g; if (!(gl instanceof WebGL2RenderingContext)) return; G = {P: programma(), b: gl.createBuffer(), i: gl.createBuffer(), v: gl.createVertexArray()}; },
    onRemove: libera,
    render(_, m) {
      const D = app.dati(), z = map.getZoom(); if (D && D !== segnato) { segnato = D; setTimeout(nascondi, 0); } if (stesi !== (map.terrain ? D : null)) { stesi = map.terrain ? D : null; setTimeout(stendi, 0); } if (!G || !D || !D.campiI.length || z < 14 || map.terrain) return;
      gl.bindVertexArray(G.v);
      if (caricato !== D) {
        gl.bindBuffer(gl.ARRAY_BUFFER, G.b); gl.bufferData(gl.ARRAY_BUFFER, D.campiV, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, G.i); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, D.campiI, gl.STATIC_DRAW);
        gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 20, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 1, gl.FLOAT, false, 20, 16); caricato = D;
      }
      const s = 1 / D.K, M = new Float32Array(16); for (let r = 0; r < 4; r++) { M[r] = m[r] * s; M[4 + r] = -m[4 + r] * s; M[8 + r] = m[8 + r] * s; M[12 + r] = m[r] * D.cx + m[4 + r] * D.cy + m[12 + r]; }
      const {p, U} = G.P; gl.useProgram(p); gl.uniformMatrix4fv(U.M, false, M); gl.uniform3fv(U.tinte, tinte().flatMap(rgb)); gl.uniform2f(U.centro, 0, 0);
      gl.uniform1f(U.forza, app.scuro() ? .22 : .12); gl.uniform1f(U.cresce, Math.min(1, (z - 14) / .6)); gl.uniform1f(U.raggio, D.RAGGIO);
      gl.disable(gl.DEPTH_TEST); gl.disable(gl.STENCIL_TEST); gl.disable(gl.CULL_FACE); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      const da = osm ? D.nVisti : 0, n = (osm ? D.campiI.length : D.nVisti) - da; if (n) gl.drawElements(gl.TRIANGLES, n, gl.UNSIGNED_INT, da * 4); gl.bindVertexArray(null);
    }});
  // campi del satellite che ripetono qualcosa già in mappa: li trova citta3d-dati.js, qui si spegne anche il loro colore
  function nascondi() { const D = segnato; if (D && map.getSource('campivisti')) for (const id of D.nascosti) map.setFeatureState({source: 'campivisti', sourceLayer: 'fields', id}, {via: true}); }
  // con i rilievi accesi solchi e filari sono linee normali della mappa, che seguono il terreno
  function stendi() {
    const s = map.getSource('campisolchi'), D = stesi, g = [[], [], []]; if (!s) return;
    const ll = (x, y) => [(D.cx + x / D.K) * 360 - 180, Math.atan(Math.sinh(Math.PI * (1 - 2 * (D.cy - y / D.K)))) * 180 / Math.PI];
    if (D) for (let i = 0, S = D.solchi; i < S.length; i += 5) g[S[i + 4]].push([ll(S[i], S[i + 1]), ll(S[i + 2], S[i + 3])]);
    s.setData({type: 'FeatureCollection', features: g.map((c, k) => ({type: 'Feature', properties: {k}, geometry: {type: 'MultiLineString', coordinates: c}})).filter(f => f.geometry.coordinates.length)});
  }
  // larghezza in metri veri a ogni zoom
  const metri = m => { const k = z => m * 512 * 2 ** z / (40075016.7 * Math.cos(map.getCenter().lat * Math.PI / 180)); return ['interpolate', ['exponential', 2], ['zoom'], 12, k(12), 22, k(22)]; };
  return {
    // a ogni cambio di stile: subito sopra lo sfondo, sotto boschi, acqua, case e strade
    stile(m, on) {
      map = m; if (!map.getLayer('campi3d')) { libera(); segnato = stesi = null; } if (!on || map.getLayer('campi')) return;
      const t = tinte(), terra = map.getPaintProperty('background', 'background-color'), sotto = (map.getStyle().layers.find(l => l.type === 'fill') || {}).id, n = ['%', ['floor', ['/', ['id'], 10]], N];
      map.addSource('campisolchi', {type: 'geojson', data: {type: 'FeatureCollection', features: []}, tolerance: .2});
      const righe = (id, k, colore, forza, m) => map.addLayer({id, type: 'line', source: 'campisolchi', minzoom: 14, filter: ['==', ['get', 'k'], k], paint: {'line-color': colore, 'line-width': metri(m), 'line-opacity': ['interpolate', ['linear'], ['zoom'], 14, 0, 14.8, forza]}}, sotto);
      const opaco = ['interpolate', ['linear'], ['zoom'], 13, 0, 13.8, 1];
      if (typeof DecompressionStream !== 'undefined') try {   // iOS 16.4 o più nuovo
        if (!protocollo) { protocollo = true; maplibregl.addProtocol('campi', async p => { const [z, x, y] = p.url.slice(8).split('/').map(Number); let b = null; try { b = await campiRiquadri.leggi(z, x, y); } catch (_) {} return {data: b ? b.slice(0) : new ArrayBuffer(0)}; }); }
        if (!map.getSource('campivisti')) map.addSource('campivisti', {type: 'vector', tiles: ['campi://{z}/{x}/{y}'], minzoom: campiRiquadri.ZOOM, maxzoom: campiRiquadri.ZOOM, promoteId: {fields: 'id'}, attribution: '<a href="https://fieldsofthe.world" target="_blank">Fields of The World</a> (CC BY 4.0)'});
        map.addLayer({id: 'campivisti', type: 'fill', source: 'campivisti', 'source-layer': 'fields', minzoom: 13, filter: ['>=', ['get', 'score'], campiRiquadri.SICURO],
          paint: {'fill-antialias': false, 'fill-opacity': ['interpolate', ['linear'], ['zoom'], 13, 0, 13.8, ['case', ['boolean', ['feature-state', 'via'], false], 0, 1]], 'fill-color': ['match', ['%', ['floor', ['get', 'metrics:area']], N], 0, t[0], 1, t[1], 2, t[2], t[3]]}}, sotto);
        righe('campi-solchi-visti', 2, '#000', .10, 4); map.addLayer(livello('campivisti3d', false), sotto);
        // dove c'è un paese, una fabbrica o un cortile il satellite sbaglia: si rimette il colore della terra
        const L = {source: 'openmaptiles', minzoom: 13}, F = {'fill-color': terra, 'fill-antialias': false}, J = {'line-join': 'round', 'line-cap': 'round'};
        map.addLayer({...L, id: 'campi-paesi', type: 'fill', 'source-layer': 'landuse', filter: ['in', ['get', 'class'], ['literal', ['residential', 'industrial', 'commercial', 'retail', 'cemetery', 'school', 'hospital', 'railway', 'quarry', 'stadium', 'pitch', 'playground', 'track', 'university', 'college', 'kindergarten', 'garages', 'dam']]], paint: F}, sotto);
        map.addLayer({...L, id: 'campi-aeroporti', type: 'fill', 'source-layer': 'aeroway', filter: ['==', ['geometry-type'], 'Polygon'], paint: F}, sotto);
        map.addLayer({...L, id: 'campi-cortili', type: 'line', 'source-layer': 'building', layout: J, paint: {'line-color': terra, 'line-width': metri(14)}}, sotto);
      } catch (e) { console.warn('campi dal satellite', e); }
      map.addLayer({id: 'campi', type: 'fill', source: 'openmaptiles', 'source-layer': 'landcover', minzoom: 13, filter: ['==', ['get', 'class'], 'farmland'],
        paint: {'fill-antialias': false, 'fill-opacity': opaco, 'fill-color': ['match', ['get', 'subclass'], 'vineyard', media(t[VIGNA], t[7]), ['orchard', 'plant_nursery'], t[FRUTTA], ['match', n, 0, t[0], 1, t[1], 2, t[2], t[3]]]}}, sotto);
      righe('campi-solchi', 1, '#000', .10, 4); righe('campi-terra', 0, t[VIGNA], 1, 7.4); righe('campi-filari', 0, t[7], 1, 3.4); map.addLayer(livello('campi3d', true), sotto);
      // un campo finisce al ciglio della strada, alla ferrovia e alla riva del fosso
      const via = (id, sl, filter, m) => map.addLayer({id, type: 'line', source: 'openmaptiles', 'source-layer': sl, minzoom: 13, filter, layout: {'line-join': 'round', 'line-cap': 'butt'}, paint: {'line-color': terra, 'line-width': metri(m)}}, sotto), nonSotto = ['!=', ['get', 'brunnel'], 'tunnel'];
      const strade = (id, c, m) => via(id, 'transportation', ['all', nonSotto, ['==', ['geometry-type'], 'LineString'], ['in', ['get', 'class'], ['literal', c]]], m);
      strade('campi-viottoli', ['track', 'service', 'raceway'], 6); strade('campi-strade', ['tertiary', 'minor', 'minor_construction', 'busway', 'rail', 'transit'], 13);
      strade('campi-grandi', ['primary', 'secondary'], 18); strade('campi-autostrade', ['motorway', 'trunk'], 30); via('campi-fossi', 'waterway', nonSotto, 6);
    },
  };
}
