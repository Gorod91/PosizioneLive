// Voce di Miro creata sul telefono: testo → fonemi (espeak-ng) → audio (modello Piper) → WAV.
// Gira in un worker, così la pagina non si blocca mentre prepara una frase.
// Messaggi: {tipo:'avvia', file:{ort, fonemiWasm, fonemiData, modello, simboli}} (ArrayBuffer) → {tipo:'pronta', ms}
//           {tipo:'frase', id, testo} → {tipo:'frase', id, wav, ms, durata} oppure {tipo:'errore', id, errore}
import * as ort from './ort.js';
import creaFonemi from './fonemi.js';

let sessione, F, SIMBOLI;

async function avvia(f) {
  F = f; SIMBOLI = JSON.parse(new TextDecoder().decode(f.simboli));
  ort.env.wasm.numThreads = 1;          // più thread vorrebbero intestazioni che GitHub Pages non dà
  ort.env.wasm.wasmBinary = f.ort;
  sessione = await ort.InferenceSession.create(new Uint8Array(f.modello), {executionProviders: ['wasm']});
  F.modello = F.ort = null;
}

// espeak lavora come un programma da riga di comando: un'istanza nuova per ogni frase
async function fonemi(testo) {
  const righe = [];
  const m = await creaFonemi({
    wasmBinary: F.fonemiWasm, getPreloadedPackage: () => F.fonemiData, locateFile: n => n,
    print: r => righe.push(r), printErr: () => {},
  });
  m.callMain(['-l', 'it', '--input', JSON.stringify([{text: testo}]), '--espeak_data', '/espeak-ng-data']);
  return righe.flatMap(r => JSON.parse(r).phonemes);
}
// Miro è stato addestrato con "r" e non "ɾ" (con quella le erre spariscono). Due casi vanno allungati in "rː":
// la doppia (espeak scrive "rɾ"), che come "rr" esce moscia: Ferrara, birra; e la erre dopo vocale accentata e prima
// di consonante, che quasi non si sente: corso, Alberto. Dopo una "a" non accentata la doppia "rr" viene meglio: arrivato.
function erre(fon) {
  return fon.join('').replaceAll('ʲ', '').replaceAll('ɾ', 'r')
    .replace(/(ˈ?.)rr/gu, (t, v) => v === 'a' ? t : v + 'rː')
    .replace(/(ˈ[aeiouɛɔɪʊ])r(?=[bdfkɡlmnɲpstvzʃʒʎ])/gu, '$1rː');
}
// ^ inizio, $ fine, _ fra un fonema e l'altro
function numeri(fon) {
  const o = [SIMBOLI['^'], SIMBOLI._];
  for (const c of erre(fon)) if (c in SIMBOLI) o.push(SIMBOLI[c], SIMBOLI._);
  o.push(SIMBOLI.$); return o;
}

function wav(a, sr) {
  let max = 0; for (const x of a) max = Math.max(max, Math.abs(x));
  const k = max > .01 ? .89 / max : 1, z = Math.round(sr * .25), n = a.length + z, b = new ArrayBuffer(44 + n * 2), d = new DataView(b);
  const s = (p, t) => { for (let i = 0; i < t.length; i++) d.setUint8(p + i, t.charCodeAt(i)); };
  s(0, 'RIFF'); d.setUint32(4, 36 + n * 2, true); s(8, 'WAVEfmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true);
  d.setUint32(24, sr, true); d.setUint32(28, sr * 2, true); d.setUint16(32, 2, true); d.setUint16(34, 16, true); s(36, 'data'); d.setUint32(40, n * 2, true);
  // un quarto di secondo di silenzio all'inizio: le casse dell'auto si aprono con un attimo di ritardo
  for (let i = 0; i < a.length; i++) d.setInt16(44 + (z + i) * 2, a[i] * k * 32767, true);
  return b;
}

async function frase(testo) {
  const ids = numeri(await fonemi(testo));
  const r = await sessione.run({
    input: new ort.Tensor('int64', BigInt64Array.from(ids, BigInt), [1, ids.length]),
    input_lengths: new ort.Tensor('int64', BigInt64Array.of(BigInt(ids.length)), [1]),
    scales: new ort.Tensor('float32', [.5, 1, .6], [3]),
  });
  const a = Object.values(r)[0].data;
  return {wav: wav(a, 22050), durata: a.length / 22050};
}

let coda = Promise.resolve();   // una cosa alla volta, in ordine
onmessage = ({data: m}) => {
  coda = coda.then(async () => {
    const t = performance.now();
    try {
      if (m.tipo === 'avvia') { await avvia(m.file); postMessage({tipo: 'pronta', ms: Math.round(performance.now() - t)}); }
      else { const r = await frase(m.testo); postMessage({tipo: 'frase', id: m.id, ...r, ms: Math.round(performance.now() - t)}, [r.wav]); }
    } catch (e) { postMessage({tipo: 'errore', id: m.id, errore: String(e && e.message || e)}); }
  });
};
