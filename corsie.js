// Guida da vicino con le corsie (opzione sperimentale nelle Impostazioni). Usato da index.html con creaCorsie(app).
// In guida, con la mappa inclinata, disegna l'asfalto con il numero vero di corsie e la segnaletica orizzontale, il percorso
// e l'auto nella corsia giusta. Le figure le prepara il worker corsie-dati.js per ~1,3 km attorno; più in là restano le strade
// della mappa, tinte d'asfalto. Qui lo shader disegna le righe in metri veri, sempre nitide:
// - larghezze e tratteggi del Regolamento del Codice della strada (artt. 138-150);
// - da lontano una riga di 12 cm sarebbe più sottile di un puntino: resta larga almeno un puntino, e la strada si allarga (allarga()).
/* exported creaCorsie */
function creaCorsie(app) {
  const COLORI = {   // asfalto, cordolo, righe, percorso, bordo del percorso
    giorno: ['#5a5c66', '#c8c6cd', '#ffffff', '#2f7dff', '#0b3fae'], notte: ['#1d1e26', '#5a5b69', '#cfd2dc', '#2f7dff', '#0a2f85']};
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
  let map = null, D = null, G = null, gl = null, pronto = null, traffico = null;
  const allarga = z => Math.max(1, Math.min(2.5, 2 ** ((18.4 - z) * .45)));

  const TESTA = `#version 300 es
  precision highp float; precision highp int; uniform mat4 M; uniform float K;\n`;
  const VS = TESTA + `layout(location=0) in vec2 base; layout(location=1) in vec2 off; layout(location=2) in vec2 fuori; layout(location=3) in vec4 q; layout(location=4) in float cont;
  uniform float cordolo; out float u, s, k, c; flat out int id;
  void main(){ k = min(K, q.w); u = q.x; s = q.y; id = int(q.z + (q.z < 0. ? -.5 : .5)); c = cont; gl_Position = M * vec4(base + off * k + fuori * cordolo * max(1., k * .8), 0., 1.); }`;
  const FA = TESTA + `uniform vec3 col; out vec4 o; void main(){ o = vec4(col, 1.); }`;
  const FR = TESTA + `in float u, s, k, c; flat in int id; out vec4 o;
  uniform highp sampler2D tab; uniform sampler2D segni; uniform vec3 col, isola; uniform float pm, passo;   // pm = punti per metro al centro dello schermo
  vec4 T(int i){ return texelFetch(tab, ivec2(i, id), 0); }
  float bit(float a, float b){ return mod(floor(a / b), 2.); }
  float pu, ps;
  float riga(float x, float w){ float h = max(w * .5 * sqrt(k), .62 * pu); return clamp((h - abs(u - x)) / pu + .5, 0., 1.); }
  float tratti(float pieno, float vuoto){ float P = (pieno + vuoto) * passo, h = pieno * passo * .5, d = abs(mod(s, P) - P * .5); return mix(clamp((h - d) / ps + .5, 0., 1.), pieno / (pieno + vuoto), smoothstep(.35, .6, ps / P)); }
  float fra(float a, float b, float x, float p){ return clamp((x - a) / p + .5, 0., 1.) * clamp((b - x) / p + .5, 0., 1.); }
  void main(){
    if (id < 0) discard;
    pu = max(fwidth(u), 1e-4); ps = max(fwidth(s), 1e-4);
    vec4 a = T(0), b = T(1), A = T(2), B = T(3), F = T(4), X = T(5), Y = T(6), H = T(10);
    int nf = int(a.x + .5), nb = int(a.y + .5), n = nf + nb; float lw = a.z, fl = a.w, L = b.z;
    if (bit(fl, 4.) > .5) discard;
    float bordi = bit(fl, 1.), righe = bit(fl, 2.), locale = bit(fl, 64.), grande = bit(fl, 32.);
    float racA = mod(Y.z, 100.), racB = mod(Y.w, 100.), incA = step(99., Y.z), incB = step(99., Y.w);
    float sA = A.y * k, sB = L - B.y * k;                                           // fin dove arriva l'incrocio
    float fA = sA + (.3 + racA * .5) * k * incA, fB = sB - (.3 + racB * .5) * k * incB;   // dove ci si ferma

    // strisce pedonali, e linee d'arresto che si spostano di conseguenza
    float hz = (locale > .5 ? 1.35 : 2.) * k, ped = 0., via = 0., rif = 0.; int nz = int(X.z + .5);
    float pB = fB, pA = fA; if (F.z > .5 && F.z < 1.5 && F.w > 0.) pB = min(pB, L - F.w); if (F.x > .5 && F.x < 1.5 && F.y > 0.) pA = max(pA, F.y);
    float mezzo = -float(n) * lw * .5 + float(nb) * lw, sx = -float(n) * lw * .5 - b.x * .4, dx = float(n) * lw * .5 + min(b.y, .5) * .6;
    for (int i = 0; i < nz; i++) {
      vec4 q = T(7 + i / 2); vec2 z = i % 2 == 0 ? q.xy : q.zw;
      float lA = fA + hz + (F.x > 1.5 ? 1. + (F.x < 2.5 ? 5. : 1.5) * min(k, 1.4) : .4), lB = fB - hz - (F.z > 1.5 ? 1. + (F.z < 2.5 ? 5. : 1.5) * min(k, 1.4) : .4);
      float zs = lA > lB ? (fA + fB) * .5 : clamp(z.x, lA, lB);
      if (F.z > .5 && F.z < 1.5 && zs > pB - 14. * k && zs < pB + 6. * k) pB = zs - hz - 1. * k;
      if (F.x > .5 && F.x < 1.5 && zs < pA + 14. * k && zs > pA - 6. * k) pA = zs + hz + 1. * k;
      float P = max(1., 4.2 / (pm * k)), f = abs(mod(u - (sx + dx) * .5, P) - P * .5);
      float st = mix(clamp((P * .25 - f) / pu + .5, 0., 1.), .5, smoothstep(.3, .55, pu / P));
      ped = max(ped, st * fra(zs - hz, zs + hz, s, ps) * fra(sx, dx, u, pu)); via = max(via, fra(zs - hz - .5 * k, zs + hz + .5 * k, s, ps));
      if (bit(z.y, 2.) > .5 && nb > 0) { vec2 d = abs(vec2(u - mezzo, (s - zs) / k)) - vec2(locale > .5 ? 0. : .35, hz / k + .9); rif = max(rif, clamp(-(length(max(d, 0.)) + min(max(d.x, d.y), 0.) - (locale > .5 ? .3 : .45)) / pu + .5, 0., 1.)); }
    }

    // righe lungo la strada
    float ta = clamp(s / 26., 0., 1.), tb = clamp((L - s) / 26., 0., 1.), tot = 0., w[12];
    for (int i = 0; i < n; i++) { w[i] = lw * (bit(X.x, exp2(float(i))) > .5 ? ta : 1.) * (bit(X.y, exp2(float(i))) > .5 ? tb : 1.) * mix(H.x, 1., ta) * mix(H.y, 1., tb); tot += w[i]; }
    float x = -tot * .5, r = 0., x0 = x, xm = x, spess = grande > .5 ? .2 : locale > .5 ? .1 : .13;
    float tipo = b.w < .5 ? tratti(4.5, 7.5) : b.w < 1.5 ? tratti(3., 4.5) : tratti(3., 3.), dentro = step(sA, s) * step(s, sB), largo = tratti(3., 3.);
    float cu = -1., cc = 0.; int corsia = -1;
    for (int i = 0; i <= n; i++) {
      if (i == nb) xm = x;
      if (i == 0 || i == n) {
        if (bordi > .5) {
          float cA = i == 0 ? A.x : A.z, cB = i == 0 ? B.x : B.z, v = step(cA * k, s) * step(s, L - cB * k), lis = s < L * .5 ? A.w : B.w;
          float e = bit(lis, i == 0 ? 1. : 2.) * grande * (X.w > floor(X.w) + .1 ? 0. : 1.);       // corsia di accelerazione o decelerazione: riga larga tratteggiata
          r = max(r, max(riga(x, spess) * v, riga(x, .35) * (1. - v) * e * largo));
        }
      } else if (righe > .5) {
        if (i == nb) {
          float cont = step(.75, c), pre = step(.25, c), l = cont > .5 ? 1. : pre > .5 && b.w < 1.5 ? tratti(4.5, 1.5) : tipo;
          if (n > 3) { float g = max(.14, 1.25 * pu); r = max(r, max(riga(x - g, spess), riga(x + g, spess)) * dentro); }
          else r = max(r, riga(x, spess) * l * dentro);
        } else {
          bool av = i > nb; float d = av ? pB - s : s - pA, fermo = av ? F.z : F.x;
          float l = fermo > .5 && d < 26. * k ? 1. : tipo; r = max(r, riga(x, spess) * l * dentro * (fermo > .5 ? step(0., d) : 1.));
        }
      }
      if (i < n) { if (u >= x && u < x + w[i]) { corsia = i; cu = u - x - w[i] * .5; } x += w[i]; }
    }
    r *= 1. - via; r = max(r, ped);
    float x1 = x; if (bit(fl, 16.) > .5) xm = x0;
    // arresto, precedenza, frecce e scritta STOP: prima per chi va nel verso del tratto, poi per gli altri
    vec2 gx = dFdx(vec2(u, s)), gy = dFdy(vec2(u, s));
    for (int g = 0; g < 2; g++) {
      if (g == 1 && bit(fl, 16.) > .5) break;
      float fermo = g == 0 ? F.z : F.x, t = g == 0 ? pB - s : s - pA, ua = (g == 0 ? xm : x0) + .12, ub = (g == 0 ? x1 : xm) - .12, spazio = g == 0 ? pB - sA : sB - pA;
      if (spazio < 3.) continue;
      float lato = fra(ua, ub, u, pu);
      if (fermo > .5 && fermo < 2.5) { float h = max(.5 * k, 1.8 / pm); r = max(r, fra(0., h, t, ps) * lato); }
      if (fermo > 2.5) { float m = max(1., 5.5 / (pm * k)), P = .8 * m, h = .8 * m * k, f = abs(mod(u - ua, P) - P * .5), q = clamp(t / h, 0., 1.); r = max(r, clamp((.29 * m * (1. - q) - f) / pu + .5, 0., 1.) * step(0., t) * step(t, h) * lato); }
      if (corsia < 0 || (g == 0) != (corsia >= nb) && bit(fl, 16.) < .5) continue;
      int j = g == 0 ? corsia - nb : nb - 1 - corsia; float cod = mod(floor((g == 0 ? Y.x : Y.y) / exp2(3. * float(j)) + .001), 8.), tk = t / k;
      vec2 uv = vec2(-1.); float cella = cod;
      if (fermo > 1.5 && fermo < 2.5 && tk > 1.4 && tk < 4.4) { cella = 0.; uv = vec2(cu / 2.5 + .5, (tk - 1.4) / 3.); }
      else if (cod > .5) for (int i = 0; i < 3; i++) { float t0 = 6. + float(i) * 18.; if (tk > t0 && tk < t0 + 5.5 && spazio > (t0 + 6.) * k) uv = vec2(cu / 2.2 + .5, (tk - t0) / 5.5); }
      if (uv.x > 0. && uv.x < 1.) {
        if (g == 1) uv.x = 1. - uv.x; vec2 sc = vec2(cella < .5 ? 1. / 2.5 : 1. / 2.2, 1. / ((cella < .5 ? 3. : 5.5) * k)) * vec2(.125, 1.);
        r = max(r, textureGrad(segni, vec2((cella + clamp(uv.x, .02, .98)) / 8., uv.y), gx * sc, gy * sc).r * (1. - via));
      }
    }
    float vis = 1. - smoothstep(.28, .6, pu / lw); r *= vis * .95; rif *= vis;
    o = vec4(mix(col * r, isola, rif), max(r, rif)); if (o.a < .004) discard;
  }`;
  const VZ = TESTA + `layout(location=0) in vec4 a; layout(location=1) in vec4 b; layout(location=2) in vec3 q; out float g, x; out vec2 p; flat out float kk;
  void main(){ float k = min(K, q.z); vec2 A = a.xy + a.zw * k, B = b.xy + b.zw * k, n = normalize(vec2(1e-5) + mix(a.zw, -b.zw, .5)); g = dot(B - A, n); x = q.x; p = vec2(mix(0., g, q.x), q.y); kk = k; gl_Position = M * vec4(mix(A, B, q.x), 0., 1.); }`;
  const FZ = TESTA + `in float g, x; in vec2 p; flat in float kk; uniform vec3 col, asf; uniform float pm; out vec4 o;
  void main(){ if (g < .25) discard; float P = max(2.4 * kk, 9. / pm), v = p.y + abs(p.x - g * .5), f = abs(mod(v, P) - P * .5), w = max(fwidth(v), 1e-4), r = clamp((P * .22 - f) / w + .5, 0., 1.);
    float d = min(p.x, g - p.x), pd = max(fwidth(p.x), 1e-4); r = max(r, clamp((max(.15 * kk, .7 * pd) - d) / pd + .5, 0., 1.)); o = vec4(mix(asf, col, r * .92), 1.); }`;
  const VP = TESTA + `layout(location=0) in vec2 base; layout(location=1) in vec2 off; layout(location=2) in vec2 n; layout(location=3) in vec4 q; layout(location=4) in float coda; uniform float minimo; out float x, s, w; flat out int cl;
  void main(){ cl = int(coda + .5); float k = min(K, q.w); x = q.x; s = q.y; w = max(q.z * .4 * k, minimo); gl_Position = M * vec4(base + off * k + n * x * w, 0., 1.); }`;
  const FP = TESTA + `in float x, s, w; flat in int cl; uniform float fatta; uniform vec3 col, bordo, code[8]; out vec4 o; void main(){ if (s < fatta) discard; float p = max(fwidth(x), 1e-4), a = abs(x); o = vec4(mix(col, bordo, clamp((a - 1. + max(1.6 * p, .14)) / p, 0., 1.)), 1.); if (cl > 0) o.rgb = mix(code[cl - 1], o.rgb, clamp((a - .46) / p + .5, 0., 1.)); }`;   // al centro il colore del traffico

  function programma(vs, fs) {
    const p = gl.createProgram(); for (const [t, c] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const s = gl.createShader(t); gl.shaderSource(s, c); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s); }
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const U = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; U[n] = gl.getUniformLocation(p, n); } return {p, U};
  }
  // otto caselle: la scritta STOP e le sette combinazioni di frecce (1 sinistra, 2 dritto, 4 destra). In alto c'è la punta
  function simboli() {
    const c = document.createElement('canvas'), W = 96, H = 240; c.width = W * 8; c.height = H; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, W * 8, H); x.fillStyle = x.strokeStyle = '#fff';
    x.save(); x.translate(W / 2, H / 2); x.scale(1, 3.3); x.font = '700 38px Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('STOP', 0, 2, W - 6); x.restore();
    const punta = (a, b, d) => { x.beginPath(); if (!d) { x.moveTo(a, b); x.lineTo(a - 19, b + 74); x.lineTo(a + 19, b + 74); } else { x.moveTo(a + d * 32, b); x.lineTo(a, b - 40); x.lineTo(a, b + 40); } x.fill(); };
    for (let k = 1; k < 8; k++) {
      x.save(); x.translate(W * k, 0); x.beginPath(); x.rect(0, 0, W, H); x.clip(); x.lineWidth = 11; const m = W / 2, su = k & 2; x.beginPath(); x.moveTo(m, H - 4); x.lineTo(m, su ? 70 : 120); x.stroke(); if (su) punta(m, 4, 0);
      for (const [b, d] of [[1, -1], [4, 1]]) if (k & b) { const y = su ? 128 : 62; x.lineWidth = 13; x.beginPath(); x.moveTo(m, y + 76); x.quadraticCurveTo(m, y, m + d * 17, y); x.stroke(); punta(m + d * 14, y, d); }
      x.restore();
    }
    return c;
  }
  const buf = (d, t = gl.ARRAY_BUFFER) => { const b = gl.createBuffer(); gl.bindBuffer(t, b); gl.bufferData(t, d, gl.STATIC_DRAW); G.b.push(b); return b; };
  const vao = (d, passo, A, I) => { const v = gl.createVertexArray(); gl.bindVertexArray(v); buf(d); let o = 0; A.forEach((n, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, passo * 4, o * 4); o += n; }); if (I) buf(I, gl.ELEMENT_ARRAY_BUFFER); gl.bindVertexArray(null); G.v.push(v); return v; };
  function vuota() { if (!G) return; G.b.forEach(b => gl.deleteBuffer(b)); G.v.forEach(v => gl.deleteVertexArray(v)); if (G.tab) gl.deleteTexture(G.tab); G.b = []; G.v = []; G.tab = null; pronto = null; }
  function carica() {
    vuota(); G.as = vao(D.V, D.F, [2, 2, 2, 4, 1], D.I); G.zi = vao(D.Zv, D.FZ, [4, 4, 3], D.Iz);
    const P = D.percorso.pts, V = []; G.pezzi = [];
    P.forEach((p, i) => { for (const x of [-1, 1]) V.push(p.x, p.y, p.ox, p.oy, p.nx, p.ny, x, p.s, p.lw, p.km); const u = G.pezzi.at(-1); if (u && u.l === p.strada) u.n = i - u.i + 1; else { if (u) u.n++; G.pezzi.push({l: p.strada, i, n: 1}); } });
    for (const u of G.pezzi) { const a = Math.max(0, u.i - 5); u.n = Math.min(P.length, u.i + u.n + 5) - a; u.i = a; }   // un po' sovrapposti: niente buchi all'imbocco di ponti e sottopassi
    G.pe = vao(new Float32Array(V), 10, [2, 2, 2, 4]); traffico = null;
    gl.bindVertexArray(G.pe); G.co = buf(new Float32Array(P.length * 2)); gl.enableVertexAttribArray(4); gl.vertexAttribPointer(4, 1, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null);
    G.tab = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, G.tab); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, D.COL, D.righe, 0, gl.RGBA, gl.FLOAT, D.T); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    pronto = D;
  }
  // colore del traffico lungo il percorso: si rifà solo quando arrivano dati nuovi
  function tingi(nav) {
    if (traffico === nav.cls) return; traffico = nav.cls; let i = 0; const P = D.percorso.pts, v = new Float32Array(P.length * 2);
    P.forEach((p, j) => { while (i < nav.cum.length - 2 && nav.cum[i + 1] <= p.s) i++; v[j * 2] = v[j * 2 + 1] = app.coda(nav.cls && nav.cls[i] || ''); });
    gl.bindBuffer(gl.ARRAY_BUFFER, G.co); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW);
  }
  const livello = {id: 'corsie', type: 'custom', renderingMode: '2d',
    onAdd(m, g) {
      gl = g; G = {b: [], v: [], tab: null, pa: programma(VS, FA), pr: programma(VS, FR), pz: programma(VZ, FZ), pp: programma(VP, FP), seg: gl.createTexture()}; pronto = null;
      gl.bindTexture(gl.TEXTURE_2D, G.seg); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, simboli()); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    },
    render(_, m) {
      if (!D || !G) return; if (pronto !== D) carica(); const nav = app.nav(); if (nastro && nav) tingi(nav);
      const z = map.getZoom(), U = 1 / (360 * D.KX), cx = (D.lo0 + 180) / 360, cy = .5 - D.m0 / 360, M = new Float32Array(16), C = COLORI[app.scuro() ? 'notte' : 'giorno'].map(rgb), pm = 512 * 2 ** z * U * map.getPixelRatio(), k = allarga(z);
      for (let r = 0; r < 4; r++) { M[r] = m[r] * U; M[4 + r] = -m[4 + r] * U; M[8 + r] = m[8 + r] * U; M[12 + r] = m[r] * cx + m[4 + r] * cy + m[12 + r]; }
      const usa = (q, v) => { gl.useProgram(q.p); gl.bindVertexArray(v); gl.uniformMatrix4fv(q.U.M, false, M); gl.uniform1f(q.U.K, k); if (q.U.pm) gl.uniform1f(q.U.pm, pm); return q.U; };
      gl.disable(gl.DEPTH_TEST); gl.disable(gl.STENCIL_TEST); gl.disable(gl.CULL_FACE); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      const tira = q => { if (q[1]) gl.drawElements(gl.TRIANGLES, q[1], gl.UNSIGNED_INT, q[0] * 4); };
      for (const q of D.strati) {
        let u = usa(G.pa, G.as); gl.uniform3f(u.col, ...C[1]); gl.uniform1f(u.cordolo, Math.max(1, 2.2 / pm)); tira(q.as);
        gl.uniform3f(u.col, ...C[0]); gl.uniform1f(u.cordolo, 0); tira(q.as);
        if (q.zi[1]) { u = usa(G.pz, G.zi); gl.uniform3f(u.col, ...C[2]); gl.uniform3f(u.asf, ...C[0]); tira(q.zi); }
        if (nastro && nav) { u = usa(G.pp, G.pe); gl.uniform3fv(u['code[0]'], app.colori().slice(0, 8).flatMap(rgb)); gl.uniform3f(u.col, ...C[3]); gl.uniform3f(u.bordo, ...C[4]); gl.uniform1f(u.fatta, nav.sTesta ?? nav.s); gl.uniform1f(u.minimo, 3.2 * map.getPixelRatio() / pm); for (const p of G.pezzi) if (p.l === q.l) gl.drawArrays(gl.TRIANGLE_STRIP, p.i * 2, p.n * 2); }
        u = usa(G.pr, G.as); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, G.seg); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, G.tab); gl.uniform1i(u.tab, 0); gl.uniform1i(u.segni, 1);
        gl.uniform3f(u.col, ...C[2]); gl.uniform3f(u.isola, ...C[1]); gl.uniform1f(u.passo, 2 ** Math.max(0, Math.ceil(Math.log2(4.5 / (3 * pm / map.getPixelRatio()))))); tira(q.ri);
      }
      gl.bindVertexArray(null);
    }};

  const cerca = s => { const P = D.percorso.pts; let a = 0, b = P.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (P[m].s <= s) a = m; else b = m; } return [P[a], P[b], Math.max(0, Math.min(1, (s - P[a].s) / (P[b].s - P[a].s || 1)))]; };
  const latLon = (x, y) => [Math.atan(Math.exp((D.m0 + y / D.KX) * Math.PI / 180)) * 360 / Math.PI - 90, D.lo0 + x / D.KX];
  const lontano = (a, b) => Math.hypot(a[0] - b[0], (a[1] - b[1]) * Math.cos(a[0] * Math.PI / 180)) * 111195;

  // ───────────── la zona attorno all'auto, dal worker ─────────────
  const RAGGIO = 1300, AVANTI = 450, SPOSTATO = 350; let W = null, attesa = null, riprova = 0, chiesta = 0;
  async function avviaWorker() {
    W = 'avvio'; const idx = await app.indice(), celle = new Set(); for (const k of idx) if (k.startsWith('L:')) celle.add(k.slice(2).replace(':', '_'));
    if (!celle.size) { W = null; riprova = performance.now() + 15000; return; }
    const w = new Worker('corsie-dati.js'); w.postMessage({codice: app.leggi.toString(), base: app.base, creato: idx.creato, celle, corsie: !!idx.corsie});
    w.onmessage = ({data: m}) => {
      const q = attesa; if (!q || m.n !== q.n) return; attesa = null;
      if (m.errore) { console.warn('corsie:', m.errore); riprova = performance.now() + 15000; return; }
      D = m.dati; D.centro = q.centro; D.via = q.via; map?.triggerRepaint(); if (nastro) app.ridisegna();
    };
    w.onerror = e => { console.warn('corsie:', e.message); w.terminate(); W = null; attesa = null; riprova = performance.now() + 30000; };
    W = w;
  }
  function chiedi(nav, now) {
    if (attesa && now - chiesta < 40000 || now < riprova || W === 'avvio') return;
    const s = nav.sTesta ?? nav.s, c = app.punto(Math.min(nav.total, s + AVANTI));
    if (D && D.via === nav.pts && lontano(D.centro, c) < SPOSTATO) return;
    if (!W) { avviaWorker().catch(() => { W = null; riprova = performance.now() + 15000; }); return; }
    const G = []; for (let i = 0; i < nav.pts.length; i++) if ((nav.cum[i + 1] ?? nav.cum[i]) > s - 250 && (nav.cum[i - 1] ?? 0) < s + 3500) G.push(nav.pts[i][0], nav.pts[i][1], nav.cum[i]);
    attesa = {n: ++numero, centro: c, via: nav.pts}; chiesta = now; W.postMessage({n: numero, centro: c, raggio: RAGGIO, giro: new Float64Array(G)});
  }

  // ───────────── cosa si vede ─────────────
  // strade: il disegno delle corsie al posto delle strade della mappa; nastro: anche il percorso, dentro la corsia
  let numero = 0, on = false, gradi = 65, vuole = false, strade = false, nastro = false, kFreccia = 0; const prima = new Map();
  const vedi = (re, si) => { for (const l of map.getStyle().layers) if (re.test(l.id)) map.setLayoutProperty(l.id, 'visibility', si ? 'visible' : 'none'); };
  const stradaMappa = l => l['source-layer'] === 'transportation' && l.type === 'line' && !/rail|path|track|ferry|aerialway|pier|priv|^campi/.test(l.id) && !(l.paint && l.paint['line-pattern']);
  function tinta(si) {
    const C = COLORI[app.scuro() ? 'notte' : 'giorno'];
    for (const l of map.getStyle().layers) if (stradaMappa(l)) {
      if (si) { const ora = map.getPaintProperty(l.id, 'line-color'); if (ora !== C[0] && ora !== C[1]) prima.set(l.id, ora); map.setPaintProperty(l.id, 'line-color', /casing|cas$|outline/.test(l.id) ? C[1] : C[0]); }
      else if (prima.has(l.id)) map.setPaintProperty(l.id, 'line-color', prima.get(l.id));
    }
    if (!si) prima.clear();
  }
  function mostra(s, n) {
    if (s !== strade) {
      strade = s; if (map.getLayer('corsie')) map.removeLayer('corsie'); const L = map.getStyle().layers;
      if (s) map.addLayer(livello, L[L.findLastIndex(l => l['source-layer'] === 'transportation' && l.type === 'line') + 1]?.id);
      tinta(s); vedi(/^(speed$|lane-)/, !s); app.sospendi(s);
    }
    if (n !== nastro) { nastro = n; vedi(/^(route|head)-/, !n); app.ridisegna(); }
  }
  const cielo = () => { map.getContainer().style.background = !vuole ? '' : app.scuro() ? 'linear-gradient(#0b0f1c,#2b3044 45%)' : 'linear-gradient(#8fb4dd,#dfe6ee 45%)'; };
  return {
    get on() { return on; }, set on(v) { on = v; }, get gradi() { return gradi; }, set gradi(v) { gradi = Math.max(45, Math.min(75, +v || 65)); },
    get vuole() { return vuole; }, get strade() { return strade; }, get nastro() { return nastro; }, get dati() { return D; },
    // stile della mappa appena caricato: i nostri livelli non ci sono più
    stile(m) { map = m; const era = strade; strade = nastro = false; prima.clear(); pronto = null; G = null; if (era) app.sospendi(false); if (vuole) cielo(); },
    // l'app ha rimesso i colori delle strade: di nuovo asfalto
    ritinta() { if (strade) tinta(true); },
    // a ogni fotogramma, prima della telecamera
    frame(now) {
      if (!map || !map.getSource('man-arrow')) return;
      const nav = app.nav(), v = !!(on && nav && nav.pts && app.vicino());
      if (v !== vuole) { vuole = v; cielo(); if (!v) riprova = 0; }
      if (!v) { if (strade || nastro) mostra(false, false); if (map.getMaxPitch() > 60 && map.getPitch() <= 60) map.setMaxPitch(60); return; }
      if (map.getMaxPitch() < 80) map.setMaxPitch(80);
      chiedi(nav, now);
      const s = nav.sTesta ?? nav.s, ok = !!(D && !map.terrain && map.getZoom() > (strade ? 15 : 15.4) && lontano(D.centro, app.punto(s)) < RAGGIO), P = D && D.percorso;
      if (!ok) mostra(false, false); else mostra(true, D.via === nav.pts && P.pts.length > 1 && s >= P.da - 5 && s < P.a);
      if (nastro) { const k = allarga(map.getZoom()); if (Math.abs(k / (kFreccia || 1) - 1) > .05) { kFreccia = k; app.freccia(); } }
    },
    // punto [lat, lon] della corsia giusta a s metri dalla partenza; null se lì non si sa
    posto(s) { if (!nastro || s < D.percorso.da || s > D.percorso.a) return null; const [a, b, t] = cerca(s), z = allarga(map.getZoom()), q = p => { const w = Math.min(p.km, z); return [p.x + p.ox * w, p.y + p.oy * w]; }, A = q(a), B = q(b); return latLon(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t); },
    largo(s) { const p = cerca(s)[0]; return p.lw * Math.min(p.km, allarga(map.getZoom())); },   // corsia come disegnata, in metri
    // zoom di guida: vicino, un po' più largo andando forte
    zoom(v) { return 18.9 - 1.3 * Math.max(0, Math.min(1, (v * 3.6 - 45) / 75)); },
  };
}
