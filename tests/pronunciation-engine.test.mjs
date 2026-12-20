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
    uncertain: false,
    oov: false,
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

test("accepts a generated Pronunciada English target with current metadata", () => {
  assert.equal(validatePronunciadaTarget(validTarget), validTarget);
});

test("rejects an unsupported target format", () => {
  assert.throws(() => validatePronunciadaTarget({ ...validTarget, version: 2 }), /format/);
});

test("rejects a non-English target in the first pilot", () => {
  assert.throws(() => validatePronunciadaTarget({ ...validTarget, lang: "ar" }), /English/);
});

test("requires the generated uncertain and out-of-vocabulary flags", () => {
  const target = structuredClone(validTarget);
  delete target.words[0].uncertain;
  assert.throws(() => validatePronunciadaTarget(target), /uncertain and oov flags/);
});

test("requires a valid word character span", () => {
  const target = structuredClone(validTarget);
  target.words[0].char_span = [4, 1];
  assert.throws(() => validatePronunciadaTarget(target), /character span/);
});

test("rejects missing syllable phones", () => {
  const target = structuredClone(validTarget);
  target.words[0].syllables[0].phones = [];
  assert.throws(() => validatePronunciadaTarget(target), /no phones/);
});

test("rejects invalid phone entries", () => {
  const target = structuredClone(validTarget);
  target.words[0].syllables[0].phones[0].ipa = "";
  assert.throws(() => validatePronunciadaTarget(target), /invalid phone entry/);
});

test("rejects invalid stress metadata", () => {
  const target = structuredClone(validTarget);
  target.words[0].syllables[0].stress = 3;
  assert.throws(() => validatePronunciadaTarget(target), /stress/);
});
