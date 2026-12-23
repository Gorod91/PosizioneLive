# Licenze dei file in questa cartella

- `miro.onnx`, `simboli.json`: voce italiana "Miro" di OpenVoiceOS (https://huggingface.co/OpenVoiceOS/pipertts_it-IT_miro),
  [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/): solo uso non commerciale, stessa licenza per le copie modificate.
  Modificata qui: pesi salvati a 16 bit per dimezzare il file (`strumenti/voce_16bit.py`), a partire da `vits-piper-it_IT-miro-high` di k2-fsa/sherpa-onnx.
- `fonemi.js`, `fonemi.wasm`, `fonemi.data`: piper-phonemize 1.0.0 (pacchetto npm `@diffusionstudio/piper-wasm`), che contiene espeak-ng (GPL-3.0,
  https://github.com/espeak-ng/espeak-ng). Tolti i dati delle lingue diverse dall'italiano.
- `ort.js`, `ort.wasm`: onnxruntime-web 1.31.1, MIT, Microsoft.
