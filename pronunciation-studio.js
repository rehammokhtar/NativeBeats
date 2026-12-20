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
    pair: "then — ten",
    pairTip: "Listen to the first sound only: /ð/ in then is a voiced, continuous TH; /t/ in ten is a short stop made with the tongue behind the upper teeth.",
    sentence: "I think this is the right thing to do."
  },
  right: {
    word: "right",
    ipa: { ssbe: "/raɪt/", ga: "/ɹaɪt/" },
    sounds: ["/r/ or /ɹ/", "/aɪ/", "/t/"],
    focus: "/r/ or /ɹ/",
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
    pair: "sing /sɪŋ/ — singer /ˈsɪŋə/",
    pairTip: "The /ŋ/ sound can finish a word by itself. In singer, it does not need an extra /g/ sound.",
    sentence: "I think this is the right thing to do."
  },
  do: {
    word: "do",
    ipa: { ssbe: "/duː/", ga: "/du/" },
    sounds: ["/d/", "/uː/ or /u/"],
    focus: "/uː/ or /u/",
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
  "/r/ or /ɹ/": ["red", "right", "around"],
  "/aɪ/": ["my", "time", "light"],
  "/t/": ["tea", "take", "stop"],
  "/d/": ["day", "do", "made"],
  "/uː/ or /u/": ["food", "blue", "do"]
};

const contrastWords = {
  think: ["think", "sink", "think", "sink"],
  this: ["then", "ten", "then", "ten"],
  right: ["right", "light", "right", "light"],
  thing: ["thing", "sing", "thing", "sing"],
  do: ["fool", "full", "fool", "full"]
};

const phonemeHelp = {
  "/θ/": ["Voiceless dental fricative", "Tongue gently between the teeth; steady airflow; no vocal-fold vibration.", "ث is a useful listening comparison for some learners, but English /θ/ still needs its own practice."],
  "/ð/": ["Voiced dental fricative", "Same general tongue placement as /θ/, with vocal-fold vibration.", "حافظي على نفس مكان اللسان وشغّلي اهتزاز الصوت."],
  "/ɪ/": ["Near-close front vowel", "Relax the jaw and keep the vowel short and relaxed, as in ship.", "حركة قصيرة ومرتاحة؛ قارني ship بـ sheep."],
  "/ŋ/": ["Velar nasal", "Raise the back of the tongue toward the soft palate. Let the sound continue through the nose.", "الصوت من آخر اللسان زي sing، من غير /g/ إضافية."],
  "/k/": ["Voiceless velar stop", "Close the back of the tongue against the soft palate, then release the air.", "اقفلي مجرى الهوا بآخر اللسان ثم افتحيه."],
  "/s/": ["Voiceless alveolar fricative", "Keep the tongue behind the teeth and make a narrow stream of air.", "اللسان خلف السنان والهوا يطلع في مجرى رفيع."],
  "/r/ or /ɹ/": ["English approximant R", "Use a smooth tongue shape without rolling or tapping. British SSBE is usually non-rhotic; American GA is rhotic.", "صوت R انسيابي، مش راء ملفوفة أو مكررة."],
  "/aɪ/": ["Diphthong", "Start open and glide smoothly toward /ɪ/ without inserting a pause.", "ابدئي بصوت مفتوح وانقلي اللسان بسلاسة ناحية /ɪ/."],
  "/t/": ["Voiceless alveolar stop", "Touch the ridge just behind the upper teeth, then release. Realizations vary by accent and context.", "طرف اللسان يلمس المنطقة خلف السنان العليا ثم يطلق الصوت."],
  "/d/": ["Voiced alveolar stop", "Use the same general tongue contact as /t/, with vocal-fold vibration.", "نفس مكان /t/ تقريباً، لكن مع اهتزاز الصوت."],
  "/uː/ or /u/": ["Close back rounded vowel", "Round the lips gently and keep the vowel steady. The exact quality differs by accent and speaker.", "دوّري الشفايف برفق وحافظي على الحركة ثابتة."]
};

const soundLabels = {
  "/θ/": "TH · think",
  "/ð/": "TH · this",
  "/ɪ/": "short I · ship",
  "/ŋ/": "NG · sing",
  "/k/": "K · cat",
  "/s/": "S · sun",
  "/r/ or /ɹ/": "English R · red",
  "/aɪ/": "I vowel · my",
  "/t/": "T · tea",
  "/d/": "D · day",
  "/uː/ or /u/": "OO vowel · food"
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
  reviewSounds = Array.isArray(saved.review) ? saved.review : [];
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
#pronunciation-studio .ps-note{font-size:13px;color:var(--muted);margin-top:10px}
#pronunciation-studio .ps-select{font:inherit;padding:9px;border:1px solid var(--line);border-radius:10px;background:var(--bg);color:var(--ink)}
#pronunciation-studio .ps-articulation{margin-top:12px;padding:12px;background:var(--bg);border:1px solid var(--line);border-radius:14px}
#pronunciation-studio .ps-articulation ol{padding-left:22px;margin:8px 0}
#pronunciation-studio .ps-visual{display:grid;grid-template-columns:minmax(150px,.9fr) minmax(0,1.1fr);gap:12px;align-items:center;margin-top:10px;padding:10px;border:1px solid var(--line);border-radius:12px;background:var(--card)}
#pronunciation-studio .ps-visual svg{width:100%;max-width:250px;color:var(--muted)}
#pronunciation-studio .ps-visual p{margin:4px 0}
@media(max-width:430px){#pronunciation-studio .ps-visual{grid-template-columns:1fr}}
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
      <div><b>Choose your pronunciation model</b><div class="hint" style="margin:2px 0">Use one reference consistently for speaking practice.</div></div>
      <select class="ps-select" id="ps-accent" aria-label="Pronunciation model">
        <option value="ssbe">British · SSBE</option>
        <option value="ga">American · General American</option>
      </select>
    </div>
  </div>
  <div class="ps-grid">
    <div class="ps-card">
      <h3 style="margin-top:0">1. Tap a word in the sentence</h3>
      <p class="hint">This is a guided practice example, not a live pronunciation score.</p>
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
    <p style="margin-bottom:6px"><b>Read it this way:</b></p>
    <div class="ps-reading" style="font-size:20px;font-weight:750;letter-spacing:.02em">I <span class="ps-main">THINK</span> this <span class="ps-link">iz</span> thuh <span class="ps-main">RIGHT THING</span> tuh <span class="ps-main">DO</span>.</div>
    <p class="hint" style="margin-top:6px">“iz”, “thuh” and “tuh” are simple reading hints for the reduced words—not new spellings to memorize. For both accents, pronounce the first sound in THINK and THING with your tongue lightly between your teeth. In THIS, use the same tongue position but turn your voice on.</p>
    <div class="ps-controls"><button id="ps-chunk-play">▶ Hear connected sentence</button><button class="alt" id="ps-chunk-slow">🐢 Hear slowly</button></div>
    <div class="ps-note">Blue = stronger beat. The arrow shows where to link the words smoothly; do not add an extra sound. These are teaching cues, not measured stress results.</div>
  </div>
  <div class="ps-note">Word and sound-example playback use your device's English text-to-speech voice. The sound button plays real words containing the selected sound; it does not claim to produce a studio-recorded isolated phoneme. No learner audio is uploaded or saved by this demo.</div>
  <div id="ps-pronunciation-analysis"></div>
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

function articulationVisual(sound) {
  const [place, action] = articulationGuide(sound);
  const dental = sound === "/θ/" || sound === "/ð/";
  const velar = sound === "/ŋ/" || sound === "/k/";
  const alveolar = ["/s/", "/t/", "/d/"].includes(sound);
  const marker = dental ? [78,86] : velar ? [166,91] : alveolar ? [104,98] : [128,106];
  return `
    <div class="ps-visual" role="img" aria-label="Simplified side-view mouth schematic. ${escapeHTML(place)}. ${escapeHTML(action)}">
      <svg viewBox="0 0 250 150" aria-hidden="true">
        <path d="M18 28 Q95 2 192 32 Q226 47 229 77" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>
        <path d="M28 30 L28 70 L55 70 L55 52 L76 52 L76 70 L94 70" fill="none" stroke="currentColor" stroke-width="3"/>
        <path d="M94 70 Q130 73 166 65 Q199 58 222 75" fill="none" stroke="currentColor" stroke-width="3"/>
        <path d="M35 112 Q80 90 126 105 Q157 114 185 95" fill="none" stroke="currentColor" stroke-width="3"/>
        <path d="M35 112 Q75 80 105 98 Q129 110 150 107" fill="none" stroke="#d97757" stroke-width="9" stroke-linecap="round"/>
        <path d="M35 112 Q75 80 105 98 Q129 110 150 107" fill="none" stroke="#d97757" stroke-width="2" stroke-linecap="round"/>
        <circle cx="${marker[0]}" cy="${marker[1]}" r="8" fill="#ffd23f" stroke="#10142e" stroke-width="2"/>
        <path d="M${marker[0]} ${marker[1]} L${Math.min(marker[0]+28,218)} ${Math.max(marker[1]-26,14)}" stroke="#1d3bdb" stroke-width="2" stroke-dasharray="4 3" fill="none"/>
        <text x="14" y="143" font-size="10" fill="currentColor">Tongue</text>
        <text x="155" y="20" font-size="10" fill="currentColor">Palate</text>
      </svg>
      <div><b>${escapeHTML(place)}</b><p class="ps-note">${escapeHTML(action)}</p></div>
    </div>`;
}
function renderSentence() {
  const tokens = [
    ["I","weak"],["think","strong"],["this","weak"],["is","weak"],["the","weak"],
    ["right","strong"],["thing","strong"],["to","weak"],["do","strong"]
  ];
  document.getElementById("ps-sentence").innerHTML = tokens.map(([word, weight]) =>
    `<button class="ps-token ${weight}" data-word="${word}" aria-label="Learn ${word}">${word}</button>`
  ).join(" ");
  document.getElementById("ps-word-list").innerHTML = Object.keys(lessons).map(word =>
    `<button class="ps-word" data-word="${word}" aria-pressed="${word===selectedWord}">${word}</button>`
  ).join("");
}

function renderWordCard() {
  const lesson = lessons[selectedWord];
  const card = document.getElementById("ps-word-card");
  const ipa = lesson.ipa[accent];
  const help = phonemeHelp[selectedSound] || ["Speech sound", "Listen carefully and practise the sound in the word.", "اسمعي الصوت وتمرني عليه داخل الكلمة."];
  card.innerHTML = `
    <div class="hint" style="margin:0">Selected word · Guided learning</div>
    <h3 style="font-size:28px;margin:4px 0">${escapeHTML(lesson.word)}</h3>
    <details style="margin:6px 0"><summary class="hint" style="cursor:pointer">Show phonetic symbols (optional)</summary><div class="ps-ipa">${escapeHTML(ipa)}</div></details>
    <div class="hint" style="margin:4px 0">Tap any sound to hear real example words immediately and see how to form it. The examples are listening models, not a synthetic isolated phoneme recording.</div>
    <div class="ps-sounds">${lesson.sounds.map(sound =>
      `<button class="ps-sound" data-sound="${escapeHTML(sound)}" aria-pressed="${sound===selectedSound}">${escapeHTML(soundLabels[sound] || sound)}</button>`
    ).join("")}</div>
    <div class="ps-card" style="margin-top:8px;background:var(--bg)">
      <b>${escapeHTML(selectedSound)}</b> · ${escapeHTML(help[0])}
      <p>${escapeHTML(selectedSound===lesson.focus ? lesson.tip : help[1])}</p>
      <p class="ar">${escapeHTML(selectedSound===lesson.focus ? lesson.ar : help[2])}</p>
      <div class="ps-articulation">
        <b>How to make this sound</b>
        <ol><li>${escapeHTML(help[1])}</li><li>Say the example word slowly, then repeat it at normal speed.</li></ol>
        ${articulationVisual(selectedSound)}
        <div class="ps-note">Simplified learning schematic—not an anatomical or exact-to-scale diagram. It explains the general place and movement for the selected sound; it does not assess your own mouth position.</div>
      </div>
    </div>
    <div class="ps-card" style="margin-top:8px;background:var(--bg)">
      <b>Try this contrast</b>
      <p>${escapeHTML(lesson.pair)}</p>
      <p class="hint">${escapeHTML(lesson.pairTip)}</p>
    </div>
    <div class="ps-controls">
      <button class="alt" id="ps-review-toggle">${reviewSounds.some(item => item.sound === selectedSound) ? "✓ Added to review" : "＋ Mark for review"}</button>
      <button id="ps-sound-play">🔊 Hear example words</button>
      <button id="ps-word-play">▶ Hear word</button>
      <button class="alt" id="ps-word-slow">🐢 Slow word</button>
      <button class="alt" id="ps-pair-play">⇄ Hear contrast</button>
      <button class="alt" id="ps-sentence-context">↗ Hear in sentence</button>
    </div>
    <div class="ps-note">No detected error is shown here. A live assessment result will appear only after a validated engine is connected.</div>
  `;
  card.querySelectorAll("[data-sound]").forEach(button => button.addEventListener("click", () => {
    selectedSound = button.dataset.sound;
    renderWordCard();
    // The tap itself is the listening action: play real example words, never IPA text.
    logPractice("Sound selected");
    speakSoundExamples(selectedSound);
  }));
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

// Keep only the practice focus metadata in the existing on-device history.
// The assessment module never sends or stores microphone audio.
document.addEventListener("nativebeats:pronunciation-analysis-focus", event => {
  const item = event.detail || {};
  logPractice("Assessment focus", item.sound || selectedSound, item.word || selectedWord);
});

document.getElementById("ps-accent").addEventListener("change", event => {
  accent = event.target.value;
  renderWordCard();

});
document.getElementById("ps-sentence-play").onclick = () => speak("I think this is the right thing to do.", 0.92);
document.getElementById("ps-sentence-slow").onclick = () => speak("I think this is the right thing to do.", 0.52);
document.getElementById("ps-chunk-play").onclick = () => speak("I think this is the right thing to do.", 0.92);
document.getElementById("ps-chunk-slow").onclick = () => speak("I think this is the right thing to do.", 0.50);



if ("speechSynthesis" in window) {
  voices = window.speechSynthesis.getVoices();
  window.speechSynthesis.addEventListener?.("voiceschanged", () => { voices = window.speechSynthesis.getVoices(); });
}
renderSentence();
renderWordCard();
renderPracticeHistory();
