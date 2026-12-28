// Luoghi speciali nello stile 3D: disegna quello che luoghi-dati.js ha deciso. Usato da citta3d.js con creaLuoghi(COMUNE).
// - A terra: righe dei campi sportivi, posti auto, traversine, piste. Le righe si calcolano nello shader, in metri veri.
// - In piedi: pochi modelli semplici (croce, campanile, torre...) ripetuti tante volte.
/* exported creaLuoghi */
function creaLuoghi(COMUNE) {
  // colori: di giorno e di notte
  const TERRA = {   // cimitero, atletica, giochi, piazzale, pietra, erba, erba chiara, terra rossa, cemento blu, asfalto, massicciata, traversina, righe, giallo
    light: ['#8fa88c', '#b5705c', '#cfae7c', '#85858f', '#a09a90', '#5f9a6a', '#6ba675', '#bd6f51', '#5f86ad', '#777883', '#8b857f', '#5c4a40', '#ffffff', '#f2c94c'],
    dark: ['#2f4a42', '#6b413a', '#6a5940', '#454650', '#4b4a50', '#27523f', '#2c5b46', '#70402f', '#33506f', '#33343d', '#45434a', '#24211f', '#c9ccd6', '#b8963a'],
  };
  const SOLIDI = {  // marmo, intonaco, tetto, buio, blu, bianco, pietra, rosso, giallo, metallo, verde
    light: ['#f7f5f0', '#ead9bd', '#b9654a', '#4a4550', '#2f6fd0', '#ffffff', '#b5aa99', '#d8453c', '#f0b93a', '#8d929c', '#3f9a6b'],
    dark: ['#c3c5cf', '#8f8474', '#7a4538', '#ffcf7a', '#2c62bd', '#e8ecf5', '#77705f', '#b23d38', '#c79a35', '#6a6f7b', '#2f7d58'],
  };
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), lista = (o, sc) => o[sc ? 'dark' : 'light'].flatMap(rgb);

  // ───────────── modelli: x, y, z, normale, colore. Misure in metri, o da 0 a 1 dove si allungano ─────────────
  const [MARMO, INTONACO, TETTO, BUIO, BLU, BIANCO, PIETRA, ROSSO, GIALLO, METALLO, VERDE] = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  function modelli() {
    let A = [];
    const tri = (a, b, c, k) => { const u = b.map((v, i) => v - a[i]), w = c.map((v, i) => v - a[i]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...n) || 1; for (const p of [a, b, c]) A.push(...p, n[0] / l, n[1] / l, n[2] / l, k); };
    const quad = (a, b, c, d, k) => { tri(a, b, c, k); tri(a, c, d, k); };
    // solido fra due basi con gli stessi lati (in senso antiorario)
    const tronco = (P, Q, k, su = k) => { P.forEach((p, i) => { const j = (i + 1) % P.length; quad(p, P[j], Q[j], Q[i], k); }); for (let i = 1; i + 1 < Q.length; i++) tri(Q[0], Q[i], Q[i + 1], su); };
    const q4 = (x, y, a, b, z) => [[x - a, y - b, z], [x + a, y - b, z], [x + a, y + b, z], [x - a, y + b, z]], giro = (n, r, z, x = 0, y = 0) => Array.from({length: n}, (_, i) => [x + Math.cos((i + .5) / n * 2 * Math.PI) * r, y + Math.sin((i + .5) / n * 2 * Math.PI) * r, z]);
    const cubo = (x, y, a, b, z0, z1, k, su) => tronco(q4(x, y, a, b, z0), q4(x, y, a, b, z1), k, su);
    const trave = (p, q, r, k) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = -(q[1] - p[1]) / d * r, ny = (q[0] - p[0]) / d * r, s = (a, z) => [[a[0] - nx, a[1] - ny, z - r], [a[0] + nx, a[1] + ny, z - r], [a[0] + nx, a[1] + ny, z + r], [a[0] - nx, a[1] - ny, z + r]], P = s(p, p[2]), Q = s(q, q[2]); for (let i = 0; i < 4; i++) quad(P[i], P[(i + 1) % 4], Q[(i + 1) % 4], Q[i], k); };
    const F = {
      croce() { cubo(0, 0, .75, .5, 0, .35, MARMO); cubo(0, 0, .24, .2, .35, 3, MARMO); cubo(-.62, 0, .38, .2, 1.75, 2.2, MARMO); cubo(.62, 0, .38, .2, 1.75, 2.2, MARMO); },
      campanile() {   // larghezza 1 (mezzo lato .5), altezza 1
        cubo(0, 0, .5, .5, 0, .58, INTONACO); cubo(0, 0, .58, .58, .58, .605, MARMO); cubo(0, 0, .47, .47, .605, .77, INTONACO);
        for (const [x, y] of [[0, -.475], [0, .475], [-.475, 0], [.475, 0]]) cubo(x, y, x ? .01 : .2, x ? .2 : .01, .63, .75, BUIO);
        cubo(0, 0, .58, .58, .77, .79, MARMO); tronco(q4(0, 0, .52, .52, .79), q4(0, 0, .02, .02, .95), TETTO); cubo(0, 0, .045, .045, .94, 1, GIALLO); cubo(0, 0, .15, .045, .968, .98, GIALLO);
      },
      ospedale() {   // targa blu con la croce bianca, stesa sul tetto; larghezza 1 (mezzo lato)
        cubo(0, 0, 1, 1, 0, .8, BIANCO); cubo(0, 0, .9, .9, .8, 1, BLU); cubo(0, 0, .22, .66, 1, 1.7, BIANCO); cubo(-.44, 0, .22, .22, 1, 1.7, BIANCO); cubo(.44, 0, .22, .22, 1, 1.7, BIANCO);
      },
      torre() { tronco(giro(10, 1.08, 0), giro(10, 1, .82), PIETRA); tronco(giro(10, 1, .82), giro(10, 1.22, .87), PIETRA); tronco(giro(10, 1.22, .87), giro(10, 1.22, .92), PIETRA); for (let i = 0; i < 6; i++) { const a = i / 6 * 2 * Math.PI; cubo(Math.cos(a) * 1.02, Math.sin(a) * 1.02, .22, .22, .92, 1, PIETRA); } },
      merlo() { cubo(0, 0, .95, .5, 0, 2.4, PIETRA); },
      scivolo() {
        for (const [x, y] of [[-1.9, -.7], [-1.9, .7], [-.5, -.7], [-.5, .7]]) cubo(x, y, .12, .12, 0, 3.9, METALLO);
        cubo(-1.2, 0, .85, .85, 1.95, 2.15, GIALLO); tronco(q4(-1.2, 0, 1, 1, 3.7), q4(-1.2, 0, .05, .05, 4.9), ROSSO);
        quad([-.4, -.55, 2.1], [2.9, -.55, .3], [2.9, .55, .3], [-.4, .55, 2.1], BLU); for (const y of [-.6, .6]) trave([-.4, y, 2.25], [2.9, y, .45], .14, BLU); quad([2.9, -.55, .3], [3.8, -.55, .3], [3.8, .55, .3], [2.9, .55, .3], BLU);
        for (let i = 1; i < 5; i++) cubo(-2.1, 0, .06, .6, i * .4, i * .4 + .12, METALLO);
      },
      altalena() { for (const x of [-2.4, 2.4]) for (const y of [-1.1, 1.1]) trave([x, y, 0], [x, 0, 3.4], .12, ROSSO); trave([-2.5, 0, 3.4], [2.5, 0, 3.4], .14, ROSSO); for (const x of [-1, 1]) { for (const d of [-.35, .35]) cubo(x + d, 0, .04, .04, .8, 3.4, METALLO); cubo(x, 0, .5, .25, .65, .8, GIALLO); } },
      pensilina() { for (const x of [-.6, .6]) cubo(x, 0, .035, .06, 0, 5, METALLO); cubo(0, 0, 1, 1, 5, 5.5, ROSSO, BIANCO); cubo(0, 0, 1.01, 1.02, 5.5, 6, BIANCO); cubo(0, 0, .93, .88, 6, 6.05, ROSSO); },
      pompa() { cubo(0, 0, .9, 1.5, 0, .2, BIANCO); for (const y of [-.8, .8]) { cubo(0, y, .4, .35, .2, 1.9, ROSSO, BIANCO); cubo(0, y, .42, .22, 1.2, 1.65, BUIO); } },
      insegna() { cubo(0, 0, .16, .16, 0, 5, METALLO); cubo(0, 0, 1.3, .3, 4.6, 8.2, ROSSO, BIANCO); // sagoma di una pompa, bianca, sulle due facce
        for (const y of [-.32, .32]) { cubo(-.15, y, .5, .03, 5.2, 7.6, BIANCO); cubo(-.15, y * 1.12, .32, .02, 6.6, 7.2, ROSSO); cubo(.55, y, .1, .03, 5.4, 7, BIANCO); } },
    };
    return ['croce', 'campanile', 'ospedale', 'torre', 'merlo', 'scivolo', 'altalena', 'pensilina', 'pompa', 'insegna'].map(k => { A = []; F[k](); return A; });
  }

  // ───────────── shader ─────────────
  const VT = COMUNE + `
  uniform mat4 M; layout(location=0) in vec2 a; layout(location=1) in vec4 m; layout(location=2) in float t;
  out vec2 u, q; flat out vec2 h; flat out int tipo, k;
  void main(){ u = m.xy; h = m.zw; q = a; int c = int(t + .5); tipo = c / 16; k = c % 16; gl_Position = M * vec4(a, 0., 1.); }`;
  const FT = `#version 300 es
  precision highp float; uniform vec3 tinte[14]; uniform float vicino; in vec2 u, q; flat in vec2 h; flat in int tipo, k; out vec4 col;
  float px;   // metri per punto dello schermo
  // riga larga l dove d = 0; quando è più sottile di un punto si schiarisce invece di sfarfallare
  float riga(float d, float l){ return clamp((l * .5 - abs(d)) / px + .5, 0., 1.) * min(1., l / px); }
  float cornice(vec2 p, vec2 b, float l){ vec2 d = abs(p) - b; return riga(max(d.x, d.y), l); }
  float ogni(float x, float p, float l){ float w = fwidth(x), f = (abs(fract(x / p) - .5)) * p; return mix(clamp((l * .5 - (p * .5 - f)) / w + .5, 0., 1.), l / p, smoothstep(.3, .7, w / p)); }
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
    } else { c = tinte[9] * 1.08; r = 0.; c = mix(c, tinte[13], riga(u.y, .7)); }
    float v = vicino * (1. - smoothstep(1150., 1420., length(q))); col = vec4(mix(c, bianco, clamp(r, 0., 1.)), 1.) * a * v;
  }`;
  const VS = COMUNE + `
  uniform mat4 M; uniform vec2 io; uniform vec3 tinte[11]; uniform float notte, ritira;
  layout(location=0) in vec3 p; layout(location=1) in vec4 n; layout(location=2) in vec4 q; layout(location=3) in vec4 w;   // q: x, y, z, larghezza; w: profondità, altezza, giro, quota
  out vec4 C;
  void main(){
    float b = quota0(w.w), k = bordo(q.xy) * smoothstep(9., 16., distance(q.xy, io)), cs = cos(w.z), sn = sin(w.z); mat2 R = mat2(cs, sn, -sn, cs);
    // come gli alberi: quello che coprirebbe il percorso si abbassa
    float alto = q.z * bordo(q.xy) + ritira * w.y; vec2 v = dietro(vec3(q.xy, b + alto), b) - q.xy; for (int i = 0; i <= 4; i++) { vec2 x = q.xy + v * float(i) / 4.; k = min(k, smoothstep(1., 6., via(x))); }
    vec3 P = vec3(q.xy + R * (p.xy * vec2(q.w, w.x)) * min(1., k * 3.), b + q.z * bordo(q.xy) + p.z * w.y * k), N = vec3(R * n.xy, n.z); int c = int(n.w + .5);
    float luce = notte > .5 && c == ${BUIO} ? 1. : .68 + .2 * max(0., dot(N.xy, vec2(-.57, -.82))) + .3 * max(0., N.z);
    C = vec4(tinte[c] * luce, 1.); gl_Position = k < .02 ? vec4(2., 2., 2., 1.) : M * vec4(P, 1.);
  }`;
  const FS = `#version 300 es
  precision highp float; in vec4 C; out vec4 col; void main(){ col = C; }`;

  let gl = null, G = null, caricato = null, quote = null;
  const attr = (i, n, passo, da, ist) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, passo, da); if (ist) gl.vertexAttribDivisor(i, 1); };
  function libera() { if (!G) return; for (const b of G.buf) gl.deleteBuffer(b); for (const v of G.vao) gl.deleteVertexArray(v); gl.deleteProgram(G.pt.p); gl.deleteProgram(G.ps.p); G = null; caricato = null; }
  return {
    libera,
    prepara(g, programma) {
      libera(); gl = g; const buf = [], vao = [], B = () => { const b = gl.createBuffer(); buf.push(b); return b; }, A = () => { const a = gl.createVertexArray(); vao.push(a); return a; };
      G = {buf, vao, pt: programma(VT, FT), ps: programma(VS, FS), v: A(), bv: B(), bi: B(), M: []};
      gl.bindVertexArray(G.v); gl.bindBuffer(gl.ARRAY_BUFFER, G.bv); attr(0, 2, 28, 0); attr(1, 4, 28, 8); attr(2, 1, 28, 24); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, G.bi);
      for (const m of modelli()) { const o = {v: A(), n: m.length / 7, q: 0, b: null}; gl.bindVertexArray(o.v); gl.bindBuffer(gl.ARRAY_BUFFER, B()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(m), gl.STATIC_DRAW); attr(0, 3, 28, 0); attr(1, 4, 28, 12); o.b = B(); gl.bindBuffer(gl.ARRAY_BUFFER, o.b); attr(2, 4, 32, 0, true); attr(3, 4, 32, 16, true); G.M.push(o); }
      gl.bindVertexArray(null);
    },
    // righe a terra, sotto ombre e case. Coi rilievi accesi resterebbero piatte sotto le colline: per ora solo in pianura
    terra(D, usa, scuro, z, rilievi) {
      const d = D.luoghi; if (!G || !d.I.length) return;
      if (caricato !== D) { gl.bindVertexArray(G.v); gl.bindBuffer(gl.ARRAY_BUFFER, G.bv); gl.bufferData(gl.ARRAY_BUFFER, d.V, gl.STATIC_DRAW); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, d.I, gl.STATIC_DRAW); caricato = D; quote = null; }
      if (rilievi) return;
      const U = usa(G.pt, G.v); gl.uniform3fv(U['tinte[0]'], lista(TERRA, scuro)); gl.uniform1f(U.vicino, Math.min(1, Math.max(0, (z - 14.2) / .6))); gl.drawElements(gl.TRIANGLES, d.I.length, gl.UNSIGNED_INT, 0);
    },
    solidi(D, usa, scuro, io, quota) {
      if (!G) return; const chiave = D.n + '/' + !!quota + '/' + (quota ? D.basi[0] + D.basi[1] : 0);
      if (quote !== chiave) { quote = chiave; D.luoghi.M.forEach((m, i) => { const n = m.length / 7, v = new Float32Array(n * 8); for (let j = 0; j < n; j++) { v.set(m.subarray(j * 7, j * 7 + 7), j * 8); v[j * 8 + 7] = quota ? quota(m[j * 7], m[j * 7 + 1]) : 0; } gl.bindBuffer(gl.ARRAY_BUFFER, G.M[i].b); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW); G.M[i].q = n; }); }
      G.M.forEach((o, i) => { if (!o.q) return; const U = usa(G.ps, o.v); gl.uniform3fv(U['tinte[0]'], lista(SOLIDI, scuro)); gl.uniform1f(U.notte, +scuro); gl.uniform2f(U.io, ...io); gl.uniform1f(U.ritira, [3, 1, 1, 1, 1, 4.5, 3.4, 5.5, 2, 8][i]); gl.drawArraysInstanced(gl.TRIANGLES, 0, o.n, o.q); });
    },
  };
}
