/**
 * NativeBeats learner-facing feedback adapter for Pronunciada raw results.
 *
 * Converts upstream phone/word/sentence evidence into cautious, actionable
 * bilingual coaching. It does not alter the engine score or claim certainty.
 * Audio analysis remains a separate concern; this module never records,
 * replays, uploads, or stores learner audio.
 */

const DEFAULT_MAX_FOCUS = 3;
const WORD_REVIEW_THRESHOLD = 0.8;
const PHONE_REVIEW_THRESHOLD = 0.5;

const ARTICULATION = {
  lateral: {
    en: "For /l/, touch the ridge just behind your upper teeth and let the air pass along the sides of your tongue.",
    ar: "في صوت /l/، خلي طرف اللسان يلمس المنطقة خلف السنان العليا، وسيبي الهوا يعدّي من جانبي اللسان."
  },
  dental: {
    en: "For this dental sound, place the tongue tip gently at or between the teeth and keep the airflow smooth.",
    ar: "للصوت السِّنّي ده، حطي طرف اللسان برفق عند السنان أو بينها، وخلي خروج الهوا سلس."
  },
  vowel: {
    en: "Keep the vowel shape steady. Check your tongue position and lip shape rather than making the sound longer by force.",
    ar: "حافظي على شكل الحركة ثابت. ركزي على مكان اللسان وشكل الشفايف بدل ما تطوّلي الصوت بالعافية."
  },
  "/θ/": {
    en: "Place the tongue tip lightly between the teeth. Let air pass without turning your voice on.",
    ar: "حطي طرف اللسان برفق بين السنان وطلّعي الهوا من غير اهتزاز في الصوت."
  },
  "/ð/": {
    en: "Use the same gentle tongue position as /θ/, but turn your voice on and feel the vibration.",
    ar: "استخدمي نفس مكان اللسان في /θ/، لكن شغّلي صوتك وحسي بالاهتزاز."
  },
  "/l/": {
    en: "Touch the ridge behind the upper teeth with the tongue tip and let the air pass around the sides of the tongue.",
    ar: "المسي المنطقة خلف السنان العليا بطرف اللسان، وسيبي الهوا يعدّي من جانبي اللسان."
  },
  "/ɹ/": {
    en: "Keep the tongue from tapping or rolling. Make the American R smooth; the tongue shape can vary.",
    ar: "خلي اللسان من غير رفرفة أو دحرجة. اعملي صوت الـ R الأمريكي بسلاسة، وشكل اللسان ممكن يختلف."
  },
  "/ɪ/": {
    en: "Relax the jaw and keep /ɪ/ short and relaxed, as in “ship”.",
    ar: "ريّحي الفك وخلي /ɪ/ قصيرة ومرتاحة، زي صوت الحركة في ship."
  },
  "/i/": {
    en: "For /i/, keep the tongue high and forward and the lips relaxed, as in “see”.",
    ar: "في /i/ ارفعي اللسان لقدّام وفوق مع شفايف مرتاحة، زي see."
  },
  "/æ/": {
    en: "Open the jaw more for /æ/ and keep the tongue forward, as in “cat”.",
    ar: "افتحي الفك أكتر في /æ/ وخلي اللسان لقدّام، زي cat."
  },
  "/ʌ/": {
    en: "Keep /ʌ/ short and central with a relaxed jaw, as in “cup”.",
    ar: "خلي /ʌ/ قصيرة ومنتصف الفم مع فك مرتاح، زي cup."
  }
};

function finiteProbability(value) {
  return typeof value === "number" && Number.isFinite(value) && value >= 0 && value <= 1;
}

function cleanText(value) {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function findTip(tips, item) {
  if (!Array.isArray(tips)) return null;
  const match = tips.find(tip => {
    const params = tip?.params || {};
    return (!params.word || params.word === item.word) &&
      (!params.expected || params.expected === item.expected) &&
      (!params.feature || (item.diff_keys || []).includes(params.feature));
  });
  return cleanText(match?.text);
}

function getArticulation(item) {
  const keys = Array.isArray(item.diff_keys) ? item.diff_keys : [];
  for (const key of keys) if (ARTICULATION[key]) return ARTICULATION[key];
  const expected = cleanText(item.expected_ipa || item.expected);
  if (expected && ARTICULATION[expected]) return ARTICULATION[expected];
  if (expected && /^[aeiouɪʊəɜɔɑæʌɒiːuːeɪoʊaɪ]+$/u.test(expected)) return ARTICULATION.vowel;
  return null;
}

function describeSignal(item) {
  const confidence = finiteProbability(item.confidence) ? item.confidence : null;
  const errorProbability = finiteProbability(item.error_prob) ? item.error_prob : null;
  if (confidence !== null && confidence >= 0.75 && errorProbability !== null && errorProbability >= 0.6) {
    return { level: "stronger-signal", label: "Stronger signal to review", labelAr: "إشارة أوضح للمراجعة" };
  }
  return { level: "possible-focus", label: "Possible area to practise", labelAr: "نقطة محتملة للتدريب" };
}

function makePhoneFocus(item, tips) {
  const expected = cleanText(item.expected_ipa || item.expected);
  const heard = cleanText(item.heard_ipa || item.heard || item.gate?.candidate);
  const articulation = getArticulation(item);
  const upstreamTip = findTip(tips, item);
  const guidance = articulation || null;
  return {
    type: "sound",
    word: cleanText(item.word) || "target word",
    expectedSound: expected,
    possibleSound: heard,
    position: cleanText(item.position),
    start: finiteProbability(item.start) ? item.start : (Number.isFinite(item.start) ? item.start : null),
    end: finiteProbability(item.end) ? item.end : (Number.isFinite(item.end) ? item.end : null),
    signal: describeSignal(item),
    explanation: {
      en: upstreamTip || guidance?.en || (expected
        ? `The analysis flagged ${expected} in “${cleanText(item.word) || "this word"}”. Practise this sound slowly, then say the whole word naturally.`
        : "The analysis flagged a sound in this word. Try the word slowly, then at a natural pace."),
      ar: guidance?.ar || "التحليل أشار لاحتمال وجود صعوبة في الصوت ده. جرّبي الكلمة ببطء، وبعدها قوليها بسرعة طبيعية."
    },
    nextStep: {
      en: `Say “${cleanText(item.word) || "the word"}” slowly once, then repeat it at a natural pace.`,
      ar: `قولي كلمة “${cleanText(item.word) || "الكلمة"}” ببطء مرة، وبعدها كرريها بسرعة طبيعية.`
    }
  };
}


function makeStressFocus(word, syllable, wordIndex, syllableIndex) {
  return {
    type: "stress",
    word: cleanText(word.text) || `Word ${wordIndex + 1}`,
    syllableIndex,
    expectedStress: syllable.stress_expected,
    probability: syllable.stress_prob,
    explanation: {
      en: `The stress pattern in “${cleanText(word.text) || "this word"}” may need attention. Make the stronger syllable clearer, then say the whole word naturally.`,
      ar: `توزيع النبر في كلمة “${cleanText(word.text) || "الكلمة"}” ممكن يحتاج تدريب. وضّحي المقطع الأقوى، وبعدها قولي الكلمة بشكل طبيعي.`
    }
  };
}

function makeWordFocus(word, index) {
  const lowPhones = (Array.isArray(word.phones) ? word.phones : [])
    .filter(phone => finiteProbability(phone.prob) && phone.prob < PHONE_REVIEW_THRESHOLD)
    .map(phone => ({ ipa: cleanText(phone.ipa), probability: phone.prob }));
  return {
    type: "word",
    word: cleanText(word.text) || `Word ${index + 1}`,
    probability: finiteProbability(word.prob) ? word.prob : null,
    omitted: word.omitted === true,
    soundsToReview: lowPhones,
    explanation: {
      en: word.omitted === true
        ? `“${cleanText(word.text) || "This word"}” may not have been heard clearly. Try saying the whole word once, with a short pause before it.`
        : `“${cleanText(word.text) || "This word"}” may need another try. Focus on the marked sound(s), then say the whole word smoothly.`,
      ar: word.omitted === true
        ? `ممكن كلمة “${cleanText(word.text) || "الكلمة"}” ما اتسمعتش بوضوح. جرّبي تقوليها مرة مع وقفة بسيطة قبلها.`
        : `ممكن كلمة “${cleanText(word.text) || "الكلمة"}” تحتاج محاولة تانية. ركزي على الصوت المحدد وبعدها قولي الكلمة كاملة بسلاسة.`
    }
  };
}

export function buildPronunciationFeedback(result, { maxFocus = DEFAULT_MAX_FOCUS } = {}) {
  if (!result || typeof result !== "object" || Array.isArray(result)) {
    throw new TypeError("A Pronunciada result object is required.");
  }
  if (!Number.isInteger(maxFocus) || maxFocus < 1 || maxFocus > 10) {
    throw new RangeError("maxFocus must be an integer from 1 to 10.");
  }

  const coaching = Array.isArray(result.coaching) ? result.coaching : [];
  const tips = Array.isArray(result.tips) ? result.tips : [];
  const phoneEvents = coaching
    .filter(item => item && item.kind !== "mispronounced_word" &&
      cleanText(item.word) && finiteProbability(item.error_prob) && item.error_prob >= 0.55)
    .sort((a, b) => b.error_prob - a.error_prob);

  const seenPhones = new Set();
  const soundFocus = [];
  for (const item of phoneEvents) {
    const key = [item.word_index, item.syllable_index, item.phone_index, item.expected_ipa || item.expected].join(":");
    if (seenPhones.has(key)) continue;
    seenPhones.add(key);
    soundFocus.push(makePhoneFocus(item, tips));
  }

  const words = Array.isArray(result.words) ? result.words : [];
  const stressFocus = [];
  words.forEach((word, wordIndex) => {
    (Array.isArray(word?.syllables) ? word.syllables : []).forEach((syllable, syllableIndex) => {
      if (finiteProbability(syllable?.stress_prob) && syllable.stress_prob < PHONE_REVIEW_THRESHOLD) {
        stressFocus.push(makeStressFocus(word, syllable, wordIndex, syllableIndex));
      }
    });
  });

  const wordFocus = words
    .map((word, index) => ({ word, index }))
    .filter(({ word }) => word && (word.omitted === true ||
      (finiteProbability(word.prob) && word.prob < WORD_REVIEW_THRESHOLD)))
    .sort((a, b) => (a.word.prob ?? 0) - (b.word.prob ?? 0))
    .map(({ word, index }) => makeWordFocus(word, index));

  const focusAreas = [...soundFocus, ...stressFocus];
  const wordsWithSoundFocus = new Set(focusAreas.map(item => item.word.toLowerCase()));
  for (const item of wordFocus) {
    if (focusAreas.length >= maxFocus) break;
    if (!wordsWithSoundFocus.has(item.word.toLowerCase())) focusAreas.push(item);
  }

  const scores = result.scores && typeof result.scores === "object" ? result.scores : {};
  const metrics = ["accuracy", "fluency", "prosodic", "total"]
    .filter(key => finiteProbability(scores[key]))
    .map(key => ({ key, value: scores[key], percent: Math.round(scores[key] * 100) }));

  const audioIssues = [
    ...(Array.isArray(result.warnings) ? result.warnings : []),
    ...(Array.isArray(result.audio?.issues) ? result.audio.issues : [])
  ].filter(value => typeof value === "string" && value.trim());

  const retryRecommended = result.audio?.retry_recommended === true;
  const hasEvidence = soundFocus.length > 0 || wordFocus.length > 0 || metrics.length > 0;

  return {
    schemaVersion: 1,
    status: hasEvidence ? "analysed" : "insufficient-evidence",
    headline: focusAreas.length
      ? { en: "Here are the most useful things to work on next.", ar: "دي أهم نقاط التدريب المقترحة للمحاولة الجاية." }
      : { en: "No clear priority emerged from this attempt.", ar: "المحاولة دي ما أظهرتش نقطة واضحة نبدأ بيها." },
    metrics,
    focusAreas: focusAreas.slice(0, maxFocus),
    audio: {
      retryRecommended,
      issues: [...new Set(audioIssues)],
      message: retryRecommended
        ? { en: "The recording conditions may affect the result. Try again in a quieter place and speak clearly.", ar: "ظروف التسجيل ممكن تكون أثرت على النتيجة. جرّبي مرة تانية في مكان أهدى واتكلمي بوضوح." }
        : null
    },
    limitations: {
      en: "This is automated feedback from the selected target and model, not a definitive judgement of your accent or speaking ability.",
      ar: "ده تقييم آلي مبني على النص والموديل المختار، مش حكم نهائي على لهجتك أو قدرتك في الكلام."
    }
  };
}
