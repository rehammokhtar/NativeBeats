import test from "node:test";
import assert from "node:assert/strict";
import { validatePronunciadaTarget } from "../pronunciation-engine.js";

const validTarget = {
  format: "pronunciada-target",
  version: 1,
  lang: "en",
  text: "ship",
  warnings: [],
  words: [{
    text: "ship",
    char_span: [0, 4],
    syllables: [{
      text: "ship",
      stress: 1,
      tone: null,
      tone_lexical: null,
      tone_alts: [],
      phones: [
        { ipa: "ʃ", nucleus: false, alts: [] },
        { ipa: "ɪ", nucleus: true, alts: [] },
        { ipa: "p", nucleus: false, alts: [] }
      ]
    }]
  }]
};

test("accepts a valid Pronunciada English target", () => {
  assert.equal(validatePronunciadaTarget(validTarget), validTarget);
});

test("rejects an unsupported target format", () => {
  assert.throws(() => validatePronunciadaTarget({ ...validTarget, version: 2 }), /format/);
});

test("rejects a non-English target in the first pilot", () => {
  assert.throws(() => validatePronunciadaTarget({ ...validTarget, lang: "ar" }), /English/);
});

test("rejects missing syllable phones", () => {
  const target = structuredClone(validTarget);
  target.words[0].syllables[0].phones = [];
  assert.throws(() => validatePronunciadaTarget(target), /no phones/);
});

test("rejects invalid stress metadata", () => {
  const target = structuredClone(validTarget);
  target.words[0].syllables[0].stress = 3;
  assert.throws(() => validatePronunciadaTarget(target), /stress/);
});
