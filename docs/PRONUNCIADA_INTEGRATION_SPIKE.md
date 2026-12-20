# NativeBeats Pronunciada assessment spike

Status: isolated engineering spike with a tested bilingual feedback mapper. It is not yet a learner-ready assessment feature.

## Goal

Run prompted English pronunciation assessment locally in the browser. The learner's short microphone input is used in memory for the assessment only; this feature does not provide record-and-compare playback, upload audio, or persist recordings.

## Upstream implementation

- Project: https://github.com/moglearn/pronunciada
- Reviewed upstream revision: `8f449b5eac5546f29ae0bfd5462209bdc1b7a4e0` (2026-12-17).
- Browser demo: `cpp/wasm/example.html`; the C++/WASM build emits `pronunciada.js`, `pronunciada-wasm-main.js`, and `pronunciada-wasm-main.wasm`.
- Model: `model.onnx` (about 52 MB).
- English scoring bundle: `pronunciada-en.bin` (a few MB).
- The upstream browser demo calls `createPronunciationScorer(Module, modelBytes, bundleBytes)`, then `scorer.score(samples, 16000, target, 0.5)`.
- The current browser demo and npm package use same-device WASM inference. The upstream repo reports about 0.36 GB peak memory in its benchmark table; device testing remains mandatory.

## Local asset layout expected by this adapter

All runtime and model files must be served by the NativeBeats origin. Do not load JavaScript, WASM, model, or language bundles from a third-party CDN at runtime.

```text
vendor/pronunciada/
  pronunciada.js
  pronunciada-wasm-main.js
  pronunciada-wasm-main.wasm
  en/
    model.onnx
    pronunciada-en.bin
```

The binary assets are intentionally not committed yet. The reproducible build, source revision, checksums, redistribution notices, and same-origin hosting must be completed before enabling the engine. An absent model must produce a clear unavailable state, never transcript matching or an invented score.

## Pilot scope and limitations

- English General American targets only.
- SSBE must remain disabled for automated scoring. The upstream English front-end uses CMUdict and is not a validated SSBE target generator. A British accent toggle in the teaching UI is not evidence of SSBE assessment support.
- Fixed, pre-generated and human-reviewed words and sentences only.
- The C++/WASM result exposes sentence `prob`, word `prob`, phone `prob`, phone timestamps, and optional word/syllable stress fields. The current C++/WASM API does not expose the older `coaching` / `tips` event interface.
- A probability below 0.5 is the upstream default review threshold for acceptability. It is not a percentage pronunciation grade and must not be described as the probability of a particular substitution.
- Sentence `scores.accuracy`, `fluency`, `prosodic`, and `total` are separate normalized expert-rating dimensions. Display them on a 0–10 scale if displayed; do not average them with word/sound probabilities.
- A low expected-phone probability can flag a sound to practise, but the scorer does not necessarily identify the exact alternative sound the learner produced. Feedback must say this plainly.

## Target generation

The target is not plain text or arbitrary IPA. Generate each prompt offline with the pinned upstream text front-end using `scripts/make_targets.py` / `pronunciada.core.phones_for`. The target object includes the word, character span, syllables, expected phones, and the generated `uncertain` and `oov` flags. Targets must be reviewed before being added to NativeBeats. Do not hand-write IPA as a substitute for the upstream target generator.

## Feedback layer

- `pronunciation-feedback.js` maps the current upstream `words[].prob`, `words[].phones[].prob`, `words[].syllables[].stress_prob`, sentence scores, completeness, and audio warnings.
- It prioritizes one lowest-probability sound per word, then stress and word-level feedback, capped to a small number of focus areas.
- It gives English and Egyptian Arabic corrective explanations for a limited set of supported sounds. Unknown sounds receive a neutral practice suggestion rather than invented articulation claims.
- It does not infer a replacement phoneme. It explains that a low expected-sound probability flags a review area, not the exact sound the learner produced.
- Sentence metrics are shown as marks out of ten, not percentages. Sentence acceptability probability is not presented as a grade.
- The adapter accepts both the upstream result object and the NativeBeats wrapper shape containing `raw`.

## Licensing and provenance

The upstream code is Apache-2.0. The acoustic ZIPA model is CC BY 4.0 and requires attribution and notice of changes. The English bundle includes CMUdict under its BSD-style license; retain the upstream `LICENSE`, `NOTICE`, and third-party notices for the exact binary build. The C++ browser build also bundles third-party runtime components such as ONNX Runtime and kaldi-native-fbank, whose notices must be retained. Re-check the per-file audit before redistributing binaries in a commercial product.

Upstream licensing reference: https://github.com/moglearn/pronunciada/blob/main/docs/LICENSING.md

## Acceptance gates before learner-facing activation

1. Build from the pinned upstream source and record exact source, model, bundle, and WASM hashes.
2. Generate fixed targets with the upstream frontend and test each target with the real browser scorer.
3. Compare WASM outputs with the upstream native scorer on the same audio and targets.
4. Validate feedback against qualified human ratings from consenting adult Egyptian English learners; measure false positives and false negatives by sound and accent.
5. Test current Android Chrome devices and desktop Chromium; add Safari/Firefox testing where supported.
6. Measure first-load download, peak memory, scoring latency, retry behavior, offline cache, microphone permissions, and low-end-device failures.
7. Verify no learner audio leaves the device and the asset loader rejects cross-origin paths.
8. Only then activate the learner-facing UI. Do not display a nativeness score or frame the learner's accent as something to erase.

## Current implementation files

- `pronunciation-engine.js`: same-origin loader, target validation, local audio decoding/resampling, and raw scorer adapter.
- `pronunciation-feedback.js`: bilingual feedback mapping for the current result schema.
- `tests/pronunciation-engine.test.mjs`: target schema tests.
- `tests/pronunciation-feedback.test.mjs`: feedback mapping tests.

This PR remains a research/integration spike. Model loading, real scoring, Android browser performance, SSBE validation, and learner-facing integration are not yet complete.
