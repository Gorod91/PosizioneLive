// Città in 3D: lo stile "3D" della mappa. Usato da index.html con creaCitta3D(app); i dati li prepara citta3d-dati.js in un worker.
// - Case più alte del vero (condomini circa una volta e mezza, vedi case-italiane.js), sempre intere. Chi copre te o il percorso diventa di vetro, tutta insieme.
// - Dove dietro una casa passa una strada, la casa è trasparente e si vede la strada vera della mappa.
// - Alberi dove la mappa ha del verde (posizioni inventate): se coprirebbero una strada si ritirano.
// - Ombre disegnate una volta sola in un'immagine vista dall'alto: rifarle a ogni fotogramma le faceva sfarfallare.
// Si disegna solo quando si ridisegna la mappa: da fermi non consuma.
/* global maplibregl, creaLuoghi, creaTreni */
function creaCitta3D(app) {
  const ALT = 2, OM = 2048, SMAX = 256, RIFAI = 450, VICINE = 700, MAXR = 64;   // volte l'altezza vera; lato ombre; lato immagini per casa; metri fra un aggiornamento e l'altro; raggio del vetro; metri di distanza dal percorso
  const altezza = h => ALT * (Math.min(h, 40) + Math.max(0, h - 40) * .4) + 2;   // come negli shader
  const COMUNE = `#version 300 es
  precision highp float; precision highp sampler2D;
  uniform vec3 cam; uniform vec4 area; uniform vec3 terr; uniform sampler2D dist, rotta; uniform float cresce, raggio;
  float strade(vec2 q){ return textureLod(dist, (q - area.xy) * area.zw, 0.).r * 12.; }
  float via(vec2 q){ return textureLod(rotta, (q - area.xy) * area.zw, 0.).r * 12.; }
  float quota0(float q){ return q * terr.x - terr.y; }
  // dove finisce a terra lo sguardo che passa per p (b = quota del terreno lì)
  vec2 dietro(vec3 p, float b){ float H = max(cam.z - b, 1.), h = p.z - b; return cam.xy + (p.xy - cam.xy) * H / max(H - h, 1.); }
  float bordo(vec2 p){ return cresce * (1. - smoothstep(raggio - 220., raggio - 20., length(p))); }\n`;
  const luoghi = creaLuoghi(COMUNE, app), treni = creaTreni(COMUNE, app);   // luoghi.js, treni.js
  let map = null, attiva = false, W = null, D = null, chiesto = null, nRich = 0, errore = 0, timer = 0, ondeT = 0;

  // ───────────── colori della mappa sotto le case (chiamata da style.load) ─────────────
  const GRIGI = {light: ['#f4e9b4', '#f5f2ea', '#e3e0e2'], dark: ['#d8cfa0', '#b7b3ac', '#85848d']};
  function colori(m, scuro) {
    const C = scuro ? {terra: '#34353f', res: '#393a45', verde: '#27483d', acqua: '#17575d', bordo: '#20212a', pianta: '#3d3e4a', testo: '#f3f0ff', alone: '#24252d'}
      : {terra: '#9b9aa4', res: '#96959f', verde: '#6b9a80', acqua: '#3f979c', bordo: '#74758a', pianta: '#a9a8b3', testo: '#2a2740', alone: '#f6f3fa'};
    const S = GRIGI[scuro ? 'dark' : 'light'], set = (id, k, v) => { try { m.setPaintProperty(id, k, v); } catch (_) {} };
    for (const L of m.getStyle().layers) {
      const sl = L['source-layer'], t = L.type;
      if (sl === 'building') {   // resta la pianta: si vede lontano, dove le case 3D non arrivano
        if (t === 'fill') { set(L.id, 'fill-color', C.pianta); set(L.id, 'fill-outline-color', C.pianta); m.setLayerZoomRange(L.id, L.minzoom || 13, 24); } else m.removeLayer(L.id);
      }
      else if (t === 'background') set(L.id, 'background-color', C.terra);
      else if (t === 'fill' && (sl === 'landuse' || sl === 'landcover' || sl === 'park')) {
        const v = /wood|grass|park|pitch|cemetery|track/.test(L.id);
        set(L.id, 'fill-pattern', undefined); set(L.id, 'fill-color', v ? C.verde : C.res); set(L.id, 'fill-opacity', v ? .75 : .5);
      }
      else if (t === 'line' && sl === 'park') set(L.id, 'line-opacity', 0);
      else if (t === 'fill' && sl === 'water') set(L.id, 'fill-color', C.acqua);
      else if (t === 'line' && sl === 'waterway') set(L.id, 'line-color', C.acqua);
      else if (sl === 'transportation' && t === 'line') {
        if (/casing/.test(L.id)) set(L.id, 'line-color', C.bordo);
        else if (/rail/.test(L.id)) set(L.id, 'line-opacity', .35);
        else if (/path|pedestrian/.test(L.id)) set(L.id, 'line-opacity', .4);
        else set(L.id, 'line-color', /motorway|trunk/.test(L.id) ? S[0] : /primary|secondary|tertiary|major/.test(L.id) ? S[1] : S[2]);
      }
      else if (scuro && t === 'symbol' && sl === 'place') { set(L.id, 'text-color', C.testo); set(L.id, 'text-halo-color', C.alone); }   // di base quasi neri: illeggibili
      else if (t === 'symbol' && sl === 'transportation_name' && !/shield/.test(L.id)) { set(L.id, 'text-color', C.testo); set(L.id, 'text-halo-color', C.alone); }
    }
  }

  // ───────────── dati: si chiedono al worker quando ti sposti ─────────────
  function chiedi() {
    if (!attiva || !map || map.getZoom() < 13.8 || !map.getLayer('citta3d') || !cittaPossibile()) return;
    const src = map.getSource('openmaptiles'), u = src && src.tiles && src.tiles[0]; if (!u || performance.now() < errore) return;
    const c = maplibregl.MercatorCoordinate.fromLngLat(map.getCenter()), um = c.meterInMercatorCoordinateUnits(), b = map.getBearing() * Math.PI / 180, av = map.getPitch() > 5 ? 350 * um : 0;
    const cx = c.x + Math.sin(b) * av, cy = c.y - Math.cos(b) * av, q = chiesto || D;   // un po' avanti, dove si guarda
    if (q && Math.hypot(q.cx - cx, q.cy - cy) < RIFAI * um) return;
    if (!W) {
      W = new Worker('citta3d-dati.js'); W.postMessage({codice: app.mvtDecode.toString()});
      W.onmessage = e => { if (e.data.n !== nRich) return; chiesto = null; if (e.data.errore) { errore = performance.now() + 6000; setTimeout(chiedi, 6100); } else arrivati(e.data); };
      W.onerror = () => { W = null; chiesto = null; errore = performance.now() + 30000; };
    }
    chiesto = {cx, cy}; W.postMessage({n: ++nRich, cx, cy, url: u});
  }
  const chiave = (d, i) => Math.round((d.cx + d.info[i] / d.K) * 2 ** 24) + ',' + Math.round((d.cy - d.info[i + 1] / d.K) * 2 ** 24);
  function arrivati(d) {
    const prima = new Map(); if (D) D.case.forEach((c, i) => { if (c.a < 1) prima.set(chiave(D, i * 8), c); });
    d.case = []; d.stato = new Uint8Array(SMAX * SMAX).fill(255); d.basi = new Float32Array(SMAX * SMAX);
    for (let i = 0; i < d.info.length; i += 8) {
      const [x, y, h, raggio, i0, n, b0, b1] = d.info.subarray(i, i + 8), v = prima.get(chiave(d, i));
      const c = {x, y, h: altezza(h), raggio, i0, n, b0, b1, a: v ? v.a : 1, verso: v ? v.verso : 1, visto: v ? v.visto : -9, vetro: v ? v.vetro : .12}; d.case.push(c); d.stato[i / 8] = Math.round(c.a * 255);
    }
    d.perc = null; D = d; treni.dati(d); caricato = null; quoteVecchie = true; map.triggerRepaint();
  }

  // distanza dal percorso: solo il tratto da qui in avanti, rifatta ogni 80 m o quando cambia
  function percorso() {
    const R = app.percorso(), s = app.sAdesso();
    if (D.perc && D.perc.pts === (R && R.pts) && (!R || Math.abs(s - D.perc.s) < 80)) return;
    const N = D.LATO, g = D.perc ? D.perc.g : new Float32Array(N * N), im = D.perc ? D.perc.im : new Uint8Array(N * N); g.fill(MAXR);
    if (R) for (let i = 1; i < R.pts.length; i++) {
      if (R.cum[i] < s - 30 || R.cum[i - 1] > s + 3500) continue;
      const [ax, ay] = metri(R.pts[i - 1][1], R.pts[i - 1][0]), [bx, by] = metri(R.pts[i][1], R.pts[i][0]), dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1e-9, m = MAXR + 5, a = D.RAGGIO, p = D.PX;
      const x0 = Math.max(0, Math.floor((Math.min(ax, bx) - m + a) / p)), x1 = Math.min(N - 1, Math.ceil((Math.max(ax, bx) + m + a) / p)), y0 = Math.max(0, Math.floor((Math.min(ay, by) - m + a) / p)), y1 = Math.min(N - 1, Math.ceil((Math.max(ay, by) + m + a) / p));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const px = (x + .5) * p - a - ax, py = (y + .5) * p - a - ay, t = Math.max(0, Math.min(1, (px * dx + py * dy) / L2)), ex = px - dx * t, ey = py - dy * t, d = Math.max(0, Math.sqrt(ex * ex + ey * ey) - 5), k = y * N + x;
        if (d < g[k]) g[k] = d;
      }
    }
    for (let i = 0; i < im.length; i++) im[i] = Math.min(255, g[i] / D.MAXD * 255);
    D.perc = {pts: R && R.pts, s, g, im, nuovo: true};
  }
  const metri = (lng, lat) => { const m = maplibregl.MercatorCoordinate.fromLngLat([lng, lat]); return [(m.x - D.cx) * D.K, (D.cy - m.y) * D.K]; };
  const dalPercorso = (x, y) => { const i = Math.floor((x + D.RAGGIO) / D.PX), j = Math.floor((y + D.RAGGIO) / D.PX); return i < 0 || j < 0 || i >= D.LATO || j >= D.LATO ? MAXR : D.perc.g[j * D.LATO + i]; };

  // una casa copre te (2) o il percorso (1)? Dal bordo del tetto si segue lo sguardo fino a terra.
  // Conta solo se copre davvero, non se sfiora: si guarda l'88% dell'altezza
  function copre(c, C, io) {
    const Cz = C[2] - c.z, h = Math.min(c.h * .88, Cz * .9), b = D.bordi, fuori = Math.hypot(c.x - C[0], c.y - C[1]) + c.raggio;
    if (Cz < 5) return 0;
    const Lmax = Math.min(300, fuori * h / (Cz - h)) + c.raggio, viaIo = Math.hypot(c.x - io[0], c.y - io[1]), dp = dalPercorso(c.x, c.y);
    if (viaIo > Lmax + 12 && (dp >= MAXR ? Lmax < MAXR - 5 : dp > Lmax + 5)) return 0;   // troppo lontana per coprire qualcosa: quasi tutte si fermano qui
    let esito = 0;
    for (let i = c.b0; i < c.b1; i += 2) {
      const vx = b[i] - C[0], vy = b[i + 1] - C[1], l = Math.hypot(vx, vy) || 1, L = Math.min(300, l * h / (Cz - h)), ux = vx / l, uy = vy / l;
      let max = 0, su = 0;
      for (let t = 0; t <= L;) {
        const x = b[i] + ux * t, y = b[i + 1] + uy * t, d = dalPercorso(x, y), me = Math.hypot(x - io[0], y - io[1]);
        if (me < 11) return 2;
        max = Math.max(max, d); const q = Math.max(4, Math.min(d, me - 11) * .9);
        if (d < 1.5) { su += q; if (max - d > 3 || su > 14) esito = 1; }
        t += q;
      }
    }
    return esito;
  }

  // ───────────── terreno: quota vera di ogni casa e albero (con i rilievi accesi) ─────────────
  let quoteVecchie = true, conRilievo = false, nQuote = 0;   // nQuote: cambia quando cambiano le quote del terreno
  function quote() {
    if (!map.terrain) { if (conRilievo) { conRilievo = false; D.basi.fill(0); D.case.forEach(c => { c.q = 0; }); D.nuoveBasi = true; centro = null; nQuote++; } return; }
    if (conRilievo && !quoteVecchie) return;
    conRilievo = true; quoteVecchie = false; const e = map.terrain.exaggeration; if (e < .05) { quoteVecchie = true; return; }
    D.case.forEach((c, i) => { const ll = lngLat(c.x, c.y); c.q = app.quota(ll[0], ll[1]); D.basi[i] = c.q; });
    D.nuoveBasi = true; centro = null; nQuote++;
  }
  const lngLat = (x, y) => [(D.cx + x / D.K) * 360 - 180, Math.atan(Math.sinh(Math.PI * (1 - 2 * (D.cy - y / D.K)))) * 180 / Math.PI];

  // ───────────── forma dell'albero: tronco e due chiome sfaccettate ─────────────
  const AV = []; let nOmbra = 0;   // i primi vertici sono l'ombra tonda ai piedi
  {
    const OMBRA = [], nO = 8; for (let i = 0; i < nO; i++) { const a = i / nO * 2 * Math.PI, b = (i + 1) / nO * 2 * Math.PI; OMBRA.push(0, 0, .42, 0, 0, 1, 2, Math.cos(a) * .42, Math.sin(a) * .42, 0, 0, 0, 1, 2, Math.cos(b) * .42, Math.sin(b) * .42, 0, 0, 0, 1, 2); }
    AV.push(...OMBRA); nOmbra = nO * 3;
    const tri = (a, b, c, k) => { const u = b.map((v, i) => v - a[i]), w = c.map((v, i) => v - a[i]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...n) || 1; for (const p of [a, b, c]) AV.push(...p, n[0] / l, n[1] / l, n[2] / l, k); };
    const anello = (n, r, z, f) => Array.from({length: n}, (_, i) => { const a = (i + f) / n * 2 * Math.PI; return [Math.cos(a) * r, Math.sin(a) * r, z]; });
    const fascia = (A, B, k) => A.forEach((a, i) => { const j = (i + 1) % A.length; tri(a, A[j], B[i], k); tri(A[j], B[j], B[i], k); });
    fascia(anello(4, .05, 0, 0), anello(4, .035, .4, 0), 0);
    const chioma = (z0, z1, r, f) => { const n = 6, a = anello(n, r * .62, z0, f), b = anello(n, r, z0 + (z1 - z0) * .38, f + .5), c = anello(n, r * .66, z0 + (z1 - z0) * .78, f), top = [0, 0, z1], giu = [0, 0, z0 - .02]; fascia(a, b, 1); fascia(b, c, 1); c.forEach((p, i) => tri(p, c[(i + 1) % n], top, 1)); a.forEach((p, i) => tri(a[(i + 1) % n], p, giu, 1)); };
    chioma(.26, .78, .36, 0); chioma(.58, 1, .25, .3);
  }

  // ───────────── shader ─────────────
  const ALTEZZA = `(${ALT.toFixed(1)} * (min(a.w, 40.) + max(0., a.w - 40.) * .4) + 2.)`;
  const SCALE = 'vec4(1. / 16., 1. / 16., 1. / 256., 1. / 256.)';   // i vertici arrivano come interi da 16 bit: sedicesimi di metro, 256esimi, normali su 32767
  const VS = COMUNE + `
  uniform mat4 M; uniform float passo, spigoli; uniform sampler2D stato, basi, aspetto;
  layout(location=0) in vec4 a0; layout(location=1) in vec3 n0; layout(location=2) in float casa;
  out vec3 P; out vec3 N; out vec2 muro; out float quota, vetro; flat out float base; flat out ivec4 tipo;
  void main(){
    vec4 a = a0 * ${SCALE}, n = vec4(n0 * vec3(1. / 32767., 1. / 32767., 1. / 32.), casa); int k = int(n.w + .5); ivec2 t = ivec2(k & ${SMAX - 1}, k / ${SMAX}); vetro = texelFetch(stato, t, 0).r; base = quota0(texelFetch(basi, t, 0).r);
    // qualche decimetro diverso per ogni casa: dove due si sovrappongono alla stessa altezza i tetti facevano righe tremolanti
    float h = (${ALTEZZA} + fract(n.w * .618) * .6) * bordo(a.xy); quota = h; tipo = ivec4(texelFetch(aspetto, t, 0) * 255. + .5);
    N = vec3(n.xy, sqrt(max(0., 1. - dot(n.xy, n.xy)))); if (N.z < .05) N.z = 0.;   // muro, falda o tetto piano
    P = vec3(a.xy, base + (a.z > .5 ? h + (a.z - 1.) * bordo(a.xy) : -8. * min(terr.x, 1.)));   // sui pendii i muri scendono un po' sotto terra
    muro = vec2(n.z, P.z - base); gl_Position = M * vec4(P, 1.);
    // le facce che non servono in questo giro (di vetro o pieno, o girate dall'altra parte) si scartano qui, prima di colorarle
    if (h < .3 || (spigoli < .5 && ((passo < .5) != (vetro > .985) || (N.z < .5 && dot(N, cam - P) < 0.)))) gl_Position = vec4(2., 2., 2., 1.);
  }`;
  const FS = COMUNE + `
  uniform vec3 filo, lucido; uniform vec2 io; uniform float forza, notte, spigoli;
  in vec3 P; in vec3 N; in vec2 muro; in float quota, vetro; flat in float base; flat in ivec4 tipo; out vec4 col;
  float caso(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
  float fascia(float f, float a, float b, float w){ return smoothstep(a - w, a + w, f) - smoothstep(b - w, b + w, f); }
  float riquadro(vec2 f, vec4 r, vec2 w){ return fascia(f.x, r.x, r.z, w.x) * fascia(f.y, r.y, r.w, w.y); }
  // facciata: intonaco, finestre con le persiane, balconi con le tende. n = notte
  vec3 facciata(int t, vec2 m, vec3 muro0, float n){
    float r1 = float(tipo.z) / 255., r2 = float(tipo.w) / 255., piani = float(tipo.y), alto1 = quota / piani, largo = t == 3 ? 3.9 : t == 4 ? 9. : 3.5;
    vec2 q = vec2(m.x / largo, m.y / alto1), i = floor(q), f = fract(q), w = fwidth(q) * .6 + .004; float da = 1. - smoothstep(.22, .6, max(w.x, w.y)), terra = 1. - step(.5, i.y);
    vec3 c = muro0, vetro0 = n > .5 ? mix(vec3(.13, .14, .20), vec3(1., .80, .47), step(.66, caso(i + floor(r1 * 99.)))) : vec3(.33, .37, .44), chiaro = mix(muro0, vec3(n > .5 ? .48 : .97), .55);
    vec3 pers = (r2 < .45 ? vec3(.24, .38, .29) : r2 < .75 ? vec3(.42, .28, .20) : vec3(.45, .50, .47)) * (n > .5 ? .5 : 1.);
    if (m.y > quota - .3 && t != 3) return t == 2 ? chiaro : muro0;
    if (t == 4) { float s = fascia(m.y / quota, .66, .82, w.y); c = mix(c, vetro0, s * .8 * da); return mix(c, muro0 * .62, riquadro(f, vec4(.2, -.1, .62, .5), w) * step(.5, caso(vec2(i.x, 5.))) * da); }
    if (t == 0) return mix(c, muro0 * .55, riquadro(f, vec4(.18, -.1, .82, .62), w) * da);
    if (t == 3) {   // condominio: file di balconi alternate a finestre, solai in vista, tende da sole
      float col = mod(i.x + floor(r2 * 3.), 3.); vec3 tenda = r1 < .35 ? vec3(.28, .50, .36) : r1 < .7 ? vec3(.86, .56, .28) : vec3(.62, .27, .25); if (n > .5) tenda *= .42;
      if (terra > .5) c = mix(c * .9, muro0 * .5, riquadro(f, vec4(.16, -.1, .84, .66), w) * da);
      else if (col < 1.5) {
        c = mix(c, muro0 * .66, da * .9);   // la rientranza dietro il balcone
        c = mix(c, vetro0, riquadro(f, vec4(.2, .1, .8, .78), w) * da);
        float te = step(.52, caso(i + 7.3 + r1)); c = mix(c, tenda * (.9 + .12 * step(.5, fract(m.x * 1.1))), te * fascia(f.y, .60, .94, w.y) * da);
        c = mix(c, chiaro, fascia(f.y, -.2, .36, w.y) * mix(.6, 1., da));
      } else { c = mix(c, vetro0, riquadro(f, vec4(.3, .3, .7, .76), w) * da); c = mix(c, pers * 1.2, riquadro(f, vec4(.3, .3 + .46 * (1. - .5 * step(.6, caso(i + 2.1))), .7, .76), w) * da); }
      c = mix(c, chiaro, fascia(f.y, -.1, .05, w.y) * .8 * da);
      return c;
    }
    // casa singola e centro storico: finestre con le persiane aperte
    bool centro = t == 2; vec4 fin = centro ? vec4(.36, .24, .64, .76) : vec4(.33, .30, .67, .74); float c1 = caso(vec2(i.x, 3. + r1)), ce = step(centro ? .06 : .22, caso(i + 11.7 + r1));
    if (terra > .5 && (centro ? c1 < .55 : c1 < .22)) return mix(c, centro ? vec3(.36, .27, .22) * (n > .5 ? .6 : 1.) : pers, riquadro(f, centro ? vec4(.2, -.1, .8, .74) : vec4(.32, -.1, .68, .64), w) * da);   // negozi e portoni
    c = mix(c, pers, riquadro(f, vec4(fin.x - .17, fin.y, fin.z + .17, fin.w), w) * ce * da);
    c = mix(c, chiaro, riquadro(f, vec4(fin.x - .03, fin.y - .05, fin.z + .03, fin.w + .04), w) * ce * da);
    c = mix(c, vetro0, riquadro(f, fin, w) * ce * da);
    if (centro) c = mix(c, chiaro, fascia(m.y, alto1 - .25, alto1 + .1, fwidth(m.y)) * .7);   // marcapiano
    return c * mix(.82, 1., smoothstep(.5, .9, m.y));   // zoccolo
  }
  vec3 intonaco(int t, float r){
    if (t == 4) return r < .6 ? vec3(.84, .84, .85) : r < .8 ? vec3(.80, .82, .86) : vec3(.86, .82, .76);
    if (t == 3) return r < .25 ? vec3(.93, .87, .75) : r < .45 ? vec3(.90, .80, .62) : r < .62 ? vec3(.75, .53, .43) : r < .82 ? vec3(.91, .89, .85) : vec3(.87, .74, .64);
    if (t == 2) return r < .24 ? vec3(.91, .77, .52) : r < .42 ? vec3(.86, .65, .50) : r < .60 ? vec3(.94, .87, .72) : r < .78 ? vec3(.90, .73, .62) : r < .9 ? vec3(.80, .54, .42) : vec3(.86, .83, .77);
    return r < .28 ? vec3(.96, .93, .86) : r < .52 ? vec3(.95, .87, .68) : r < .72 ? vec3(.94, .79, .64) : r < .86 ? vec3(.92, .75, .68) : vec3(.90, .82, .58);
  }
  void main(){
    float pieno = smoothstep(.12, 1., vetro), z = muro.y;
    // dietro c'è una strada o il percorso? Lì la casa si fa trasparente e si vede la mappa vera, già disegnata sotto: niente copie
    // della strada ridisegnate sui muri, che non combaciavano e sembravano deformate
    vec2 g = dietro(P, base); float L = distance(g, P.xy), davanti = (1. - smoothstep(1., 6., min(strade(g), via(g)))) * smoothstep(0., 2., L) * (1. - smoothstep(90., 190., L));
    if (spigoli > .5) { float a = mix(.30, spigoli * (1. - .8 * davanti), pieno) * (1. - smoothstep(350., 900., distance(P.xy, io))); col = vec4(mix(lucido, filo, pieno) * a, a); return; }
    int t = tipo.x / 10, tetto = tipo.x - t * 10; float r1 = float(tipo.z) / 255., r2 = float(tipo.w) / 255.; vec3 c, sole = normalize(vec3(-.50, -.72, .62));
    if (N.z > .5) {
      if (tetto == 0) {   // coppi: file lungo la falda, da lontano si fondono
        c = mix(vec3(.70, .45, .36), vec3(.80, .59, .48), r2); if (r1 > .8) c = vec3(.65, .47, .40);
        float w = fwidth(muro.x / .9), w2 = fwidth(z / .55); c *= 1. - .16 * (1. - smoothstep(.3, .7, w)) * (.5 + .5 * cos(muro.x / .9 * 6.283)) - .07 * (1. - smoothstep(.3, .7, w2)) * step(.75, fract(z / .55));
      } else if (tetto == 2) { float w = fwidth(P.x / 9.); vec2 g2 = fract(P.xy / vec2(9., 16.)); c = vec3(.76, .77, .80); c = mix(c, vec3(.88, .92, .96), (1. - smoothstep(.1, .3, w)) * fascia(g2.x, .38, .62, w) * fascia(g2.y, .2, .8, w)); }
      else c = mix(vec3(.70, .68, .67), vec3(.78, .72, .67), r2);   // terrazza
      c *= .74 + .36 * max(0., dot(N, sole));
      if (notte > .5) c *= vec3(.43, .44, .55);
    } else {
      vec3 m0 = intonaco(t, r1) * (.97 + .06 * r2); if (notte > .5) m0 *= vec3(.42, .43, .54);
      c = z > quota + .02 ? m0 * .95 : mix(facciata(t, muro, m0, notte), m0, max(davanti, 1. - pieno));   // davanti a una strada niente finestre: si legge meglio
      if (t == 3 && tetto == 1 && z > quota - 1.1 && z < quota + .02) c = mix(m0, vec3(notte > .5 ? .5 : .97), .4);   // parapetto della terrazza
      c *= (.70 + .30 * max(0., dot(N.xy, vec2(-.57, -.82)))) * mix(.86, 1., smoothstep(0., 8., z));
    }
    // vetro: una tinta leggera uguale su tutta la casa, niente riflessi né pareti più scure che spezzino quello che c'è dietro
    float a = mix(.13 * forza, mix(1., notte > .5 ? .42 : .38, davanti), pieno); col = vec4(mix(lucido, c, pieno) * a, a);
  }`;
  const VA = COMUNE + `
  uniform mat4 M; uniform vec2 io; uniform vec3 foglia, tronco;
  layout(location=0) in vec3 p; layout(location=1) in vec4 n; layout(location=2) in vec4 q; layout(location=3) in float b0;
  out vec4 C;
  void main(){
    float b = quota0(b0), h = q.z, k = bordo(q.xy) * (1. - smoothstep(640., 740., distance(q.xy, io))); vec2 v = dietro(vec3(q.xy, b + h), b) - q.xy;
    for (int i = 1; i <= 4; i++) { vec2 x = q.xy + v * float(i) / 4.; k = min(k, smoothstep(1., 5., min(strade(x), via(x)))); k = min(k, smoothstep(10., 18., distance(x, io))); }
    float r = q.w * .0628, cs = cos(r), sn = sin(r); mat2 R = mat2(cs, sn, -sn, cs);
    vec3 P = vec3(q.xy + R * p.xy * h * k, b + p.z * h * k), N = vec3(R * n.xy, n.z);
    if (n.w > 1.5) { gl_Position = M * vec4(q.xy + (p.xy + vec2(.10, .14)) * h * k, b, 1.); C = vec4(.05, .06, .10, 1.) * p.z; if (terr.x > 0.) gl_Position = vec4(2., 2., 2., 1.); return; }
    C = vec4(mix(tronco, foglia * (.86 + .28 * fract(q.w * .137)), n.w) * (.66 + .22 * max(0., dot(N.xy, vec2(-.57, -.82))) + .26 * max(0., N.z)), 1.);
    gl_Position = M * vec4(P, 1.);
  }`;
  const FA = `#version 300 es
  precision highp float; in vec4 C; out vec4 col; void main(){ col = C; }`;
  const VO = COMUNE + `
  uniform vec2 sole; layout(location=0) in vec4 a0;
  void main(){ vec4 a = a0 * ${SCALE}; float z = a.z > .5 ? (${ALTEZZA} + a.z - 1.) * bordo(a.xy) : 0.; gl_Position = vec4((a.xy + sole * z - area.xy) * area.zw * 2. - 1., 0., 1.); }`;
  const FO = `#version 300 es
  precision mediump float; out vec4 col; void main(){ col = vec4(1.); }`;
  const VT = COMUNE + `
  uniform mat4 M; out vec2 u; void main(){ u = vec2(gl_VertexID & 1, gl_VertexID >> 1); gl_Position = M * vec4(area.xy + u / area.zw, 0., 1.); }`;
  const FT = `#version 300 es
  precision highp float; uniform sampler2D ombre; uniform float forza; in vec2 u; out vec4 col;
  void main(){ vec2 e = vec2(.7 / ${OM}.); float o = (texture(ombre, u + e).r + texture(ombre, u - e).r + texture(ombre, u + vec2(e.x, -e.y)).r + texture(ombre, u + vec2(-e.x, e.y)).r) * .25;
    vec2 b = smoothstep(vec2(0.), vec2(.06), u) * smoothstep(vec2(0.), vec2(.06), 1. - u); col = vec4(.10, .10, .20, 1.) * o * forza * b.x * b.y; }`;

  // ───────────── WebGL ─────────────
  let gl = null, G = null, caricato = null, prima = 0, conto = -1e9, vetri = [];
  const programma = (v, f) => {
    const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); }
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const U = {}; for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) - 1; i >= 0; i--) { const k = gl.getActiveUniform(p, i).name; U[k] = gl.getUniformLocation(p, k); }
    return {p, U};
  };
  const attr = (i, n, passo, da, ist) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, passo, da); if (ist) gl.vertexAttribDivisor(i, 1); };
  const immagine = (unita, w, h, dentro, formato, tipo, d, filtro) => {
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unita); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, dentro, w, h, 0, formato, tipo, d);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, filtro], [gl.TEXTURE_MAG_FILTER, filtro], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t;
  };
  const disimballa = () => { gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); };
  const cittaPossibile = () => typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext;
  // immagini: 0 distanza strade, 1 distanza percorso, 2 vetro, 3 quote, 4 ombre, 6 tipo e colori delle case
  const VICINI = 800, MAXA = 4000, vicini = new Float32Array(MAXA * 5); let quanti = 0, centro = null;
  const forma = () => { for (const [i, n, t, da] of [[0, 4, gl.SHORT, 0], [1, 3, gl.SHORT, 8], [2, 1, gl.UNSIGNED_SHORT, 14]]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, t, false, 16, da); } };
  function carica() {
    const g = G, buf = (b, t, d) => { gl.bindBuffer(t, b); gl.bufferData(t, d, gl.STATIC_DRAW); };
    gl.bindVertexArray(null);
    gl.bindVertexArray(g.vc); buf(g.bv, gl.ARRAY_BUFFER, D.V); forma(); buf(g.bi, gl.ELEMENT_ARRAY_BUFFER, D.I);
    gl.bindVertexArray(g.vs); gl.bindBuffer(gl.ARRAY_BUFFER, g.bv); forma(); buf(g.bs, gl.ELEMENT_ARRAY_BUFFER, D.S);
    gl.bindVertexArray(null);
    g.tex.forEach(t => t && gl.deleteTexture(t)); const N = D.LATO, B = gl.UNSIGNED_BYTE;
    g.tex = [immagine(0, N, N, gl.R8, gl.RED, B, D.dist, gl.LINEAR), immagine(1, N, N, gl.R8, gl.RED, B, D.perc.im, gl.LINEAR), immagine(2, SMAX, SMAX, gl.R8, gl.RED, B, D.stato, gl.NEAREST), immagine(3, SMAX, SMAX, gl.R32F, gl.RED, gl.FLOAT, D.basi, gl.NEAREST), null];
    g.tex[6] = immagine(6, SMAX, SMAX, gl.RGBA8, gl.RGBA, B, D.aspetto, gl.NEAREST);   // la 5 è di luoghi.js
    D.perc.nuovo = D.nuoveBasi = false; centro = null; conto = -1e9; caricato = D;
  }
  function ombre(U0) {
    const fb0 = gl.getParameter(gl.FRAMEBUFFER_BINDING), vp = gl.getParameter(gl.VIEWPORT), fb = gl.createFramebuffer(), t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, Math.log2(OM) + 1, gl.R8, OM, OM);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    gl.viewport(0, 0, OM, OM); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.disable(gl.STENCIL_TEST); gl.disable(gl.SCISSOR_TEST); gl.disable(gl.CULL_FACE); gl.colorMask(true, true, true, true);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    const U = U0(G.po, G.vc); gl.uniform1f(U.cresce, 1); gl.uniform2f(U.sole, .42, .60); gl.drawElements(gl.TRIANGLES, D.I.length, gl.UNSIGNED_INT, 0);
    gl.bindVertexArray(null); gl.bindFramebuffer(gl.FRAMEBUFFER, fb0); gl.viewport(...vp); gl.deleteFramebuffer(fb); gl.generateMipmap(gl.TEXTURE_2D);
    G.tex[4] = t;
  }
  function alberi(io) {   // solo quelli vicini: in un bosco sarebbero decine di migliaia
    if (centro && Math.hypot(io[0] - centro[0], io[1] - centro[1]) < 40) return;
    centro = io.slice(); const v = [], A = D.alberi;
    for (let i = 0; i < A.length; i += 4) { const d = Math.hypot(A[i] - io[0], A[i + 1] - io[1]); if (d < VICINI) v.push([d, i]); }
    if (v.length > MAXA) v.sort((a, b) => a[0] - b[0]);
    quanti = Math.min(MAXA, v.length);
    for (let i = 0; i < quanti; i++) { const a = v[i][1]; vicini.set(A.subarray(a, a + 4), i * 5); vicini[i * 5 + 4] = conRilievo ? app.quota(...lngLat(A[a], A[a + 1])) : 0; }
    gl.bindBuffer(gl.ARRAY_BUFFER, G.ba); gl.bufferSubData(gl.ARRAY_BUFFER, 0, vicini.subarray(0, quanti * 5));
  }
  // quali case sono di vetro: si ricalcola al massimo 8 volte al secondo guardando anche un po' avanti, così la casa è già di
  // vetro quando arrivi. Torna piena dopo un secondo che non copre più: niente sfarfallio agli incroci
  function aggiorna(C, io, av) {
    const t = performance.now() / 1000, dt = Math.min(.1, t - prima), rifai = t - conto > .125; prima = t;
    let attesa = false;
    if (rifai) {
      conto = t; const C2 = [C[0] + av[0] - io[0], C[1] + av[1] - io[1], C[2]];
      for (const c of D.case) {
        const d = Math.hypot(c.x - io[0], c.y - io[1]) - c.raggio; c.z = (c.q || 0) * terr[0] - terr[1];
        const k = d < VICINE ? Math.max(copre(c, C, io), av === io ? 0 : copre(c, C2, av)) : 0;
        if (k) { c.visto = t; c.vetro = k === 2 ? .12 : .12 + .3 * Math.min(1, Math.max(0, (d - 250) / 400)); }   // lontano da te resta più visibile
        c.verso = t - c.visto < 1 ? c.vetro : 1; if (!k && c.verso < 1) attesa = true;
      }
    } else attesa = true;
    let muove = false; vetri = [];
    D.case.forEach((c, i) => {
      if (c.a !== c.verso) { c.a += (c.verso - c.a) * (1 - Math.exp(-dt / .22)); if (Math.abs(c.a - c.verso) < .008) c.a = c.verso; D.stato[i] = Math.round(c.a * 255); muove = true; }
      if (c.a <= .985) vetri.push(c);
    });
    if (muove) map.triggerRepaint();
    else if (attesa && !timer) timer = setTimeout(() => { timer = 0; map.triggerRepaint(); }, 300);   // un ultimo controllo dopo che la mappa si è fermata
    return muove;
  }

  let terr = [0, 0, 0];
  function libera() {   // MapLibre non chiama onRemove quando si cambia stile: ci pensano stile() e onAdd
    if (!G) return; const g = G; G = null; caricato = null;
    luoghi.libera(); treni.libera(); for (const k of ['bv', 'bi', 'bs', 'bt', 'ba']) gl.deleteBuffer(g[k]); for (const k of ['vc', 'vs', 'va', 'vq']) gl.deleteVertexArray(g[k]);
    for (const k of ['pc', 'pa', 'po', 'pt']) gl.deleteProgram(g[k].p); g.tex.forEach(t => t && gl.deleteTexture(t));
  }
  const livello = {id: 'citta3d', type: 'custom', renderingMode: '3d',
    onAdd(m, g) {
      libera(); gl = g; if (!cittaPossibile()) return;
      G = {pc: programma(VS, FS), pa: programma(VA, FA), po: programma(VO, FO), pt: programma(VT, FT), tex: []};
      for (const k of ['bv', 'bi', 'bs', 'bt', 'ba']) G[k] = gl.createBuffer(); for (const k of ['vc', 'vs', 'va', 'vq']) G[k] = gl.createVertexArray();
      luoghi.prepara(gl, programma); treni.prepara(gl, programma, () => map.triggerRepaint());
      gl.bindVertexArray(G.va); gl.bindBuffer(gl.ARRAY_BUFFER, G.bt); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(AV), gl.STATIC_DRAW); attr(0, 3, 28, 0); attr(1, 4, 28, 12);
      gl.bindBuffer(gl.ARRAY_BUFFER, G.ba); gl.bufferData(gl.ARRAY_BUFFER, vicini.byteLength, gl.DYNAMIC_DRAW); attr(2, 4, 20, 0, true); attr(3, 1, 20, 16, true); gl.bindVertexArray(null);
    },
    onRemove: libera,
    render(_, m) {
      const z = map.getZoom(); if (!G || !D || z < 14.05) return;
      try { disegna(m, z); } catch (e) { console.warn('città 3D', e); G = null; }
    }};
  // i treni che passano su un ponte: dopo l'impalcato, con la stessa profondità che usa ponti3d.js
  let suiPonti = null;
  const livelloPonti = {id: 'treni3d', type: 'custom', renderingMode: '3d',
    render() {
      const f = suiPonti; suiPonti = null; if (!G || !f) return;
      try { f(); } catch (e) { console.warn('treni 3D', e); }
    }};
  function disegna(m, z) {
    const s = 1 / D.K, M = new Float32Array(16), sc = app.scuro(), T = map.terrain;
    for (let r = 0; r < 4; r++) { M[r] = m[r] * s; M[4 + r] = -m[4 + r] * s; M[8 + r] = m[8 + r] * s; M[12 + r] = m[r] * D.cx + m[4 + r] * D.cy + m[12 + r]; }
    const tr = map.transform, c = tr.getCameraPosition(), C = [...metri(c.lngLat.lng, c.lngLat.lat), c.altitude - (T ? tr.elevation : 0)];
    if (Math.hypot(C[0], C[1]) > 9000) return;   // dati di un altro posto: quelli giusti stanno arrivando
    terr = T ? [T.exaggeration, tr.elevation, 0] : [0, 0, 0];
    gl.bindVertexArray(null); quote(); percorso(); disimballa();
    if (caricato !== D) carica();
    const p = app.io(), io = p ? metri(p[1], p[0]) : [1e6, 1e6], h = app.direzione() * Math.PI / 180, av = p && app.inMarcia() ? [io[0] + Math.sin(h) * 16, io[1] + Math.cos(h) * 16] : io;
    const cambia = aggiorna(C, io, av), vista = p && Math.hypot(...io) < D.RAGGIO ? io : metri(map.getCenter().lng, map.getCenter().lat);
    G.tex.forEach((t, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); });
    if (cambia) { gl.activeTexture(gl.TEXTURE2); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, SMAX, Math.ceil(D.case.length / SMAX), gl.RED, gl.UNSIGNED_BYTE, D.stato); }
    if (D.perc.nuovo) { gl.activeTexture(gl.TEXTURE1); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, D.LATO, D.LATO, gl.RED, gl.UNSIGNED_BYTE, D.perc.im); D.perc.nuovo = false; }
    if (D.nuoveBasi) { gl.activeTexture(gl.TEXTURE3); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, SMAX, SMAX, gl.RED, gl.FLOAT, D.basi); D.nuoveBasi = false; }
    const cresce = Math.min(1, Math.max(0, (z - 14.05) / .75));
    const usa = ({p, U}, v) => {
      gl.useProgram(p); gl.bindVertexArray(v); gl.uniformMatrix4fv(U.M, false, M); gl.uniform3f(U.cam, ...C); gl.uniform2f(U.io, ...vista); gl.uniform3f(U.terr, ...terr); gl.uniform1f(U.cresce, cresce); gl.uniform1f(U.raggio, D.oltre);
      gl.uniform4f(U.area, -D.RAGGIO, -D.RAGGIO, 1 / (2 * D.RAGGIO), 1 / (2 * D.RAGGIO)); gl.uniform1i(U.dist, 0); gl.uniform1i(U.rotta, 1); gl.uniform1i(U.stato, 2); gl.uniform1i(U.basi, 3); gl.uniform1i(U.ombre, 4); gl.uniform1i(U.aspetto, 6); return U;
    };
    if (!T && !G.tex[4]) ombre(usa);
    gl.disable(gl.CULL_FACE); gl.disable(gl.STENCIL_TEST); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    let U; gl.depthMask(false);
    luoghi.quote(D, nQuote, conRilievo ? (x, y) => app.quota(...lngLat(x, y)) : null); luoghi.terra(D, usa, sc, z);
    clearTimeout(ondeT); if (app.acqua().scorre && luoghi.bagnati(D, M)) ondeT = setTimeout(() => map.triggerRepaint(), 66);   // da fermi l'acqua delle piscine si muove, con la stessa pausa di acqua.js
    if (!T) { U = usa(G.pt, G.vq); gl.uniform1f(U.forza, (sc ? .30 : .20) * cresce); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    alberi(vista); U = usa(G.pa, G.va);
    if (sc) { gl.uniform3f(U.foglia, .20, .36, .30); gl.uniform3f(U.tronco, .22, .20, .21); } else { gl.uniform3f(U.foglia, .42, .66, .46); gl.uniform3f(U.tronco, .52, .44, .40); }
    if (quanti) { if (!T) gl.drawArraysInstanced(gl.TRIANGLES, 0, nOmbra, quanti); gl.depthMask(true); gl.drawArraysInstanced(gl.TRIANGLES, nOmbra, AV.length / 7 - nOmbra, quanti); }
    gl.depthMask(true); luoghi.solidi(usa, sc, io, z);
    treni.muovi(M, z, [D.cx, D.cy, ...M.subarray(12)].join(), nQuote, conRilievo ? (x, y) => app.quota(...lngLat(x, y)) : null); treni.disegna(usa, sc, z, false, !!T);
    suiPonti = () => {
      const dr = map.painter.depthRangeFor3D; disimballa(); G.tex.forEach((t, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); });
      gl.disable(gl.CULL_FACE); gl.disable(gl.STENCIL_TEST); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      if (!T) gl.depthRange(0, dr[1] * .5); treni.disegna(usa, sc, z, true, !!T); gl.depthRange(...dr); gl.bindVertexArray(null); gl.activeTexture(gl.TEXTURE0);
    };
    U = usa(G.pc, G.vc);
    gl.uniform1f(U.notte, +sc); gl.uniform1f(U.spigoli, 0); gl.uniform1f(U.forza, sc ? 1.15 : 1);
    const col = sc ? [[.72, .73, .86], [.55, .70, .95]] : [[1, 1, 1], [.80, .90, 1]];
    ['filo', 'lucido'].forEach((k, i) => gl.uniform3f(U[k], ...col[i]));
    const dueGiri = f => { gl.colorMask(false, false, false, false); f(); gl.colorMask(true, true, true, true); f(); };   // prima solo la profondità: poi si colora solo la faccia più vicina, e sotto resta la mappa
    gl.uniform1f(U.passo, 0); dueGiri(() => gl.drawElements(gl.TRIANGLES, D.I.length, gl.UNSIGNED_INT, 0));   // case piene
    if (vetri.length) {                                                                         // di vetro: di ognuna solo la faccia più vicina
      gl.uniform1f(U.passo, 1); dueGiri(() => { for (const c of vetri) gl.drawElements(gl.TRIANGLES, c.n, gl.UNSIGNED_INT, c.i0 * 4); });
    }
    gl.bindVertexArray(G.vs); gl.uniform1f(U.spigoli, sc ? .16 : .32); gl.drawElements(gl.LINES, D.S.length, gl.UNSIGNED_INT, 0);
    gl.bindVertexArray(null); gl.activeTexture(gl.TEXTURE0);
  }

  return {
    GRIGI, colori,
    // da chiamare a ogni cambio di stile, dopo aver aggiunto i livelli dell'app
    stile(m, on) {
      if (map !== m) {
        map = m; let u = 0; map.on('move', () => { const t = performance.now(); if (t - u > 400) { u = t; chiedi(); } }); map.on('moveend', chiedi); map.on('sourcedata', e => {
          if (e.sourceId === 'openmaptiles' && e.sourceDataType === 'metadata') chiedi();
          if (e.sourceId === 'quote3d' && e.tile) { clearTimeout(this._t); this._t = setTimeout(() => { quoteVecchie = true; if (attiva) map.triggerRepaint(); }, 300); }
        });
      }
      attiva = on; if (!map.getLayer('citta3d')) libera();
      if (!on) { D = chiesto = null; treni.dati(null); nRich++; if (W) { W.terminate(); W = null; } return; }   // stile classico: si libera la memoria
      if (!map.getLayer('citta3d')) {   // sopra strade e traffico, sotto scritte e percorso
        const L = map.getStyle().layers, i = L.findLastIndex(l => (l['source-layer'] === 'transportation' && l.type === 'line') || /^speed/.test(l.id));
        map.addLayer(livello, (L.slice(i + 1).find(l => l.type === 'symbol' || /^(next|route)-/.test(l.id)) || {}).id);
      }
      if (map.getLayer('ponti3d') && !map.getLayer('treni3d')) { const L = map.getLayersOrder(); map.addLayer(livelloPonti, L[L.indexOf('ponti3d') + 1]); }   // getStyle() non elenca i livelli WebGL
      chiedi();
    },
    get dati() { return attiva ? D : null; },   // servono anche a campi.js
    get _dbg() { return {D, vetri, quanti, conRilievo, G, chiesto, W, treni: treni._dbg}; },
  };
}
