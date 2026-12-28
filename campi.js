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
  let map = null, gl = null, G = null, caricato = null, protocollo = false;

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
    if (k == ${VIGNA}) { float r = riga(u.x, 7., 3.4); c = mix(mix(c, tinte[7], .45), mix(c, tinte[7], r), v); s = 1.; }   // terra chiara e filari; vicino ci stanno sopra quelli in 3D di citta3d.js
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
  const livello = {id: 'campi3d', type: 'custom',
    onAdd(m, g) { libera(); gl = g; if (!(gl instanceof WebGL2RenderingContext)) return; G = {P: programma(), b: gl.createBuffer(), i: gl.createBuffer(), v: gl.createVertexArray()}; },
    onRemove: libera,
    render(_, m) {
      const D = app.dati(), z = map.getZoom(); if (!G || !D || !D.campiI.length || z < 14 || map.terrain) return;
      gl.bindVertexArray(G.v);
      if (caricato !== D) {
        gl.bindBuffer(gl.ARRAY_BUFFER, G.b); gl.bufferData(gl.ARRAY_BUFFER, D.campiV, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, G.i); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, D.campiI, gl.STATIC_DRAW);
        gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 20, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 1, gl.FLOAT, false, 20, 16); caricato = D;
      }
      const s = 1 / D.K, M = new Float32Array(16); for (let r = 0; r < 4; r++) { M[r] = m[r] * s; M[4 + r] = -m[4 + r] * s; M[8 + r] = m[8 + r] * s; M[12 + r] = m[r] * D.cx + m[4 + r] * D.cy + m[12 + r]; }
      const {p, U} = G.P; gl.useProgram(p); gl.uniformMatrix4fv(U.M, false, M); gl.uniform3fv(U.tinte, tinte().flatMap(rgb)); gl.uniform2f(U.centro, 0, 0);
      gl.uniform1f(U.forza, app.scuro() ? .22 : .12); gl.uniform1f(U.cresce, Math.min(1, (z - 14) / .6)); gl.uniform1f(U.raggio, D.RAGGIO);
      gl.disable(gl.DEPTH_TEST); gl.disable(gl.STENCIL_TEST); gl.disable(gl.CULL_FACE); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.drawElements(gl.TRIANGLES, D.campiI.length, gl.UNSIGNED_INT, 0); gl.bindVertexArray(null);
    }};
  return {
    // a ogni cambio di stile: subito sopra lo sfondo, sotto boschi, acqua, case e strade
    stile(m, on) {
      map = m; if (!map.getLayer('campi3d')) libera(); if (!on || map.getLayer('campi')) return;
      const t = tinte(), sotto = (map.getStyle().layers.find(l => l.type === 'fill') || {}).id, n = ['%', ['floor', ['/', ['id'], 10]], N];
      const opaco = ['interpolate', ['linear'], ['zoom'], 13, 0, 13.8, 1];
      if (typeof DecompressionStream !== 'undefined') try {   // iOS 16.4 o più nuovo
        if (!protocollo) { protocollo = true; maplibregl.addProtocol('campi', async p => { const [z, x, y] = p.url.slice(8).split('/').map(Number); let b = null; try { b = await campiRiquadri.leggi(z, x, y); } catch (_) {} return {data: b ? b.slice(0) : new ArrayBuffer(0)}; }); }
        if (!map.getSource('campivisti')) map.addSource('campivisti', {type: 'vector', tiles: ['campi://{z}/{x}/{y}'], minzoom: campiRiquadri.ZOOM, maxzoom: campiRiquadri.ZOOM, attribution: '<a href="https://fieldsofthe.world" target="_blank">Fields of The World</a> (CC BY 4.0)'});
        map.addLayer({id: 'campivisti', type: 'fill', source: 'campivisti', 'source-layer': 'fields', minzoom: 13, filter: ['>=', ['get', 'score'], campiRiquadri.SICURO],
          paint: {'fill-antialias': false, 'fill-opacity': opaco, 'fill-color': ['match', ['%', ['floor', ['get', 'metrics:area']], N], 0, t[0], 1, t[1], 2, t[2], t[3]]}}, sotto);
      } catch (e) { console.warn('campi dal satellite', e); }
      map.addLayer({id: 'campi', type: 'fill', source: 'openmaptiles', 'source-layer': 'landcover', minzoom: 13, filter: ['==', ['get', 'class'], 'farmland'],
        paint: {'fill-antialias': false, 'fill-opacity': opaco, 'fill-color': ['match', ['get', 'subclass'], 'vineyard', media(t[VIGNA], t[7]), ['orchard', 'plant_nursery'], t[FRUTTA], ['match', n, 0, t[0], 1, t[1], 2, t[2], t[3]]]}}, sotto);
      map.addLayer(livello, sotto);
    },
  };
}
