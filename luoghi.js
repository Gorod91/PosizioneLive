// Luoghi speciali nello stile 3D: disegna quello che luoghi-dati.js ha deciso. Usato da citta3d.js con creaLuoghi(COMUNE).
// - A terra: righe dei campi sportivi, posti auto, traversine, piste. Le righe si calcolano nello shader, in metri veri.
// - In piedi: pochi modelli semplici (croce, porta, aereo...) ripetuti tante volte.
/* exported creaLuoghi */
function creaLuoghi(COMUNE) {
  // colori: di giorno e di notte
  const TERRA = {   // cimitero, atletica, giochi, piazzale, pietra, erba, erba chiara, terra rossa, cemento blu, asfalto, massicciata, traversina, righe, giallo, sabbia, green, fairway
    light: ['#7d9c7c', '#b5705c', '#cfae7c', '#85858f', '#c9b78f', '#5f9a6a', '#6ba675', '#bd6f51', '#5f86ad', '#777883', '#8b857f', '#5c4a40', '#ffffff', '#f2c94c', '#e9d8a6', '#8fcf7c', '#7fb56a'],
    dark: ['#2f4a42', '#6b413a', '#6a5940', '#454650', '#6a6150', '#27523f', '#2c5b46', '#70402f', '#33506f', '#33343d', '#45434a', '#24211f', '#c9ccd6', '#b8963a', '#9d8d66', '#4b8a55', '#356b47'],
  };
  const SOLIDI = {  // marmo, intonaco, tetto, buio, blu, bianco, pietra, rosso, giallo, metallo, verde, rete, legno, ghiaia, nero, arancio
    light: ['#f7f5f0', '#ead9bd', '#b9654a', '#4a4550', '#2f6fd0', '#ffffff', '#b5aa99', '#d8453c', '#f0b93a', '#8d929c', '#3f9a6b', '#ffffff', '#8a6242', '#c3b494', '#22242c', '#f08a35'],
    dark: ['#c3c5cf', '#8f8474', '#7a4538', '#ffcf7a', '#2c62bd', '#e8ecf5', '#77705f', '#b23d38', '#c79a35', '#6a6f7b', '#2f7d58', '#c8ccd8', '#5f4530', '#80765f', '#15161c', '#c06f2c'],
  };
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), lista = (o, sc) => o[sc ? 'dark' : 'light'].flatMap(rgb);

  // ───────────── modelli: x, y, z, normale, colore. Misure in metri, o da 0 a 1 dove si allungano ─────────────
  const [MARMO, INTONACO, TETTO, BUIO, BLU, BIANCO, PIETRA, ROSSO, GIALLO, METALLO, VERDE, RETE, LEGNO, GHIAIA, NERO, ARANCIO] = Array.from({length: 16}, (_, i) => i);
  function modelli() {
    let A = [];
    const tri = (a, b, c, k) => { const u = b.map((v, i) => v - a[i]), w = c.map((v, i) => v - a[i]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...n) || 1; for (const p of [a, b, c]) A.push(...p, n[0] / l, n[1] / l, n[2] / l, k); };
    const quad = (a, b, c, d, k) => { tri(a, b, c, k); tri(a, c, d, k); };
    // solido fra due basi con gli stessi lati (in senso antiorario)
    const tronco = (P, Q, k, su = k) => { P.forEach((p, i) => { const j = (i + 1) % P.length; quad(p, P[j], Q[j], Q[i], k); }); for (let i = 1; i + 1 < Q.length; i++) tri(Q[0], Q[i], Q[i + 1], su); };
    const q4 = (x, y, a, b, z) => [[x - a, y - b, z], [x + a, y - b, z], [x + a, y + b, z], [x - a, y + b, z]], giro = (n, r, z, x = 0, y = 0) => Array.from({length: n}, (_, i) => [x + Math.cos((i + .5) / n * 2 * Math.PI) * r, y + Math.sin((i + .5) / n * 2 * Math.PI) * r, z]);
    const cubo = (x, y, a, b, z0, z1, k, su) => tronco(q4(x, y, a, b, z0), q4(x, y, a, b, z1), k, su);
    const trave = (p, q, r, k) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = -(q[1] - p[1]) / d * r, ny = (q[0] - p[0]) / d * r, s = (a, z) => [[a[0] - nx, a[1] - ny, z - r], [a[0] + nx, a[1] + ny, z - r], [a[0] + nx, a[1] + ny, z + r], [a[0] - nx, a[1] - ny, z + r]], P = s(p, p[2]), Q = s(q, q[2]); for (let i = 0; i < 4; i++) quad(P[i], P[(i + 1) % 4], Q[(i + 1) % 4], Q[i], k); };
    const rete = (a, b, c, d) => quad(a, b, c, d, RETE);   // semitrasparente
    const F = {
      croce() { cubo(0, 0, 3.4, 1.9, 0, 1.3, MARMO); cubo(0, 0, 1.35, 1, 1.3, 13, MARMO); cubo(-3, 0, 1.7, 1, 7.4, 10, MARMO); cubo(3, 0, 1.7, 1, 7.4, 10, MARMO); },
      ospedale() {   // targa blu con la croce bianca, stesa sul tetto; larghezza 1 (mezzo lato)
        cubo(0, 0, 1, 1, 0, .8, BIANCO); cubo(0, 0, .9, .9, .8, 1, BLU); cubo(0, 0, .22, .66, 1, 1.7, BIANCO); cubo(-.44, 0, .22, .22, 1, 1.7, BIANCO); cubo(.44, 0, .22, .22, 1, 1.7, BIANCO);
      },
      scivolo() {
        for (const [x, y] of [[-1.9, -.7], [-1.9, .7], [-.5, -.7], [-.5, .7]]) cubo(x, y, .12, .12, 0, 3.9, METALLO);
        cubo(-1.2, 0, .85, .85, 1.95, 2.15, GIALLO); tronco(q4(-1.2, 0, 1, 1, 3.7), q4(-1.2, 0, .05, .05, 4.9), ROSSO);
        quad([-.4, -.55, 2.1], [2.9, -.55, .3], [2.9, .55, .3], [-.4, .55, 2.1], BLU); for (const y of [-.6, .6]) trave([-.4, y, 2.25], [2.9, y, .45], .14, BLU); quad([2.9, -.55, .3], [3.8, -.55, .3], [3.8, .55, .3], [2.9, .55, .3], BLU);
        for (let i = 1; i < 5; i++) cubo(-2.1, 0, .06, .6, i * .4, i * .4 + .12, METALLO);
      },
      altalena() { for (const x of [-2.4, 2.4]) for (const y of [-1.1, 1.1]) trave([x, y, 0], [x, 0, 3.4], .12, ROSSO); trave([-2.5, 0, 3.4], [2.5, 0, 3.4], .14, ROSSO); for (const x of [-1, 1]) { for (const d of [-.35, .35]) cubo(x + d, 0, .04, .04, .8, 3.4, METALLO); cubo(x, 0, .5, .25, .65, .8, GIALLO); } },
      pompa() {   // alta circa 7 metri, uguale davanti e dietro
        cubo(0, 0, 2.2, 1.5, 0, .4, BIANCO); cubo(0, 0, 1.6, .95, .4, 6.4, ROSSO); cubo(0, 0, 1.75, 1.1, 6.4, 7, BIANCO);
        for (const d of [-1, 1]) { cubo(0, d * .98, 1.2, .06, 4.2, 5.8, BIANCO); cubo(0, d * 1.04, .95, .04, 4.5, 5.5, BUIO); cubo(0, d * .98, 1.2, .05, 1, 1.5, BIANCO); }
        cubo(1.75, 0, .2, .4, 3, 4.6, NERO); const T = [[1.9, 0, 4.4], [2.7, 0, 4.9], [3.1, 0, 4], [3.1, 0, 1.8], [2.6, 0, 1], [1.7, 0, 1.2]]; for (let i = 1; i < T.length; i++) trave(T[i - 1], T[i], .16, NERO);
      },
      // sport: x va verso l'esterno del campo, y di traverso
      porta() {
        for (const y of [-3.66, 3.66]) { cubo(0, y, .16, .16, 0, 2.7, BIANCO); trave([0, y, 2.6], [1.1, y, 2.6], .06, METALLO); trave([1.1, y, 2.6], [2.3, y, .06], .06, METALLO); } cubo(0, 0, .16, 3.8, 2.5, 2.8, BIANCO);
        rete([1.1, -3.66, 2.6], [1.1, 3.66, 2.6], [2.3, 3.66, 0], [2.3, -3.66, 0]); rete([0, -3.66, 2.6], [0, 3.66, 2.6], [1.1, 3.66, 2.6], [1.1, -3.66, 2.6]); for (const y of [-3.66, 3.66]) rete([0, y, 2.6], [1.1, y, 2.6], [2.3, y, 0], [0, y, 0]);
      },
      retetennis() { for (const y of [-6.3, 6.3]) cubo(0, y, .14, .14, 0, 1.5, METALLO); rete([0, -6.3, .1], [0, 6.3, .1], [0, 6.3, 1.2], [0, -6.3, 1.2]); cubo(0, 0, .06, 6.3, 1.2, 1.42, BIANCO); },
      retevolley() { for (const y of [-5, 5]) cubo(0, y, .13, .13, 0, 2.9, METALLO); rete([0, -5, 1.5], [0, 5, 1.5], [0, 5, 2.6], [0, -5, 2.6]); cubo(0, 0, .06, 5, 2.6, 2.8, GIALLO); cubo(0, 0, .04, 5, 1.42, 1.52, BIANCO); },
      canestro() { cubo(.5, 0, .16, .16, 0, 4, METALLO); trave([.5, 0, 3.9], [-.9, 0, 3.9], .1, METALLO); cubo(-1, 0, .07, 1.1, 3.3, 4.8, BIANCO); cubo(-1.09, 0, .03, .38, 3.5, 4, ROSSO); const A = giro(8, .5, 3.45, -1.6), B = giro(8, .28, 2.6, -1.6); A.forEach((p, i) => { trave(p, A[(i + 1) % 8], .06, ARANCIO); rete(p, A[(i + 1) % 8], B[(i + 1) % 8], B[i]); }); },
      rugby() { for (const y of [-2.8, 2.8]) cubo(0, y, .15, .15, 0, 9, BIANCO); trave([0, -2.8, 3], [0, 2.8, 3], .13, BIANCO); for (const y of [-2.8, 2.8]) cubo(0, y, .3, .3, 0, 1.6, BLU); },
      aereo() {   // punta verso x positivo, lungo circa 38 metri
        const n = 10, anello = ([x, r, z]) => Array.from({length: n}, (_, i) => { const a = i / n * 2 * Math.PI; return [x, Math.cos(a) * r, z + Math.sin(a) * r]; }), tubo = (S, k) => { const A = S.map(anello); for (let i = 1; i < A.length; i++) A[i].forEach((p, j) => { const g = (j + 1) % n; quad(A[i - 1][j], A[i - 1][g], A[i][g], p, k(i, j)); }); };
        tubo([[-19, .3, 5], [-13, 1.5, 4.4], [-8, 2, 4], [11, 2, 4], [15, 1.75, 3.85], [17.6, 1, 3.5], [18.8, .15, 3.3]], (i, j) => i === 5 && (j === 1 || j === 2 || j === 3) ? NERO : BIANCO);
        const ala = (P, z, h, k) => { const A = P.map(([x, y, d = 0]) => [x, y, z + d]), B = P.map(([x, y, d = 0]) => [x, y, z + d + h]); tri(B[0], B[1], B[2], k); tri(B[0], B[2], B[3], k); tri(A[0], A[2], A[1], k); tri(A[0], A[3], A[2], k); A.forEach((p, i) => { const j = (i + 1) % 4; quad(p, A[j], B[j], B[i], k); }); };
        for (const d of [1, -1]) { ala([[5, d * 1.6], [-3.5, d * 17.5, 1.2], [-6, d * 17.5, 1.2], [-3, d * 1.6]], 3, .4, METALLO); ala([[-14, d * .8], [-17, d * 6.5], [-18.6, d * 6.5], [-17.4, d * .8]], 5, .3, METALLO); }
        for (const d of [1, -1]) { const da = A.length; tubo([[3.8, 1, 2], [3.4, 1.2, 2], [-.6, .8, 2]], () => BLU); for (let i = da + 1; i < A.length; i += 7) A[i] += d * 6; cubo(-1, d * 3, .3, .3, 0, 2.6, NERO); }
        const T = [[-13, 5.6], [-17.5, 12], [-19.6, 12], [-18.4, 5]]; for (const y of [.18, -.18]) { const P = T.map(([x, z]) => [x, y, z]); quad(...P, BLU); } T.forEach((p, i) => { const q = T[(i + 1) % 4]; quad([p[0], .18, p[1]], [q[0], .18, q[1]], [q[0], -.18, q[1]], [p[0], -.18, p[1]], BLU); }); cubo(13, 0, .25, .25, 0, 2.6, NERO);
      },
      barca() { const P = z => [[-4, -1.3, z], [2, -1.4, z], [5, 0, z], [2, 1.4, z], [-4, 1.3, z]]; tronco(P(0).map(([x, y, z]) => [x * .85, y * .75, z]), P(1.3), BIANCO, LEGNO); cubo(-1, 0, 1.6, .8, 1.3, 2, BIANCO); cubo(.8, 0, .1, .1, 1.3, 11, METALLO); for (const y of [.05, -.05]) tri([.6, y, 2.6], [-3.6, y, 2.6], [.6, y, 10.6], BIANCO); for (const y of [.05, -.05]) tri([1.1, y, 2.2], [4.7, y, 1.7], [1.1, y, 9], ARANCIO); },
      tenda() { const a = 2, b = 1.7, h = 2.3; quad([-a, -b, 0], [a, -b, 0], [a, 0, h], [-a, 0, h], ARANCIO); quad([a, b, 0], [-a, b, 0], [-a, 0, h], [a, 0, h], ARANCIO); tri([a, -b, 0], [a, b, 0], [a, 0, h], GIALLO); tri([-a, b, 0], [-a, -b, 0], [-a, 0, h], GIALLO); tri([a + .03, -.6, 0], [a + .03, .6, 0], [a + .03, 0, 1.7], NERO); },
      casello() { cubo(0, 3.4, 2.4, .9, 0, .3, METALLO); cubo(0, 3.4, 1.3, .7, .3, 2.8, BIANCO); cubo(0, 3.4, 1.32, .72, 1.3, 2.2, BUIO); cubo(0, 0, 2.6, 4.4, 5, 5.6, BLU, BIANCO); cubo(-1.8, 3.4, .15, .15, 0, 5, METALLO); cubo(1.8, 3.4, .15, .15, 0, 5, METALLO); for (let i = 0; i < 6; i++) cubo(1.7, 2.4 - i * .95, .12, .475, 1.2, 1.5, i % 2 ? ROSSO : BIANCO); },
      ghiaia() { const A = giro(9, 1, 0), B = giro(9, .55, .55, .06, .03); tronco(A, B, GHIAIA); B.forEach((p, i) => tri(p, B[(i + 1) % 9], [.08, .02, 1], GHIAIA)); },
      escavatore() {   // braccio verso x positivo
        for (const y of [-1.2, 1.2]) cubo(0, y, 2, .4, 0, .9, NERO); cubo(-.3, 0, 1.7, 1.4, .9, 2.2, GIALLO); cubo(.4, .7, .8, .6, 2.2, 3.4, GIALLO); cubo(.45, .7, .82, .5, 2.4, 3.2, NERO); trave([1, -.4, 2], [4, -.4, 4.6], .3, GIALLO); trave([4, -.4, 4.6], [6, -.4, 1.8], .24, GIALLO); cubo(5.9, -.4, .6, .75, .6, 1.7, METALLO);
      },
      camion() { for (const x of [-2, -.9, 2]) for (const y of [-1, 1]) cubo(x, y, .45, .2, 0, .9, NERO); cubo(0, 0, 3.1, .9, .7, 1, NERO); cubo(2.2, 0, .8, 1.1, 1, 2.9, ARANCIO); cubo(2.62, 0, .42, .95, 1.9, 2.6, NERO); tronco(q4(-1, 0, 1.7, 1, 1), q4(-1, 0, 2.1, 1.25, 2.4), METALLO, GHIAIA); tronco(q4(-1, 0, 1.9, 1.05, 2.4), q4(-1, 0, .5, .3, 3.2), GHIAIA); },
      nastro() {   // nastro trasportatore che fa un mucchio, e la tramoggia
        trave([-9, 0, 1.2], [6, 0, 8], .45, ARANCIO); for (const [x, h] of [[-3, 3.6], [2, 5.8]]) for (const y of [-.9, .9]) trave([x + y * .3, y, 0], [x, y * .3, h], .16, METALLO); tronco(q4(-9, 0, .8, .8, .9), q4(-9, 0, 1.9, 1.9, 3), METALLO, GHIAIA); cubo(-9, 0, .9, .9, 0, .9, METALLO);
        const A = giro(10, 7, 0, 8, 0), B = giro(10, 3.4, 3.4, 8, .2); tronco(A, B, GHIAIA); B.forEach((p, i) => tri(p, B[(i + 1) % 10], [8, 0, 6.6], GHIAIA));
      },
      bandierina() { cubo(0, 0, .09, .09, 0, 4.6, BIANCO); for (const y of [.03, -.03]) tri([0, y, 4.6], [0, y, 3.1], [2.1, y, 3.85], ROSSO); },
    };
    return ['croce', 'ospedale', 'scivolo', 'altalena', 'pompa', 'porta', 'retetennis', 'retevolley', 'canestro', 'rugby', 'aereo', 'barca', 'tenda', 'casello', 'ghiaia', 'bandierina', 'escavatore', 'camion', 'nastro'].map(k => { A = []; F[k](); return A; });
  }

  // ───────────── acqua: colori e increspature uguali a quelli di fiumi e laghi (acqua.js) ─────────────
  const ACQUA = {light: ['#86d9cc', '#4db8b7', '#2a8a9b', '#f2fffb'], dark: ['#2f8583', '#1f676d', '#123f4c', '#a5dcd5']};
  // immagine che si ripete senza giunte: pendenza delle onde (rg), altezza (b), maglie di luce del fondale (a)
  function increspature() {
    const n = 256, d = new Uint8Array(n * n * 4), h = new Float32Array(n * n), gx = new Float32Array(n * n), gy = new Float32Array(n * n);
    let seme = 7; const caso = () => (seme = (seme * 16807) % 2147483647) / 2147483647, W2 = 2 * Math.PI / n;
    for (let i = 0; i < 46; i++) {
      const r = 3 + 15 * caso() ** 1.4, a = caso() * 2 * Math.PI, kx = Math.round(Math.cos(a) * r), ky = Math.round(Math.sin(a) * r), k = Math.hypot(kx, ky) || 1, A = 1 / k, f = caso() * 7;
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
  const VT = COMUNE + `
  uniform mat4 M; layout(location=0) in vec2 a; layout(location=1) in vec4 m; layout(location=2) in float t; layout(location=3) in float w;
  out vec2 u, q, o; flat out vec2 h; flat out int tipo, k;
  void main(){ u = m.xy; h = o = m.zw; q = a; int c = int(t + .5); tipo = c / 16; k = c % 16; gl_Position = M * vec4(a, quota0(w) + (terr.x > 0. ? .6 : 0.), 1.);
    if (terr.x > 0.) { vec4 v = M * vec4(a + normalize(cam.xy - a) * 9., quota0(w) + 9., 1.); gl_Position.z = v.z / v.w * gl_Position.w; } }`;   // un po' davanti al terreno, che non passa esattamente per queste quote
  const FT = `#version 300 es
  precision highp float; uniform vec3 tinte[17], riva, mezzo, fondo, luce; uniform sampler2D onde; uniform float vicino, tempo, notte; in vec2 u, q, o; flat in vec2 h; flat in int tipo, k; out vec4 col;
  float px;   // metri per punto dello schermo
  // riga larga l dove d = 0; quando è più sottile di un punto si schiarisce invece di sfarfallare
  float riga(float d, float l){ return clamp((l * .5 - abs(d)) / px + .5, 0., 1.) * min(1., l / px); }
  float cornice(vec2 p, vec2 b, float l){ vec2 d = abs(p) - b; return riga(max(d.x, d.y), l); }
  float ogni(float x, float p, float l){ float w = fwidth(x), f = (abs(fract(x / p) - .5)) * p; return mix(clamp((l * .5 - (p * .5 - f)) / w + .5, 0., 1.), l / p, smoothstep(.3, .7, w / p)); }
  // stessa acqua di fiumi e laghi, stile Cartone con la riga chiara a riva: p = posto, n = metri dalla riva
  // qui in piccolo (maglie e fondali ristretti), perché una piscina è larga pochi metri
  vec3 acqua(vec2 p, float n, float S){
    float p0 = fract(tempo / 7.), p1 = fract(tempo / 7. + .5), mix01 = abs(1. - 2. * p0), d = n * S, e = max(px, .06); vec2 m = p * S, f = vec2(1.1, .7);
    vec4 g = texture(onde, m / 230.); float l = g.b - .5, r = d + l * 9. + sin(tempo * .45 + l * 9.) * .7, giorno = notte > .5 ? .45 : 1.;
    vec3 c = mix(riva, mezzo, smoothstep(0., 9., d)); c = mix(c, fondo, .55 * smoothstep(18., 24., r + l * 10.));
    vec2 M = vec2(texture(onde, (m - f * 7. * (p0 - .5)) / 96. + g.rg * .06).a, texture(onde, (m - f * 7. * (p1 - .5)) / 96. + 17.3 / 96. + g.rg * .06).a), k = vec2(1. - mix01, mix01);
    float q = clamp(px * S / 9., .025, .5), largo = .035 + .05 * g.r, dentro = smoothstep(2., 7., d) * (1. - smoothstep(1.2, 4., px * S * .4));
    c *= 1. - .10 * dot(1. - smoothstep(vec2(largo), vec2(largo + .22), M), k.yx) * dentro; c = mix(c, luce, dot(1. - smoothstep(vec2(largo), vec2(largo + q * 1.4), M), k.yx) * dentro * .34 * giorno);
    return mix(c, mix(riva, luce, notte > .5 ? .25 : .6), 1. - smoothstep(.5 - e * .5, .5 + e * .5, n));
  }
  // macchia tonda irregolare: metri dal bordo, positivi dentro
  float macchia(vec2 p, vec2 b, float k){ float a = atan(p.y / b.y, p.x / b.x), r = .82 + .11 * sin(2. * a + k) + .06 * sin(3. * a + k * 1.7); return (r - length(p / b)) * min(b.x, b.y); }
  void main(){
    px = max(length(fwidth(u)) * .7, 1e-4); vec2 p = abs(u); vec3 c; float r = 0., a = 1., L = .45; vec3 bianco = tinte[12];
    if (tipo == 0) c = tinte[k];
    else if (tipo == 1) {   // calcio, 105 x 68 stretto o allargato alla misura del campo
      float s = min(h.x / 56., h.y / 37.); vec2 b = h - 2.5 * max(s, .5), e = vec2(b.x - p.x, p.y); L = .55 * max(s, .55);
      c = mix(tinte[5], tinte[6], step(.5, fract((u.x + h.x) / (h.x * 2.) * 7.)));
      r = max(max(cornice(u, b, L), riga(u.x, L) * step(p.y, b.y)), max(riga(length(u) - 9.15 * s, L), 1. - smoothstep(.5 * s, .5 * s + px, length(u))));
      r = max(r, max(cornice(vec2(e.x, e.y), vec2(16.5, 20.) * s, L) * step(p.x, b.x), cornice(e, vec2(5.5, 9.2) * s, L) * step(p.x, b.x)));
      r = max(r, riga(length(vec2(e.x - 11. * s, u.y)) - 9.15 * s, L) * step(16.5 * s, e.x));
      r = max(r, step(p.y, 3.7 * s) * step(b.x, p.x) * step(p.x, b.x + 1.6 * s) * .9);
    } else if (tipo == 2) {
      float s = min(h.x / 17.5, h.y / 8.5); vec2 v = u / s; p = abs(v); px /= s; L = .22; vec2 b = vec2(11.885, 5.485);
      c = max(p.x - b.x, p.y - b.y) < 0. ? tinte[7] : tinte[7] * .86;
      float in1 = step(p.x, b.x), in2 = step(p.y, b.y);
      r = max(max(cornice(v, b, L), riga(p.y - 4.115, L) * in1), max(riga(p.x - 6.4, L) * step(p.y, 4.115), riga(v.y, L) * step(p.x, 6.4)));
      float rete = riga(v.x, .3) * step(p.y, 6.3); c = mix(c, vec3(.12, .13, .16), rete); r *= 1. - rete;
    } else if (tipo == 3) {
      vec2 s = h / vec2(15., 8.4), v = u / s; p = abs(v); px /= min(s.x, s.y); L = .2; vec2 e = vec2(14. - p.x, p.y); float in1 = step(p.x, 14.);
      c = max(p.x - 14., p.y - 7.5) < 0. ? tinte[8] : tinte[8] * .85; if (e.x < 5.8 && e.y < 2.45 && in1 > 0.) c = tinte[7];
      r = max(max(cornice(v, vec2(14., 7.5), L), riga(v.x, L) * step(p.y, 7.5)), max(riga(length(v) - 1.8, L), cornice(e, vec2(5.8, 2.45), L) * in1));
      r = max(r, max(riga(length(vec2(e.x - 1.6, v.y)) - 6.6, L) * in1, riga(length(vec2(e.x - 5.8, v.y)) - 1.8, L) * step(5.8, e.x)));
    } else if (tipo == 4) {
      vec2 s = h / vec2(10.5, 6.), v = u / s; p = abs(v); px /= min(s.x, s.y); L = .18; bool d = max(p.x - 9., p.y - 4.5) < 0.; c = d ? tinte[2] : tinte[8];
      r = max(cornice(v, vec2(9., 4.5), L), max(riga(v.x, .25), riga(p.x - 3., L)) * step(p.y, 4.5));
    } else if (tipo == 9) { c = tinte[5]; r = cornice(u, h - 1.2, .4) * .7; }
    else if (tipo == 5) {   // un posto auto: asfalto, righe ai lati e in fondo
      c = tinte[9]; r = max(riga(p.y - h.y, .42), riga(u.x - h.x, .3)) * .95; a = .92;
    } else if (tipo == 6) {   // massicciata, traversine, due rotaie
      c = tinte[10]; float t = ogni(u.x, 2.4, .95) * step(p.y, 1.65); c = mix(c, tinte[11], t); float f = riga(p.y - .95, .28); c = mix(c, vec3(.80, .81, .84) * mix(1., .75, step(tinte[12].r, .9)), f); a = smoothstep(h.y, h.y - .5 - px, p.y);
    } else if (tipo == 7) {
      c = tinte[9]; r = max(riga(p.y - h.y + 2., 1.1), riga(u.y, 1.3) * step(.42, fract(u.x / 50.)));
    } else if (tipo == 10) { c = tinte[9]; r = smoothstep(.5 - px * .3, .5 + px * .3, abs(fract(u.y / 4.75) - .5) * 2.) * step(1.2, p.y);
    } else if (tipo == 11) {   // piscina: bordo chiaro, acqua, corsie se è grande
      vec2 b = h - .8; float n = min(b.x - p.x, b.y - p.y); c = mix(bianco * .92, acqua(u, n, 4.), clamp(n / px + .5, 0., 1.)); if (n > 0. && h.x > 10. && h.y > 4.) r = riga((abs(fract(u.y / 2.5) - .5)) * 2.5, .22) * step(p.x, b.x - 1.) * .75;
    } else if (tipo == 12) {   // cimitero: prato e muretto chiaro attorno
      px = max(fwidth(u.x), 1e-4); a = clamp(u.x / px + .5, 0., 1.); c = mix(tinte[0], tinte[0] * .8, 1. - smoothstep(1.8, 5.5, u.x)); r = (1. - smoothstep(1.8 - px * .5, 1.8 + px * .5, u.x)) * .85;
    } else if (tipo == 13) {   // cava: gradoni sempre più scuri verso il fondo, con la scarpata in ombra e il ciglio in luce
      px = max(fwidth(u.x), 1e-4); a = clamp(u.x / px + .5, 0., 1.); float d = u.x + 3. * sin(o.x * .045 + 1.3 * sin(o.y * .031)) + 2.4 * sin(o.y * .06 + 2.), g = d / 13., liv = clamp(floor(g), 0., 4.), x = (g - liv) * 13.;
      c = tinte[4] * (1.05 - .085 * liv); float su = smoothstep(0., px, x), giu = 1. - smoothstep(3.2, 3.2 + px + .4, x); if (g < 5. && g > 1.) { c *= 1. - .30 * su * giu; c = mix(c, tinte[4] * 1.18, (1. - smoothstep(.0, 1.1 + px, abs(x - 12.6))) * .6 * step(g, 4.9)); }
      c *= 1. + .035 * sin(o.x * .7 + 2. * sin(o.y * .11)) * (1. - smoothstep(1., 3., px));
    } else if (tipo == 14) {   // fairway curvo, a strisce di tosatura, e la piazzola di partenza
      float g = k % 2 == 1 ? 1. : -1., y = u.y - g * 7. * cos(u.x / h.x * 1.571), w = 11. + 2.5 * sin(u.x * .05 + float(k)), x = h.x - 6. - p.x, n = min(w - abs(y), x), t = min(x, w - abs(y)); if (x < w && abs(y) > 0.) n = w - length(vec2(max(0., w - x), y));
      c = mix(tinte[16], tinte[16] * 1.07, step(.5, fract((u.x + y * .6) / 14.))); a = clamp(n / px + .5, 0., 1.);
      vec2 b = abs(vec2(u.x + h.x - 9., y)) - vec2(4., 2.6); if (max(b.x, b.y) < 0.) c = tinte[15];
    } else if (tipo == 15) {   // green: corona più scura, erba rasata a scacchi leggeri
      float n = macchia(u, h, float(k)); a = clamp(n / px + .5, 0., 1.); c = tinte[15] * (step(.5, fract(u.x / 5.)) == step(.5, fract(u.y / 5.)) ? 1. : 1.045); c = mix(tinte[16] * .9, c, smoothstep(1.5 - px * .5, 1.5 + px * .5, n));
      c = mix(c, vec3(.07, .09, .08), 1. - smoothstep(.55, .55 + px, length(u - vec2(3., 0.))));
    } else if (tipo == 16) {   // buca di sabbia: ciglio d'erba in ombra, sabbia rastrellata
      float n = macchia(u, h, float(k)), l = macchia(u - vec2(.5, .7), h, float(k)); a = clamp(n / px + .5, 0., 1.); c = tinte[14] * (1. + .03 * sin(length(u) * 5.) * (1. - smoothstep(.2, .7, px))); c = mix(c, tinte[14] * .72, 1. - smoothstep(.7, 1.3 + px, l)); c = mix(tinte[16] * .78, c, smoothstep(.45 - px * .5, .45 + px * .5, n));
    } else if (tipo == 17) { float n = macchia(u, h, float(k)); a = clamp(n / px + .5, 0., 1.); c = acqua(u, n, 1.7);
    } else { c = tinte[9] * 1.08; r = 0.; c = mix(c, tinte[13], riga(u.y, .7)); }
    float v = vicino * (1. - smoothstep(1150., 1420., length(q))); col = vec4(mix(c, bianco, clamp(r, 0., 1.)), 1.) * a * v;
  }`;
  const VS = COMUNE + `
  uniform mat4 M; uniform vec2 io; uniform vec3 tinte[16]; uniform float notte, ritira, scala;
  layout(location=0) in vec3 p; layout(location=1) in vec4 n; layout(location=2) in vec4 q; layout(location=3) in vec4 w;   // q: x, y, z, larghezza; w: profondità, altezza, giro, quota
  out vec4 C;
  void main(){
    float b = quota0(w.w), k = bordo(q.xy) * smoothstep(9., 16., distance(q.xy, io)), cs = cos(w.z), sn = sin(w.z); mat2 R = mat2(cs, sn, -sn, cs);
    // come gli alberi: quello che coprirebbe il percorso si abbassa
    float alto = q.z * bordo(q.xy) + ritira * w.y * scala; vec2 v = dietro(vec3(q.xy, b + alto), b) - q.xy; for (int i = 0; i <= 4; i++) { vec2 x = q.xy + v * float(i) / 4.; k = min(k, smoothstep(1., 6., via(x))); }
    vec3 P = vec3(q.xy + R * (p.xy * vec2(q.w, w.x)) * scala * min(1., k * 3.), b + q.z * bordo(q.xy) + p.z * w.y * scala * k), N = vec3(R * n.xy, n.z); int c = int(n.w + .5);
    float luce = notte > .5 && c == ${BUIO} ? 1. : .68 + .2 * max(0., dot(N.xy, vec2(-.57, -.82))) + .3 * max(0., N.z);
    float a = c == ${RETE} ? .38 : 1.; C = vec4(tinte[c] * (c == ${RETE} ? 1. : luce) * a, a); gl_Position = k < .02 ? vec4(2., 2., 2., 1.) : M * vec4(P, 1.);
  }`;
  const FS = `#version 300 es
  precision highp float; in vec4 C; out vec4 col; void main(){ col = C; }`;

  let gl = null, G = null, caricato = null, quote = null;
  const attr = (i, n, passo, da, ist) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, passo, da); if (ist) gl.vertexAttribDivisor(i, 1); };
  function libera() { if (!G) return; for (const b of G.buf) gl.deleteBuffer(b); for (const v of G.vao) gl.deleteVertexArray(v); gl.deleteTexture(G.onde); gl.deleteProgram(G.pt.p); gl.deleteProgram(G.ps.p); G = null; caricato = null; }
  return {
    libera,
    prepara(g, programma) {
      libera(); gl = g; const buf = [], vao = [], B = () => { const b = gl.createBuffer(); buf.push(b); return b; }, A = () => { const a = gl.createVertexArray(); vao.push(a); return a; };
      G = {buf, vao, onde: gl.createTexture(), pt: programma(VT, FT), ps: programma(VS, FS), v: A(), bv: B(), bi: B(), bq: B(), M: [], n: 0};
      gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER, null); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, G.onde); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 256, 256, 0, gl.RGBA, gl.UNSIGNED_BYTE, increspature()); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.activeTexture(gl.TEXTURE0);
      gl.bindVertexArray(G.v); gl.bindBuffer(gl.ARRAY_BUFFER, G.bv); attr(0, 2, 28, 0); attr(1, 4, 28, 8); attr(2, 1, 28, 24); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, G.bi); gl.bindBuffer(gl.ARRAY_BUFFER, G.bq); attr(3, 1, 4, 0);
      for (const m of modelli()) { const o = {v: A(), n: m.length / 7, q: 0, b: null, alto: m.reduce((a, v, i) => i % 7 === 2 ? Math.max(a, v) : a, 0)}; gl.bindVertexArray(o.v); gl.bindBuffer(gl.ARRAY_BUFFER, B()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(m), gl.STATIC_DRAW); attr(0, 3, 28, 0); attr(1, 4, 28, 12); o.b = B(); gl.bindBuffer(gl.ARRAY_BUFFER, o.b); attr(2, 4, 32, 0, true); attr(3, 4, 32, 16, true); G.M.push(o); }
      gl.bindVertexArray(null);
    },
    // carica i dati nuovi e, coi rilievi accesi, la quota del terreno sotto ogni punto. n cambia quando le quote cambiano
    quote(D, n, quota) {
      if (!G) return; const d = D.luoghi, nuovo = caricato !== D; if (!nuovo && quote === n) return; quote = n;
      gl.bindVertexArray(G.v);
      if (nuovo) { gl.bindBuffer(gl.ARRAY_BUFFER, G.bv); gl.bufferData(gl.ARRAY_BUFFER, d.V, gl.STATIC_DRAW); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, d.I, gl.STATIC_DRAW); G.n = d.I.length; caricato = D; }
      const q = new Float32Array(d.V.length / 7); if (quota) for (let i = 0; i < q.length; i++) q[i] = quota(d.V[i * 7], d.V[i * 7 + 1]);
      gl.bindBuffer(gl.ARRAY_BUFFER, G.bq); gl.bufferData(gl.ARRAY_BUFFER, q, gl.STATIC_DRAW); gl.bindVertexArray(null);
      d.M.forEach((m, i) => { const n = m.length / 7, v = new Float32Array(n * 8); for (let j = 0; j < n; j++) { v.set(m.subarray(j * 7, j * 7 + 7), j * 8); v[j * 8 + 7] = quota ? quota(m[j * 7], m[j * 7 + 1]) : 0; } gl.bindBuffer(gl.ARRAY_BUFFER, G.M[i].b); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW); G.M[i].q = n; });
    },
    terra(D, usa, scuro, z) {   // righe a terra, sotto ombre e case
      if (!G || !G.n) return; const U = usa(G.pt, G.v);
      gl.uniform3fv(U['tinte[0]'], lista(TERRA, scuro)); ['riva', 'mezzo', 'fondo', 'luce'].forEach((k, i) => gl.uniform3f(U[k], ...rgb(ACQUA[scuro ? 'dark' : 'light'][i]))); gl.uniform1f(U.tempo, performance.now() / 1000 % 5040); gl.uniform1f(U.notte, +scuro); gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, G.onde); gl.uniform1i(U.onde, 5);
      gl.uniform1f(U.vicino, Math.min(1, Math.max(0, (z - 14.2) / .6))); gl.drawElements(gl.TRIANGLES, G.n, gl.UNSIGNED_INT, 0);
    },
    solidi(usa, scuro, io, z) {   // le croci crescono quando la mappa si allontana, così si riconoscono sempre
      if (!G) return;
      for (const o of G.M) { if (!o.q) continue; const U = usa(G.ps, o.v); gl.uniform3fv(U['tinte[0]'], lista(SOLIDI, scuro)); gl.uniform1f(U.notte, +scuro); gl.uniform2f(U.io, ...io); gl.uniform1f(U.ritira, o.alto); gl.uniform1f(U.scala, o === G.M[0] ? Math.min(1.75, Math.max(.8, 2 ** ((17 - z) * .8))) : 1); gl.drawArraysInstanced(gl.TRIANGLES, 0, o.n, o.q); }
    },
  };
}
