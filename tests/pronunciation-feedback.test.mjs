import test from "node:test";
import assert from "node:assert/strict";
import { buildPronunciationFeedback } from "../pronunciation-feedback.js";

const sample = {
  scores: { accuracy: 0.78, fluency: 0.85, prosodic: 0.79, total: 0.73 },
  words: [
    { text: "float", prob: 0.09, omitted: false, phones: [
      { ipa: "f", prob: 0.83 }, { ipa: "l", prob: 0.26 }, { ipa: "oʊ", prob: 0.35 }
    ] },
    { text: "day", prob: 0.95, omitted: false, phones: [{ ipa: "d", prob: 0.99 }] }
  ],
  coaching: [
    { kind: "substitution", word: "float", word_index: 0, syllable_index: 0, phone_index: 1,
      expected: "l", expected_ipa: "l", heard: null, position: "medial", error_prob: 0.73,
      prob: 0.26, confidence: 0.86, start: 2.1, end: 2.13, diff_keys: ["lateral"] },
    { kind: "mispronounced_word", word: "float", word_index: 0, error_prob: 0.83, prob: 0.09 }
  ],
  tips: [{ tip_key: "feature.lateral.add",
    text: "Let the air pass along the sides of the tongue for /l/ in “float”.",
    params: { expected: "l", word: "float", feature: "lateral" } }]
};

test("builds bilingual, actionable feedback from a phone-level coaching event", () => {
  const feedback = buildPronunciationFeedback(sample);
  assert.equal(feedback.status, "analysed");
  assert.equal(feedback.focusAreas[0].type, "sound");
  assert.equal(feedback.focusAreas[0].expectedSound, "l");
  assert.match(feedback.focusAreas[0].explanation.en, /sides of the tongue/);
  assert.match(feedback.focusAreas[0].explanation.ar, /جانبي اللسان/);
  assert.equal(feedback.focusAreas[0].signal.level, "stronger-signal");
});

test("does not duplicate a word-level flag when phone feedback exists for that word", () => {
  const feedback = buildPronunciationFeedback(sample);
  assert.equal(feedback.focusAreas.filter(item => item.word === "float").length, 1);
});

test("uses word and sound evidence when detailed coaching is absent", () => {
  const feedback = buildPronunciationFeedback({ words: [
    { text: "ship", prob: 0.42, omitted: false, phones: [{ ipa: "ɪ", prob: 0.31 }] }
  ] });
  assert.equal(feedback.focusAreas[0].type, "word");
  assert.deepEqual(feedback.focusAreas[0].soundsToReview, [{ ipa: "ɪ", probability: 0.31 }]);
});

test("marks missing confidence as a possible focus, not a definite error", () => {
  const feedback = buildPronunciationFeedback({ coaching: [
    { kind: "substitution", word: "ship", word_index: 0, phone_index: 1,
      expected: "ɪ", error_prob: 0.82, confidence: null, diff_keys: [] }
  ] });
  assert.equal(feedback.focusAreas[0].signal.level, "possible-focus");
});

test("surfaces sentence metrics without inventing a separate grade", () => {
  const feedback = buildPronunciationFeedback({ scores: { accuracy: 0.8, fluency: 0.7 } });
  assert.deepEqual(feedback.metrics.map(item => item.key), ["accuracy", "fluency"]);
  assert.equal(feedback.metrics[0].percent, 80);
});

test("surfaces audio-quality retry advice", () => {
  const feedback = buildPronunciationFeedback({
    audio: { retry_recommended: true, issues: ["low_snr"] }
  });
  assert.equal(feedback.audio.retryRecommended, true);
  assert.match(feedback.audio.message.en, /quieter place/);
});

test("returns an honest empty state when no assessable evidence is present", () => {
  const feedback = buildPronunciationFeedback({});
  assert.equal(feedback.status, "insufficient-evidence");
  assert.equal(feedback.focusAreas.length, 0);
});

test("rejects invalid input and max-focus settings", () => {
  assert.throws(() => buildPronunciationFeedback(null), /result object/);
  assert.throws(() => buildPronunciationFeedback({}, { maxFocus: 0 }), /maxFocus/);
});

test("creates a cautious word-stress coaching focus from low stress evidence", () => {
  const feedback = buildPronunciationFeedback({ words: [{
    text: "record",
    prob: 0.91,
    syllables: [{ stress_expected: 1, stress_prob: 0.31 }]
  }] });
  assert.equal(feedback.focusAreas[0].type, "stress");
  assert.match(feedback.focusAreas[0].explanation.en, /stress pattern/);
  assert.match(feedback.focusAreas[0].explanation.ar, /النبر/);
});
