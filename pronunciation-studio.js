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
#pronunciation-studio .ps-resource{display:block;margin:8px 0;padding:10px 12px;border:1px solid var(--line);border-radius:9px;background:var(--bg);color:var(--ink)}
#pronunciation-studio .ps-legend{display:flex;gap:12px;flex-wrap:wrap;font-size:12px;color:var(--muted)}
#pronunciation-studio .ps-legend span{display:inline-flex;align-items:center;gap:5px}
#pronunciation-studio .ps-dot{width:10px;height:10px;border-radius:50%;display:inline-block;background:#e98b91}
#pronunciation-studio .ps-link{color:#087f70;border-bottom:2px solid #20a58d;font-weight:800}
#pronunciation-studio .ps-main{color:#1769aa;background:#dceeff;border-radius:7px;padding:2px 5px;font-weight:900}
#pronunciation-studio .ps-weak{color:var(--muted);font-size:.88em}
#pronunciation-studio .ps-reading{font-size:18px;line-height:2;background:var(--bg);border-radius:12px;padding:12px}
#pronunciation-studio .ps-reading small{display:block;font-size:13px;color:var(--muted);line-height:1.5}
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
  <div class="ps-note">All lessons, explanations and practice controls stay inside NativeBeats. Word playback uses your device's built-in English text-to-speech voice. This prototype does not yet include a separate recorded audio clip for every isolated phoneme.</div>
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

function openIsolatedSoundReference() {
  const note = document.querySelector("#ps-word-card [data-inapp-sound-note]");
  if (note) note.textContent = "Isolated phoneme recordings are not available in this build yet. Use the example-word audio and articulation steps above; dedicated sound recordings will be added directly inside NativeBeats.";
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
    <div class="hint" style="margin:4px 0">Tap a sound to open its explanation. Use the separate buttons below for example words or an isolated-sound reference.</div>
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
        <div class="ps-resource">Sound recording: planned as an in-app audio lesson. For now, use the example-word audio below.</div>
        <div class="ps-resource">Mouth position: follow the step-by-step articulation guidance above. An in-app visual guide will be added after it is scientifically reviewed.</div>
        <div class="ps-note" data-inapp-sound-note>Practice and explanations remain inside NativeBeats. Dedicated isolated-sound recordings and articulatory animations are not yet included.</div>
      </div>
    </div>
    <div class="ps-card" style="margin-top:8px;background:var(--bg)">
      <b>Try this contrast</b>
      <p>${escapeHTML(lesson.pair)}</p>
      <p class="hint">${escapeHTML(lesson.pairTip)}</p>
    </div>
    <div class="ps-controls">
      <button id="ps-sound-play">🔊 Hear example words</button>
      <button class="alt" id="ps-isolated-play">🎧 About isolated sound</button>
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
  }));
  card.querySelector("#ps-sound-play").onclick = () => speakSoundExamples(selectedSound);
  card.querySelector("#ps-isolated-play").onclick = openIsolatedSoundReference;
  card.querySelector("#ps-word-play").onclick = () => speak(lesson.word, 0.92);
  card.querySelector("#ps-word-slow").onclick = () => speak(lesson.word, 0.52);
  card.querySelector("#ps-pair-play").onclick = () => speakSequence(contrastWords[selectedWord], 0.72);
  card.querySelector("#ps-sentence-context").onclick = () => speak(lesson.sentence, 0.9);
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
document.getElementById("ps-chunk-play").onclick = () => speak("I think this is the right thing to do.", 0.92);
document.getElementById("ps-chunk-slow").onclick = () => speak("I think this is the right thing to do.", 0.50);



if ("speechSynthesis" in window) {
  voices = window.speechSynthesis.getVoices();
  window.speechSynthesis.addEventListener?.("voiceschanged", () => { voices = window.speechSynthesis.getVoices(); });
}
renderSentence();
renderWordCard();
