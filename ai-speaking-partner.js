const root = document.getElementById("ai-speaking-partner");
if (!root) throw new Error("AI Speaking Partner mount point not found");

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
let recognition = null, isListening = false, busy = false;
let accent = "en-GB", messages = [], voices = [];

const style = document.createElement("style");
style.textContent = [
"#ai-speaking-partner .sp-wrap{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(240px,.8fr);gap:14px}",
"#ai-speaking-partner .sp-card{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:15px;margin-top:12px}",
"#ai-speaking-partner .sp-chat{height:340px;overflow:auto;display:flex;flex-direction:column;gap:10px;padding:8px;background:var(--bg);border-radius:12px}",
"#ai-speaking-partner .sp-bubble{max-width:90%;padding:11px 13px;border-radius:14px;white-space:pre-wrap;overflow-wrap:anywhere}",
"#ai-speaking-partner .sp-bubble.coach{align-self:flex-start;background:var(--blue2)}",
"#ai-speaking-partner .sp-bubble.learner{align-self:flex-end;background:var(--blue);color:#fff}",
"#ai-speaking-partner .sp-controls{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}",
"#ai-speaking-partner button{font:inherit;border:0;border-radius:10px;padding:10px 13px;min-height:42px;background:var(--blue);color:#fff;cursor:pointer}",
"#ai-speaking-partner button.alt{background:var(--blue2);color:var(--ink);border:1px solid var(--line)}",
"#ai-speaking-partner button:disabled{opacity:.55;cursor:not-allowed}",
"#ai-speaking-partner textarea,#ai-speaking-partner select{width:100%;font:inherit;color:var(--ink);background:var(--bg);border:1px solid var(--line);border-radius:10px;padding:10px}",
"#ai-speaking-partner .sp-feedback{display:grid;gap:8px}",
"#ai-speaking-partner .sp-feedback section{background:var(--bg);border-radius:10px;padding:10px}",
"#ai-speaking-partner .sp-label{font-size:12px;text-transform:uppercase;letter-spacing:.04em;color:var(--muted);font-weight:700}",
"#ai-speaking-partner .sp-status{font-size:13px;color:var(--muted);min-height:22px}",
"#ai-speaking-partner .sp-mic{background:#b52b43}#ai-speaking-partner .sp-mic.active{background:#087f70}",
"#ai-speaking-partner .sp-consent{display:flex;gap:8px;align-items:flex-start;font-size:13px}",
"@media(max-width:700px){#ai-speaking-partner .sp-wrap{grid-template-columns:1fr}#ai-speaking-partner .sp-chat{height:290px}}"
].join("\n");
document.head.append(style);

root.innerHTML = [
'<div class="sp-card"><div style="display:flex;justify-content:space-between;gap:12px;align-items:center;flex-wrap:wrap">',
'<div><b>Speak naturally. Get helpful corrections.</b><div class="hint">An adult speaking-practice preview powered by AI.</div></div>',
'<label style="min-width:190px">Pronunciation model<select id="sp-accent"><option value="en-GB">British English</option><option value="en-US">American English</option></select></label></div>',
'<p class="hint">The coach corrects grammar, vocabulary and natural phrasing. It does not measure phoneme-level pronunciation or judge your accent.</p></div>',
'<div class="sp-wrap"><div class="sp-card"><h3>Your conversation</h3><div class="sp-chat" id="sp-chat" role="log" aria-live="polite"></div>',
'<div class="sp-status" id="sp-status">Ready when you are.</div><label for="sp-answer"><b>Your answer</b></label>',
'<textarea id="sp-answer" rows="3" maxlength="1200" placeholder="Tap the microphone and speak, or type your answer here."></textarea>',
'<div class="sp-controls"><button id="sp-mic" class="sp-mic">🎙️ Speak</button><button id="sp-send">Send answer →</button>',
'<button id="sp-repeat" class="alt">🔊 Hear coach again</button><button id="sp-reset" class="alt">New conversation</button></div>',
'<p class="hint" style="font-size:12px">If microphone speech recognition is unavailable, type your answer. Browser speech recognition may process audio through your browser provider; NativeBeats sends the resulting text, not your audio recording, to its AI endpoint.</p></div>',
'<div class="sp-card"><h3>Your coaching notes</h3><div class="sp-feedback" id="sp-feedback">',
'<section><div class="sp-label">Correction</div><div>The coach will show a corrected version after your first answer.</div></section></div>',
'<div class="sp-card"><label class="sp-consent"><input id="sp-adult" type="checkbox"><span>I confirm I am 18 or older and understand this is an adult practice preview.</span></label>',
'<p class="hint" style="font-size:12px">Not enabled for child accounts. Do not share sensitive or confidential information.</p></div></div></div>'
].join("");

const chat = root.querySelector("#sp-chat");
const status = root.querySelector("#sp-status");
const answer = root.querySelector("#sp-answer");
const micButton = root.querySelector("#sp-mic");
const sendButton = root.querySelector("#sp-send");
const feedback = root.querySelector("#sp-feedback");

function chooseVoice() {
  return voices.find(v => v.lang.toLowerCase().startsWith(accent.toLowerCase())) ||
    voices.find(v => v.lang.toLowerCase().startsWith("en")) || null;
}
function speak(text) {
  if (!("speechSynthesis" in window) || !text) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = accent; u.rate = 0.9; u.pitch = 1;
  const voice = chooseVoice(); if (voice) u.voice = voice;
  window.speechSynthesis.speak(u);
}
function addBubble(role, text) {
  const el = document.createElement("div");
  el.className = "sp-bubble " + (role === "assistant" ? "coach" : "learner");
  el.textContent = text; chat.append(el); chat.scrollTop = chat.scrollHeight;
}
function renderFeedback(data) {
  const fields = [
    ["Correction", data.corrected_sentence || "Your sentence was clear."],
    ["Why it works", data.explanation || "Keep practising."],
    ["More natural", data.natural_alternative || "Try saying it again in your own words."],
    ["Speaking tip", data.speaking_tip || "Speak at a comfortable pace."]
  ];
  feedback.replaceChildren();
  for (const [title, value] of fields) {
    const section = document.createElement("section");
    const label = document.createElement("div"); label.className = "sp-label"; label.textContent = title;
    const body = document.createElement("div"); body.textContent = value;
    section.append(label, body); feedback.append(section);
  }
  const next = document.createElement("section");
  const label = document.createElement("div"); label.className = "sp-label"; label.textContent = "Next question";
  const question = document.createElement("div"); question.textContent = data.next_question || "Can you tell me a little more?";
  const retry = document.createElement("button"); retry.className = "alt"; retry.textContent = "🔊 Hear corrected sentence";
  retry.addEventListener("click", () => speak(data.corrected_sentence || data.natural_alternative));
  next.append(label, question, retry); feedback.append(next);
}
async function sendAnswer() {
  const text = answer.value.trim();
  if (!text || busy) return;
  if (!root.querySelector("#sp-adult").checked) { status.textContent = "Please confirm the adult-only notice before starting."; return; }
  messages.push({ role: "user", content: text });
  if (messages.length > 12) messages = messages.slice(-12);
  addBubble("user", text); answer.value = ""; busy = true;
  sendButton.disabled = true; micButton.disabled = true; status.textContent = "Your coach is thinking…";
  try {
    const response = await fetch("/api/speaking-coach", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages, accent })
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.error || "The speaking coach could not respond.");
    const data = result.coaching;
    if (!data || typeof data !== "object") throw new Error("The coach returned an unreadable response.");
    const coachText = [data.encouragement, data.corrected_sentence && data.corrected_sentence !== text ? "A clearer version: " + data.corrected_sentence : "", data.next_question].filter(Boolean).join("\n\n");
    messages.push({ role: "assistant", content: coachText });
    if (messages.length > 12) messages = messages.slice(-12);
    addBubble("assistant", coachText); renderFeedback(data);
    speak([data.corrected_sentence, data.next_question].filter(Boolean).join(". ") || data.encouragement);
    status.textContent = "Correction ready. Listen, repeat, then answer the next question.";
  } catch (error) {
    messages.pop(); status.textContent = error.message || "Something went wrong. Please try again."; answer.value = text;
  } finally {
    busy = false; sendButton.disabled = false; micButton.disabled = !SpeechRecognition;
  }
}
function startListening() {
  if (!SpeechRecognition || isListening) return;
  if (!root.querySelector("#sp-adult").checked) { status.textContent = "Please confirm the adult-only notice before using the microphone."; return; }
  recognition = new SpeechRecognition(); recognition.lang = accent;
  recognition.interimResults = false; recognition.continuous = false; recognition.maxAlternatives = 1;
  recognition.onstart = () => { isListening = true; micButton.classList.add("active"); micButton.textContent = "Listening… tap to stop"; status.textContent = "Speak naturally. I'm listening."; };
  recognition.onresult = event => {
    const transcript = event.results?.[0]?.[0]?.transcript || "";
    answer.value = [answer.value.trim(), transcript].filter(Boolean).join(" ");
    status.textContent = "Speech captured. Send it when you're ready.";
  };
  recognition.onerror = event => {
    status.textContent = event.error === "not-allowed" ? "Microphone permission denied. You can type instead." : "Speech recognition had a problem. Please try again or type.";
  };
  recognition.onend = () => { isListening = false; micButton.classList.remove("active"); micButton.textContent = "🎙️ Speak"; };
  try { recognition.start(); } catch { status.textContent = "Could not start the microphone. Please try again."; }
}
function stopListening() { if (recognition && isListening) recognition.stop(); }

micButton.disabled = !SpeechRecognition;
micButton.addEventListener("click", () => isListening ? stopListening() : startListening());
sendButton.addEventListener("click", sendAnswer);
answer.addEventListener("keydown", e => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) sendAnswer(); });
root.querySelector("#sp-accent").addEventListener("change", e => { accent = e.target.value; });
root.querySelector("#sp-repeat").addEventListener("click", () => {
  const last = messages.filter(m => m.role === "assistant").at(-1); if (last) speak(last.content);
});
root.querySelector("#sp-reset").addEventListener("click", () => {
  stopListening(); window.speechSynthesis?.cancel(); messages = []; chat.replaceChildren(); answer.value = "";
  feedback.innerHTML = '<section><div class="sp-label">Ready</div><div>Start a new conversation whenever you like.</div></section>';
  status.textContent = "New conversation. Previous messages are not saved by this feature.";
  addBubble("assistant", "Let's start again. What would you like to talk about today?");
  messages.push({ role: "assistant", content: "Let's start again. What would you like to talk about today?" });
});
if ("speechSynthesis" in window) {
  voices = window.speechSynthesis.getVoices();
  window.speechSynthesis.addEventListener?.("voiceschanged", () => { voices = window.speechSynthesis.getVoices(); });
}
addBubble("assistant", "Hi! I'm your NativeBeats speaking partner. What did you do at work or school today?");
messages.push({ role: "assistant", content: "Hi! I'm your NativeBeats speaking partner. What did you do at work or school today?" });
