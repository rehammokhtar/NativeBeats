const root = document.getElementById("pronunciation-studio");
if (!root) throw new Error("NativeBeats pronunciation studio mount point not found");

const lessons = {
  think: {
    word: "think",
    ipa: { ssbe: "/θɪŋk/", ga: "/θɪŋk/" },
    sounds: ["/θ/", "/ɪ/", "/ŋ/", "/k/"],
    focus: "/θ/",
    tip: "Place the tongue tip gently between the teeth. Let air pass continuously. Keep the voice off.",
    ar: "حطي طرف اللسان برفق بين السنان وطلّعي الهوا باستمرار من غير اهتزاز في الصوت.",
    pair: "think /θɪŋk/ — sink /sɪŋk/",
    pairTip: "For /θ/, the tongue is visible between the teeth. For /s/, it stays behind the teeth and the air makes a narrow hiss.",
    sentence: "I think this is the right thing to do."
  },
  this: {
    word: "this",
    ipa: { ssbe: "/ðɪs/", ga: "/ðɪs/" },
    sounds: ["/ð/", "/ɪ/", "/s/"],
    focus: "/ð/",
    tip: "Use the same tongue position as /θ/, but turn your voice on. Feel vibration in your throat.",
    ar: "نفس مكان اللسان في /θ/، لكن شغّلي صوتك وحسي باهتزاز في الحنجرة.",
    pair: "then /ðen/ — den /den/",
    pairTip: "The first sound changes: /ð/ is a voiced dental fricative; /d/ is a voiced stop made with the tongue at the ridge behind the upper teeth.",
    sentence: "I think this is the right thing to do."
  },
  right: {
    word: "right",
    ipa: { ssbe: "/raɪt/", ga: "/ɹaɪt/" },
    sounds: ["/r/", "/aɪ/", "/t/"],
    focus: "/r/",
    tip: "Keep the tongue clear of the roof of the mouth. Use a smooth approximant, not a rolled or tapped R. The exact tongue shape can vary.",
    ar: "خلي اللسان من غير رفرفة أو دحرجة. صوت الـ R الإنجليزي انسيابي، وشكل اللسان ممكن يختلف من شخص للتاني.",
    pair: "right /raɪt/ — light /laɪt/",
    pairTip: "For English R, the tongue does not make the clear contact used for L. Keep the transition smooth.",
    sentence: "I think this is the right thing to do."
  },
  thing: {
    word: "thing",
    ipa: { ssbe: "/θɪŋ/", ga: "/θɪŋ/" },
    sounds: ["/θ/", "/ɪ/", "/ŋ/"],
    focus: "/ŋ/",
    tip: "Make the final sound at the back of the tongue, as in sing. Do not add a separate hard /g/ after it.",
    ar: "اعملي الصوت من آخر اللسان زي sing، من غير ما تضيفي /g/ واضحة بعده.",
    pair: "singer — finger",
    pairTip: "In singer, /ŋ/ is followed directly by the next vowel. In finger, many standard pronunciations include a /ɡ/ after /ŋ/.",
    sentence: "I think this is the right thing to do."
  },
  do: {
    word: "do",
    ipa: { ssbe: "/duː/", ga: "/du/" },
    sounds: ["/d/", "/u/"],
    focus: "/u/",
    tip: "Keep the vowel smooth and sustained enough to stay clear. Avoid turning it into two separate vowel sounds.",
    ar: "خلي صوت الحركة ناعم وواضح من غير ما يتحول لصوتين منفصلين.",
    pair: "fool /fuːl/ — full /fʊl/",
    pairTip: "Listen for both vowel quality and duration. These are different vowel targets, not just long versus short.",
    sentence: "I think this is the right thing to do."
  }
};

const soundExamples = {
  "/θ/": ["think", "thin", "three"],
  "/ð/": ["this", "that", "these"],
  "/ɪ/": ["ship", "sit", "fish"],
  "/ŋ/": ["sing", "ring", "thing"],
  "/k/": ["cat", "key", "back"],
  "/s/": ["see", "sun", "mess"],
  "/r/": ["red", "right", "around"],
  "/aɪ/": ["my", "time", "light"],
  "/t/": ["tea", "take", "stop"],
  "/d/": ["day", "do", "made"],
  "/u/": ["food", "blue", "do"]
};

const contrastWords = {
  think: ["think", "sink", "think", "sink"],
  this: ["then", "den", "then", "den"],
  right: ["right", "light", "right", "light"],
  thing: ["singer", "finger", "singer", "finger"],
  do: ["fool", "full", "fool", "full"]
};

const phonemeHelp = {
  "/θ/": ["Voiceless dental fricative", "Place the tongue tip lightly between or just against the upper front teeth. Let air pass continuously; do not vibrate the vocal folds.", "صوت الثاء في العربية الفصحى ممكن يساعدك تسمعي الصوت، لكن نطق /θ/ الإنجليزي محتاج تدريب لوحده."],
  "/ð/": ["Voiced dental fricative", "Same general tongue placement as /θ/, with vocal-fold vibration.", "حافظي على نفس مكان اللسان وشغّلي اهتزاز الصوت."],
  "/ɪ/": ["Near-close near-front unrounded vowel", "Keep the tongue toward the front, with a relaxed jaw and lips. The vowel is shorter and more relaxed than /iː/ in see; quality matters as well as duration.", "خلي اللسان لقدّام والفك والشفايف مرتاحين. الصوت أقصر وأقل شدًّا من /iː/ في see؛ الفرق مش في المدة بس."],
  "/ŋ/": ["Velar nasal", "Raise the back of the tongue toward the soft palate. Let the sound continue through the nose.", "الصوت من آخر اللسان زي sing، من غير /g/ إضافية."],
  "/k/": ["Voiceless velar stop", "Close the back of the tongue against the soft palate, then release the air.", "اقفلي مجرى الهوا بآخر اللسان ثم افتحيه."],
  "/s/": ["Voiceless alveolar fricative", "Keep the tongue behind the teeth and make a narrow stream of air.", "اللسان خلف السنان والهوا يطلع في مجرى رفيع."],
  "/r/": ["English R (usually [ɹ])", "Use a smooth approximant, not an Arabic-style tap or trill. The tongue may be bunched or slightly curled; it does not need one fixed shape. General American is usually rhotic; SSBE is usually non-rhotic outside linking contexts.", "اعملي R انسيابية من غير خبطة أو رفرفة زي الراء العربية. شكل اللسان ممكن يكون متجمع أو طرفه مرفوع بسيط؛ مفيش وضع واحد إجباري. الأمريكي غالبًا بينطق R في آخر المقطع، والبريطاني SSBE غالبًا لا."],
  "/aɪ/": ["Diphthong", "Start open and glide smoothly toward /ɪ/ without inserting a pause.", "ابدئي بصوت مفتوح وانقلي اللسان بسلاسة ناحية /ɪ/."],
  "/t/": ["Voiceless alveolar stop", "Touch the ridge just behind the upper teeth, then release. Realizations vary by accent and context.", "طرف اللسان يلمس المنطقة خلف السنان العليا ثم يطلق الصوت."],
  "/d/": ["Voiced alveolar stop", "Use the same general tongue contact as /t/, with vocal-fold vibration.", "نفس مكان /t/ تقريباً، لكن مع اهتزاز الصوت."],
  "/u/": ["FOOD vowel (SSBE /uː/, GA /u/)", "Keep the back of the tongue high and round the lips gently. SSBE is commonly transcribed /uː/ and General American /u/; this is not only a long-versus-short difference.", "ارفعي مؤخرة اللسان ودوّري الشفايف برفق. في SSBE غالبًا بتتكتب /uː/، وفي الأمريكي /u/؛ الفرق مش مجرد صوت طويل وقصير."]
};

const soundLabels = {
  "/θ/": "TH · /θ/ · think",
  "/ð/": "TH · /ð/ · this",
  "/ɪ/": "short I · /ɪ/ · ship",
  "/ŋ/": "NG · /ŋ/ · sing",
  "/k/": "K · /k/ · cat",
  "/s/": "S · /s/ · sun",
  "/r/": "English R · /r/ · red",
  "/aɪ/": "I vowel · /aɪ/ · my",
  "/t/": "T · /t/ · tea",
  "/d/": "D · /d/ · day",
  "/u/": "OO vowel · /u/ · food"
};

let accent = "ssbe";
let selectedWord = "think";
let selectedSound = "/θ/";
let voices = [];
const HISTORY_KEY = "nativebeats_pronunciation_history_v1";
let practiceHistory = [];
let reviewSounds = [];
try {
  const saved = JSON.parse(localStorage.getItem(HISTORY_KEY) || "{}");
  practiceHistory = Array.isArray(saved.events) ? saved.events : [];
  reviewSounds = Array.isArray(saved.review) ? saved.review.map(item => ({ ...item, sound: item.sound === "/r/ or /ɹ/" ? "/r/" : item.sound === "/uː/ or /u/" ? "/u/" : item.sound })) : [];
} catch { /* Keep the studio usable if local storage is unavailable. */ }

function savePracticeHistory() {
  try { localStorage.setItem(HISTORY_KEY, JSON.stringify({ events: practiceHistory.slice(-100), review: reviewSounds })); }
  catch { /* Private browsing or storage limits must not block practice. */ }
}
function logPractice(kind, sound = selectedSound, word = selectedWord) {
  practiceHistory.push({ kind, sound, word, accent, at: new Date().toISOString() });
  practiceHistory = practiceHistory.slice(-100);
  savePracticeHistory();
  renderPracticeHistory();
}
function toggleReviewSound() {
  const exists = reviewSounds.some(item => item.sound === selectedSound);
  if (exists) reviewSounds = reviewSounds.filter(item => item.sound !== selectedSound);
  else reviewSounds.unshift({ sound: selectedSound, word: selectedWord, accent, addedAt: new Date().toISOString() });
  savePracticeHistory();
  renderWordCard();
  renderPracticeHistory();
}
function renderPracticeHistory() {
  const box = document.getElementById("ps-practice-history");
  if (!box) return;
  const recent = [...practiceHistory].reverse().slice(0, 8);
  const dateLabel = value => {
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? "" : d.toLocaleString([], { dateStyle: "medium", timeStyle: "short" });
  };
  box.innerHTML = `
    <div class="ps-card">
      <h3 style="margin-top:0">My sound practice history</h3>
      <p class="hint">Saved on this device only. Review sounds are the ones you choose to work on; they are not errors detected by an assessment engine.</p>
      <div class="ps-words">${reviewSounds.length ? reviewSounds.map(item => `<button class="ps-word" type="button" data-review-sound="${escapeHTML(item.sound)}">${escapeHTML(item.sound)} · ${escapeHTML(item.word)}</button>`).join("") : '<span class="hint">No sounds marked for review yet.</span>'}</div>
      <h4>Recent practice</h4>
      ${recent.length ? `<ul class="ps-history-list">${recent.map(item => `<li><b>${escapeHTML(item.kind)}</b> · ${escapeHTML(item.word)} · ${escapeHTML(item.sound)} <span>${escapeHTML(dateLabel(item.at))}</span></li>`).join("")}</ul>` : '<p class="hint">Your practice activity will appear here.</p>'}
      <button class="alt" id="ps-clear-history" type="button">Clear my practice history</button>
    </div>`;
  box.querySelectorAll("[data-review-sound]").forEach(button => button.addEventListener("click", () => {
    const match = reviewSounds.find(item => item.sound === button.dataset.reviewSound);
    if (!match) return;
    selectedWord = lessons[match.word] ? match.word : selectedWord;
    selectedSound = match.sound;
    renderSentence();
    renderWordCard();
    document.getElementById("ps-word-card")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }));
  box.querySelector("#ps-clear-history")?.addEventListener("click", () => {
    practiceHistory = [];
    reviewSounds = [];
    savePracticeHistory();
    renderPracticeHistory();
    renderWordCard();
  });
}


const escapeHTML = (value) => String(value).replace(/[&<>"']/g, ch => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[ch]));

const style = document.createElement("style");
style.textContent = `
#pronunciation-studio .ps-grid{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(260px,.8fr);gap:14px}
#pronunciation-studio .ps-card{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:16px;margin-top:12px}
#pronunciation-studio .ps-words{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}
#pronunciation-studio .ps-word{font:inherit;font-size:19px;padding:9px 13px;border:1.5px solid var(--line);border-radius:12px;background:var(--bg);color:var(--ink);cursor:pointer}
#pronunciation-studio .ps-word[aria-pressed=true]{border-color:var(--blue);background:var(--blue2);font-weight:800}
#pronunciation-studio .ps-ipa{font-size:24px;color:var(--blue);font-weight:700}
#pronunciation-studio .ps-sounds{display:flex;flex-wrap:wrap;gap:7px;margin:12px 0}
#pronunciation-studio .ps-sound{font:inherit;font-size:17px;border:1.5px solid var(--line);background:var(--bg);color:var(--ink);border-radius:10px;padding:8px 10px;cursor:pointer}
#pronunciation-studio .ps-sound[aria-pressed=true]{background:var(--sun);color:#10142e;border-color:var(--sun);font-weight:800}
#pronunciation-studio .ps-controls{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}
#pronunciation-studio .ps-controls button{font:inherit;border:0;border-radius:10px;padding:9px 12px;min-height:42px;background:var(--blue);color:white;cursor:pointer}
#pronunciation-studio .ps-controls button.alt{background:var(--blue2);color:var(--ink);border:1px solid var(--line)}
#pronunciation-studio .ps-stress{font-size:21px;line-height:2.1;padding:12px;background:var(--bg);border-radius:14px}
#pronunciation-studio .ps-token{font:inherit;font-size:inherit;border:0;border-radius:7px;background:transparent;color:var(--ink);padding:2px 4px;cursor:pointer}
#pronunciation-studio .ps-token.strong{font-weight:900;color:var(--blue);background:var(--blue2)}
#pronunciation-studio .ps-token.weak{color:var(--muted);font-size:.9em}
#pronunciation-studio .ps-token.lesson{cursor:pointer;text-decoration:underline;text-decoration-style:dotted;text-underline-offset:4px}
#pronunciation-studio .ps-token.context{cursor:default;opacity:.82}
#pronunciation-studio .ps-note{font-size:13px;color:var(--muted);margin-top:10px}
#pronunciation-studio .ps-select{font:inherit;padding:9px;border:1px solid var(--line);border-radius:10px;background:var(--bg);color:var(--ink)}
#pronunciation-studio .ps-articulation{margin-top:12px;padding:12px;background:var(--bg);border:1px solid var(--line);border-radius:14px}
#pronunciation-studio .ps-articulation ol{padding-left:22px;margin:8px 0}



@media(max-width:430px){}
#pronunciation-studio .ps-legend{display:flex;gap:12px;flex-wrap:wrap;font-size:12px;color:var(--muted)}
#pronunciation-studio .ps-legend span{display:inline-flex;align-items:center;gap:5px}
#pronunciation-studio .ps-dot{width:10px;height:10px;border-radius:50%;display:inline-block;background:#e98b91}
#pronunciation-studio .ps-link{color:#087f70;border-bottom:2px solid #20a58d;font-weight:800}
#pronunciation-studio .ps-main{color:#1769aa;background:#dceeff;border-radius:7px;padding:2px 5px;font-weight:900}
#pronunciation-studio .ps-weak{color:var(--muted);font-size:.88em}
#pronunciation-studio .ps-reading{font-size:18px;line-height:2;background:var(--bg);border-radius:12px;padding:12px}
#pronunciation-studio .ps-reading small{display:block;font-size:13px;color:var(--muted);line-height:1.5}
#pronunciation-studio .ps-history-list{padding-left:20px}
#pronunciation-studio .ps-history-list li{margin:7px 0}
#pronunciation-studio .ps-history-list li span{display:block;color:var(--muted);font-size:12px}

@media(max-width:700px){#pronunciation-studio .ps-grid{grid-template-columns:1fr}}
`;
document.head.append(style);

root.innerHTML = `
  <div class="ps-card">
    <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
      <div><b>Choose your accent reference</b><div class="hint" style="margin:2px 0">Choose which pronunciation system the IPA uses. Your device may not have a matching reference voice.</div></div>
      <select class="ps-select" id="ps-accent" aria-label="Pronunciation model">
        <option value="ssbe">British · SSBE</option>
        <option value="ga">American · General American</option>
      </select>
    </div>
  </div>
  <div class="ps-grid">
    <div class="ps-card">
      <h3 style="margin-top:0">1. Tap a word in the sentence</h3>
      <p class="hint">Underlined words have individual lessons. The other words are here only to show the sentence context.</p>
      <div class="ps-stress" id="ps-sentence"></div>
      <div class="ps-words" id="ps-word-list"></div>
      <div class="ps-controls">
        <button id="ps-sentence-play">▶ Hear sentence</button>
        <button class="alt" id="ps-sentence-slow">🐢 Slow sentence</button>
      </div>
      <div class="ps-note">Blue words carry the main sentence stress in this teaching example. Function words are shown in a lighter style; real emphasis changes with meaning and context.</div>
    </div>
    <div class="ps-card" id="ps-word-card" aria-live="polite"></div>
  </div>
  <div class="ps-card">
    <h3 style="margin-top:0">2. Connected speech & sentence stress</h3>
    <p><b>Sentence:</b> I think this is the right thing to do.</p>
    <div class="ps-reading" aria-label="Sentence marked for pronunciation">
      I <span class="ps-main">THINK</span> this<span class="ps-link"> → </span>is the
      <span class="ps-main">RIGHT</span> <span class="ps-main">THING</span>
      <span class="ps-weak">to</span> <span class="ps-main">DO</span>.
      <small>Read the blue words with a stronger beat. Join “this” to “is”. Keep “to” short and light.</small>
    </div>
    <div class="ps-legend" style="margin-top:10px">
      <span><i class="ps-dot" style="background:#1769aa"></i> Main stress</span>
      <span><i class="ps-dot" style="background:#20a58d"></i> Linking (‿)</span>
      <span><i class="ps-dot" style="background:#9aa3af"></i> Weak form</span>
    </div>
    <p class="hint" style="margin-top:6px">In this sentence, “the” is usually weak /ðə/ before RIGHT, and “to” is usually weak /tə/ before DO. The exact rhythm changes with emphasis.</p>
    <p class="ps-note">Use the sentence playback controls in step 1 to hear this example.</p>
    <div class="ps-note">Blue = stronger beat. The arrow shows where to link the words smoothly; do not add an extra sound. These are teaching cues, not measured stress results.</div>
  </div>
  <div class="ps-note">Word and sound-example playback use your device's English text-to-speech voice. The sound button plays real words containing the selected sound; it does not claim to produce a studio-recorded isolated phoneme. No learner audio is uploaded or saved by this demo.</div>
  <div id="ps-practice-history" aria-live="polite"></div>
`;

function chooseVoice() {
  const prefix = accent === "ssbe" ? "en-GB" : "en-US";
  return voices.find(v => v.lang.toLowerCase().startsWith(prefix.toLowerCase())) ||
    voices.find(v => v.lang.toLowerCase().startsWith("en")) || null;
}

function speak(text, rate = 0.92) {
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = accent === "ssbe" ? "en-GB" : "en-US";
  utterance.rate = Math.max(0.45, Math.min(1.2, rate));
  utterance.pitch = 1;
  const voice = chooseVoice();
  if (voice) utterance.voice = voice;
  window.speechSynthesis.speak(utterance);
}

function speakSequence(words, rate = 0.88) {
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const voice = chooseVoice();
  words.forEach((word, index) => {
    const utterance = new SpeechSynthesisUtterance(word);
    utterance.lang = accent === "ssbe" ? "en-GB" : "en-US";
    utterance.rate = Math.max(0.45, Math.min(1.2, rate));
    utterance.pitch = 1;
    if (voice) utterance.voice = voice;
    if (index < words.length - 1) utterance.text += ".";
    window.speechSynthesis.speak(utterance);
  });
}

function speakSoundExamples(sound) {
  const examples = soundExamples[sound] || [lessons[selectedWord].word];
  speakSequence(examples, 0.78);
}

function articulationGuide(sound) {
  const guides = {
    "/θ/": ["Dental · tongue tip between the teeth", "Let air pass; keep the voice off."],
    "/ð/": ["Dental · tongue tip between the teeth", "Let air pass and turn the voice on."],
    "/s/": ["Alveolar · tongue close behind the ridge", "Make a narrow channel for the air."],
    "/t/": ["Alveolar · tongue touches the ridge", "Build pressure, then release it."],
    "/d/": ["Alveolar · tongue touches the ridge", "Release with vocal-fold vibration."],
    "/ŋ/": ["Velar · back of tongue raised", "Close at the soft palate; let air resonate through the nose."],
    "/k/": ["Velar · back of tongue raised", "Build pressure, then release it without voicing."],
    "/r/ or /ɹ/": ["English R · tongue does not tap the roof", "Keep the sound smooth; the exact tongue shape varies."],
    "/ɪ/": ["Vowel · relaxed front tongue position", "Keep the jaw relaxed and the vowel short."],
    "/aɪ/": ["Vowel glide · open to near-close", "Move smoothly between the two vowel qualities."],
    "/uː/ or /u/": ["Vowel · back tongue and rounded lips", "Round the lips gently and keep the vowel steady."]
  };
  return guides[sound] || ["Articulation guide", "Use the written cue and listen to the example words."];
}

function renderSentence() {
  const tokens = [
    ["I","weak"],["think","strong"],["this","weak"],["is","weak"],["the","weak"],
    ["right","strong"],["thing","strong"],["to","weak"],["do","strong"]
  ];
  document.getElementById("ps-sentence").innerHTML = tokens.map(([word, weight]) =>
    lessons[word]
      ? `<button type="button" class="ps-token ${weight} lesson" data-word="${word}" aria-label="Open ${word} lesson">${word}</button>`
      : `<span class="ps-token ${weight} context" aria-label="${word}, sentence context">${word}</span>`
  ).join(" ");
  document.getElementById("ps-word-list").innerHTML = Object.keys(lessons).map(word =>
    `<button class="ps-word" data-word="${word}" aria-pressed="${word===selectedWord}">${word}</button>`
  ).join("");
}

function renderWordCard() {
  const lesson = lessons[selectedWord];
  const card = document.getElementById("ps-word-card");
  const ipa = lesson.ipa[accent];
  const accentName = accent === "ssbe" ? "British · SSBE" : "American · General American";
  const help = phonemeHelp[selectedSound] || ["Speech sound", "Listen to the example words and practise the sound in the selected word.", "اسمعي أمثلة الكلمات واتمرني على الصوت داخل الكلمة المختارة."];
  card.innerHTML = `
    <div class="hint" style="margin:0">Word lesson</div>
    <h3 style="font-size:28px;margin:4px 0">${escapeHTML(lesson.word)}</h3>
    <div class="ps-ipa" aria-label="Word IPA">${escapeHTML(ipa)}</div>
    <div class="ps-note">Word IPA · ${escapeHTML(accentName)}</div>
    <div class="hint" style="margin:12px 0 4px">Sounds in this word. Choose one to see its symbol and articulation guidance.</div>
    <div class="ps-sounds">${lesson.sounds.map(sound =>
      `<button type="button" class="ps-sound" data-sound="${escapeHTML(sound)}" aria-pressed="${sound===selectedSound}">${escapeHTML(soundLabels[sound] || sound)}</button>`
    ).join("")}</div>
    <section class="ps-articulation" aria-live="polite">
      <b>Selected sound: <span class="ps-ipa">${escapeHTML(selectedSound)}</span></b>
      <p><b>${escapeHTML(help[0])}</b></p>
      <p>${escapeHTML(help[1])}</p>
      <p class="ar">${escapeHTML(help[2])}</p>
    </section>
    <section class="ps-card" style="margin-top:10px;background:var(--bg)">
      <b>Listen to examples</b>
      <p class="hint">These are complete spoken words that contain the sound, not an isolated phoneme recording.</p>
      <p><b>Try this contrast</b></p>
      <p>${escapeHTML(lesson.pair)}</p>
      <p class="hint">${escapeHTML(lesson.pairTip)}</p>
    </section>
    <div class="ps-controls">
      <button type="button" class="alt" id="ps-ai-coach">🤖 Practice with AI Coach</button>
      <button type="button" class="alt" id="ps-review-toggle">${reviewSounds.some(item => item.sound === selectedSound) ? "✓ Added to review" : "＋ Mark for review"}</button>
      <button type="button" id="ps-sound-play">🔊 Hear example words</button>
      <button type="button" id="ps-word-play">▶ Hear word</button>
      <button type="button" class="alt" id="ps-word-slow">🐢 Slow word</button>
      <button type="button" class="alt" id="ps-pair-play">⇄ Hear contrast</button>
      <button type="button" class="alt" id="ps-sentence-context">↗ Hear in sentence</button>
    </div>
    <div class="ps-note">This studio teaches with example words and sentences. It does not record or score your speech.</div>
  `;
  card.querySelectorAll("[data-sound]").forEach(button => button.addEventListener("click", () => {
    selectedSound = button.dataset.sound;
    renderWordCard();
    logPractice("Sound selected");
    speakSoundExamples(selectedSound);
  }));
  card.querySelector("#ps-ai-coach").onclick = () => {
    logPractice("AI coaching opened");
    window.dispatchEvent(new CustomEvent("nativebeats:ai-practice", { detail: {
      source: "Pronunciation Studio",
      title: lesson.word + " · " + selectedSound,
      focus: selectedSound + " in " + lesson.word,
      explanation: help[1],
      why: lesson.pairTip,
      tip: help[2],
      examples: soundExamples[selectedSound] || [lesson.word],
      contrasts: [lesson.pair],
      accent: accent === "ssbe" ? "British · SSBE" : "American · General American"
    }}));
  };
  card.querySelector("#ps-review-toggle").onclick = toggleReviewSound;
  card.querySelector("#ps-sound-play").onclick = () => { logPractice("Sound examples"); speakSoundExamples(selectedSound); };
  card.querySelector("#ps-word-play").onclick = () => { logPractice("Word playback"); speak(lesson.word, 0.92); };
  card.querySelector("#ps-word-slow").onclick = () => { logPractice("Slow word"); speak(lesson.word, 0.52); };
  card.querySelector("#ps-pair-play").onclick = () => { logPractice("Minimal pair"); speakSequence(contrastWords[selectedWord], 0.72); };
  card.querySelector("#ps-sentence-context").onclick = () => { logPractice("Sentence context"); speak(lesson.sentence, 0.9); };
}

function selectWord(word) {
  if (!lessons[word]) return;
  selectedWord = word;
  selectedSound = lessons[word].focus;
  renderSentence();
  renderWordCard();
}

root.addEventListener("click", event => {
  const target = event.target.closest("[data-word]");
  if (target) selectWord(target.dataset.word);
});

document.getElementById("ps-accent").addEventListener("change", event => {
  accent = event.target.value;
  renderWordCard();

});
document.getElementById("ps-sentence-play").onclick = () => speak("I think this is the right thing to do.", 0.92);
document.getElementById("ps-sentence-slow").onclick = () => speak("I think this is the right thing to do.", 0.52);



if ("speechSynthesis" in window) {
  voices = window.speechSynthesis.getVoices();
  window.speechSynthesis.addEventListener?.("voiceschanged", () => { voices = window.speechSynthesis.getVoices(); });
}
renderSentence();
renderWordCard();
renderPracticeHistory();
