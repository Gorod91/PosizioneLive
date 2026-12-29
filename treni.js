// Treni nello stile 3D: convogli inventati che corrono sui binari veri. Usato da citta3d.js con creaTreni(COMUNE, app).
// - I binari li prepara treni-dati.js. Quanti treni, di che tipo e quando passano è a caso; dove c'è il doppio binario tengono la sinistra.
// - Mai un treno sui binari che incrociano la strada di chi guida (percorso, o strada davanti all'auto): confonderebbe le idee.
// - Davanti al percorso il treno diventa trasparente, come le case. In galleria sparisce all'imbocco; sui ponti di ponti3d.js sta sopra.
// - Da fermi la mappa si ridisegna 15 volte al secondo solo se si vede un treno; dopo due minuti senza muoverla si fermano, per la batteria.
/* global maplibregl */
/* exported creaTreni */
function creaTreni(COMUNE, app) {
  const OGNI = 66, PAUSA = 120, MASSIMO = 6, Z0 = 14.5, POSTI = 19, DIETRO = 300;   // ms fra i disegni da fermi; secondi; treni insieme; zoom da cui si vedono; numeri per vagone; metri di percorso già fatto che contano ancora

  // ───────────── modelli: x in avanti, y a sinistra, z in su, metri veri ─────────────
  const [LIVREA, FASCIA, VETRO, TETTO, NERO, FARO, METALLO, OMBRA] = Array.from({length: 8}, (_, i) => i);
  let A = [];
  const tri = (a, b, c, k) => { const u = b.map((v, i) => v - a[i]), w = c.map((v, i) => v - a[i]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...n) || 1; for (const p of [a, b, c]) A.push(...p, n[0] / l, n[1] / l, n[2] / l, k); };
  const quad = (a, b, c, d, k) => { tri(a, b, c, k); tri(a, c, d, k); };
  const cubo = (x0, x1, y0, y1, z0, z1, k, su = k) => {
    const p = (i, j, h) => [i ? x1 : x0, j ? y1 : y0, h ? z1 : z0];
    quad(p(0, 0, 0), p(1, 0, 0), p(1, 0, 1), p(0, 0, 1), k); quad(p(1, 1, 0), p(0, 1, 0), p(0, 1, 1), p(1, 1, 1), k); quad(p(1, 0, 0), p(1, 1, 0), p(1, 1, 1), p(1, 0, 1), k); quad(p(0, 1, 0), p(0, 0, 0), p(0, 0, 1), p(0, 1, 1), k); quad(p(0, 0, 1), p(1, 0, 1), p(1, 1, 1), p(0, 1, 1), su);
  };
  // cassa: la sagoma (y, z) ripetuta lungo x, più stretta e bassa verso il muso. colore(tratto, lato della sagoma)
  const SAGOMA = [[1.25, .75], [1.5, 1.05], [1.5, 1.75], [1.48, 2.85], [1.4, 3.3], [.95, 3.85], [0, 4]], LATI = [FASCIA, FASCIA, VETRO, LIVREA, FASCIA, TETTO];   // la guida si vede dall'alto: il colore gira anche sul bordo del tetto
  const cassa = (T, colore = (_, j) => LATI[j], punte = LIVREA) => {   // T: [x, larghezza, altezza]
    const giro = ([x, l, a]) => { const d = SAGOMA.map(([y, z]) => [x, y * l, .75 + (z - .75) * a]); return [...d.map(([, y, z]) => [x, -y, z]), ...d.slice(0, -1).reverse()]; }, G = T.map(giro), n = SAGOMA.length - 1;
    for (let i = 1; i < G.length; i++) for (let j = 0; j < 2 * n; j++) quad(G[i - 1][j], G[i][j], G[i][j + 1], G[i - 1][j + 1], colore(i, j < n ? j : 2 * n - 1 - j));
    for (const [g, d] of [[G[0], 0], [G[G.length - 1], 1]]) for (let j = 1; j < 2 * n; j++) if (d) tri(g[0], g[j], g[j + 1], punte); else tri(g[0], g[j + 1], g[j], punte);
  };
  const carrelli = L => { for (const d of [-1, 1]) cubo(d * L * .34 - 1.7, d * L * .34 + 1.7, -1.1, 1.1, .1, .8, NERO); };
  const fari = (x, y, z) => { for (const d of [-1, 1]) cubo(x - .1, x + .16, d * y - .24, d * y + .24, z - .2, z + .2, FARO); };
  const F = {
    // muso inclinato col parabrezza
    testa() { const x = 12.3; carrelli(24); cassa([[-x, 1, 1], [9.6, 1, 1], [11, .97, .9], [x, .9, .52]], (i, j) => i === 1 ? LATI[j] : i === 3 ? (j > 2 ? VETRO : FASCIA) : j === 2 ? VETRO : j < 2 ? FASCIA : LIVREA, FASCIA); fari(x, .85, 1.5); },
    carrozza() { carrelli(24); cassa([[-12.3, 1, 1], [12.3, 1, 1]]); cubo(-5, 5, -.7, .7, 3.9, 4.25, METALLO); },
    freccia() { carrelli(24); cassa([[-12.3, 1, .94], [6.5, 1, .94], [9, .96, .82], [11, .82, .6], [12.3, .56, .32]], (i, j) => i === 1 ? LATI[j] : i === 2 ? (j === 2 ? VETRO : j < 2 ? FASCIA : LIVREA) : i === 3 ? (j > 3 ? VETRO : LIVREA) : LIVREA); fari(11.6, .72, 1.35); },
    locomotiva() { carrelli(17); cassa([[-8.4, .86, .6], [-7.4, .98, .92], [-5.8, 1, 1], [5.8, 1, 1], [7.4, .98, .92], [8.4, .86, .6]], (i, j) => i === 1 || i === 5 ? (j > 2 ? VETRO : FASCIA) : j < 2 ? FASCIA : j < 4 ? LIVREA : TETTO, FASCIA); fari(8.4, .8, 1.5); cubo(-3.5, 3.5, -.6, .6, 3.9, 4.3, METALLO); },
    // merci
    container() { carrelli(18); cubo(-9.2, 9.2, -1.3, 1.3, .8, 1.15, NERO); cubo(-8.9, -.15, -1.25, 1.25, 1.15, 3.9, LIVREA); cubo(.15, 8.9, -1.25, 1.25, 1.15, 3.9, FASCIA); },
    cisterna() { carrelli(15); cubo(-7.4, 7.4, -.9, .9, .8, 1.1, NERO); const n = 10, g = (x, r) => Array.from({length: n}, (_, i) => { const a = i / n * 2 * Math.PI; return [x, Math.cos(a) * r, 2.45 + Math.sin(a) * r]; }), S = [[-7.2, .7], [-6.6, 1.35], [6.6, 1.35], [7.2, .7]].map(([x, r]) => g(x, r));
      for (let i = 1; i < 4; i++) for (let j = 0; j < n; j++) { const k = (j + 1) % n; quad(S[i - 1][j], S[i - 1][k], S[i][k], S[i][j], LIVREA); } for (let j = 1; j + 1 < n; j++) { tri(S[0][0], S[0][j + 1], S[0][j], LIVREA); tri(S[3][0], S[3][j], S[3][j + 1], LIVREA); } cubo(-.6, .6, -.5, .5, 3.7, 4.05, METALLO); },
    carro() { carrelli(15); cubo(-7.4, 7.4, -1.35, 1.35, .8, 3.1, LIVREA); const p = (x, y, z) => [x, y, z]; for (const d of [-1, 1]) { const a = p(-7.4, d * 1.4, 3.1), b = p(7.4, d * 1.4, 3.1), c = p(7.4, 0, 3.9), e = p(-7.4, 0, 3.9); if (d < 0) quad(a, b, c, e, METALLO); else quad(b, a, e, c, METALLO); } for (const x of [-7.4, 7.4]) tri(p(x, x > 0 ? -1.4 : 1.4, 3.1), p(x, x > 0 ? 1.4 : -1.4, 3.1), p(x, 0, 3.9), METALLO); for (let x = -5.5; x < 7; x += 3.6) for (const y of [-1.42, 1.35]) cubo(x, x + .25, y, y + .07, .8, 3.1, NERO); },
  };
  const LUNGO = {testa: 24.6, carrozza: 24.6, freccia: 24.6, locomotiva: 16.8, container: 18.4, cisterna: 14.8, carro: 14.8}, NOMI = Object.keys(LUNGO);

  // ───────────── convogli: tutti inventati, senza marchi ─────────────
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), caso = (a, b) => a + Math.random() * (b - a), uno = l => l[Math.floor(Math.random() * l.length)];
  const COLORI = {regionale: [['#f3f4f2', '#2f9a62'], ['#eef1f5', '#2f6fd0'], ['#f5f1e6', '#e08a35']], intercity: [['#eceff3', '#3a6ea8'], ['#e9ebee', '#c4473d']], veloce: [['#c63a34', '#8f2a2c'], ['#e9ebef', '#c63a34'], ['#7c2f3c', '#5b2230']], locomotiva: [['#3f7f68', '#e8e4d8'], ['#c4473d', '#e9ebee'], ['#3a5f9c', '#e9ebee']], merci: ['#c9553f', '#3f78b5', '#4c9a6a', '#e0a13a', '#8b8f99', '#b7bcc6', '#7a5a8c', '#d97b45']};
  function componi(tipo) {   // vagoni dalla testa alla coda: [modello, girato, colore 1, colore 2, luce: 1 davanti, -1 dietro]
    const C = tipo === 'merci' ? null : uno(COLORI[tipo]).map(rgb), V = (m, giro = 1, luce = 0, c = C) => ({m: NOMI.indexOf(m), L: LUNGO[m], giro, luce, a: c[0], b: c[1]}), n = {regionale: 2 + Math.floor(caso(0, 4)), intercity: 5 + Math.floor(caso(0, 4)), veloce: 6, merci: 8 + Math.floor(caso(0, 8))}[tipo];
    const loco = luce => V('locomotiva', 1, luce, uno(COLORI.locomotiva).map(rgb));
    if (tipo === 'regionale') return [V('testa', 1, 1), ...Array.from({length: n}, () => V('carrozza')), V('testa', -1, -1)];
    if (tipo === 'veloce') return [V('freccia', 1, 1), ...Array.from({length: n}, () => V('carrozza')), V('freccia', -1, -1)];
    if (tipo === 'intercity') return [loco(1), ...Array.from({length: n}, () => V('carrozza'))];
    const misto = Math.random() < .5, solo = uno(['container', 'cisterna', 'carro']); return [loco(1), ...Array.from({length: n}, () => V(misto ? uno(['container', 'container', 'cisterna', 'carro']) : solo, 1, 0, [rgb(uno(COLORI.merci)), rgb(uno(COLORI.merci))]))];
  }
  const VELOCE = {regionale: [24, 34], intercity: [30, 40], veloce: [44, 58], merci: [16, 23]};   // metri al secondo

  // ───────────── movimento ─────────────
  let D = null, treni = [], prossimo = 0, prima = 0, passo = 1, mossa = 0, vista = '', timer = 0, ultimaM = null, disegna_ = null, nQ = -1;
  const punto = (b, s, o) => {   // posto e direzione a s metri dall'inizio; oltre i capi si prosegue dritti
    const p = b.p; let i = 1, j = p.length / 3 - 1; while (i < j) { const m = (i + j) >> 1; if (p[m * 3 + 2] < s) i = m + 1; else j = m; }
    const k = i * 3, L = p[k + 2] - p[k - 1] || 1, t = (s - p[k - 1]) / L, dx = (p[k] - p[k - 3]) / L, dy = (p[k + 1] - p[k - 2]) / L; o[0] = p[k - 3] + dx * L * t; o[1] = p[k - 2] + dy * L * t; o[2] = dx; o[3] = dy; o[4] = i; o[5] = t; return o;
  };
  const divide = (a, b) => a.n.some(i => b.n.includes(i));   // due binari con un tratto in comune
  const libero = (b, s, lungo, verso) => treni.every(t => !divide(t.b, b) || (t.b === b && t.verso === verso && Math.abs(t.s - s) > Math.max(t.lungo, lungo) + 500));
  const siVede = (x, y, m = 1.25) => { const M = ultimaM; if (!M) return false; const c = M[3] * x + M[7] * y + M[15]; return c > 0 && Math.abs(M[0] * x + M[4] * y + M[12]) < c * m && Math.abs(M[1] * x + M[5] * y + M[13]) < c * m; };
  const O = new Float64Array(6), Q = new Float64Array(6);
  // ---- binari vietati: quelli che da qualche parte incrociano il percorso ancora da fare, anche su un ponte o in un sottopasso
  let visto = null;   // percorso con cui sono stati cercati gli incroci
  const metri = (lng, lat) => { const m = maplibregl.MercatorCoordinate.fromLngLat([lng, lat]); return [(m.x - D.cx) * D.K, (D.cy - m.y) * D.K]; };
  function incroci(b, ax, ay, bx, by, f) {   // f(quanto manca, da 0 a 1 lungo a-b) per ogni punto in cui il binario taglia il segmento
    const p = b.p, dx = bx - ax, dy = by - ay; if (Math.max(ax, bx) < b.x0 || Math.min(ax, bx) > b.x1 || Math.max(ay, by) < b.y0 || Math.min(ay, by) > b.y1) return;
    for (let i = 3; i < p.length; i += 3) { const ex = p[i] - p[i - 3], ey = p[i + 1] - p[i - 2], den = dx * ey - dy * ex; if (!den) continue; const t = ((p[i - 3] - ax) * ey - (p[i - 2] - ay) * ex) / den, u = ((p[i - 3] - ax) * dy - (p[i - 2] - ay) * dx) / den; if (t >= 0 && t <= 1 && u >= 0 && u <= 1) f(t); }
  }
  function vieta(ora) {
    if (!D) return; const R = app.percorso(), pts = R && R.pts;
    if (!visto || visto.D !== D || visto.pts !== pts) {
      visto = {D, pts}; const P = pts ? pts.map(q => metri(q[1], q[0])) : [];
      for (const b of D.binari) {
        if (b.x0 == null) { b.x0 = b.y0 = 1e9; b.x1 = b.y1 = -1e9; for (let i = 0; i < b.p.length; i += 3) { b.x0 = Math.min(b.x0, b.p[i]); b.x1 = Math.max(b.x1, b.p[i]); b.y0 = Math.min(b.y0, b.p[i + 1]); b.y1 = Math.max(b.y1, b.p[i + 1]); } }
        b.ultimo = -1e9; for (let i = 1; i < P.length; i++) incroci(b, ...P[i - 1], ...P[i], t => { b.ultimo = Math.max(b.ultimo, R.cum[i - 1] + (R.cum[i] - R.cum[i - 1]) * t); });   // metri di percorso dell'ultimo incrocio
      }
    }
    const s = app.sAdesso(), io = app.io(), marcia = app.inMarcia(), q = io && metri(io[1], io[0]), h = app.direzione() * Math.PI / 180, sx = Math.sin(h), sy = Math.cos(h);
    for (const b of D.binari) {
      if (q && marcia) { incroci(b, q[0] - sx * 150, q[1] - sy * 150, q[0] + sx * 800, q[1] + sy * 800, () => { b.fino = ora + 20; }); }
      else if (b.fino && b.vietato) b.fino = ora + 20;   // fermo al passaggio a livello: resta vietato
      b.vietato = b.ultimo > s - DIETRO || b.fino > ora;
    }
    for (const t of treni) if (t.b.vietato) t.via = true;
  }
  function nuovoTreno(subito) {   // subito: i binari sono appena arrivati, il treno può essere già a metà strada
    if (!D || !D.binari.length) return; const B = D.binari.filter(b => !b.vietato); if (!B.length) return; let r = Math.random() * B.reduce((a, b) => a + b.L, 0), b = B[0]; for (const q of B) { b = q; r -= q.L; if (r < 0) break; }
    const tipo = b.lato ? uno(['regionale', 'regionale', 'intercity', 'veloce', 'merci']) : uno(['regionale', 'regionale', 'regionale', 'merci']), vagoni = componi(tipo), lungo = vagoni.reduce((a, v) => a + v.L + .5, 0);
    const verso = b.lato ? -b.lato : Math.random() < .5 ? 1 : -1, dentro = subito ? caso(0, b.L) : 0, s = verso > 0 ? dentro : b.L - dentro; if (!libero(b, s, lungo, verso)) return;
    if (subito === 'nascosto') for (let d = 0; d <= lungo; d += 40) { punto(b, s - verso * d, O); if (siVede(O[0], O[1])) return; }   // non deve comparire dal nulla sotto gli occhi
    treni.push({b, s, verso, v: caso(...VELOCE[tipo]), tipo, vagoni, lungo, a: 1});
  }
  const quanti = () => D ? Math.min(MASSIMO, Math.ceil(D.binari.reduce((a, b) => a + (b.vietato ? 0 : b.L), 0) / 2600)) : 0;
  function dati(N) {   // dati nuovi: il centro è cambiato, ogni treno si riaggancia al binario su cui era
    const V = D; D = N; nQ = -1; if (!N) { visto = null; treni = []; ultimaM = null; clearTimeout(timer); return; }
    if (V) treni = treni.filter(t => {
      const su = d => { punto(t.b, t.s - t.verso * d, O); return [(V.cx + O[0] / V.K - N.cx) * N.K, (N.cy - V.cy + O[1] / V.K) * N.K, O[2] * t.verso, O[3] * t.verso]; }, a = su(0), z = su(t.lungo * .5); let meglio = null;
      for (const b of N.binari) { const q = aggancia(b, a); if (!q || q.d > 3) continue; const c = aggancia(b, z), voto = q.d + (c ? Math.min(20, c.d) : 20); if (!meglio || voto < meglio.voto) meglio = {b, voto, ...q}; }
      if (!meglio) return false; t.b = meglio.b; t.s = meglio.s; t.verso = meglio.verso; return true;
    });
    if (V) for (const b of N.binari) for (const o of V.binari) if (o.fino) { const m = o.p.length / 6 | 0, q = aggancia(b, [(V.cx + o.p[m * 3] / V.K - N.cx) * N.K, (N.cy - V.cy + o.p[m * 3 + 1] / V.K) * N.K, 0, 0]); if (q && q.d < 3) { b.fino = Math.max(b.fino || 0, o.fino); b.vietato = o.vietato; } }
    vieta(performance.now() / 1000);
    const primo = !V || !treni.length; for (let i = 0; i < 12 && treni.length < quanti(); i++) nuovoTreno(primo && !ultimaM ? 'primo' : 'nascosto');
  }
  function aggancia(b, [x, y, dx, dy]) {
    let r = null; const p = b.p; for (let i = 3; i < p.length; i += 3) { const ex = p[i] - p[i - 3], ey = p[i + 1] - p[i - 2], L = p[i + 2] - p[i - 1]; if (!L) continue; const w = (ex * dx + ey * dy) / L; if ((dx || dy) && Math.abs(w) < .8) continue; const t = Math.max(0, Math.min(1, ((x - p[i - 3]) * ex + (y - p[i - 2]) * ey) / L / L)), d = Math.hypot(p[i - 3] + ex * t - x, p[i - 2] + ey * t - y); if (!r || d < r.d) r = {d, s: p[i - 1] + L * t, verso: Math.sign(w)}; } return r;
  }
  function avanza() {
    const ora = performance.now() / 1000, dt = Math.min(.7, ora - prima); prima = ora; passo += ((ora - mossa < PAUSA ? 1 : 0) - passo) * (1 - Math.exp(-dt / .8)); if (passo < .02) passo = 0;
    vieta(ora); for (const t of treni) if (t.via) t.a -= dt / .8; treni = treni.filter(t => t.a > 0);   // chi si trova su un binario appena vietato svanisce
    for (const t of treni) {   // chi ne raggiunge un altro sullo stesso binario rallenta e lo segue
      let v = t.v; for (const o of treni) if (o !== t && o.b === t.b && o.verso === t.verso) { const spazio = (o.s - t.s) * t.verso - o.lungo; if (spazio > -o.lungo && spazio < 250) v = Math.min(v, o.v * Math.max(0, Math.min(1, spazio / 120))); }
      t.s += t.verso * v * dt * passo;
    }
    const n = treni.length; treni = treni.filter(t => t.verso > 0 ? t.s - t.lungo < t.b.L : t.s + t.lungo > 0); if (treni.length < n) prossimo = ora + caso(2, 15);
    if (passo > 0 && treni.length < quanti() && ora > prossimo) { nuovoTreno(false); prossimo = ora + caso(3, 15); }
  }
  const inVista = () => treni.some(t => { for (let d = 0; d <= t.lungo; d += 25) { const s = t.s - t.verso * d; if (s < 0 || s > t.b.L) continue; punto(t.b, s, O); if (siVede(O[0], O[1], 1.1)) return true; } return false; });
  function sveglia() {   // da fermi: se si vede un treno si ridisegna, altrimenti si fa solo il conto
    clearTimeout(timer); if (!D || !D.binari.length || passo === 0) return;
    const v = inVista(); timer = setTimeout(() => { if (!D || document.hidden) return void (timer = setTimeout(sveglia, 1000)); if (v) disegna_(); else { avanza(); sveglia(); } }, v ? OGNI : 500);
  }

  // ───────────── WebGL ─────────────
  const VS = COMUNE + `
  uniform mat4 M; uniform vec3 tinte[8]; uniform float notte, largo, alto, davanti;
  layout(location=0) in vec3 p; layout(location=1) in vec4 n; layout(location=2) in vec4 q; layout(location=3) in vec4 w; layout(location=4) in vec4 e; layout(location=5) in vec3 c1; layout(location=6) in vec4 c2;
  // q: x, y, quota dietro e davanti; w: verso, inizio e fine del pezzo che si vede; e: alzata dietro e davanti, luce, mezzo passo fra i carrelli
  out vec3 C, P; flat out float pieno; out vec2 x; flat out vec3 taglio; flat out float base;
  void main(){
    int k = int(n.w + .5); pieno = c2.w; mat2 R = mat2(w.x, w.y, -w.y, w.x); float t = clamp(p.x / e.w * .5 + .5, -.4, 1.4), b = mix(quota0(q.z) + e.x, quota0(q.w) + e.y, t), g = bordo(q.xy);
    P = vec3(q.xy + R * (p.xy * vec2(1., largo)), b + p.z * alto * g); base = b; x = vec2(p.x, p.z); taglio = vec3(w.zw, float(k));
    vec3 N = vec3(R * n.xy, n.z); vec3 c = k == 0 ? c1 : k == 1 ? c2.rgb : tinte[k]; if (notte > .5 && k < 2) c *= vec3(.52, .53, .62);
    float luce = .70 + .2 * max(0., dot(N.xy, vec2(-.57, -.82))) + .28 * max(0., N.z); if (k == ${FARO}) { c = e.z > .5 ? vec3(1., .97, .86) : e.z < -.5 ? vec3(.95, .16, .12) : tinte[${NERO}]; luce = 1.; } if (k == ${VETRO} && notte > .5) luce = 1.;
    C = c * luce; gl_Position = g < .05 ? vec4(2., 2., 2., 1.) : M * vec4(P, 1.);
    if (davanti > 0.) { vec4 v = M * vec4(P.xy + normalize(cam.xy - P.xy) * davanti * .5, P.z + davanti, 1.); gl_Position.z = v.z / v.w * gl_Position.w; }   // sul ponte: un po' davanti all'impalcato, che fa lo stesso
  }`;
  const FS = COMUNE + `
  uniform float notte, sopra, forza; in vec3 C, P; flat in float pieno; in vec2 x; flat in vec3 taglio; flat in float base; out vec4 col;
  void main(){
    if (x.x < taglio.x || x.x > taglio.y) discard;
    if (taglio.z > 6.5) { col = vec4(.04, .05, .09, 1.) * .30 * forza * pieno; return; }
    vec3 c = C; if (taglio.z > 1.5 && taglio.z < 2.5) { float w = fwidth(x.x) / 2.4, f = abs(fract(x.x / 2.4) - .5); c *= mix(1. - .45 * smoothstep(.40 - w, .40 + w, f), .92, smoothstep(.3, .8, w)); }   // montanti fra i finestrini
    float a = 1.; if (sopra < .5) { vec2 g = dietro(P, base); a = 1. - .62 * (1. - smoothstep(1., 6., via(g))); }
    a *= forza * pieno; col = vec4(c * a, a);
  }`;
  let gl = null, G = null;
  const TINTE = {light: ['#ffffff', '#ffffff', '#39424f', '#aeb3bd', '#33343c', '#ffffff', '#8d929c', '#000000'], dark: ['#ffffff', '#ffffff', '#ffcf7a', '#565b69', '#16171d', '#ffffff', '#5b606c', '#000000']};
  const attr = (i, n, passo, da, ist) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, passo, da); if (ist) gl.vertexAttribDivisor(i, 1); };
  function libera() { if (!G) return; for (const m of G.M) { gl.deleteBuffer(m.bf); gl.deleteBuffer(m.bi); gl.deleteVertexArray(m.v); } gl.deleteProgram(G.p.p); G = null; }

  // un vagone poggia su due punti del binario: così nelle curve il convoglio si piega
  function stendi(largo, quota) {
    for (const m of G.M) m.terra.length = m.ponte.length = 0;
    const K = D.K, mu = s => Math.max(0, Math.min(1, s));
    for (const t of treni) {
      const b = t.b, fuori = b.lato ? Math.max(0, (largo * 3 - 3.8) / 2) : 0; let d = 0;   // più larghi del vero: sul doppio binario ognuno si scosta un po', verso l'esterno
      if (quota && !b.q) { const n = b.p.length / 3; b.q = new Float32Array(n); for (let i = 0; i < n; i++) b.q[i] = quota(b.p[i * 3], b.p[i * 3 + 1]); }
      for (const v of t.vagoni) {
        const mezzo = v.L / 2, c = d + mezzo, sc = t.s - t.verso * c, pa = v.L * .34; d += v.L + .5;
        const da = t.verso > 0 ? -sc : sc - b.L, a = t.verso > 0 ? b.L - sc : sc; if (da > mezzo || a < -mezzo) continue;   // da, a: il pezzo di vagone che sta sul binario
        punto(b, sc + t.verso * pa, O); punto(b, sc - t.verso * pa, Q); let dx = O[0] - Q[0], dy = O[1] - Q[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
        const x = (O[0] + Q[0]) / 2 - dy * fuori, y = (O[1] + Q[1]) / 2 + dx * fuori; if (Math.max(Math.abs(x), Math.abs(y)) > D.RAGGIO) continue;
        const alt = o => quota ? b.q[o[4] - 1] + (b.q[o[4]] - b.q[o[4] - 1]) * mu(o[5]) : 0, h = Math.atan2(dx, dy) * 180 / Math.PI, su = o => app.ponte ? app.ponte((D.cx + o[0] / K) * 360 - 180, Math.atan(Math.sinh(Math.PI * (1 - 2 * (D.cy - o[1] / K)))) * 180 / Math.PI, h) : 0;
        let q1 = alt(Q), q2 = alt(O), s1 = su(Q), s2 = su(O), t0 = da, t1 = a; const suPonte = s1 > .25 || s2 > .25; if (v.giro < 0) { [q1, q2, s1, s2] = [q2, q1, s2, s1]; [t0, t1] = [-a, -da]; dx = -dx; dy = -dy; }
        (suPonte ? G.M[v.m].ponte : G.M[v.m].terra).push(x, y, q1, q2, dx, dy, t0, t1, s1, s2, v.luce, pa, ...v.a, ...v.b, t.a);
      }
    }
  }
  return {
    dati, libera,
    prepara(g, programma, ridisegna) {
      libera(); gl = g; disegna_ = ridisegna; G = {p: programma(VS, FS), M: []};
      for (const k of NOMI) { A = []; const l = LUNGO[k] / 2; quad([-l, -1.7, .05], [l + .5, -1.7, .05], [l + .5, 2.3, .05], [-l, 2.3, .05], OMBRA); F[k]();
        const m = {v: gl.createVertexArray(), bf: gl.createBuffer(), bi: gl.createBuffer(), n: A.length / 7 - 6, terra: [], ponte: []}; gl.bindVertexArray(m.v); gl.bindBuffer(gl.ARRAY_BUFFER, m.bf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(A), gl.STATIC_DRAW); attr(0, 3, 28, 0); attr(1, 4, 28, 12);
        gl.bindBuffer(gl.ARRAY_BUFFER, m.bi); let da = 0; [4, 4, 4, 3, 4].forEach((n, i) => { attr(i + 2, n, POSTI * 4, da, true); da += n * 4; }); G.M.push(m); }
      gl.bindVertexArray(null);
    },
    // M: da metri a schermo; quota(x, y): terreno coi rilievi accesi, n cambia quando cambia
    muovi(M, z, v, n, quota) {
      if (!G || !D) return; ultimaM = M; const ora = performance.now() / 1000; if (v !== vista) { vista = v; mossa = ora; } if (n !== nQ) { nQ = n; for (const b of D.binari) b.q = null; }
      if (z < Z0) { for (const m of G.M) m.terra.length = m.ponte.length = 0; clearTimeout(timer); return; }
      avanza(); stendi(1.35 + .5 * Math.min(1, Math.max(0, (17 - z) / 1.4)), quota); sveglia();
    },
    // ponte = false: treni a terra; true: quelli su un ponte, dopo l'impalcato
    disegna(usa, scuro, z, ponte, terreno) {
      if (!G || !D) return; const L = G.M.filter(m => (ponte ? m.ponte : m.terra).length); if (!L.length) return;
      let U = null; for (const m of L) { const d = ponte ? m.ponte : m.terra; gl.bindBuffer(gl.ARRAY_BUFFER, m.bi); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.DYNAMIC_DRAW); m.q = d.length / POSTI; }
      const giro = f => { for (const m of L) { U = usa(G.p, m.v); f(m); } }, imposta = () => {
        gl.uniform3fv(U['tinte[0]'], TINTE[scuro ? 'dark' : 'light'].flatMap(rgb)); gl.uniform1f(U.notte, +scuro); gl.uniform1f(U.largo, 1.35 + .5 * Math.min(1, Math.max(0, (17 - z) / 1.4))); gl.uniform1f(U.alto, 1.45); gl.uniform1f(U.sopra, +ponte); gl.uniform1f(U.davanti, ponte ? 7 : terreno ? 1.5 : 0); gl.uniform1f(U.forza, Math.min(1, (z - Z0) / .4)); };
      if (!ponte && !terreno) { gl.depthMask(false); giro(m => { imposta(); gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, m.q); }); gl.depthMask(true); }
      gl.colorMask(false, false, false, false); giro(m => { imposta(); gl.drawArraysInstanced(gl.TRIANGLES, 6, m.n, m.q); }); gl.colorMask(true, true, true, true); giro(m => { imposta(); gl.drawArraysInstanced(gl.TRIANGLES, 6, m.n, m.q); });
    },
    get _dbg() { return {treni, passo, D, G, inVista: inVista()}; },
  };
}
