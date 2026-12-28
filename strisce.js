// Strisciate dei pneumatici incendiate: due tracce di gomma dietro le ruote posteriori, che bruciano e poi si spengono.
// Restano ferme sull'asfalto (punti della mappa); larghezza e distanza seguono la grandezza dell'auto (pxm = pixel per metro dell'auto).
const D2R = Math.PI / 180;
// secondi di fuoco e di segno nero, altezza e distanza delle lingue e lunghezza iniziale in metri dell'auto, faville al secondo
// (intensità "normali", scelta da Francesco il 28/12/2026)
const F = {brucia: 4, gomma: 10, alta: 1.9, fitte: .40, scia: 2.6, faville: 7};

// lingue di fuoco già pronte, 12 forme: ridisegnarle a ogni fotogramma costerebbe troppo
function lingue() {
  return Array.from({length: 12}, (_, i) => {
    const c = document.createElement('canvas'); c.width = 48; c.height = 96; const x = c.getContext('2d');
    const piega = Math.sin(i * 2.4) * 11, collo = 8 + 5 * Math.sin(i * 1.7);
    const goccia = (w, h, colori, a) => {
      const g = x.createLinearGradient(0, 90, 0, 90 - h); colori.forEach((k, j) => g.addColorStop(j / (colori.length - 1), k));
      x.globalAlpha = a; x.fillStyle = g; x.beginPath(); x.moveTo(24 + piega, 90 - h);
      x.bezierCurveTo(24 + piega * .3 + collo, 90 - h * .62, 24 + w, 90 - h * .38, 24 + w * .8, 90 - h * .13); x.quadraticCurveTo(24, 99, 24 - w * .8, 90 - h * .13);
      x.bezierCurveTo(24 - w, 90 - h * .38, 24 + piega * .5 - collo * .5, 90 - h * .55, 24 + piega, 90 - h); x.fill();
    };
    x.filter = 'blur(1.5px)';                       // dove il filtro non c'è (Safari vecchi) i bordi restano netti
    goccia(19, 84, ['#ff5a00', '#ff3c00', '#d81e00', 'rgba(200,20,0,0)'], .85);
    goccia(13, 58, ['#ffb000', '#ff9500', '#ff6a00', 'rgba(255,90,0,.1)'], .95);
    goccia(7, 34, ['#fff6cf', '#ffe88a', '#ffc21e', 'rgba(255,180,0,.2)'], 1);
    return c;
  });
}

export function creaStrisce(contenitore) {
  const cv = document.createElement('canvas'), cx = cv.getContext('2d'), L = lingue();
  cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;display:none';
  contenitore.append(cv);
  let punti = [], faville = [], accesa = false, tratto = 0, conta = 0, ora = 0;
  // f: map, attiva, centro [lng, lat], su (pixel di cui l'auto è alzata su un ponte), dir (gradi), pxm, notte, dt, aTerra(x, y) = punto della mappa sotto un pixel
  function passo(f) {
    const {map, pxm, dt, attiva: vivo} = f;
    if (!vivo && !punti.length && !faville.length) { accesa = false; if (cv.style.display !== 'none') cv.style.display = 'none'; return; }
    ora += dt;
    const giro = map.getBearing(), cp = Math.cos(map.getPitch() * D2R);
    const versoDi = h => { const a = (h - giro) * D2R; return [Math.sin(a), -Math.cos(a) * cp, Math.cos(a), Math.sin(a) * cp]; };   // avanti e a destra, sullo schermo
    const o = map.project(f.centro), oy = o.y + f.su, [ax, ay] = versoDi(f.dir), ruote = m => [o.x - ax * m * pxm, oy - ay * m * pxm];
    const segna = (p, t = 0) => { const q = f.aTerra(p[0], p[1]); punti.push({q, h: f.dir, t, tr: tratto, s: Math.min(1, ++conta / 7), a: Math.random()}); };
    // se il gas si è interrotto per un attimo la strisciata prosegue, altrimenti ne comincia un'altra
    if (vivo && !accesa && !(punti.length && punti[punti.length - 1].t < 1)) { tratto++; conta = 0; for (let m = 1.35 + F.scia; m > 1.4; m -= .15) segna(ruote(m)); }
    accesa = vivo;
    if (vivo) {
      const u = punti[punti.length - 1], a = map.project(u.q), b = ruote(1.35);
      if (Math.hypot(a.x - b[0], a.y - b[1]) > Math.max(2, .15 * pxm)) segna(b);
    }
    for (const p of punti) p.t += dt;
    punti = punti.filter(p => p.t < F.gomma); if (punti.length > 700) punti.splice(0, punti.length - 700);

    const r = Math.min(devicePixelRatio || 1, 2), W = contenitore.clientWidth, H = contenitore.clientHeight;
    if (cv.width !== Math.round(W * r) || cv.height !== Math.round(H * r)) { cv.width = Math.round(W * r); cv.height = Math.round(H * r); }
    cv.style.display = 'block'; cx.setTransform(r, 0, 0, r, 0, 0); cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = 1; cx.clearRect(0, 0, W, H);
    // posizione delle due tracce sullo schermo; la fiamma si spegne a chiazze, non tutta insieme
    for (const p of punti) {
      const s = map.project(p.q), [, , rx, ry] = versoDi(p.h), d = .72 * pxm;
      p.x = s.x; p.y = s.y; p.dx = rx * d; p.dy = ry * d; p.fuoco = Math.max(0, 1 - p.t / (F.brucia * (.65 + .7 * p.a)));
    }
    const vista = p => p.x > -60 && p.x < W + 60 && p.y > -60 && p.y < H + 60;
    // una linea per ogni tratto con la stessa forza: poche pennellate invece di una per punto
    const linea = (largo, colore, forza, passi) => {
      cx.lineWidth = largo; cx.strokeStyle = colore; cx.lineJoin = 'round'; cx.lineCap = 'butt';
      for (const l of [-1, 1]) for (let i = 1; i < punti.length;) {
        const g = Math.ceil(forza(punti[i]) * passi); let j = i;
        while (j < punti.length && punti[j].tr === punti[i].tr && Math.ceil(forza(punti[j]) * passi) === g) j++;
        if (g > 0) {
          const da = punti[i - 1].tr === punti[i].tr ? i - 1 : i; cx.globalAlpha = Math.min(1, g / passi); cx.beginPath();
          for (let n = da; n < j; n++) cx[n === da ? 'moveTo' : 'lineTo'](punti[n].x + l * punti[n].dx, punti[n].y + l * punti[n].dy);
          if (vivo && j === punti.length && punti[i].tr === tratto) { const b = ruote(1.35), p = punti[j - 1]; cx.lineTo(b[0] + l * p.dx, b[1] + l * p.dy); }
          cx.stroke();
        }
        i = Math.max(j, i + 1);
      }
    };
    // p.s: l'inizio della strisciata sfuma, non è tagliato di netto
    const calore = p => p.s * Math.max(0, 1 - p.t / (F.brucia * 1.5));
    linea(.30 * pxm, f.notte ? '#000' : '#15110f', p => p.s * .85 * Math.min(1, (F.gomma - p.t) / (F.gomma * .6)), 12);      // gomma
    if (f.notte) cx.globalCompositeOperation = 'lighter';
    linea(.42 * pxm, '#ff4a00', p => calore(p) * .45, 10);                  // bagliore stretto sulla strada
    linea(.24 * pxm, '#ff5a00', p => calore(p) * .95, 10);                 // brace
    linea(.11 * pxm, '#ffd76a', p => p.s * Math.max(0, 1 - p.t / (F.brucia * .7)), 8);
    // lingue di fuoco, da lontano a vicino
    const fuoco = [];
    for (const l of [-1, 1]) { let ux = 1e9, uy = 0; for (const p of punti) {
      if (!p.fuoco || !vista(p)) continue; const x = p.x + l * p.dx, y = p.y + l * p.dy;
      if (Math.hypot(x - ux, y - uy) < F.fitte * pxm) continue; ux = x; uy = y; fuoco.push([x, y, p, l]);
    } }
    fuoco.sort((a, b) => a[1] - b[1]);
    for (const [x, y, p, l] of fuoco) {
      const n = p.a * 40 + l * 7, onda = .72 + .2 * Math.sin(ora * 11 + n) + .14 * Math.sin(ora * 23 + n * 1.7), nasce = Math.min(1, .35 + p.t / .18);
      const h = F.alta * pxm * (.55 + .75 * p.a) * onda * nasce * Math.sqrt(p.fuoco) * p.s, w = .82 * pxm * (.65 + .35 * p.fuoco) * nasce * (.6 + .4 * p.s);
      cx.globalAlpha = Math.min(1, .25 + p.fuoco * 1.5) * (f.notte ? .8 : .95);
      cx.drawImage(L[((ora * 13 + n) | 0) % 12 + (((ora * 13 + n) | 0) % 12 < 0 ? 12 : 0)], x - w / 2, y - h * .94, w, h);
      if (Math.random() < F.faville * dt / Math.max(8, fuoco.length) * 2) faville.push({q: f.aTerra(x, y), su: 0, vx: (Math.random() - .5) * 1.2, v: 1.5 + Math.random() * 2, t: .5 + Math.random() * .7, x: 0});
    }
    for (const s of faville) {
      s.t -= dt; s.su += s.v * dt; s.x += s.vx * dt; if (s.t <= 0) continue; const p = map.project(s.q);
      cx.globalAlpha = Math.min(1, s.t * 2.5); cx.fillStyle = f.notte ? '#ffc35a' : '#ff7a10'; cx.beginPath(); cx.arc(p.x + s.x * pxm, p.y - s.su * pxm, Math.max(.7, .05 * pxm), 0, 7); cx.fill();
    }
    faville = faville.filter(s => s.t > 0);
  }
  return {passo, pulisci() { punti = []; faville = []; accesa = false; }, get punti() { return punti.length; }};
}
