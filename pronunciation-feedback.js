/**
 * NativeBeats learner-facing feedback adapter for Pronunciada's current result.
 *
 * Uses the documented result.words[].prob / phones[].prob / syllables[] fields.
 * A low probability means the model estimates that a human rater is less likely
 * to accept the expected pronunciation; it does not identify which sound the
 * learner actually produced. Feedback therefore describes a focus to review,
 * never an invented substitution diagnosis.
 *
 * This module never records, replays, uploads, or stores learner audio.
 */

const ACCEPTABILITY_THRESHOLD = 0.5;
const DEFAULT_MAX_FOCUS = 3;

const ARTICULATION = {
  "/θ/": {
    en: "Place the tongue tip gently between the teeth and let air pass without voice.",
    ar: "حطي طرف اللسان برفق بين السنان وطلّعي الهوا من غير اهتزاز في الصوت."
  },
  "/ð/": {
    en: "Use the same gentle tongue position as /θ/, but switch your voice on.",
    ar: "استخدمي نفس مكان اللسان في /θ/، لكن شغّلي اهتزاز الصوت."
  },
  "/l/": {
    en: "Touch the ridge just behind the upper teeth with the tongue tip. Let air pass around the sides of the tongue.",
    ar: "المسي المنطقة خلف السنان العليا بطرف اللسان، وسيبي الهوا يعدّي من جانبي اللسان."
  },
  "/ɹ/": {
    en: "Keep the tongue from tapping or rolling. Make the American R smoothly; tongue shape can vary.",
    ar: "خلي اللسان من غير رفرفة أو دحرجة. اعملي صوت الـ R الأمريكي بسلاسة، وشكل اللسان ممكن يختلف."
  },
  "/r/": {
    en: "For General American R, keep the tongue from tapping or rolling and make the sound smoothly.",
    ar: "في الـ R الأمريكي، خلي اللسان من غير رفرفة أو دحرجة واعملي الصوت بسلاسة."
  },
  "/ɪ/": {
    en: "Relax the jaw and keep /ɪ/ short and relaxed, as in ship.",
    ar: "ريّحي الفك وخلي /ɪ/ قصيرة ومرتاحة، زي الحركة في ship."
  },
  "/i/": {
    en: "For /i/, keep the tongue high and forward and the lips relaxed, as in see.",
    ar: "في /i/ ارفعي اللسان لقدّام وفوق مع شفايف مرتاحة، زي see."
  },
  "/æ/": {
    en: "Open the jaw for /æ/ and keep the tongue forward, as in cat.",
    ar: "افتحي الفك في /æ/ وخلي اللسان لقدّام، زي cat."
  },
  "/ʌ/": {
    en: "Keep /ʌ/ short and central with a relaxed jaw, as in cup.",
    ar: "خلي /ʌ/ قصيرة ومنتصف الفم مع فك مرتاح، زي cup."
  },
  "/ŋ/": {
    en: "Raise the back of the tongue toward the soft palate and let the sound continue through the nose. Do not add a separate /g/.",
    ar: "ارفعي آخر اللسان ناحية سقف الحلق الطري وخلي الصوت يخرج من الأنف، من غير /g/ إضافية."
  },
  "/t/": {
    en: "Touch the ridge just behind the upper teeth, then release. The exact realization can vary by context and accent.",
    ar: "المسي المنطقة خلف السنان العليا ثم اطلقي الصوت. طريقة النطق ممكن تختلف حسب السياق واللهجة."
  },
  "/d/": {
    en: "Use a similar tongue contact to /t/, but switch your voice on.",
    ar: "استخدمي مكان لسان قريب من /t/، لكن شغّلي اهتزاز الصوت."
  },
  "/s/": {
    en: "Keep the tongue behind the teeth and make a narrow, steady stream of air.",
    ar: "خلي اللسان خلف السنان وطلّعي الهوا في مجرى رفيع وثابت."
  },
  "/ʃ/": {
    en: "Round the lips slightly and raise the front of the tongue toward the area just behind the gum ridge.",
    ar: "دوّري الشفايف شوية وارفعي مقدمة اللسان ناحية المنطقة خلف اللثة العليا."
  }
};

function finiteProbability(value) {
  return typeof value === "number" && Number.isFinite(value) && value >= 0 && value <= 1;
}

function cleanText(value) {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function getPayload(result) {
  if (!result || typeof result !== "object" || Array.isArray(result)) {
    throw new TypeError("A Pronunciada result object is required.");
  }
  const payload = result.raw && typeof result.raw === "object" ? result.raw : result;
  if (payload.error) throw new Error(String(payload.error));
  return payload;
}

function makeSoundFocus(word, phone, wordIndex, phoneIndex) {
  const expected = cleanText(phone.ipa) || "target sound";
  const articulationKey = expected.startsWith("/") ? expected : "/" + expected + "/";
  return {
    type: "sound",
    word: cleanText(word.text) || ("Word " + (wordIndex + 1)),
    expectedSound: expected,
    wordIndex,
    phoneIndex,
    start: Number.isFinite(phone.start) ? phone.start : null,
    end: Number.isFinite(phone.end) ? phone.end : null,
    acceptabilityProbability: phone.prob,
    signal: "below-reference-threshold",
    explanation: {
      en: "The expected sound " + expected + " in “" + (cleanText(word.text) || "this word") +
        "” was below the engine’s review threshold. This flags it for practice; it does not tell us exactly which sound you produced.",
      ar: "الصوت المستهدف " + expected + " في كلمة “" + (cleanText(word.text) || "الكلمة") +
        "” ظهر أقل من حد المراجعة في التحليل. دي نقطة للتدريب، لكن التحليل مش بيحدد بالضبط إنتِ نطقتي صوت إيه بدلًا منه."
    },
    articulation: ARTICULATION[articulationKey] || {
      en: "Listen to the target sound, say it slowly in the word, then repeat the whole word naturally.",
      ar: "اسمعي الصوت المستهدف، وقوليه ببطء داخل الكلمة، وبعدها كرري الكلمة كاملة بشكل طبيعي."
    },
    nextStep: {
      en: "Practise " + expected + " in “" + (cleanText(word.text) || "the word") + "”, then say the whole word again.",
      ar: "اتمرني على " + expected + " في كلمة “" + (cleanText(word.text) || "الكلمة") + "”، وبعدها قولي الكلمة كاملة مرة تانية."
    }
  };
}

function makeWordFocus(word, index, lowestPhone, phoneFlagged) {
  const label = cleanText(word.text) || ("Word " + (index + 1));
  const sound = lowestPhone ? cleanText(lowestPhone.ipa) : null;
  return {
    type: "word",
    word: label,
    wordIndex: index,
    omitted: word.omitted === true,
    acceptabilityProbability: finiteProbability(word.prob) ? word.prob : null,
    lowestSound: sound,
    explanation: {
      en: word.omitted === true
        ? "“" + label + "” may not have been recognised as spoken. Try the word clearly, then place it back into the sentence."
        : sound && phoneFlagged
          ? "The word “" + label + "” needs more attention. Its sound " + sound + " was also below the sound review threshold; practise it, then say the whole word."
          : sound
            ? "The word “" + label + "” was below the word review threshold. Of its sounds, " + sound + " had the lowest probability, so it may be a useful starting point; that sound was not individually flagged."
            : "The word “" + label + "” was below the engine’s review threshold. Try it clearly once, then say it naturally in the sentence.",
      ar: word.omitted === true
        ? "ممكن كلمة “" + label + "” ما اتعرفتش إنها اتقالت. جرّبي تقوليها بوضوح، وبعدها استخدميها في الجملة."
        : sound && phoneFlagged
          ? "كلمة “" + label + "” محتاجة تركيز. الصوت " + sound + " كمان أقل من حد مراجعة الأصوات؛ اتدربي عليه وبعدها قولي الكلمة كاملة."
          : sound
            ? "الكلمة “" + label + "” أقل من حد مراجعة الكلمات. صوت " + sound + " هو الأقل بين أصواتها، فممكن نبدأ بيه؛ لكن الصوت نفسه ما اتصنفش كمشكلة منفصلة."
            : "كلمة “" + label + "” ظهرت أقل من حد المراجعة. جرّبي تقوليها بوضوح وبعدها داخل الجملة بشكل طبيعي."
    }
  };
}

function makeStressFocus(word, syllable, wordIndex, syllableIndex) {
  return {
    type: "stress",
    word: cleanText(word.text) || ("Word " + (wordIndex + 1)),
    wordIndex,
    syllableIndex,
    expectedStress: Number.isInteger(syllable.stress_expected) ? syllable.stress_expected : null,
    acceptabilityProbability: syllable.stress_prob,
    explanation: {
      en: "The stress signal for “" + (cleanText(word.text) || "this word") +
        "” was below the review threshold. Practise the word's syllable pattern, then say it naturally.",
      ar: "إشارة النبر في كلمة “" + (cleanText(word.text) || "الكلمة") +
        "” ظهرت أقل من حد المراجعة. اتدربي على توزيع النبر بين المقاطع، وبعدها قولي الكلمة بشكل طبيعي."
    }
  };
}

export function buildPronunciationFeedback(result, { maxFocus = DEFAULT_MAX_FOCUS } = {}) {
  if (!Number.isInteger(maxFocus) || maxFocus < 1 || maxFocus > 10) {
    throw new RangeError("maxFocus must be an integer from 1 to 10.");
  }
  const payload = getPayload(result);
  const words = Array.isArray(payload.words) ? payload.words : [];
  const soundFocus = [];
  const wordFocus = [];
  const stressFocus = [];

  words.forEach((word, wordIndex) => {
    if (!word || typeof word !== "object") return;
    const phones = Array.isArray(word.phones) ? word.phones : [];
    const rankedPhones = phones
      .map((phone, phoneIndex) => ({ phone, phoneIndex }))
      .filter(({ phone }) => finiteProbability(phone && phone.prob))
      .sort((a, b) => a.phone.prob - b.phone.prob);
    const lowPhones = rankedPhones.filter(({ phone }) => phone.prob < ACCEPTABILITY_THRESHOLD);

    if (word.omitted !== true && lowPhones.length) {
      const selected = lowPhones[0];
      soundFocus.push(makeSoundFocus(word, selected.phone, wordIndex, selected.phoneIndex));
    }

    const wordNeedsReview = word.omitted === true ||
      (finiteProbability(word.prob) && word.prob < ACCEPTABILITY_THRESHOLD);
    if (wordNeedsReview) {
      wordFocus.push(makeWordFocus(
        word,
        wordIndex,
        rankedPhones.length ? rankedPhones[0].phone : null,
        lowPhones.length > 0
      ));
    }

    const syllables = Array.isArray(word.syllables) ? word.syllables : [];
    syllables.forEach((syllable, syllableIndex) => {
      if (finiteProbability(syllable && syllable.stress_prob) && syllable.stress_prob < ACCEPTABILITY_THRESHOLD) {
        stressFocus.push(makeStressFocus(word, syllable, wordIndex, syllableIndex));
      }
    });
  });

  const focusAreas = soundFocus.slice();
  const coveredWords = new Set(focusAreas.map(item => item.word.toLowerCase()));
  for (const item of stressFocus) {
    if (focusAreas.length >= maxFocus) break;
    if (!coveredWords.has(item.word.toLowerCase())) {
      focusAreas.push(item);
      coveredWords.add(item.word.toLowerCase());
    }
  }
  for (const item of wordFocus) {
    if (focusAreas.length >= maxFocus) break;
    if (!coveredWords.has(item.word.toLowerCase())) {
      focusAreas.push(item);
      coveredWords.add(item.word.toLowerCase());
    }
  }

  const rawScores = payload.scores && typeof payload.scores === "object" ? payload.scores : {};
  const metricLabels = {
    accuracy: "Pronunciation accuracy",
    fluency: "Fluency",
    prosodic: "Prosody and rhythm",
    total: "Overall sentence rating"
  };
  const metrics = Object.keys(metricLabels)
    .filter(key => finiteProbability(rawScores[key]))
    .map(key => ({
      key,
      label: metricLabels[key],
      valueOutOf10: Math.round(rawScores[key] * 100) / 10
    }));

  const audioIssues = [
    ...(Array.isArray(payload.warnings) ? payload.warnings : []),
    ...(Array.isArray(payload.audio && payload.audio.issues) ? payload.audio.issues : [])
  ].filter(value => typeof value === "string" && value.trim());

  const retryRecommended = !!(payload.audio && payload.audio.retry_recommended === true);
  const hasEvidence = soundFocus.length > 0 || wordFocus.length > 0 ||
    stressFocus.length > 0 || metrics.length > 0 || finiteProbability(payload.prob);

  return {
    schemaVersion: 2,
    status: hasEvidence ? "analysed" : "insufficient-evidence",
    headline: focusAreas.length
      ? { en: "Here are the most useful things to practise next.", ar: "دي أهم نقاط التدريب المقترحة للمحاولة الجاية." }
      : { en: "No clear pronunciation priority emerged from this attempt.", ar: "المحاولة دي ما أظهرتش نقطة نطق واضحة نبدأ بيها." },
    metrics,
    focusAreas: focusAreas.slice(0, maxFocus),
    audio: {
      retryRecommended,
      issues: [...new Set(audioIssues)],
      message: retryRecommended
        ? { en: "The recording conditions may have affected the result. Try again somewhere quieter and speak clearly.", ar: "ظروف التسجيل ممكن تكون أثرت على النتيجة. جرّبي تاني في مكان أهدى واتكلمي بوضوح." }
        : null
    },
    sentence: {
      hasSentenceAcceptability: finiteProbability(payload.prob),
      completeness: finiteProbability(payload.completeness) ? Math.round(payload.completeness * 100) : null
    },
    limitations: {
      en: "Sound probabilities estimate whether the expected sound would be accepted; they do not identify the exact sound you produced. Sentence ratings are separate from word and sound probabilities.",
      ar: "احتمالات الأصوات بتقدّر مدى قبول الصوت المستهدف، لكنها مش بتحدد بالضبط الصوت اللي نطقتيه. تقييم الجملة مقياس منفصل عن تقييم الكلمات والأصوات."
    }
  };
}
