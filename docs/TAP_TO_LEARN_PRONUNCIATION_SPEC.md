> **Superseded notice (December 2026):** This document describes an earlier recording-based assessment proposal. It is retained only as historical background and is **not the current NativeBeats implementation plan**. The approved current direction keeps AI Coaching as a core feature, uses device-native speech for listening, separates Adult and Kids experiences, and removes learner audio recording, microphone-based pronunciation scoring, and audio comparison. Do not implement the recording, assessment-provider, or microphone workflow described below without a new explicit product decision.

# NativeBeats — Tap-to-Learn Pronunciation & Connected Speech

Status: Product/engineering specification  
Branch: `feature/tap-to-learn-pronunciation`  
Scope: NativeBeats implementation; Glosso is a reference for capability and workflow only. No Glosso source code is copied.

## Product goal

Turn pronunciation feedback into a learnable action. After a learner records a word or sentence, they can select a word, inspect the sound that needs work, hear a reliable reference, understand how to produce it, practise it in progressively larger contexts, and revisit recurring patterns.

The goal is clear, intelligible, confident speech—not imitation of a native speaker and not accent erasure.

## Learner flow

1. **Record** a target word, phrase, or sentence.
2. **Review** an assessment result with word-level status. Only display phoneme-level findings when the selected assessment engine supplies a supported phoneme result with sufficient confidence.
3. **Tap a word** to open its learning card.
4. **Inspect the sound**: target word, target IPA, detected phone (if reliable), and a plain-language explanation.
5. **Listen** to the whole word, target phoneme, and the word in its sentence. Offer normal and slow playback without pitch distortion where supported.
6. **Watch/understand** a simple articulation cue: lips, tongue placement, airflow, voicing, and a short optional Arabic explanation.
7. **Practise progressively**: phoneme → minimal pair → isolated word → phrase/chunk → original sentence.
8. **Retry and remember**: store the error category and practice outcome so the next session can recommend a focused review.

## Word learning card

Required fields:
- Word and sentence context.
- Selected production model: SSBE (British) or General American.
- Target IPA and target phoneme audio.
- Word audio at natural and slow speed.
- Assessment status and confidence.
- A specific correction tip, e.g. “Keep the tongue between the teeth and let air pass” for /θ/.
- Articulation visual or short animation.
- Minimal-pair practice where pedagogically appropriate.
- Buttons: Hear sound, Hear word, Hear in sentence, Slow, Record again, Practise next.

Conditional fields:
- Detected phone/substitution: show only if the engine returns a calibrated phone-level result and confidence passes the configured threshold.
- Stress/prosody finding: show only if the engine measures that feature; otherwise label the section as a guided learning tip, not an assessment result.

Never invent a detected sound from a low word score or speech-to-text transcript.

## Connected Speech & Stress Studio

A separate guided layer for sentence-level speaking:
- Mark the main sentence stress and contrastive stress.
- Distinguish content words from function words.
- Teach weak forms and reductions in context (e.g. can/can't, to, of, and).
- Teach linking between words, including consonant-to-vowel and vowel-to-vowel transitions.
- Show chunk boundaries and thought groups.
- Provide natural-speed and slow reference audio.
- Add sentence rhythm and intonation patterns with visual pitch/beat guidance.

For the first release, stress and linking lessons are curriculum-led. Do not claim the assessment engine has detected a stress or intonation error unless its validated output explicitly supports that claim.

## Accent model

- Learner selects one production reference: Contemporary Standard Southern British English (SSBE) or General American (GA).
- Keep the selected model consistent across target IPA, reference recordings, and assessment configuration.
- Listening activities may expose learners to other English accents.
- Do not label either model as better or more correct.
- Handle lexical and regional variation explicitly; avoid treating every alternative pronunciation as an error.

## Assessment adapter contract

Keep the application independent of a single vendor. A provider adapter should normalize engine output to a stable internal shape:

```ts
type AccentModel = "ssbe" | "general-american";
type FindingConfidence = "high" | "medium" | "low";

interface PronunciationAssessment {
  provider: string;
  modelVersion: string;
  accentModel: AccentModel;
  transcript?: string;
  overall?: { score: number; label?: string };
  words: Array<{
    text: string;
    startMs?: number;
    endMs?: number;
    score?: number;
    status: "good" | "needs-practice" | "not-assessed";
    phonemes?: Array<{
      targetIpa: string;
      detectedIpa?: string;
      score?: number;
      confidence: FindingConfidence;
      status: "good" | "needs-practice" | "not-assessed";
      explanationKey?: string;
    }>;
    stress?: { score?: number; status: "good" | "needs-practice" | "not-assessed" };
  }>;
  limitations: string[];
}
```

Rules:
- Preserve provider/model version and accent model with every assessment.
- Keep raw audio out of persistent storage unless the learner has explicitly consented and retention is defined.
- Low-confidence or unsupported findings must become “Not enough evidence yet—try again,” not a guessed correction.
- Do not expose a nativeness score or use native-speaker resemblance as a success metric.
- Speech-to-text is useful for transcript comparison, not phoneme-level pronunciation scoring.
- Use an adult-only pilot first; do not enable child assessment until age-specific validity, consent, privacy, and safety are reviewed.

## Provider decision: Glosso

Glosso is a useful cross-platform product reference and possible separately hosted evaluation candidate. Its repository is AGPL-3.0-or-later. Before embedding, modifying, or network-hosting its code as part of a commercial NativeBeats product, obtain a license review and decide whether the applicable source-disclosure obligations are acceptable.

Preferred initial approach:
1. Keep NativeBeats UI and learning content independently implemented.
2. Define and test the provider adapter above.
3. Evaluate Glosso and at least one permissively licensed alternative (e.g. Pronunciada) against the same adult Egyptian pilot set.
4. Compare SSBE/GA support, word/phoneme output, confidence calibration, browser/mobile performance, privacy, and license terms.
5. Select a provider only after results and licensing are reviewed.

Do not assume that Glosso's current multi-accent capability is enabled or calibrated for NativeBeats' SSBE/GA pathways. Do not assume published benchmark results generalize to Egyptian learners.

## NativeBeats integration points

Existing application capabilities:
- Browser recording through MediaRecorder.
- Browser speech recognition for transcription.
- Existing sound lessons and English sound library.
- Existing linking and stress modules.
- Existing Arabic explanation toggle.

Current limitations to address:
- Existing transcript word matching is not pronunciation assessment and must not be presented as a pronunciation score.
- Current speech recognition is configured for en-US; it cannot be treated as an SSBE/GA phoneme assessor.
- Existing browser TTS is device-dependent and must not be the sole curated accent reference.
- Current single-file app architecture means the new feature should be isolated behind small, testable modules/adapters rather than adding another large monolithic block.

Suggested module boundaries:
- `pronunciation/assessment-adapter.js`: provider-neutral assessment contract.
- `pronunciation/word-learning-card.js`: word/phoneme learning UI.
- `pronunciation/reference-audio.js`: accent-specific reference playback and slow playback.
- `pronunciation/connected-speech.js`: stress, linking, weak forms, and chunking lessons.
- `pronunciation/error-history.js`: recurring error categories and review scheduling.

These are proposed boundaries, not files created in this specification commit.

## Acceptance criteria

- A learner can tap any assessed word and open its learning card on desktop and mobile.
- A card identifies the target sound and explains the correction in plain English, with optional Egyptian Arabic.
- The UI never fabricates a detected phoneme or stress error when the provider does not supply reliable evidence.
- British and American reference audio/IPA are kept consistent with the learner's selected model.
- A learner can practise sound → word → phrase → sentence and retry.
- Connected speech lessons visibly mark stress, weak forms, linking, and thought groups.
- Recurring error history records category and date, not raw audio by default.
- The interface clearly separates measured assessment from curriculum guidance.
- No native-likeness score or “a native would understand you” claim is shown.
- Adult Egyptian learner pilot results are reviewed before public accuracy claims.
- Child assessment remains disabled pending a separate validation and safeguarding review.

## Delivery sequence

### Phase 1 — Safe foundation
- Add provider-neutral types/adapter and feature UI contract.
- Build a static/demo learning card using authored sample findings clearly marked as demonstration data.
- Add connected-speech/stress lesson structure.
- Do not call demo data a real assessment.

### Phase 2 — Engine evaluation
- Run the same consented adult Egyptian recordings through candidate engines.
- Compare phoneme identification, confidence, accent behavior, latency, and mobile/browser compatibility.
- Review AGPL and other model/data licenses.

### Phase 3 — Live integration
- Integrate the selected engine through a secure adapter.
- Add confidence thresholds and “not enough evidence” states.
- Add longitudinal error history and targeted practice.

### Phase 4 — Validation and release
- Conduct expert review and adult Egyptian learner testing.
- Verify SSBE and GA reference assets.
- Review privacy, retention, accessibility, and child-safety boundaries.
- Release only after explicit product approval.


## Interaction refinements from learner testing

- Tapping a phoneme plays a short set of spoken example words containing that sound, then updates the visual articulation guide. A separate **Hear sound** control replays those examples.
- Browser speech synthesis must receive actual example words for phoneme playback; do not pass IPA strings or slash-delimited phonetic notation to TTS as if they were ordinary words.
- Minimal-pair playback uses an explicit ordered list of real orthographic words (for example, “think … sink … think … sink”). Never send slash-delimited IPA text to speech synthesis.
- Slow word and sentence controls request a substantially reduced speech rate (approximately 0.50–0.55) and retain normal pitch. The actual rate remains device/browser dependent and must be checked on supported browsers.
- Connected speech display uses consistent visual cues: **ˈ** for main stress, **‿** for linking, and muted styling for weak forms. Include a readable instruction line and accent-specific broad IPA.
- Include a simplified side-view mouth/tongue illustration for the selected sound, with an explicit note that it is a learning schematic, not an anatomical or exact-to-scale diagram.
- Keep all guidance curriculum-led; do not imply that a visual cue or playback feature measures the learner's own production.
