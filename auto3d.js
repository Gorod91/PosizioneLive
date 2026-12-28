// Le auto di Francesco (Golf 7.5 blu e Nissan Juke grigia, stilizzate e senza marchi) come segnaposto del navigatore.
// Si disegna con Three.js in un riquadro trasparente suo, sopra la mappa: index.html chiama disegna() e, se qui
// qualcosa non va (niente rete o WebGL), resta la freccia. Prototipo: file del progetto auto3d/auto_3d.html.
import * as THREE from './lib/three-0.170.0.module.min.js';      // nel sito, non su unpkg: così resta anche senza rete

export const LATO = 320, PX_M = 22;      // lato del riquadro (px) e pixel per metro dell'auto: misura sempre uguale

export const AUTO = ['golf', 'juke'];

export function creaAuto(tipo = 'golf') {
const juke = tipo === 'juke';
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.setSize(LATO, LATO);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
const scene = new THREE.Scene();
// ambiente da riflettere: stanza chiara con qualche pannello di luce
{
  const env = new THREE.Scene(), panel = (c, k, w, h, d, x, y, z, side) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: side ?? THREE.FrontSide })); m.position.set(x, y, z); env.add(m); };
  panel(0xb9bec6, 0.75, 30, 14, 30, 0, 5, 0, THREE.BackSide); panel(0xffffff, 9, 8, 0.1, 5, 0, 11.5, 0); panel(0xffffff, 7, 0.1, 4, 8, -14, 7, 4); panel(0xffffff, 6, 8, 4, 0.1, 5, 7, 14); panel(0xffffff, 6, 6, 4, 0.1, -4, 7, -14);
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(env, 0.04).texture; pm.dispose();
}
const hemi = new THREE.HemisphereLight(0xdfe8ff, 0x6a7060, 1.2), sun = new THREE.DirectionalLight(0xffffff, 2.2); sun.position.set(12, 22, 8); scene.add(hemi, sun);
// ambra delle frecce: luce a circa 590 nm, il giallo ambra ammesso dalla norma europea (x 0,575 y 0,42), in valori lineari
const AMBRA = new THREE.Color().setRGB(1, 0.19, 0, THREE.LinearSRGBColorSpace);
const M = {
  paint: juke ? new THREE.MeshPhysicalMaterial({ color: 0x767e83, metalness: 0.05, roughness: 0.34, clearcoat: 1, clearcoatRoughness: 0.08 })
    : new THREE.MeshPhysicalMaterial({ color: 0x14236e, metalness: 0.5, roughness: 0.27, clearcoat: 1, clearcoatRoughness: 0.08 }),
  gloss: new THREE.MeshPhysicalMaterial({ color: 0x0c0d10, roughness: 0.15, clearcoat: 1 }),
  black: new THREE.MeshStandardMaterial({ color: 0x15171b, roughness: 0.45, metalness: 0.2 }),
  chrome: new THREE.MeshStandardMaterial({ color: 0xdfe4ea, metalness: 1, roughness: 0.12 }),
  rim: new THREE.MeshStandardMaterial({ color: 0x5a5f67, metalness: 0.85, roughness: 0.3 }),
  tire: new THREE.MeshStandardMaterial({ color: 0x1b1c1f, roughness: 0.85 }),
  indicator: new THREE.MeshStandardMaterial({ color: 0xffb347, emissive: AMBRA, emissiveIntensity: 0 }),
  brakeLed: new THREE.MeshStandardMaterial({ color: 0x3a0606, emissive: 0xff1208, emissiveIntensity: 0 }),
  led: { emissiveIntensity: 5 }, lens: { emissiveIntensity: 2.5 }, tailLed: { emissiveIntensity: 1.7 },   // letti da skin()
};

// Assi: x avanti, y in alto, z a destra. Si modella mezza auto e si specchia.
// La scocca è una parete che segue la pianta dell'auto, più un "coperchio" (cofano, coda, tetto).
// Vetri, fessure, fari e fanali sono disegnati in 2D (fianco, muso, coda) e proiettati sulla scocca.
const [AXF, AXR, WR, ARCH] = juke ? [1.265, -1.371, 0.343, 0.392] : [1.275, -1.355, 0.325, 0.368];
const lerp = (a, b, t) => a + (b - a) * t;
const sat = t => Math.min(1, Math.max(0, t));
const smooth = (a, b, x) => { const t = sat((x - a) / (b - a)); return t * t * (3 - 2 * t); };
// curva morbida (monotona) per punti [ascissa, valore]
function curve1(pts) {
  const n = pts.length, d = [], m = [];
  for (let i = 0; i < n - 1; i++) d.push((pts[i + 1][1] - pts[i][1]) / (pts[i + 1][0] - pts[i][0]));
  for (let i = 0; i < n; i++) m.push(i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]));
  return x => {
    if (x <= pts[0][0]) return pts[0][1]; if (x >= pts[n - 1][0]) return pts[n - 1][1];
    let i = 0; while (x > pts[i + 1][0]) i++;
    const h = pts[i + 1][0] - pts[i][0], t = (x - pts[i][0]) / h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * pts[i][1] + (t3 - 2 * t2 + t) * h * m[i] + (3 * t2 - 2 * t3) * pts[i + 1][1] + (t3 - t2) * h * m[i + 1];
  };
}
function box(w, h, d, mat, x, y, z, parent) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z); parent.add(m); return m;
}
const car = new THREE.Group();        // posizione e direzione sulla strada
const body = new THREE.Group();       // beccheggio e rollio (le ruote restano ferme)
car.add(body); scene.add(car);

// ----- disegni proiettati: colore, finitura (metallo/ruvidità) e luci -----
const TS = 2048, VIEW = { side: [465, 1023, 0, 698], front: [1000, 4, 0, 2154], rear: [1000, 1030, 0, 2154] };
const layers = ['color', 'finish', 'light'].map(() => { const c = document.createElement('canvas'); c.width = c.height = TS; return c.getContext('2d'); });
const [cCol, cFin, cLit] = layers;
cFin.fillStyle = '#000'; cFin.fillRect(0, 0, TS, TS); cLit.fillStyle = '#000'; cLit.fillRect(0, 0, TS, TS);
function drawOn(name) { const [k, ox, , oy] = VIEW[name]; layers.forEach(c => c.setTransform(k, 0, 0, -k, ox, oy)); }
// poligono con angoli arrotondati: punti [x, y, raggio]
function poly(pts) {
  const p = new Path2D(), n = pts.length, mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  p.moveTo(...mid(pts[n - 1], pts[0]));
  for (let i = 0; i < n; i++) { const b = pts[(i + 1) % n]; p.arcTo(pts[i][0], pts[i][1], ...mid(pts[i], b), pts[i][2] ?? 0.01); p.lineTo(...mid(pts[i], b)); }
  p.closePath(); return p;
}
function line(pts) { const p = new Path2D(); p.moveTo(...pts[0]); for (let i = 1; i < pts.length - 1; i++) { const q = pts[i], r = pts[i + 1]; const e = i === pts.length - 2 ? r : [(q[0] + r[0]) / 2, (q[1] + r[1]) / 2]; p.quadraticCurveTo(q[0], q[1], e[0], e[1]); } if (pts.length === 2) p.lineTo(...pts[1]); return p; }
const fin = (metal, rough) => `rgb(${metal * 255 | 0},${rough * 255 | 0},0)`;
function fill(p, col, metal, rough) { cCol.fillStyle = col; cCol.fill(p); cFin.fillStyle = fin(metal, rough); cFin.fill(p); }
function stroke(p, w, col, metal, rough) { cCol.strokeStyle = col; cCol.lineWidth = w; cCol.stroke(p); cFin.strokeStyle = fin(metal, rough); cFin.lineWidth = w; cFin.stroke(p); }
layers.forEach(c => { c.lineCap = 'round'; c.lineJoin = 'round'; });
const GLASS = '#06080c', GAP = '#02030a', CHROME = '#d5dae0', BLACK = '#0b0c0e';

function disegnaGolf() {
// ----- fianco -----
drawOn('side');
const DLO = poly([[0.70, 0.972, 0.02], [0.05, 1.352, 0.35], [-0.42, 1.372, 1.2], [-1.235, 1.312, 0.05], [-1.425, 1.0, 0.035]]);
fill(DLO, GLASS, 0, 0.10); stroke(DLO, 0.02, CHROME, 1, 0.22);
fill(poly([[-0.265, 0.985], [-0.29, 1.355], [-0.40, 1.355], [-0.40, 0.987]]), '#030304', 0, 0.12);         // montante B
stroke(line([[-1.115, 0.995], [-1.045, 1.33]]), 0.024, '#0a0b0d', 0, 0.3);                                   // divisorio del vetrino
stroke(line([[0.40, 0.985], [0.40, 1.14]]), 0.016, '#0a0b0d', 0, 0.3);
for (const g of [[[0.80, 0.93], [0.845, 0.72], [0.80, 0.45], [0.785, 0.262]], [[-0.345, 0.985], [-0.355, 0.6], [-0.36, 0.262]],
  [[-1.405, 0.985], [-1.36, 0.80], [-1.02, 0.66], [-0.945, 0.40], [-0.93, 0.262]], [[0.785, 0.262], [0, 0.258], [-0.93, 0.262]]]) stroke(line(g), 0.007, GAP, 0, 0.9);
fill(poly([[0.92, 0.16], [0.92, 0.222], [-1.0, 0.222], [-1.0, 0.16]]), BLACK, 0, 0.5);                       // sottoporta scuro
for (const x of [-0.17, -1.13]) { const p = new Path2D(); p.ellipse(x, 0.815, 0.095, 0.027, 0, 0, 7); fill(p, '#050817', 0.2, 0.5); }
fill(poly([[0.93, 0.80, 0.004], [1.07, 0.808, 0.004], [1.03, 0.79, 0.004]]), CHROME, 1, 0.25);               // fregio sul parafango, senza scritte

// ----- muso ----- (z dal centro, y)
drawOn('front');
fill(poly([[-0.02, 1.0], [0.70, 0.93, 0.02], [0.545, 1.378, 0.06], [0.25, 1.398, 0.5], [-0.02, 1.40]]), GLASS, 0, 0.10);
// calandra sottile con listello cromato che entra nei fari
fill(poly([[-0.02, 0.655], [0.47, 0.655, 0.01], [0.44, 0.728, 0.02], [-0.02, 0.732]]), '#08090b', 0.1, 0.25);
for (const y of [0.695, 0.714]) stroke(line([[0, y], [0.43, y]]), 0.005, '#2b2f36', 0.6, 0.3);
stroke(line([[0, 0.668], [0.44, 0.668]]), 0.012, CHROME, 1, 0.15);
// paraurti: targa, presa centrale, prese laterali con lama
fill(poly([[-0.02, 0.20], [0.60, 0.20, 0.02], [0.52, 0.415, 0.03], [-0.02, 0.425]]), BLACK, 0.1, 0.5);
for (let y = 0.25; y < 0.41; y += 0.036) stroke(line([[0, y], [0.52, y]]), 0.007, '#24282e', 0.3, 0.35);
fill(poly([[0.66, 0.24, 0.02], [0.87, 0.27, 0.02], [0.87, 0.47, 0.03], [0.80, 0.455, 0.03], [0.69, 0.36, 0.03]]), BLACK, 0.1, 0.45);
stroke(line([[0.70, 0.335], [0.86, 0.365]]), 0.010, CHROME, 1, 0.25);
fill(poly([[-0.02, 0.475, 0], [0.262, 0.475, 0.008], [0.262, 0.587, 0.008], [-0.02, 0.587, 0]]), '#eef0f2', 0, 0.5);
fill(poly([[0.222, 0.477], [0.26, 0.477], [0.26, 0.585], [0.222, 0.585]]), '#1f47c9', 0, 0.5);
// fari: punta verso la calandra, alti e tirati indietro verso il parafango
const HL = poly([[0.41, 0.642, 0.012], [0.62, 0.612, 0.12], [0.775, 0.632, 0.04], [0.868, 0.725, 0.04], [0.868, 0.815, 0.02], [0.79, 0.808, 0.06], [0.60, 0.764, 0.2], [0.425, 0.715, 0.02]]);
fill(HL, '#1a1f27', 0.5, 0.12); stroke(HL, 0.007, GAP, 0, 0.6);
layers.forEach(c => { c.save(); c.clip(HL); });
{ const g = cCol.createLinearGradient(0.42, 0, 0.86, 0); g.addColorStop(0, '#dfe6ee'); g.addColorStop(0.5, '#8b96a4'); g.addColorStop(1, '#4a535f'); fill(poly([[0.425, 0.655], [0.62, 0.636], [0.765, 0.652], [0.845, 0.732], [0.845, 0.795], [0.60, 0.75], [0.44, 0.705]]), g, 0.9, 0.18); }
const lit = (p, w, ch) => { cLit.strokeStyle = ch; cLit.lineWidth = w; cLit.stroke(p); stroke(p, w, '#f4f8ff', 0, 0.3); };
const litFill = (p, ch, col = '#f4f8ff') => { cLit.fillStyle = ch; cLit.fill(p); fill(p, col, 0, 0.25); };
// moduli LED e firma: linea esterna che scende, corre sotto e risale a "L" verso l'interno
for (const [z, y, w] of [[0.595, 0.695, 0.06], [0.685, 0.715, 0.068]]) {
  fill(poly([[z - 0.010, y - 0.040, 0.01], [z + w + 0.010, y - 0.036, 0.01], [z + w + 0.010, y + 0.044, 0.01], [z - 0.010, y + 0.030, 0.01]]), '#0c0f14', 0.4, 0.15);
  litFill(poly([[z, y - 0.030, 0.008], [z + w, y - 0.026, 0.008], [z + w, y + 0.032, 0.008], [z, y + 0.020, 0.008]]), '#0f0');
}
lit(line([[0.850, 0.795], [0.850, 0.735], [0.768, 0.646], [0.67, 0.630], [0.565, 0.634]]), 0.012, '#f00');
lit(line([[0.565, 0.634], [0.545, 0.665], [0.558, 0.715]]), 0.011, '#f00');
lit(line([[0.440, 0.664], [0.53, 0.652]]), 0.005, '#500');
layers.forEach(c => c.restore());

// ----- coda -----
drawOn('rear');
fill(poly([[-0.02, 0.985], [0.665, 0.985, 0.05], [0.505, 1.318, 0.05], [-0.02, 1.335]]), GLASS, 0, 0.10);
stroke(line([[0, 1.005], [0.16, 1.012]]), 0.012, '#15171a', 0, 0.5);                                         // tergilunotto
// portellone
stroke(line([[0.715, 0.975], [0.735, 0.86], [0.70, 0.72], [0.60, 0.625], [0.50, 0.612], [0, 0.61]]), 0.008, GAP, 0, 0.9);
// fanali: punta verso l'interno, lato superiore che sale verso l'esterno
const TL = poly([[0.43, 0.822, 0.012], [0.90, 0.806, 0.03], [0.90, 0.955, 0.03], [0.80, 0.944, 0.05], [0.445, 0.872, 0.02]]);
fill(TL, '#5c070b', 0.1, 0.1); stroke(TL, 0.006, GAP, 0, 0.6);
layers.forEach(c => { c.save(); c.clip(TL); });
const red = (p, w, ch, col) => { cLit.strokeStyle = ch; cLit.lineWidth = w; cLit.stroke(p); stroke(p, w, col, 0, 0.2); };
red(line([[0.52, 0.858], [0.88, 0.925]]), 0.052, '#010', '#6a0a0e'); red(line([[0.55, 0.838], [0.88, 0.838]]), 0.02, '#010', '#6a0a0e');
for (const p of [[[0.452, 0.845], [0.49, 0.866], [0.708, 0.897]], [[0.452, 0.840], [0.60, 0.833], [0.708, 0.832]],
  [[0.748, 0.908], [0.80, 0.916], [0.872, 0.924]], [[0.748, 0.869], [0.81, 0.872], [0.872, 0.876]], [[0.748, 0.830], [0.81, 0.829], [0.872, 0.829]]]) red(line(p), 0.0155, '#f60', '#ff4038');
// freccia dinamica: striscia fra le due barre (canale blu); la barretta di mezzo all'esterno è rossa e diventa ambra
red(line([[0.53, 0.850], [0.62, 0.859], [0.708, 0.866]]), 0.017, '#00f', '#7a1c10');
red(line([[0.748, 0.869], [0.81, 0.872], [0.872, 0.876]]), 0.0165, '#f6f', '#ff4038');
stroke(line([[0.728, 0.79], [0.728, 0.98]]), 0.008, GAP, 0, 0.8);
layers.forEach(c => c.restore());
// paraurti: targa, catarifrangenti, diffusore e terminali
fill(poly([[-0.02, 0.405], [0.31, 0.405, 0.02], [0.345, 0.56, 0.03], [-0.02, 0.56]]), 'rgba(2,3,10,.55)', 0.2, 0.5);
fill(poly([[-0.02, 0.425, 0], [0.262, 0.425, 0.008], [0.262, 0.537, 0.008], [-0.02, 0.537, 0]]), '#eef0f2', 0, 0.5);
fill(poly([[0.222, 0.427], [0.26, 0.427], [0.26, 0.535], [0.222, 0.535]]), '#1f47c9', 0, 0.5);
fill(poly([[0.66, 0.415, 0.006], [0.80, 0.437, 0.006], [0.80, 0.462, 0.006], [0.66, 0.437, 0.006]]), '#8a0c10', 0.1, 0.2);
fill(poly([[-0.02, 0.15], [0.92, 0.15], [0.92, 0.30, 0.03], [0.70, 0.345, 0.04], [0.40, 0.33, 0.05], [-0.02, 0.33]]), BLACK, 0.1, 0.5);
}

function disegnaJuke() {
// ----- fianco -----
const PLAST = '#232527', NERO = '#0a0b0d';
drawOn('side');
// sopra la linea dei vetri è tutto nero (montanti e tetto); dietro la carrozzeria sale verso il montante
fill(poly([[1.25, 1.03], [0.70, 1.052], [-0.50, 1.085], [-1.22, 1.165], [-1.42, 1.225], [-1.95, 1.21], [-1.95, 1.50], [1.25, 1.50]]), NERO, 0, 0.16);
const DLO = poly([[0.63, 1.075, 0.02], [0.03, 1.452, 0.3], [-0.42, 1.478, 1.2], [-0.98, 1.425, 0.4], [-1.345, 1.30, 0.03], [-1.25, 1.20, 0.03], [-0.5, 1.105, 0.6]]);
fill(DLO, '#10141a', 0, 0.08);
fill(poly([[-0.33, 1.08], [-0.37, 1.49], [-0.47, 1.49], [-0.45, 1.08]]), NERO, 0, 0.2);
stroke(line([[0.36, 1.08], [0.36, 1.26]]), 0.016, NERO, 0, 0.3);
for (const g of [[[0.80, 1.03], [0.84, 0.82], [0.80, 0.50], [0.79, 0.32]], [[-0.39, 1.08], [-0.40, 0.7], [-0.41, 0.32]], [[-1.33, 1.17], [-1.20, 0.90], [-0.98, 0.70], [-0.93, 0.45], [-0.92, 0.32]]]) stroke(line(g), 0.007, GAP, 0, 0.9);
{ const p = new Path2D(); p.ellipse(-0.20, 0.945, 0.095, 0.027, 0, 0, 7); fill(p, '#3f474d', 0.1, 0.5); }
// sottoporta nero; le protezioni dei passaruota le mette skin(), perché girano anche su muso e coda
fill(poly([[1.0, 0.12], [1.0, 0.30, 0.02], [-1.1, 0.31, 0.02], [-1.1, 0.12]]), PLAST, 0, 0.75);
stroke(line([[0.82, 0.325], [-0.90, 0.335]]), 0.008, '#8d9398', 0.6, 0.35);

// ----- muso -----
drawOn('front');
fill(poly([[-0.02, 1.02], [0.80, 1.03], [0.66, 1.52], [-0.02, 1.53]]), NERO, 0, 0.16);
fill(poly([[-0.02, 1.075], [0.70, 1.055, 0.03], [0.545, 1.475, 0.06], [0.25, 1.498, 0.5], [-0.02, 1.50]]), GLASS, 0, 0.10);
// calandra nera a V con la lama ai lati
fill(poly([[-0.02, 0.56], [0.24, 0.56, 0.03], [0.44, 0.925, 0.02], [-0.02, 0.935]]), '#08090a', 0.1, 0.35);
for (let y = 0.60; y < 0.92; y += 0.045) stroke(line([[0, y], [0.21 + (y - 0.56) * 0.5, y]]), 0.008, '#24272b', 0.3, 0.4);
stroke(line([[0.445, 0.935], [0.36, 0.76], [0.262, 0.60], [0.20, 0.555], [0, 0.55]]), 0.026, '#2a2d31', 0.8, 0.2);
// paraurti basso nero con presa d'aria e lama chiara
fill(poly([[-0.02, 0.14], [0.96, 0.14], [0.96, 0.52, 0.03], [0.80, 0.50, 0.04], [0.52, 0.45, 0.05], [-0.02, 0.46]]), PLAST, 0, 0.7);
fill(poly([[-0.02, 0.30], [0.46, 0.30, 0.02], [0.42, 0.42, 0.03], [-0.02, 0.43]]), '#060708', 0.1, 0.5);
fill(poly([[-0.02, 0.215], [0.46, 0.215, 0.01], [0.50, 0.25, 0.01], [-0.02, 0.25]]), '#8d9398', 0.6, 0.35);
fill(poly([[-0.02, 0.475, 0], [0.262, 0.475, 0.008], [0.262, 0.587, 0.008], [-0.02, 0.587, 0]]), '#eef0f2', 0, 0.5);
fill(poly([[0.222, 0.477], [0.26, 0.477], [0.26, 0.585], [0.222, 0.585]]), '#1f47c9', 0, 0.5);
const luce = (p, w, ch, col = '#f4f8ff') => { cLit.strokeStyle = ch; cLit.lineWidth = w; cLit.stroke(p); stroke(p, w, col, 0, 0.3); };
// in alto le luci sottili (posizione e freccia, canale rosso), sotto i fari tondi con la firma a Y
fill(poly([[0.45, 0.888, 0.008], [0.62, 0.905, 0.05], [0.86, 0.965, 0.01], [0.86, 0.995, 0.01], [0.62, 0.950, 0.05], [0.465, 0.925, 0.01]]), '#12151a', 0.4, 0.15);
luce(line([[0.475, 0.907], [0.63, 0.926], [0.84, 0.976]]), 0.014, '#f00');
{
  const cz = 0.655, cy = 0.70, tondo = r => { const p = new Path2D(); p.arc(cz, cy, r, 0, 7); return p; };
  fill(tondo(0.138), NERO, 0.2, 0.3); fill(tondo(0.118), '#79828c', 0.9, 0.2); fill(tondo(0.100), '#15191f', 0.5, 0.12);
  for (const a of [40, 140, 270]) { const c = Math.cos(a * Math.PI / 180), n = Math.sin(a * Math.PI / 180); luce(line([[cz + c * 0.058, cy + n * 0.058], [cz + c * 0.112, cy + n * 0.112]]), 0.013, '#0a0'); }
  { const p = tondo(0.034); cLit.fillStyle = '#0f0'; cLit.fill(p); fill(p, '#f4f8ff', 0, 0.25); }
}
{ const p = new Path2D(); p.arc(0.70, 0.40, 0.035, 0, 7); fill(p, '#9aa3ab', 0.8, 0.2); }

// ----- coda -----
drawOn('rear');
// cornice nera del lunotto; in basso la carrozzeria sale fino al montante
fill(poly([[-0.02, 1.095], [0.60, 1.115, 0.05], [0.70, 1.215], [0.90, 1.215], [0.90, 1.52], [-0.02, 1.52]]), NERO, 0, 0.16);
fill(poly([[-0.02, 1.105], [0.585, 1.128, 0.07], [0.50, 1.385, 0.05], [-0.02, 1.405]]), GLASS, 0, 0.08);
stroke(line([[0, 1.135], [0.20, 1.145]]), 0.016, '#15171a', 0, 0.5);
// portellone: piega sopra la targa e fessura
stroke(line([[0, 0.905], [0.27, 0.90], [0.37, 0.845], [0.40, 0.80]]), 0.010, '#59636a', 0, 0.6);
stroke(line([[0.735, 1.08], [0.725, 0.80], [0.66, 0.66], [0.58, 0.615], [0.50, 0.605], [0, 0.60]]), 0.008, GAP, 0, 0.9);
// fanali a boomerang: punta all'interno, si allargano verso il fianco
const TL = poly([[0.405, 0.952, 0.008], [0.62, 0.992, 0.05], [0.90, 1.062, 0.01], [0.90, 0.803, 0.02], [0.645, 0.803, 0.03], [0.53, 0.872, 0.05]]);
fill(TL, '#3a0709', 0.1, 0.1); stroke(TL, 0.008, NERO, 0, 0.5);
layers.forEach(c => { c.save(); c.clip(TL); });
// zone chiare al centro: retromarcia all'interno, freccia all'esterno (canale blu)
fill(poly([[0.575, 0.888, 0.01], [0.705, 0.895, 0.004], [0.705, 0.940, 0.004], [0.60, 0.925, 0.01]]), '#a9a5a6', 0.3, 0.2);
{ const p = poly([[0.745, 0.882, 0.004], [0.868, 0.882, 0.004], [0.868, 0.953, 0.004], [0.745, 0.938, 0.004]]); fill(p, '#a9a5a6', 0.3, 0.2); cLit.fillStyle = '#00f'; cLit.fill(p); }
const rosso = (p, w) => { cLit.strokeStyle = '#f60'; cLit.lineWidth = w; cLit.stroke(p); stroke(p, w, '#ff4038', 0, 0.2); };
rosso(line([[0.445, 0.950], [0.58, 0.970], [0.705, 0.986]]), 0.017); rosso(line([[0.445, 0.946], [0.56, 0.872], [0.66, 0.832], [0.705, 0.830]]), 0.017);
rosso(line([[0.748, 0.994], [0.81, 1.006], [0.872, 1.020]]), 0.017); rosso(line([[0.748, 0.965], [0.81, 0.974], [0.872, 0.985]]), 0.011);
rosso(line([[0.748, 0.852], [0.81, 0.852], [0.872, 0.852]]), 0.011); rosso(line([[0.748, 0.828], [0.81, 0.828], [0.872, 0.828]]), 0.017);
stroke(line([[0.726, 0.78], [0.726, 1.05]]), 0.008, GAP, 0, 0.8);
layers.forEach(c => c.restore());
// targa neutra, paraurti nero, catarifrangenti
fill(poly([[-0.02, 0.728, 0], [0.262, 0.728, 0.008], [0.262, 0.840, 0.008], [-0.02, 0.840, 0]]), '#eef0f2', 0, 0.5);
fill(poly([[0.222, 0.730], [0.26, 0.730], [0.26, 0.838], [0.222, 0.838]]), '#1f47c9', 0, 0.5);
fill(poly([[-0.02, 0.14], [0.96, 0.14], [0.96, 0.44, 0.02], [0.74, 0.50, 0.05], [-0.02, 0.505]]), PLAST, 0, 0.75);
for (let y = 0.445; y < 0.49; y += 0.018) stroke(line([[0, y], [0.42, y]]), 0.005, '#33373b', 0.1, 0.6);
stroke(line([[0, 0.315], [0.42, 0.315], [0.52, 0.27], [0.90, 0.29]]), 0.012, '#2c3034', 0.1, 0.6);
fill(poly([[0.50, 0.462, 0.005], [0.66, 0.462, 0.005], [0.66, 0.483, 0.005], [0.50, 0.483, 0.005]]), '#a30d12', 0.1, 0.2);
}
if (juke) disegnaJuke(); else disegnaGolf();

const turn = new THREE.Vector2(0, 0);
const texOf = (c, srgb) => { const t = new THREE.CanvasTexture(c.canvas); t.flipY = false; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
const tCol = texOf(cCol, true), tFin = texOf(cFin), tLit = texOf(cLit);
// vernice + disegni; "zona": 0 nessun disegno, 1 fianco, 2 muso, 3 coda. "archi": buca i passaruota
function skin(arches, vernice = M.paint) {
  const m = vernice.clone(); m.side = THREE.DoubleSide;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { tCol: { value: tCol }, tFin: { value: tFin }, tLit: { value: tLit },
      uLed: { get value() { return M.led.emissiveIntensity; } }, uLens: { get value() { return M.lens.emissiveIntensity; } },
      uTail: { get value() { return M.tailLed.emissiveIntensity; } }, uStop: { get value() { return M.brakeLed.emissiveIntensity; } }, uFr: { value: turn } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float zona; varying float vZona; varying vec3 vObj;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvZona = zona; vObj = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      uniform sampler2D tCol, tFin, tLit; uniform float uLed, uLens, uTail, uStop; uniform vec2 uFr; varying float vZona; varying vec3 vObj; vec4 gCol; vec3 gFin, gLit;`)
      .replace('#include <map_fragment>', `
      ${arches ? `if (abs(vObj.z) > 0.5 && min(distance(vObj.xy, vec2(${AXF}, ${WR})), distance(vObj.xy, vec2(${AXR}, ${WR}))) < ${ARCH}) discard;` : ''}
      vec2 uS = vec2(vObj.x * 465. + 1023., 698. - vObj.y * 465.) / ${TS}.;
      vec2 uF = vec2(abs(vObj.z) * 1000. + 4., 2154. - vObj.y * 1000.) / ${TS}.;
      vec2 uR = vec2(abs(vObj.z) * 1000. + 1030., 2154. - vObj.y * 1000.) / ${TS}.;
      vec2 sx = dFdx(uS), sy = dFdy(uS), fx = dFdx(uF), fy = dFdy(uF);
      gCol = vec4(0.); gFin = vec3(0.); gLit = vec3(0.);
      if (vZona > 0.5 && vZona < 1.5) { gCol = textureGrad(tCol, uS, sx, sy); gFin = textureGrad(tFin, uS, sx, sy).rgb; }
      else if (vZona > 1.5) { vec2 q = vZona < 2.5 ? uF : uR; gCol = textureGrad(tCol, q, fx, fy); gFin = textureGrad(tFin, q, fx, fy).rgb; gLit = textureGrad(tLit, q, fx, fy).rgb; }
      ${arches && juke ? `if (abs(vObj.z) > 0.6 && min(distance(vObj.xy, vec2(${AXF}, ${WR})), distance(vObj.xy, vec2(${AXR}, ${WR}))) < ${ARCH + 0.062}) { gCol = vec4(.017, .019, .02, 1.); gFin = vec3(0., .75, 0.); gLit = vec3(0.); }` : ''}
      diffuseColor.rgb = mix(diffuseColor.rgb, gCol.rgb, gCol.a);`)
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.clearcoat *= 1. - .75 * gCol.a;')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(roughness, gFin.g, gCol.a);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = mix(metalness, gFin.r, gCol.a);')
      .replace('#include <emissivemap_fragment>', `
      // uFr: quanto è scorsa la freccia (x sinistra, y destra; 0 spenta, 1 striscia intera)
      float fr = vObj.z < 0. ? uFr.x : uFr.y; vec3 ambra = vec3(1., .19, 0.);
      if (vZona > 1.5 && vZona < 2.5) totalEmissiveRadiance += mix(vec3(.90, .96, 1.) * uLed, ambra * 7., step(.001, fr)) * gLit.r + vec3(.90, .96, 1.) * gLit.g * uLens * 1.6;
      else if (vZona > 2.5) {
        float on = fr > 0. ? gLit.b * (1. - smoothstep(fr - .08, fr + .02, (abs(vObj.z) - .52) / .37)) : 0.;
        totalEmissiveRadiance += vec3(1., .055, .035) * (gLit.r * uTail + gLit.g * uStop * .8) * (1. - on) + ambra * 16. * on;
      }`);
  };
  m.customProgramCacheKey = () => 'skin' + arches; return m;
}
// griglia di punti -> mezza auto + metà specchiata; zone[i] per colonna
function halfMesh(P, nu, nv, zone, mat) {
  const pos = [], zn = [], idx = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const p = P(i, j); pos.push(...p); zn.push(zone(i, j)); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i; idx.push(a, a + 1, a + nu + 1, a + 1, a + nu + 2, a + nu + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('zona', new THREE.Float32BufferAttribute(zn, 1));
  g.setIndex(idx); g.computeVertexNormals();
  const n = g.attributes.normal, v = new THREE.Vector3();
  for (let i = 0; i < n.count; i++) if (Math.abs(pos[i * 3 + 2]) < 1e-4) { v.fromBufferAttribute(n, i); v.z = 0; v.normalize(); n.setXYZ(i, v.x, v.y, v.z); }
  const h = g.clone(); h.index.array.reverse();
  for (const k of ['position', 'normal']) { const a = h.attributes[k]; for (let i = 0; i < a.count; i++) a.setZ(i, -a.getZ(i)); }
  return [g, h].map(q => { const m = new THREE.Mesh(q, mat); body.add(m); return m; });
}
const sample = (pts, n) => new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), false, 'centripetal').getSpacedPoints(n);

// ----- scocca: pianta [x, altezza del bordo, z] dal centro del muso al centro della coda -----
const NU = 130, plan = sample(juke ? [[2.10, 0.955, 0], [2.095, 0.955, 0.2], [2.07, 0.958, 0.42], [1.99, 0.968, 0.62], [1.85, 0.985, 0.765], [1.62, 1.005, 0.85], [1.30, 1.02, 0.885],
  [0.9, 1.025, 0.885], [0.4, 1.035, 0.875], [-0.5, 1.06, 0.875], [-1.1, 1.085, 0.89], [-1.5, 1.10, 0.885], [-1.78, 1.10, 0.83], [-1.95, 1.095, 0.72], [-2.03, 1.09, 0.5], [-2.065, 1.085, 0.25], [-2.075, 1.085, 0]] : [[2.13, 0.752, 0], [2.126, 0.752, 0.2], [2.10, 0.756, 0.4], [2.035, 0.772, 0.6], [1.915, 0.797, 0.745], [1.71, 0.828, 0.835], [1.40, 0.872, 0.878],
  [1.0, 0.912, 0.888], [0.5, 0.937, 0.890], [-0.5, 0.955, 0.893], [-1.2, 0.975, 0.893], [-1.6, 0.985, 0.878], [-1.85, 0.985, 0.82], [-2.0, 0.982, 0.70], [-2.08, 0.978, 0.5], [-2.115, 0.975, 0.25], [-2.125, 0.975, 0]], NU);
const planN = plan.map((p, i) => { const a = plan[Math.max(0, i - 1)], b = plan[Math.min(NU, i + 1)], dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz); return i === 0 ? [1, 0] : i === NU ? [-1, 0] : [dz / l, -dx / l]; });
const inF = curve1(juke ? [[0.17, 0.13], [0.27, 0.05], [0.38, 0.01], [0.50, 0], [0.62, 0.012], [0.80, 0.022], [0.92, 0.045], [1.0, 0.09]] : [[0.17, 0.10], [0.25, 0.035], [0.34, 0.004], [0.46, 0], [0.57, 0.012], [0.64, 0.04], [0.70, 0.07], [0.74, 0.105], [0.83, 0.17]]);
const inR = curve1(juke ? [[0.18, 0.15], [0.28, 0.05], [0.40, 0.004], [0.54, 0], [0.61, 0.012], [0.66, 0.05], [0.76, 0.075], [0.86, 0.065], [0.95, 0.03], [1.04, 0.045], [1.10, 0.085]] : [[0.18, 0.15], [0.28, 0.05], [0.40, 0.006], [0.52, 0], [0.585, 0.012], [0.625, 0.06], [0.68, 0.085], [0.78, 0.075], [0.86, 0.068], [0.93, 0.082], [0.985, 0.12]]);
const inS = curve1(juke ? [[0.17, 0.075], [0.25, 0.03], [0.36, 0.034], [0.52, 0.052], [0.68, 0.042], [0.84, 0.014], [0.95, 0], [1.02, 0.004]] : [[0.17, 0.075], [0.235, 0.028], [0.32, 0.020], [0.50, 0.026], [0.66, 0.015], [0.80, 0.001], [0.87, 0]]);
const crease = i => juke ? Math.min(plan[i].y - 0.06, 0.94 - 0.03 * plan[i].x) : Math.min(plan[i].y - 0.045, 0.846 - 0.018 * plan[i].x);
function wall(i, y) {
  const p = plan[i], [nx, nz] = planN[i], yc = crease(i), wf = nx > 0 ? nx * nx : 0, wr = nx < 0 ? nx * nx : 0, ws = nz * nz;
  const t = sat((y - yc) / (p.y - yc)), d = Math.min(Math.hypot(p.x - AXF, y - WR), Math.hypot(p.x - AXR, y - WR));
  const side = y <= yc ? inS(y) : 0.007 * sat((y - yc) / 0.006) + 0.034 * t * t;
  const flare = (juke ? 0.045 : 0.020) * Math.exp(-(((d - ARCH) / (juke ? 0.11 : 0.075)) ** 2));
  const off = wf * inF(y) + wr * inR(y) + ws * (side - flare);
  return [p.x - nx * off, y, p.z - nz * off];
}
const NV1 = 26, NV2 = 8, NC = 12, bot = i => 0.185 + 0.05 * smooth(-1.7, -2.0, plan[i].x) + 0.02 * smooth(1.7, 2.0, plan[i].x);
const hood = curve1(juke ? [[-1.75, 1.13], [0.8, 1.13], [1.05, 1.115], [1.4, 1.085], [1.7, 1.045], [1.92, 0.99], [2.0, 0.962]] : [[-1.75, 1.0], [0.9, 1.005], [1.13, 0.975], [1.45, 0.925], [1.75, 0.862], [1.93, 0.80], [2.0, 0.765]]);
function shell(i, j) {
  const yc = crease(i);
  if (j <= NV1) return wall(i, lerp(bot(i), yc, j / NV1));
  if (j <= NV1 + NV2) return wall(i, lerp(yc, plan[i].y, Math.pow((j - NV1) / NV2, 1.4)));
  const e = wall(i, plan[i].y), t = Math.pow((j - NV1 - NV2) / NC, 1.5), sx = Math.min(1.93, Math.max(-1.75, e[0])) , k = 1 - Math.pow(1 - t, 2.3);
  return [lerp(e[0], sx, t), lerp(e[1], hood(sx), k), i === 0 || i === NU ? 0 : e[2] * (1 - t)];
}
const zoneLow = i => plan[i].x > 1.52 ? 2 : plan[i].x < -1.62 ? 3 : 1;
halfMesh(shell, NU, NV1 + NV2, zoneLow, skin(true));
halfMesh((i, j) => shell(i, j + NV1 + NV2), NU, NC, () => 0, skin(false));
// quota z del fianco nel punto (x, y)
function sideZ(x, y) { let i = 30; while (i < NU && plan[i].x > x) i++; const a = wall(i - 1, y), b = wall(i, y); return lerp(a[2], b[2], sat((x - a[0]) / (b[0] - a[0]))); }
// bordo interno degli archi e passaruota neri
const flat = new THREE.MeshStandardMaterial({ color: 0x060708, roughness: 0.95, side: THREE.DoubleSide });
for (const ax of [AXF, AXR]) {
  halfMesh((i, j) => { const a = lerp(-0.39, Math.PI + 0.39, i / 60), x = ax + Math.cos(a) * (ARCH - 0.001), y = WR + Math.sin(a) * (ARCH - 0.001); return [x, Math.max(0.17, y), sideZ(x, Math.max(0.17, y)) - 0.045 * j]; }, 60, 1, () => 0, flat);
  const l = new THREE.Mesh(new THREE.CylinderGeometry(ARCH + 0.004, ARCH + 0.004, 1.66, 40, 1, true, Math.PI / 2 - 0.35 , Math.PI + 0.7), flat); l.rotation.x = Math.PI / 2; l.position.set(ax, WR, 0); body.add(l);
}
box(3.7, 0.04, 1.3, flat, 0, 0.21, 0, body);
box(0.5, 0.45, 1.1, flat, AXF, 0.45, 0, body); box(0.5, 0.45, 1.1, flat, AXR, 0.45, 0, body);

// ----- abitacolo: anello alla base e anello del tetto, punti corrispondenti (parabrezza, montante A, fianco, montante C, lunotto) -----
const NG = 110;
const ringB = juke ? [[1.12, 0], [1.11, 0.2], [1.07, 0.42], [0.97, 0.60], [0.80, 0.745], [0.42, 0.80], [-0.35, 0.812], [-1.0, 0.808], [-1.45, 0.78], [-1.75, 0.70], [-1.90, 0.54], [-1.955, 0.27], [-1.965, 0]] : [[1.135, 0], [1.125, 0.2], [1.085, 0.42], [0.99, 0.60], [0.82, 0.735], [0.45, 0.795], [-0.35, 0.812], [-1.05, 0.808], [-1.50, 0.785], [-1.80, 0.715], [-1.925, 0.56], [-1.965, 0.28], [-1.975, 0]];
const ringT = juke ? [[0.22, 1.505, 0], [0.215, 1.505, 0.16], [0.19, 1.50, 0.32], [0.13, 1.492, 0.45], [0.02, 1.487, 0.545], [-0.2, 1.50, 0.58], [-0.6, 1.495, 0.59], [-1.0, 1.455, 0.578], [-1.32, 1.43, 0.555], [-1.55, 1.405, 0.515], [-1.66, 1.402, 0.41], [-1.70, 1.41, 0.2], [-1.71, 1.413, 0]] : [[0.215, 1.402, 0], [0.21, 1.402, 0.16], [0.185, 1.398, 0.32], [0.135, 1.391, 0.46], [0.03, 1.383, 0.558], [-0.15, 1.388, 0.592], [-0.55, 1.388, 0.606], [-1.0, 1.366, 0.60], [-1.34, 1.335, 0.582], [-1.62, 1.308, 0.535], [-1.715, 1.306, 0.42], [-1.755, 1.314, 0.21], [-1.765, 1.318, 0]];
// un punto specchiato oltre ciascun capo tiene la curva liscia sull'asse dell'auto
const cr = pts => { const n = pts.length, m = p => [p[0], p[1], -p[2]], c = new THREE.CatmullRomCurve3([m(pts[1]), ...pts, m(pts[n - 2])].map(p => new THREE.Vector3(...p))); return t => c.getPoint((1 + t * (n - 1)) / (n + 1)); };
const cB = cr(ringB.map(([x, z]) => [x, juke ? 1.0 : 0.93, z])), cT = cr(ringT);
const roof = curve1(juke ? [[-1.66, 1.445], [-1.4, 1.495], [-1.0, 1.548], [-0.6, 1.58], [-0.25, 1.588], [0.0, 1.562], [0.22, 1.505]] : [[-1.70, 1.345], [-1.4, 1.392], [-1.0, 1.428], [-0.55, 1.451], [-0.2, 1.449], [0.05, 1.428], [0.215, 1.402]]);
const NGV = 14, NGC = 10;
function cabin(i, j) {
  const t = i / NG, b = cB(t), r = cT(t);
  if (j <= NGV) { const v = j / NGV, o = 0.022 * 4 * v * (1 - v), l = Math.hypot(b.x + 0.4, b.z * 2) || 1; return [lerp(b.x, r.x, v) + o * (b.x + 0.4) / l, lerp(b.y, r.y, v) + o * 0.5, i % NG === 0 ? 0 : lerp(b.z, r.z, v) + o * b.z * 2 / l]; }
  const v = Math.pow((j - NGV) / NGC, 1.4), sx = Math.min(0.0, Math.max(-1.55, r.x)), k = 1 - Math.pow(1 - v, 2.4);
  return [lerp(r.x, sx, v), lerp(r.y, roof(sx), k), i % NG === 0 ? 0 : r.z * (1 - v)];
}
const zoneCab = i => i / NG < 4 / 12 ? 2 : i / NG > 9 / 12 ? 3 : 1;
halfMesh(cabin, NG, NGV, zoneCab, skin(false));
// il tetto della Juke è nero lucido, come montanti e spoiler
const vTetto = juke ? new THREE.MeshPhysicalMaterial({ color: 0x0b0c0f, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.06 }) : M.paint;
halfMesh((i, j) => cabin(i, j + NGV), NG, NGC, () => 0, skin(false, vTetto));
// spoiler: prolunga il tetto oltre il lunotto, con terzo stop
{
  const DX = juke ? 0.045 : 0, sec = [[-1.52, 0.001], [-1.70, 0.003], [-1.86, -0.012], [-1.872, -0.024], [-1.862, -0.036], [-1.74, -0.045]].map(([x, y]) => [x + DX, y]);
  halfMesh((i, j) => {
    const z = 0.545 * i / 24, q = (z / 0.545) ** 2, [x, dy] = sec[j], top = cabTop(Math.max(x, DX - 1.60), z);
    return [x + 0.07 * q * q, top - 0.17 * Math.max(0, DX - 1.60 - x) + dy, z];
  }, 24, 5, () => 0, Object.assign(vTetto.clone(), { side: THREE.DoubleSide }));
  function cabTop(x, z) { const y0 = roof(x); return y0 - 0.043 * Math.pow(Math.abs(z) / 0.545, 2.6); }
  box(0.012, 0.014, 0.36, M.brakeLed, DX - 1.871, cabTop(DX - 1.6, 0) - 0.046 - 0.022, 0, body);
}
// pinna dell'antenna
{
  const s = new THREE.Shape(); s.moveTo(-1.30, 1.40); s.lineTo(-1.47, 1.375); s.lineTo(-1.455, 1.445); s.quadraticCurveTo(-1.40, 1.445, -1.30, 1.40);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.008, bevelSegments: 3 }); g.translate(0, 0, -0.006);
  const m = new THREE.Mesh(g, M.gloss); if (juke) m.position.y = 0.09; body.add(m);
}
// fessure del cofano
halfMesh((i, j) => { const t = 0.055 + 0.006 * j, f = lerp(26, 50, i / 60) - Math.floor(lerp(26, 50, i / 60));
  const at = q => { const e = wall(q, plan[q].y), sx = Math.min(1.93, e[0]); return [lerp(e[0], sx, t), lerp(e[1], hood(sx), 1 - Math.pow(1 - t, 2.3)) + 0.0015, e[2] * (1 - t)]; };
  const q = Math.floor(lerp(26, 50, i / 60)), u = at(q), w = at(q + 1); return u.map((c, n) => lerp(c, w[n], f)); }, 60, 1, () => 0, flat);
// stemma neutro (disco cromato liscio, nessun marchio)
for (const [x, y, k] of juke ? [[1, 0.80, 0], [-1, 0.945, NU]] : [[1, 0.693, 0], [-1, 0.80, NU]]) {
  const p = wall(k, y), r = new THREE.Mesh(new THREE.CylinderGeometry(0.043, 0.047, 0.012, 40), M.chrome);
  r.position.set(p[0] + x * 0.004, y, 0); r.rotation.z = -x * (Math.PI / 2 - (x > 0 ? 0.42 : -0.05)); body.add(r);
}
// maniglie, specchietti, terminali di scarico
const exhaustTips = [], side = [];     // side: frecce negli specchietti, sinistra e destra
for (const s of [1, -1]) {
  for (const x of juke ? [-0.20] : [-0.17, -1.13]) {      // sulla Juke la maniglia dietro è nascosta nel montante
    const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.016, 0.17, 6, 12), M.paint); m.rotation.z = Math.PI / 2; m.scale.z = 0.9;
    const my = juke ? 0.95 : 0.822; m.position.set(x, my, s * (sideZ(x, my) + 0.010)); body.add(m);
  }
  const g = new THREE.SphereGeometry(1, 32, 24), a = g.attributes.position;       // guscio squadrato, più stretto verso l'esterno
  for (let i = 0; i < a.count; i++) {
    const q = [a.getX(i), a.getY(i), a.getZ(i)].map(c => Math.sign(c) * Math.pow(Math.abs(c), 0.62)), out = (q[2] + 1) / 2;
    a.setXYZ(i, q[0] * lerp(0.062, 0.05, out) * (q[0] < 0 ? 0.55 : 1) - 0.03 * out, q[1] * lerp(0.064, 0.05, out) + 0.008 * out, s * q[2] * 0.105);
  }
  if (s < 0) g.index.array.reverse(); g.computeVertexNormals();
  const my = juke ? 0.085 : 0, m = new THREE.Mesh(g, juke ? M.gloss : M.paint); m.position.set(0.60, 1.035 + my, s * 0.945); body.add(m);
  const low = m.clone(); low.material = M.gloss; low.scale.set(0.97, 0.5, 0.97); low.position.y -= 0.036; body.add(low);
  box(0.05, 0.035, 0.22, M.gloss, 0.60, 0.985 + my, s * 0.83, body);
  side[s > 0 ? 1 : 0] = M.indicator.clone(); box(0.012, 0.007, 0.13, side[s > 0 ? 1 : 0], 0.642, 1.012 + my, s * 0.95, body);
  if (!juke) {            // terminali trapezoidali; sulla Juke lo scarico non si vede
    const t = new THREE.Shape(); t.moveTo(-0.095, 0.03); t.lineTo(0.095, 0.03); t.lineTo(0.075, -0.028); t.lineTo(-0.08, -0.028); t.closePath();
    const hole = new THREE.Path(); hole.moveTo(-0.08, 0.019); hole.lineTo(0.08, 0.019); hole.lineTo(0.064, -0.018); hole.lineTo(-0.068, -0.018); hole.closePath(); t.holes.push(hole);
    const e = new THREE.Mesh(new THREE.ExtrudeGeometry(t, { depth: 0.10, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.003, bevelSegments: 2 }), M.chrome);
    e.rotation.y = -Math.PI / 2; e.position.set(-1.925, 0.268, s * 0.60); body.add(e);
    box(0.02, 0.035, 0.14, flat, -1.97, 0.268, s * 0.60, body);
  }
  const tip = new THREE.Object3D(); tip.position.set(-2.03, 0.268, s * 0.60); body.add(tip); exhaustTips.push(tip);
}

// ----- ruote: cerchi scuri da 18" a 5 doppie razze, gomma ribassata -----
function makeWheel(side) {
  const w = new THREE.Group(), R = WR, W = 0.225, RI = juke ? 0.262 : 0.245, pts = [[RI, -W / 2 + 0.01], [R - 0.035, -W / 2], [R - 0.01, -W / 2 + 0.015], [R, -W / 2 + 0.035], [R, W / 2 - 0.035], [R - 0.01, W / 2 - 0.015], [R - 0.035, W / 2], [RI, W / 2 - 0.01]];
  const lathe = (p, mat) => { const m = new THREE.Mesh(new THREE.LatheGeometry(p.map(q => new THREE.Vector2(...q)), 64), mat); m.rotation.x = Math.PI / 2; return m; };
  w.add(lathe(pts, M.tire));
  const spin = new THREE.Group(); w.add(spin); w.userData.spin = spin; const f = new THREE.Group(); f.rotation.y = side > 0 ? 0 : Math.PI; spin.add(f);
  const dark = Object.assign(M.black.clone(), { side: THREE.DoubleSide });
  f.add(lathe([[RI - 0.012, -0.10], [RI - 0.012, 0.09]], dark));
  const rim = Object.assign(M.rim.clone(), { side: THREE.DoubleSide });
  const lip = new THREE.Mesh(new THREE.TorusGeometry(RI - 0.004, 0.009, 12, 64), rim); lip.position.z = W / 2 - 0.012; f.add(lip);
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.155, 0.02, 40), new THREE.MeshStandardMaterial({ color: 0x6d7278, metalness: 0.9, roughness: 0.4 })); disc.rotation.x = Math.PI / 2; disc.position.z = 0.01; f.add(disc);
  const back = new THREE.Mesh(new THREE.CircleGeometry(RI - 0.01, 40), dark); back.position.z = -0.03; f.add(back);
  for (let i = 0; i < 5; i++) for (const k of [-1, 1]) {
    const s = new THREE.Shape(); s.moveTo(k * 0.006, 0.03); s.lineTo(k * 0.040, 0.03); s.lineTo(k * 0.068, RI - 0.008); s.lineTo(k * 0.026, RI - 0.004); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.022, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.004, bevelSegments: 2, steps: 1 }), a = g.attributes.position;
    for (let n = 0; n < a.count; n++) a.setZ(n, a.getZ(n) + 0.055 + 0.024 * (a.getY(n) / RI) ** 2);    // faccia appena concava
    g.computeVertexNormals(); const m = new THREE.Mesh(g, rim); m.rotation.z = i / 5 * Math.PI * 2; f.add(m);
  }
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.055, 0.045, 32), rim); hub.rotation.x = Math.PI / 2; hub.position.z = 0.068; f.add(hub);
  return w;
}
const wheels = [];
for (const [x, front] of [[AXF, true], [AXR, false]]) for (const s of [1, -1]) {
  const pivot = new THREE.Group(); pivot.position.set(x, WR, s * 0.775);
  const w = makeWheel(s); pivot.add(w); car.add(pivot); wheels.push({ pivot, w, front });
}

// ---------- a terra: ombra e luce dei fari (di notte) ----------
function tex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
const radial = stops => x => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); stops.forEach(([o, c]) => g.addColorStop(o, c)); x.fillStyle = g; x.fillRect(0, 0, 128, 128); };
function floor(w, d, map, x, y, order) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, toneMapped: false }));
  m.rotation.x = -Math.PI / 2; m.position.set(x, y, 0); m.renderOrder = order; car.add(m); return m;
}
const shade = floor(5.2, 2.9, tex(128, 128, radial([[0, 'rgba(0,0,0,.6)'], [.62, 'rgba(0,0,0,.45)'], [1, 'rgba(0,0,0,0)']])), 0, 0.008, -2);
const beam = floor(4.9, 6.2, tex(256, 256, x => {
  for (const s of [-1, 1]) {                     // un ventaglio per faro, sfumato in lunghezza e ai lati
    x.save(); x.translate(0, 128 + s * 25); x.rotate(s * 0.10);
    for (let i = 0; i < 26; i++) { const a = 0.36 * (1 - i / 26), g = x.createRadialGradient(0, 0, 4, 0, 0, 250); g.addColorStop(0, 'rgba(235,244,255,.075)'); g.addColorStop(.5, 'rgba(225,238,255,.04)'); g.addColorStop(1, 'rgba(220,235,255,0)');
      x.fillStyle = g; x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, 250, -a, a); x.fill(); }
    x.restore();
  }
}), 2.02 + 2.45, 0.012, -1);
beam.material.opacity = 0.7;                     // fascio e bagliore attenuati: a piena forza erano troppo
// bagliori attorno alle luci
const glow = (stops, x, y, z, k) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex(128, 128, radial(stops)), transparent: true, depthWrite: false, toneMapped: false })); s.position.set(x, y, z); s.scale.setScalar(k); s.renderOrder = 9; body.add(s); return s; };
const WHITE = [[0, 'rgba(255,255,255,.95)'], [.25, 'rgba(225,238,255,.5)'], [1, 'rgba(200,225,255,0)']], RED = [[0, 'rgba(255,90,70,.95)'], [.3, 'rgba(255,25,15,.55)'], [1, 'rgba(255,0,0,0)']];
const front = [1, -1].map(s => glow(WHITE, juke ? 2.06 : 2.10, 0.70, s * (juke ? 0.66 : 0.70), 0.85));
front.forEach(s => { s.material.opacity = 0.75; });
const stops = [...[1, -1].map(s => glow(RED, juke ? -2.06 : -2.12, juke ? 0.93 : 0.88, s * 0.70, 1.5)), glow(RED, juke ? -1.90 : -1.95, juke ? 1.44 : 1.34, 0, 0.8)];

// frecce: una fila di piccoli bagliori lungo la striscia, accesi uno dopo l'altro verso l'esterno, e uno davanti
const AMBER = [[0, 'rgba(255,158,24,1)'], [.35, 'rgba(255,130,0,.75)'], [1, 'rgba(255,121,0,0)']];
const amber = [-1, 1].map(s => [0, 1, 2, 3, 4, 5, 6].map(i => {
  const q = i / 6, g = juke ? glow(AMBER, -1.93 + 0.14 * q, 0.915 + 0.012 * q, s * (0.755 + 0.10 * q), 0.46) : glow(AMBER, -2.12 + 0.36 * q * q, 0.857 + 0.024 * q, s * (0.55 + 0.33 * q), 0.50);
  g.material.opacity = juke ? 0.5 : 0.8; g.renderOrder = 10; g.userData.at = juke ? 0 : 0.05 + q * 0.9; return g;
}));
// alone largo attorno al fanale: è quello che si nota alla misura della navigazione; cresce con la striscia
const HALO = [[0, 'rgba(255,150,20,.85)'], [.35, 'rgba(255,128,0,.42)'], [1, 'rgba(255,121,0,0)']];
const amberH = [-1, 1].map(s => { const g = glow(HALO, juke ? -1.98 : -2.06, juke ? 0.93 : 0.875, s * (juke ? 0.80 : 0.74), 1.35); g.renderOrder = 9.5; return g; });
const amberF = [-1, 1].map(s => { const g = glow(AMBER, juke ? 1.95 : 2.02, juke ? 0.955 : 0.72, s * (juke ? 0.66 : 0.76), 0.6); g.renderOrder = 10; return g; });
// un lampeggio: la striscia scorre dall'interno verso l'esterno, resta accesa e si spegne tutta insieme (75 al minuto)
// Tempi: 0,4 s accesa e 0,4 s spenta (brevetto Audi US20130127612, stesso gruppo); la norma UN R50 vuole la striscia piena entro 0,2 s
// La Juke non ha la freccia dinamica: si accende tutta insieme.
const LAMPO = 0.80, SCORRE = 0.20, ACCESA = 0.40;
const FOV = 18, DIST = LATO / PX_M / 2 / Math.tan(FOV * Math.PI / 360), camera = new THREE.PerspectiveCamera(FOV, 1, 5, 120), RAD = Math.PI / 180;
const GRADINI = [.25, .32, .4, .5, .64, .8, 1]; let gradino = 1;
let key = '', eta = 0, lean = 0, verso = 0, fase = 0;
return {
  canvas: renderer.domElement,
  // freccia = -1 sinistra, 1 destra, 0 niente
  // giro = direzione rispetto all'alto dello schermo (gradi, orario); inclina = inclinazione della mappa
  disegna({ giro, inclina, notte, frena, spinge, freccia = 0, v = 0, dt = 0 }) {
    lean += ((frena ? -0.045 : spinge ? 0.03 : 0) - lean) * (1 - Math.exp(-dt / 0.15));
    // il lampeggio iniziato si finisce sempre, poi si cambia lato o si smette
    fase += dt;
    if (!verso || fase >= LAMPO) { fase = verso ? fase % LAMPO : 0; if (verso !== freccia) fase = 0; verso = freccia; }
    const luce = !verso || fase >= ACCESA ? 0 : juke ? 1.2 : Math.max(0.05, Math.min(1, fase / SCORRE));
    turn.set(verso < 0 ? luce : 0, verso > 0 ? luce : 0);
    const k = [giro.toFixed(1), inclina.toFixed(1), notte, frena, lean.toFixed(3), verso, luce.toFixed(2)].join();
    // niente di nuovo: non si spreca batteria. Una volta al secondo si ridisegna comunque, perché iOS può svuotare il riquadro
    eta += dt; if (k === key && eta < 1) return false;
    key = k; eta = 0;
    car.rotation.y = -giro * RAD; body.rotation.z = lean;
    for (const w of wheels) w.w.userData.spin.rotation.z -= v * dt / WR;
    const p = inclina * RAD; camera.position.set(-Math.sin(p) * DIST, Math.cos(p) * DIST, 0); camera.up.set(Math.cos(p), Math.sin(p), 0); camera.lookAt(0, 0, 0);
    hemi.intensity = notte ? 0.7 : 1.2; sun.intensity = notte ? 0.8 : 2.2; scene.environmentIntensity = notte ? 0.45 : 0.6;
    shade.scale.set(notte ? 1 : .92, notte ? 1 : .8, 1); shade.material.opacity = notte ? 1 : .6;   // di giorno solo un filo d'ombra
    beam.visible = notte; front.forEach(s => s.visible = notte); stops.forEach(s => s.visible = frena);
    M.led.emissiveIntensity = notte ? 7.5 : 5; M.lens.emissiveIntensity = notte ? 4.5 : 2.5;
    M.tailLed.emissiveIntensity = frena ? 9 : notte ? 4 : 1.7; M.brakeLed.emissiveIntensity = frena ? 14 : 0;
    [turn.x, turn.y].forEach((t, i) => { side[i].emissiveIntensity = t ? 6 : 0; amberF[i].visible = amberH[i].visible = t > 0; amberH[i].material.opacity = Math.min(1, t); amber[i].forEach(g => g.visible = t > 0 && t >= g.userData.at); });
    renderer.render(scene, camera); return true;
  },
  // k = quanto è grande l'auto (1 = misura piena). Il disegno si rifà a gradini, così da lontano resta nitido e costa meno
  misura(k) {
    const g = GRADINI.find(x => x >= k - 1e-6) ?? 1, el = renderer.domElement;
    if (g !== gradino) { gradino = g; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, g < .7 ? 3 : 2)); renderer.setSize(LATO * g, LATO * g, false); key = ''; }
    el.style.width = el.style.height = LATO * k + 'px';
  },
  rifai() { key = ''; },
  chiudi() { renderer.dispose(); renderer.forceContextLoss(); },
};
}
