// Acqua: nello stile "3D" della mappa laghi, fiumi e fossi hanno fondali, maglie di luce che scorrono e una riga chiara a riva.
// Usato da index.html con creaAcqua(app). È un livello WebGL2 sopra terreno e campi, sotto case, ponti e strade.
// - I dati li prepara acqua-dati.js in un worker: distanza dalla riva, corrente, nastri dei fossi.
// - I fiumi scorrono nel verso vero (in OpenStreetMap le linee vanno verso valle); la velocità è inventata, e così il lieve moto dei laghi.
// - Da fermi l'acqua scorre a 15 disegni al secondo, solo se se ne vede; dopo due minuti senza muovere la mappa si ferma, per la batteria.
// - Con i rilievi accesi strade e acqua piatta sono stese sul terreno e stanno per forza sotto questo livello. Allora si guarda la mappa
//   già disegnata e si colorano solo i punti che hanno il colore dell'acqua: ponti, strade e percorso restano sopra. Riva e fossi sono linee.
/* global maplibregl */
function creaAcqua(app) {
  const RIFAI = 500, OGNI = 66, PAUSA = 120;   // metri fra un aggiornamento e l'altro; millisecondi fra due disegni da fermi; secondi
  // riva, mezzo, fondo, luce, erba dei fossi. Verde acqua apposta: il blu resta al percorso
  const COLORI = {light: ['#86d9cc', '#4db8b7', '#2a8a9b', '#f2fffb', '#7aa86c'], dark: ['#2f8583', '#1f676d', '#123f4c', '#a5dcd5', '#2f5a42']};
  const BORDO = ['#c7f0e8', '#4c9b98'];   // riga di riva con i rilievi, giorno e notte
  const LINEE = ['acqua-erba', 'acqua-fossi', 'acqua-piena', 'acqua-riva'];
  let map = null, attiva = false, W = null, D = null, chiesto = null, nRich = 0, errore = 0, gl = null, G = null, caricato = null;
  let tempo = 0, prima = 0, passo = 1, timer = 0, mossa = 0, vista = '', visto = 0, siVede = false, origine = [0, 0], stese = null, attesa = 0;
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), colori = () => COLORI[app.scuro() ? 'dark' : 'light'];

  // ───────────── dati: si chiedono al worker quando ti sposti ─────────────
  function chiedi() {
    if (!attiva || !map || map.getZoom() < 13.5 || !G) return;
    const src = map.getSource('openmaptiles'), u = src && src.tiles && src.tiles[0]; if (!u || performance.now() < errore) return;
    const c = maplibregl.MercatorCoordinate.fromLngLat(map.getCenter()), um = c.meterInMercatorCoordinateUnits(), b = map.getBearing() * Math.PI / 180, av = map.getPitch() > 5 ? 400 * um : 0;
    const cx = c.x + Math.sin(b) * av, cy = c.y - Math.cos(b) * av, q = chiesto || D;   // un po' avanti, dove si guarda
    if (q && Math.hypot(q.cx - cx, q.cy - cy) < RIFAI * um) return;
    if (!W) {
      W = new Worker('acqua-dati.js'); W.postMessage({codice: app.mvtDecode.toString()});
      W.onmessage = e => { if (e.data.n !== nRich) return; chiesto = null; if (e.data.errore) { errore = performance.now() + 6000; setTimeout(chiedi, 6100); } else arrivati(e.data); };
      W.onerror = () => { W = null; chiesto = null; errore = performance.now() + 30000; };
    }
    chiesto = {cx, cy}; W.postMessage({n: ++nRich, cx, cy, url: u});
  }
  function arrivati(d) {
    // il disegno delle onde resta fermo nel mondo anche se cambia il centro dei dati: altrimenti a ogni aggiornamento farebbe uno scatto
    if (D) origine = [origine[0] + (d.cx - D.cx) * D.K, origine[1] + (D.cy - d.cy) * D.K];
    D = d; visto = 0; map.triggerRepaint();
  }

  // immagine che si ripete senza giunte: pendenza delle onde (rg), altezza (b), maglie di luce del fondale (a)
  function increspature() {
    const n = 256, d = new Uint8Array(n * n * 4), h = new Float32Array(n * n), gx = new Float32Array(n * n), gy = new Float32Array(n * n);
    let seme = 7; const caso = () => (seme = (seme * 16807) % 2147483647) / 2147483647, W2 = 2 * Math.PI / n;
    for (let i = 0; i < 46; i++) {
      const r = 3 + 15 * caso() ** 1.4, a = caso() * 2 * Math.PI, kx = Math.round(Math.cos(a) * r), ky = Math.round(Math.sin(a) * r), A = 1 / (Math.hypot(kx, ky) || 1), f = caso() * 7;
      for (let y = 0, o = 0; y < n; y++) for (let x = 0; x < n; x++, o++) { const q = (kx * x + ky * y) * W2 + f, c = Math.cos(q) * A; h[o] += Math.sin(q) * A; gx[o] += c * kx; gy[o] += c * ky; }
    }
    const max = v => v.reduce((m, x) => Math.max(m, Math.abs(x)), 0), mh = max(h), mg = Math.max(max(gx), max(gy)), C = 8, P = [];
    for (let j = 0; j < C; j++) for (let i = 0; i < C; i++) P.push([(i + .15 + .7 * caso()) * n / C, (j + .15 + .7 * caso()) * n / C]);
    for (let y = 0, o = 0; y < n; y++) for (let x = 0; x < n; x++, o++) {
      let a = 1e9, b = 1e9; const ci = Math.floor(x * C / n), cj = Math.floor(y * C / n);
      for (let j = cj - 2; j <= cj + 2; j++) for (let i = ci - 2; i <= ci + 2; i++) {
        const p = P[((j + C) % C) * C + (i + C) % C], e = Math.hypot(x - p[0] - Math.floor(i / C) * n, y - p[1] - Math.floor(j / C) * n);
        if (e < a) { b = a; a = e; } else if (e < b) b = e;
      }
      d[o * 4] = 127.5 + gx[o] / mg * 127; d[o * 4 + 1] = 127.5 + gy[o] / mg * 127; d[o * 4 + 2] = 127.5 + h[o] / mh * 127; d[o * 4 + 3] = Math.min(255, (b - a) / (n / C) * 255);
    }
    return d;
  }

  // ───────────── shader ─────────────
  const VS = `#version 300 es
  uniform mat4 M; uniform float raggio; out highp vec2 P; out highp vec2 u;
  void main(){ u = vec2(gl_VertexID & 1, gl_VertexID >> 1); P = (u * 2. - 1.) * raggio; gl_Position = M * vec4(P, 0., 1.); }`;
  const VF = `#version 300 es
  layout(location=0) in vec2 c; layout(location=1) in vec2 fuori; layout(location=2) in vec2 lato; layout(location=3) in vec2 verso;
  uniform mat4 M; uniform float metriPunto, passata; out highp vec2 P; out highp vec2 F; out highp vec2 X; out highp float H; out highp vec2 O;
  void main(){
    vec4 q = M * vec4(c, 0., 1.); float mp = metriPunto * q.w;                      // metri per punto dello schermo, lì
    H = max(lato.y, mp * 1.1); float riva = min(3.2, 1.5 + lato.y * .8) + mp * .4, w = H + (passata < .5 ? riva : mp);   // da lontano non sparisce: almeno un paio di punti
    X = vec2(lato.x * w, riva); P = c + fuori * lato.x * w; F = verso; O = fuori * lato.x; gl_Position = M * vec4(P, 0., 1.); }`;
  // Due copie del disegno scorrono sfasate e si danno il cambio: ognuna torna indietro quando non si vede, e l'acqua segue le curve del
  // fiume senza stirarsi. La fase cambia da un posto all'altro (fuse), così il cambio non si nota tutto insieme.
  const COLORE = `
  uniform sampler2D onde; uniform vec3 riva, mezzo, fondo, luce; uniform float t, notte;
  const float T = 8.; const vec2 vento = vec2(.30, .19);
  vec2 fasi(vec2 m){ float p = t / T + dot(m, vec2(1. / 260., 1. / 190.)); return fract(vec2(p, p + .5)); }
  vec2 pesi(vec2 p){ return 1. - abs(1. - 2. * p); }
  // n: metri dalla riva, precisi fino a 14; d: gli stessi, anche oltre; m: posto in metri; f: corrente in metri al secondo; px: metri per punto
  vec3 cartone(float n, float d, vec2 m, vec2 f, float px){
    vec2 p = fasi(m), k = pesi(p), b = m - vento * t, g = texture(onde, m / 230.).rb;
    float l = g.y - .5, e = max(px, .2), r = d + l * 9. + sin(t * .45 + l * 9.) * .7;                 // fasce di fondale col bordo che ondeggia
    vec3 c = mix(riva, mezzo, smoothstep(0., 9., d));
    c = mix(c, fondo, .55 * smoothstep(20. - e, 20. + e + 1.5, r + l * 10.) + .45 * smoothstep(46. - e, 46. + e + 3., r + l * 26.));
    // maglie di luce, con un'ombra leggera attorno che le stacca dal fondo; in mezzo a qualche maglia un riflesso che va e viene
    float ma = texture(onde, (b - f * T * (p.x - .5)) / 96. + g * .06).a, mb = texture(onde, (b - f * T * (p.y - .5)) / 96. + g * .06).a;
    float q = clamp(px / 9., .025, .5), largo = .035 + .05 * g.x, dentro = smoothstep(4., 12., d) * (1. - smoothstep(.8, 3.4, px)), giorno = notte > .5 ? .45 : 1.;
    vec2 N = vec2(ma, mb), rete = 1. - smoothstep(vec2(largo), vec2(largo + q * 1.4), N), alone = 1. - smoothstep(vec2(largo), vec2(largo + .22), N);
    c *= 1. - .10 * dot(alone, k) * dentro; c = mix(c, luce, dot(rete, k) * dentro * .31 * giorno);
    c = mix(c, luce, smoothstep(.80, .90, dot(N, k)) * smoothstep(.55, .95, sin(t * .9 + g.x * 40.)) * dentro * .5 * giorno);
    c = mix(c, mix(riva, luce, notte > .5 ? .25 : .6), 1. - smoothstep(1.5 - e * .5, 1.5 + e * .5, n));   // riva: una riga chiara e liscia, larga sempre uguale
    return c;
  }\n`;
  const COMUNE = `#version 300 es
  precision highp float; precision highp sampler2D;
  uniform sampler2D dist, corr; uniform vec2 origine; uniform float raggio;` + COLORE;
  const LATI = 64;   // maglia che segue il terreno, solo con i rilievi: basta grossa, la forma dell'acqua la dà la mappa sotto
  const VR = `#version 300 es
  layout(location=0) in float q; uniform mat4 M; uniform float raggio; uniform vec2 terr; out highp vec2 P; out highp vec2 u;
  void main(){ u = vec2(gl_VertexID % ${LATI + 1}, gl_VertexID / ${LATI + 1}) / ${LATI}.; P = (u * 2. - 1.) * raggio; gl_Position = M * vec4(P, q * terr.x - terr.y, 1.); }`;
  const FS = COMUNE + `
  uniform sampler2D scena; uniform float rilievo; uniform vec3 bordo3; in vec2 P; in vec2 u; out vec4 col;
  void main(){
    vec4 s = texture(dist, u); float n = (s.r * 2. - 1.) * 16., w = max(fwidth(n), .05), px = length(fwidth(P)) * .7, a = smoothstep(-.6 - w * .5, -.6 + w * .5, n);
    float k = 0.;   // rilievi: quanto il punto della mappa è già riga di riva (i punti a metà fra acqua e riga restano sfumati)
    if (rilievo > .5) {
      vec3 v = texelFetch(scena, ivec2(gl_FragCoord.xy), 0).rgb - mezzo, z = bordo3 - mezzo; k = clamp(dot(v, z) / dot(z, z), 0., 1.);
      a = (1. - smoothstep(.03, .08, length(v - z * k))) * step(-12., n);
    }
    if (a < .004) discard;
    float d = n > 14. ? max(14., s.g * s.g * 320.) : max(n, 0.);                                      // metri dalla riva
    vec2 bordo = min(u, 1. - u), m = P + origine; a *= smoothstep(0., .07, min(bordo.x, bordo.y));    // ai margini dei dati si torna all'acqua piatta
    vec3 c = cartone(n, d, m, (texture(corr, u).rg * 255. - 127.5) / 127. * 2.6, px);
    if (rilievo > .5) c = mix(c, bordo3, k);
    col = vec4(c * a, a);
  }`;
  // fossi: prima tutte le sponde d'erba, poi tutta l'acqua, così dove due fossi si incontrano l'acqua è continua
  const FF = COMUNE + `
  uniform vec3 erba; uniform float passata, cresce; in vec2 P; in vec2 F; in vec2 X; in float H; in vec2 O; out vec4 col;
  void main(){
    float x = abs(X.x), n = H - x, w = max(fwidth(X.x), .02), sole = dot(normalize(O), vec2(.57, .82));   // O = verso l'esterno: la sponda opposta al sole è illuminata
    float a = cresce * (1. - smoothstep(raggio * .8, raggio * .96, length(P))); vec2 m = P + origine;
    if (passata < .5) {
      float k = clamp((x - H) / X.y, 0., 1.), ciuffi = texture(onde, m / 9.).b;
      vec3 c = erba * (.80 + .34 * ciuffi) * mix(.74 + .22 * sole, 1.04, smoothstep(.35, .6, k));     // scarpata, poi il ciglio in piano
      a *= 1. - smoothstep(1. - w / X.y - .18 - .3 * (ciuffi - .5), 1., k); col = vec4(c * a, a); return;
    }
    a *= smoothstep(-w * .5, w * .5, n);
    vec2 p = fasi(m), k = pesi(p); vec3 c = mix(riva, mezzo, 1. - exp(-max(n, 0.) / 1.4));
    float g = dot(k, vec2(texture(onde, (m - F * .9 * T * (p.x - .5)) / 18.6).b, texture(onde, (m - F * .9 * T * (p.y - .5)) / 18.6 + .37).b));
    c = mix(c, luce, smoothstep(.56, .62, g) * smoothstep(.25, .6, n) * (1. - smoothstep(.5, 2., w)) * (notte > .5 ? .25 : .5));   // scie chiare che seguono la corrente
    if (sole < 0.) c *= mix(vec3(1.), notte > .5 ? vec3(.64, .66, .73) : vec3(.68, .74, .79), 1. - smoothstep(0., H * .9, n));
    col = vec4(c * a, a);
  }`;

  // ───────────── WebGL ─────────────
  function programma(v, f) {
    const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); gl.deleteShader(h); }
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const U = {}; for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) - 1; i >= 0; i--) { const k = gl.getActiveUniform(p, i).name; U[k] = gl.getUniformLocation(p, k); }
    return {p, U};
  }
  function immagine(unita, w, h, dentro, formato, d, ripeti) {
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unita); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, dentro, w, h, 0, formato, gl.UNSIGNED_BYTE, d);
    const b = ripeti ? gl.REPEAT : gl.CLAMP_TO_EDGE; if (ripeti) gl.generateMipmap(gl.TEXTURE_2D);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, ripeti ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, b], [gl.TEXTURE_WRAP_T, b]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    return t;
  }
  const disimballa = () => { gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); };
  function libera() {   // MapLibre non chiama onRemove quando si cambia stile: ci pensano stile() e onAdd
    if (!G) return; const g = G; G = null; caricato = null;
    for (const k of ['q', 'f', 'r']) gl.deleteProgram(g[k].p); for (const k of ['bv', 'bi', 'bq', 'bm']) gl.deleteBuffer(g[k]); for (const k of ['v', 'vf', 'vr']) gl.deleteVertexArray(g[k]); g.tex.forEach(t => t && gl.deleteTexture(t));
  }
  const livello = {id: 'acqua', type: 'custom', renderingMode: '2d',
    onAdd(m, g) {
      libera(); gl = g; if (typeof WebGL2RenderingContext === 'undefined' || !(gl instanceof WebGL2RenderingContext)) return;
      disimballa(); G = {q: programma(VS, FS), f: programma(VF, FF), r: programma(VR, FS), v: gl.createVertexArray(), vr: gl.createVertexArray(), bq: gl.createBuffer(), bm: gl.createBuffer(), vf: gl.createVertexArray(), bv: gl.createBuffer(), bi: gl.createBuffer(), tex: [null, null, immagine(2, 256, 256, gl.RGBA8, gl.RGBA, increspature(), true)]};
      gl.activeTexture(gl.TEXTURE0);
    },
    onRemove: libera,
    render(_, m) {
      if (stese !== !!map.terrain) { stese = !!map.terrain; setTimeout(stendi, 0); }
      if (!G || !D || map.getZoom() < 13.8) return;
      try { disegna(m); } catch (e) { console.warn('acqua', e); G = null; }
    }};
  // rilievi: quote della maglia e copia della mappa già disegnata sotto
  let quoteDi = null, scenaL = 0, scenaA = 0;
  function terreno() {
    if (quoteDi !== D) {
      const n = LATI + 1, q = new Float32Array(n * n), passoM = 2 * D.RAGGIO / LATI, I = [];
      for (let j = 0, o = 0; j < n; j++) for (let i = 0; i < n; i++, o++) q[o] = app.quota((D.cx + (i * passoM - D.RAGGIO) / D.K) * 360 - 180, Math.atan(Math.sinh(Math.PI * (1 - 2 * (D.cy - (j * passoM - D.RAGGIO) / D.K)))) * 180 / Math.PI) || 0;
      for (let j = 0; j < LATI; j++) for (let i = 0; i < LATI; i++) { const o = j * n + i; I.push(o, o + 1, o + n, o + 1, o + n + 1, o + n); }
      gl.bindVertexArray(G.vr); gl.bindBuffer(gl.ARRAY_BUFFER, G.bq); gl.bufferData(gl.ARRAY_BUFFER, q, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 1, gl.FLOAT, false, 4, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, G.bm); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(I), gl.STATIC_DRAW); gl.bindVertexArray(null); quoteDi = D;
    }
    const L = gl.drawingBufferWidth, A = gl.drawingBufferHeight;
    if (!G.tex[3] || L !== scenaL || A !== scenaA) { if (G.tex[3]) gl.deleteTexture(G.tex[3]); G.tex[3] = immagine(3, L, A, gl.RGBA8, gl.RGBA, null); scenaL = L; scenaA = A; }
    gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, G.tex[3]); gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 0, 0, L, A);
  }
  function disegna(m) {
    const ora = performance.now() / 1000, dt = Math.min(.1, ora - prima), s = 1 / D.K, M = new Float32Array(16), z = map.getZoom(); prima = ora;
    for (let r = 0; r < 4; r++) { M[r] = m[r] * s; M[4 + r] = -m[4 + r] * s; M[8 + r] = m[8 + r] * s; M[12 + r] = m[r] * D.cx + m[4 + r] * D.cy + m[12 + r]; }
    const v = [map.getCenter().lng.toFixed(6), map.getCenter().lat.toFixed(6), z.toFixed(2), map.getBearing().toFixed(1)].join(); if (v !== vista) { vista = v; mossa = ora; }
    passo += ((ora - mossa < PAUSA ? 1 : 0) - passo) * (1 - Math.exp(-dt / .8)); if (passo < .02) passo = 0; tempo += dt * passo;
    if (ora - visto > .5) {   // c'è acqua sullo schermo?
      visto = ora; siVede = false;
      for (let i = 0; i < D.posti.length && !siVede; i += 2) { const x = D.posti[i], y = D.posti[i + 1], c = M[3] * x + M[7] * y + M[15]; siVede = c > 0 && Math.abs(M[0] * x + M[4] * y + M[12]) < c * 1.15 && Math.abs(M[1] * x + M[5] * y + M[13]) < c * 1.15; }
    }
    clearTimeout(timer); if (!siVede) return;
    if (passo > 0) timer = setTimeout(() => map.triggerRepaint(), OGNI);   // in marcia la mappa si ridisegna già da sola e questo non scatta mai
    disimballa(); gl.bindVertexArray(null);
    if (caricato !== D) {
      for (const i of [0, 1]) if (G.tex[i]) gl.deleteTexture(G.tex[i]);
      G.tex[0] = immagine(0, D.LATO, D.LATO, gl.RG8, gl.RG, D.dist); G.tex[1] = immagine(1, D.FL, D.FL, gl.RG8, gl.RG, D.corrente);
      gl.bindVertexArray(G.vf); gl.bindBuffer(gl.ARRAY_BUFFER, G.bv); gl.bufferData(gl.ARRAY_BUFFER, D.fossiV, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, G.bi); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, D.fossiI, gl.STATIC_DRAW);
      for (let i = 0; i < 4; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 2, gl.FLOAT, false, 32, i * 8); } gl.bindVertexArray(null); caricato = D; quoteDi = null;
    }
    const C = colori().map(rgb), sc = +app.scuro();
    G.tex.forEach((t, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); });
    gl.disable(gl.STENCIL_TEST); gl.disable(gl.CULL_FACE); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);   // la profondità resta come la mette MapLibre
    const usa = ({p, U}) => {
      gl.useProgram(p); gl.uniform1i(U.dist, 0); gl.uniform1i(U.corr, 1); gl.uniform1i(U.onde, 2); gl.uniformMatrix4fv(U.M, false, M); gl.uniform1f(U.raggio, D.RAGGIO);
      gl.uniform2f(U.origine, ...origine); gl.uniform1f(U.t, tempo); gl.uniform1f(U.notte, sc); ['riva', 'mezzo', 'fondo', 'luce', 'erba'].forEach((k, i) => gl.uniform3f(U[k] || null, ...C[i])); return U;
    };
    if (map.terrain) {
      if (D.quanta && map.terrain.exaggeration > .05) {
        terreno(); const U = usa(G.r); gl.disable(gl.DEPTH_TEST); gl.uniform1i(U.scena, 3); gl.uniform1f(U.rilievo, 1); gl.uniform3f(U.bordo3, ...rgb(BORDO[+app.scuro()])); gl.uniform2f(U.terr, map.terrain.exaggeration, map.transform.elevation);
        gl.bindVertexArray(G.vr); gl.drawElements(gl.TRIANGLES, LATI * LATI * 6, gl.UNSIGNED_SHORT, 0); gl.bindVertexArray(null);
      }
      gl.activeTexture(gl.TEXTURE0); return;
    }
    if (G.tex[3]) { gl.deleteTexture(G.tex[3]); G.tex[3] = null; }   // rilievi spenti: si libera la copia
    if (D.fossiI.length) {
      const U = usa(G.f), tr = map.transform; gl.bindVertexArray(G.vf); gl.uniform1f(U.cresce, Math.min(1, (z - 13.8) / .6));
      gl.uniform1f(U.metriPunto, D.K / tr.worldSize / tr.cameraToCenterDistance);   // moltiplicato per w dà i metri per punto
      for (const k of [0, 1]) { gl.uniform1f(U.passata, k); gl.drawElements(gl.TRIANGLES, D.fossiI.length, gl.UNSIGNED_INT, 0); }
    }
    if (D.quanta) { usa(G.q); gl.bindVertexArray(G.v); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    gl.bindVertexArray(null); gl.activeTexture(gl.TEXTURE0);
  }

  const stendi = () => { for (const id of LINEE) if (map.getLayer(id)) map.setLayoutProperty(id, 'visibility', stese ? 'visible' : 'none'); };
  const metri = m => { const k = z => m * 512 * 2 ** z / (40075016.7 * Math.cos(map.getCenter().lat * Math.PI / 180)); return ['interpolate', ['exponential', 2], ['zoom'], 12, k(12), 22, k(22)]; };
  return {
    // da chiamare a ogni cambio di stile, dopo campi.stile()
    stile(m, on) {
      if (map !== m) { map = m; let u = 0; map.on('move', () => { const t = performance.now(); if (t - u > 400) { u = t; chiedi(); } }); map.on('moveend', chiedi); map.on('sourcedata', e => { if (e.sourceId === 'openmaptiles' && e.sourceDataType === 'metadata') chiedi(); if (e.sourceId === 'quote3d' && e.tile) { clearTimeout(attesa); attesa = setTimeout(() => { quoteDi = null; if (attiva) map.triggerRepaint(); }, 300); } }); }
      attiva = on; if (!map.getLayer('acqua')) libera();
      if (!on) { clearTimeout(timer); D = chiesto = null; nRich++; if (W) { W.terminate(); W = null; } return; }   // stile classico: si libera la memoria
      if (map.getLayer('acqua')) return;
      const L = map.getStyle().layers, C = colori(), nonSotto = ['!=', ['get', 'brunnel'], 'tunnel'], su = L.find(l => !l.id.startsWith('campi') && /^(building|aeroway|transportation)$/.test(l['source-layer'])), prima = su && su.id;
      for (const l of L) {
        if (l['source-layer'] === 'water' && l.type === 'fill') map.setPaintProperty(l.id, 'fill-color', C[1]);
        if (l['source-layer'] === 'waterway' && l.type === 'line' && !l.id.startsWith('campi')) { map.setPaintProperty(l.id, 'line-color', C[1]); map.setFilter(l.id, l.filter ? ['all', l.filter, nonSotto] : nonSotto); }   // da lontano i fossi restano linee; quelli interrati non si disegnano
      }
      // per i rilievi: riva e fossi come linee, che si stendono sul terreno
      const senzaPiscine = ['all', nonSotto, ['!=', ['get', 'class'], 'swimming_pool']];
      const linea = (id, sl, colore, largo) => map.addLayer({id, type: 'line', source: 'openmaptiles', 'source-layer': sl, minzoom: 14, filter: nonSotto, layout: {visibility: 'none', 'line-join': 'round', 'line-cap': 'round'}, paint: {'line-color': colore, 'line-width': largo}}, prima);
      const largo = k => ['interpolate', ['exponential', 2], ['zoom'], ...[12, 22].flatMap(z => [z, ['match', ['get', 'class'], 'ditch', 2.6 + k, 'drain', 3.2 + k, 'canal', 6 + k, 'river', 9 + k, 3.6 + k].map(x => typeof x === 'number' ? x * metri(1)[z === 12 ? 4 : 6] : x)])];
      linea('acqua-erba', 'waterway', C[4], largo(5)); linea('acqua-fossi', 'waterway', C[0], largo(0)); 
      map.addLayer({id: 'acqua-piena', type: 'fill', source: 'openmaptiles', 'source-layer': 'water', minzoom: 14, filter: senzaPiscine, layout: {visibility: 'none'}, paint: {'fill-color': C[1]}}, prima);   // copre le linee dei fiumi che hanno già la sagoma
      linea('acqua-riva', 'water', BORDO[+app.scuro()], metri(3)); map.setFilter('acqua-riva', senzaPiscine);
      stese = null; map.addLayer(livello, prima); chiedi();
    },
    // per chi disegna altra acqua uguale (piscine): GLSL da mettere dopo la precisione, immagine 'onde' 256x256 RGBA che si ripete, colori 0-1, tempo in secondi
    glsl: COLORE, onde: increspature, colori: () => colori().map(rgb), get tempo() { return tempo; }, get scorre() { return passo > 0; },
    get _dbg() { return {D, G, chiesto, passo, tempo, siVede, origine, W}; },
  };
}
