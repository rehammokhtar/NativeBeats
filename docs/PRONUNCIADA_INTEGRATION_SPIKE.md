# NativeBeats Pronunciada assessment spike

Status: isolated engineering spike; not production-ready and not yet connected to learner scoring.

## Goal

Prove that NativeBeats can run a real English pronunciation assessment locally in the browser using the upstream Pronunciada C++/WebAssembly scorer. Learner audio must remain on the device. All engine code, WASM, model, and scoring bundle must be served from the NativeBeats origin; this adapter rejects cross-origin asset locations.

## Upstream project and pin

- Project: https://github.com/moglearn/pronunciada
- Upstream revision reviewed: `5d079516782544fb573a5f182f5558bb25aef115`
- Upstream implementation: `cpp/wasm/pronunciada-wasm-main.js`, `cpp/wasm/pronunciada-wasm-main.wasm`, `cpp/wasm/pronunciada.js`
- Model: `model.q4.scoring.onnx` (approximately 52.3 MB)
- English bundle: `pronunciada-en.bin` (approximately 3 MB)
- Expected memory: upstream browser measurements reached approximately 275 MB while scoring.
- Upstream browser validation was on Chromium desktop; Safari, Firefox, and phones were not validated in that report.

## Required local asset layout

The adapter expects these files to be packaged and served by NativeBeats itself:

```text
vendor/pronunciada/
  pronunciada.js
  pronunciada-wasm-main.js
  pronunciada-wasm-main.wasm
  en/
    model.onnx                 # model.q4.scoring.onnx, renamed
    pronunciada-en.bin
```

Do not point the production app to Hugging Face, a CDN, or another third-party host. The first-time download should be from the NativeBeats origin and may be cached in browser storage. If the assets are not installed, the UI must explain that the assessment engine is unavailable; it must not substitute transcript matching, browser speech recognition, a paid API, or a made-up score.

The binary assets are intentionally not committed in this spike. Their build, provenance, checksum, redistribution and hosting plan must be completed before enabling the engine.

## Current pilot scope

- English only.
- General American (GA) target inventory only.
- Fixed, pre-generated and human-reviewed prompts only.
- Mono 16 kHz float audio, maximum 30 seconds.
- Returns raw sentence/word/phone probabilities and timestamps from the upstream scorer.
- The adapter does not invent feedback labels or convert probabilities into a learner grade.

**SSBE is deliberately disabled.** The upstream English front-end is based on CMUdict/ARPAbet and its published English inventory includes GA rhotic vowels. It is not a verified SSBE target generator. British scoring requires a separate target-generation and validation path, not simply changing the UI accent selector.

## Audio handling

`decodeAudioBlobToMono16k()` decodes the learner's recording locally, resamples it to mono 16 kHz using Web Audio, checks duration and reports basic quiet/clipping warnings. It does not upload or retain the audio.

## Target generation

Pronunciada expects a versioned `pronunciada-target` JSON object containing words, syllables, phone symbols, nuclei and stress metadata. Ordinary text is not a valid target. For this first pilot, targets must be generated offline with the pinned upstream English front-end and reviewed before they are added to the app. Do not use hand-written IPA as a substitute for the model's expected target format.

## Licensing review required before distribution

The upstream licensing audit states:
- Pronunciada code: Apache-2.0.
- Acoustic model: CC BY 4.0; attribution and change notices are required.
- Bundled lexicons/data have additional per-file licenses and exceptions.

Preserve upstream LICENSE and NOTICE material, model attribution, exact revision, model SHA-256, bundle provenance, and a third-party notices page. Confirm that every file copied into the NativeBeats distribution is cleared for the intended commercial use. This document is not legal advice.

## Acceptance gates before learner-facing activation

1. Build reproducibly from the pinned upstream revision.
2. Record exact hashes and versions for WASM, model and English bundle.
3. Generate fixed targets with the upstream front-end; test all 20 pilot words and 10 sentences.
4. Verify engine outputs against upstream's own native scorer for the same recordings.
5. Validate against qualified human ratings from consenting Egyptian adult learners; measure false positives, false negatives and per-phoneme agreement.
6. Test Chromium, Firefox and Safari on desktop and representative Android/iOS devices, including memory pressure and offline cache behavior.
7. Confirm no cross-origin requests are made for engine assets and no audio leaves the device.
8. Only then design conservative, confidence-aware learner feedback. No nativeness score and no accent-erasure messaging.

## Current implementation files

- `pronunciation-engine.js`: local-only loader, target validation, audio decoding/resampling and scorer adapter.
- `tests/pronunciation-engine.test.mjs`: target-schema validation tests.
- This spike does not modify the learner-facing Pronunciation Studio UI.
