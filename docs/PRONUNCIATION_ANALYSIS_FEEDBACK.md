# NativeBeats pronunciation analysis feedback

## Learner flow

The Pronunciation Studio adds a **Try → Analyse → Understand → Practise** panel.

1. Choose one of three fixed English phrases with an offline-generated General American target. The target words, phone sequences and `uncertain`/`oov` flags have been inspected structurally; independent phonetics review remains an activation gate.
2. Start a short microphone attempt (maximum 20 seconds).
3. Stop and analyse; the phrase is scored locally.
4. Review sound, word and sentence feedback in English and Egyptian Arabic.
5. Use the suggested corrective cue in another attempt.

This is not a recording-and-comparison feature. There is no saved recording, playback comparison, upload, or audio URL. Microphone chunks are held in memory long enough to decode and score, then released; decoded PCM samples are zeroed in a `finally` block, including when analysis fails. The existing practice history stores only small focus labels (word/sound and timestamp) on the same device.

## Current implementation

- `pronunciation-analysis.js`: learner-facing local microphone capture, target selection, model initialization, analysis, and feedback rendering.
- `pronunciation-engine.js`: same-origin Pronunciada C++/WebAssembly adapter, target validation, and audio decoding/resampling to mono 16 kHz.
- `pronunciation-feedback.js`: bilingual feedback from the current Pronunciada result schema.
- `pronunciation-studio.js`: contains the analysis mount point and records focus labels in the existing local practice history.
- `scripts/generate-pronunciation-targets.py`: invokes the pinned upstream text front-end rather than guessing phonemes.
- `pronunciation-targets/prompts.en.txt`: three fixed pilot phrases.
- `.github/workflows/pronunciation-analysis-check.yml`: syntax/unit tests, pinned target generation, reproducible local WASM/model packaging, and a feature-branch-only asset commit. The generated targets and runtime are built from pinned upstream source and are never deployed by this workflow.

## Required local data and model assets

The generated target pack and local model assets are now present on `feature/pronunciation-analysis-feedback`. They are not merged into the main branch or deployed. When absent in another branch/build, the learner-facing panel reports that local assessment is unavailable; it does not fall back to speech-to-text or fabricate a score.

Expected target file:

```text
pronunciation-targets/en.json
```

Expected same-origin engine assets:

```text
vendor/pronunciada/
  pronunciada.js
  pronunciada-wasm-main.js
  pronunciada-wasm-main.wasm
  en/
    model.onnx
    pronunciada-en.bin
```

### Generate the phrase targets

Use the exact upstream revision pinned in the generator (8f449b5eac5546f29ae0bfd5462209bdc1b7a4e0). From the NativeBeats repository root, in PowerShell:

```powershell
git clone https://github.com/moglearn/pronunciada.git .tools/pronunciada
git -C .tools/pronunciada checkout 8f449b5eac5546f29ae0bfd5462209bdc1b7a4e0
py -m pip install -e .tools/pronunciada
py scripts/generate-pronunciation-targets.py --upstream-dir .tools/pronunciada
```

The output is `pronunciation-targets/en.json`. Inspect the generated phrase text, phoneme sequence, syllables, stress and the upstream `uncertain`/`oov` flags before shipping. The automated workflow performs the same pinned generation and commits the generated targets only to this feature branch. The generated pack has three prompts; all words are marked `uncertain: false` and `oov: false`. This is a structural/source check, not a substitute for qualified human phonetics review.

### Build/prepare model assets

Use the upstream C++/WASM build instructions at https://github.com/moglearn/pronunciada/tree/8f449b5eac5546f29ae0bfd5462209bdc1b7a4e0/cpp and the browser asset list at https://github.com/moglearn/pronunciada/blob/8f449b5eac5546f29ae0bfd5462209bdc1b7a4e0/cpp/wasm/assets/README.md. The feature branch now contains the runtime built from that pinned revision. The current uncompressed package is about 75.2 MB: model 52.3 MB, English scoring bundle 9.6 MB, WASM 13.2 MB, and JavaScript wrappers. `vendor/pronunciada/SHA256SUMS` records the packaged asset hashes; `LICENSE`, `NOTICE`, `CMUDICT-LICENSE.txt`, the upstream licensing audit, model card and model manifest are included alongside the assets. The same-origin loader serves these files from NativeBeats itself.

Do not load JavaScript, WebAssembly, model files, or language bundles from third-party CDNs at runtime.

## Assessment meaning and feedback limits

- The initial assessment pilot is **General American only**. The existing SSBE teaching selector remains, but automated SSBE scoring is disabled until a British text front-end and target inventory have been independently validated.
- Pronunciada's per-phone and per-word `prob` fields are acceptability probabilities for the **expected** sound/word. They are not percentage grades.
- At default strictness 0.5, a probability below 0.5 is a review signal. A lower phone probability does not tell NativeBeats the exact replacement sound the learner produced.
- Sentence `scores.accuracy`, `fluency`, `prosodic`, and `total` are separate model estimates on normalized expert-rating scales. They are displayed as marks out of 10 and are not averaged with phone/word probabilities.
- The mapper shows at most a few focus areas, avoids duplicate word/sound warnings, and uses cautious wording. It gives explicit phoneme articulation advice only for a small reviewed dictionary; other phones get neutral practice guidance.
- The WASM API does not expose the older Python coaching/tips event list. Do not assume those fields exist.

## Privacy and safety

- Audio is captured only after the learner presses Start.
- No audio is uploaded, saved as a file, replayed, or compared against a reference recording.
- Only focus labels enter the existing local practice history. No transcript or raw waveform is persisted.
- Assessment requires HTTPS or localhost and microphone permission.
- The first local setup downloads about 75.2 MB of uncompressed model, scoring data and runtime assets. The upstream browser check reported several hundred MB of working memory; this NativeBeats integration has not yet been measured on representative mobile browsers.

## Not production-ready yet

The UI, generated English targets and binary WASM/model assets are now present in the feature branch. GitHub Actions run `50679229462` completed successfully: JavaScript/unit checks, pinned target generation, WASM compilation, asset packaging and feature-branch asset commit all passed. This confirms a reproducible build, not end-to-end learner accuracy. The branch has not yet established Android-device performance, real microphone scoring in NativeBeats, native/browser parity for the exact packaged runtime, or assessment accuracy for Egyptian learners.

Before activating this for learners:
1. Obtain independent phonetics review of the generated phrase targets, including weak-form variants, phoneme and stress sequences.
2. Review the built model/runtime provenance, checksums and third-party notices.
3. Run real microphone scoring on the three fixed prompts and compare NativeBeats WASM results with upstream native results.
4. Validate the feedback against qualified human ratings from consenting adult Egyptian English learners; record false positives and false negatives by phoneme.
5. Test microphone permissions, audio decoding, memory, speed, and offline caching on representative Android Chrome devices.
6. Keep the SSBE scoring path disabled until separately validated.

## Upstream attribution and licensing

Pronunciada code is Apache-2.0. The ZIPA acoustic model is CC BY 4.0 and requires attribution/change notices. The English bundle contains CMUdict data under its BSD-style license. The WebAssembly build also carries third-party notices, including ONNX Runtime and kaldi-native-fbank. Retain the upstream LICENSE, NOTICE, source revision, file hashes and relevant third-party notices alongside any distributed binaries. Review the per-file audit at https://github.com/moglearn/pronunciada/blob/8f449b5eac5546f29ae0bfd5462209bdc1b7a4e0/docs/LICENSING.md before redistribution.
