import test from "node:test";
import assert from "node:assert/strict";
import { buildPronunciationFeedback } from "../pronunciation-feedback.js";

const realisticResult = {
  lang: "en",
  text: "It was a beautiful day for a float",
  prob: 0.748,
  completeness: 1,
  scores: { accuracy: 0.8, fluency: 0.9, prosodic: 0.9, total: 0.8 },
  warnings: [],
  words: [
    {
      text: "It",
      prob: 0.86,
      omitted: false,
      phones: [
        { ipa: "ɪ", prob: 0.86, start: 0.79, end: 0.81 },
        { ipa: "t", prob: 0.72, start: 0.83, end: 0.85 }
      ],
      syllables: [{ text: "", stress_expected: 0, stress_prob: null }]
    },
    {
      text: "float",
      prob: 0.09,
      omitted: false,
      phones: [
        { ipa: "f", prob: 0.84, start: 2.1, end: 2.15 },
        { ipa: "l", prob: 0.26, start: 2.16, end: 2.20 },
        { ipa: "oʊ", prob: 0.35, start: 2.21, end: 2.28 },
        { ipa: "t", prob: 0.57, start: 2.29, end: 2.33 }
      ],
      syllables: [{ text: "float", stress_expected: 1, stress_prob: null }]
    }
  ]
};

test("maps actual Pronunciada phone probabilities to a sound focus", () => {
  const feedback = buildPronunciationFeedback(realisticResult);
  assert.equal(feedback.status, "analysed");
  assert.equal(feedback.focusAreas[0].type, "sound");
  assert.equal(feedback.focusAreas[0].word, "float");
  assert.equal(feedback.focusAreas[0].expectedSound, "l");
  assert.match(feedback.focusAreas[0].explanation.en, /does not tell us exactly which sound/);
  assert.match(feedback.focusAreas[0].articulation.en, /sides of the tongue/);
});

test("keeps sound and word warnings for the same word as one focused action", () => {
  const feedback = buildPronunciationFeedback(realisticResult);
  assert.equal(feedback.focusAreas.filter(item => item.word === "float").length, 1);
  assert.equal(feedback.focusAreas[0].type, "sound");
});

test("uses the lowest phone when only the word probability is below threshold", () => {
  const feedback = buildPronunciationFeedback({ words: [{
    text: "ship", prob: 0.42, omitted: false,
    phones: [{ ipa: "ʃ", prob: 0.8 }, { ipa: "ɪ", prob: 0.7 }, { ipa: "p", prob: 0.75 }]
  }] });
  assert.equal(feedback.focusAreas[0].type, "word");
  assert.equal(feedback.focusAreas[0].lowestSound, "ɪ");
  assert.match(feedback.focusAreas[0].explanation.en, /had the lowest probability/);
});

test("handles omitted words without pretending a phone was identified", () => {
  const feedback = buildPronunciationFeedback({ words: [{
    text: "the", prob: 0.1, omitted: true, phones: []
  }] });
  assert.equal(feedback.focusAreas[0].type, "word");
  assert.equal(feedback.focusAreas[0].omitted, true);
  assert.equal(feedback.focusAreas[0].lowestSound, null);
});

test("maps low stress probability only when the engine returns it", () => {
  const feedback = buildPronunciationFeedback({ words: [{
    text: "record", prob: 0.9, omitted: false,
    phones: [{ ipa: "r", prob: 0.9 }],
    syllables: [
      { text: "re", stress_expected: 0, stress_prob: 0.88 },
      { text: "cord", stress_expected: 1, stress_prob: 0.3 }
    ]
  }] });
  assert.equal(feedback.focusAreas[0].type, "stress");
  assert.equal(feedback.focusAreas[0].word, "record");
});

test("converts sentence dimension values to marks out of ten, not percentages", () => {
  const feedback = buildPronunciationFeedback({ scores: { accuracy: 0.8, fluency: 0.7 } });
  assert.deepEqual(feedback.metrics.map(item => item.key), ["accuracy", "fluency"]);
  assert.equal(feedback.metrics[0].valueOutOf10, 8);
  assert.equal(feedback.metrics[1].valueOutOf10, 7);
});

test("accepts the engine adapter wrapper with raw upstream result", () => {
  const feedback = buildPronunciationFeedback({ engine: "Pronunciada", raw: {
    words: [{ text: "think", prob: 0.3, omitted: false, phones: [{ ipa: "θ", prob: 0.2 }] }]
  } });
  assert.equal(feedback.focusAreas[0].type, "sound");
  assert.equal(feedback.focusAreas[0].expectedSound, "θ");
});

test("surfaces audio-quality retry advice without changing pronunciation findings", () => {
  const feedback = buildPronunciationFeedback({
    audio: { retry_recommended: true, issues: ["low_snr"] },
    warnings: ["The recording is quiet."],
    words: []
  });
  assert.equal(feedback.audio.retryRecommended, true);
  assert.match(feedback.audio.message.en, /quieter/);
  assert.deepEqual(feedback.audio.issues, ["The recording is quiet.", "low_snr"]);
});

test("returns an honest empty state when no assessable evidence is present", () => {
  const feedback = buildPronunciationFeedback({});
  assert.equal(feedback.status, "insufficient-evidence");
  assert.equal(feedback.focusAreas.length, 0);
});

test("rejects invalid input and max-focus settings", () => {
  assert.throws(() => buildPronunciationFeedback(null), /result object/);
  assert.throws(() => buildPronunciationFeedback({}, { maxFocus: 0 }), /maxFocus/);
  assert.throws(() => buildPronunciationFeedback({ error: "bad target" }), /bad target/);
});
