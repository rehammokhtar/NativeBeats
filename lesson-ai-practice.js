const layer = document.createElement("div");
layer.id = "nbLessonCoachLayer";
layer.hidden = true;
layer.setAttribute("role", "presentation");

const style = document.createElement("style");
style.textContent = [
  "#nbLessonCoachLayer{position:fixed;inset:0;z-index:10050;background:rgba(10,14,38,.68);display:flex;align-items:center;justify-content:center;padding:12px}",
  "#nbLessonCoachLayer[hidden]{display:none!important}",
  "#nbLessonCoachLayer .nb-dialog{width:min(680px,100%);max-height:92dvh;overflow:auto;background:var(--bg,#fff);color:var(--ink,#10142e);border:1px solid var(--line,#ddd);border-radius:22px;padding:18px;box-shadow:0 20px 70px rgba(0,0,0,.3)}",
  "#nbLessonCoachLayer .nb-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px}",
  "#nbLessonCoachLayer button{font:inherit;cursor:pointer;min-height:42px;border-radius:10px;padding:8px 12px}",
  "#nbLessonCoachLayer .nb-close{border:1px solid var(--line);background:var(--card);color:var(--ink)}",
  "#nbLessonCoachLayer .nb-task,#nbLessonCoachLayer .nb-feedback{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:14px;margin-top:12px}",
  "#nbLessonCoachLayer textarea{width:100%;min-height:105px;resize:vertical;font:inherit;color:var(--ink);background:var(--bg);border:1px solid var(--line);border-radius:12px;padding:12px}",
  "#nbLessonCoachLayer .nb-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}",
  "#nbLessonCoachLayer .nb-note{font-size:13px;color:var(--muted)}",
  "#nbLessonCoachLayer .nb-ar{direction:rtl;text-align:right;color:var(--muted)}",
  "#nbLessonCoachLayer .nb-primary{background:var(--blue,#1d3bdb);color:#fff;border:0}",
  "#nbLessonCoachLayer .nb-secondary{background:var(--blue2,#eef);color:var(--ink);border:1px solid var(--line)}",
  "@media(max-width:520px){#nbLessonCoachLayer .nb-dialog{padding:13px}}"
].join("");
document.head.append(style);

const el = (tag, text, className) => {
  const node = document.createElement(tag);
  if (text !== undefined && text !== null) node.textContent = String(text);
  if (className) node.className = className;
  return node;
};
const dialog = el("section", null, "nb-dialog");
dialog.setAttribute("role", "dialog");
dialog.setAttribute("aria-modal", "true");
dialog.setAttribute("aria-labelledby", "nbCoachTitle");
const head = el("div", null, "nb-head");
const headingWrap = el("div");
headingWrap.append(el("div", "NATIVEBEATS · AI COACH", "nb-note"));
const title = el("h2", "Lesson practice");
title.id = "nbCoachTitle";
title.style.margin = "3px 0 0";
headingWrap.append(title);
const close = el("button", "✕", "nb-close");
close.type = "button";
close.setAttribute("aria-label", "Close");
head.append(headingWrap, close);

const focus = el("p", "", "nb-note");
const disclaimer = el("p", "No audio is recorded or uploaded. Say the example aloud privately, then type your answer or what you noticed. AI feedback is based on your text, not an assessment of your actual spoken sound.", "nb-note");
const actions = el("div", null, "nb-actions");
const start = el("button", "🎯 Start guided practice", "nb-primary");
start.type = "button";
const external = el("button", "Open my chosen AI account ↗", "nb-secondary");
external.type = "button";
actions.append(start, external);
const status = el("p", "", "nb-note");
status.setAttribute("aria-live", "polite");
const task = el("div", null, "nb-task");
task.hidden = true;
const answerBox = el("div");
answerBox.hidden = true;
const answerLabel = el("label", "Your answer / what you practised");
answerLabel.htmlFor = "nbCoachAnswer";
const answer = el("textarea");
answer.id = "nbCoachAnswer";
answer.placeholder = "Type your answer or the sentence you practised aloud…";
const answerActions = el("div", null, "nb-actions");
const submit = el("button", "Send to AI Coach", "nb-primary");
submit.type = "button";
const next = el("button", "↻ New challenge", "nb-secondary");
next.type = "button";
answerActions.append(submit, next);
answerBox.append(answerLabel, answer, answerActions);
const feedback = el("div", null, "nb-feedback");
feedback.hidden = true;
dialog.append(head, focus, disclaimer, actions, status, task, answerBox, feedback);
layer.append(dialog);
document.body.append(layer);

let activeContext = null;
let busy = false;
let activeTask = "";
let previousFocus = null;
let previousBodyOverflow = "";

const clean = value => String(value || "").trim().slice(0, 900);
const cleanArray = value => Array.isArray(value) ? value.map(clean).filter(Boolean).slice(0, 8) : [];
const readContext = raw => ({
  source: clean(raw && raw.source || "Lesson"),
  title: clean(raw && raw.title || "English practice"),
  focus: clean(raw && (raw.focus || raw.ipa) || raw && raw.title || ""),
  explanation: clean(raw && raw.explanation),
  why: clean(raw && raw.why),
  tip: clean(raw && raw.tip),
  examples: cleanArray(raw && raw.examples),
  contrasts: cleanArray(raw && raw.contrasts),
  accent: clean(raw && raw.accent || "English pronunciation")
});
const configured = () => Boolean(window.NativeBeatsAI && window.NativeBeatsAI.isConfigured());

function makeTaskPrompt() {
  return [
    "You are NativeBeats, a warm and precise English pronunciation coach for an adult Egyptian English learner.",
    "Create ONE short two-minute practice challenge based only on the lesson information below.",
    "Use simple natural English and Egyptian Arabic support.",
    "Ask the learner to practise aloud privately, but do not ask for a recording.",
    "Include a small typed task so the learner can send an answer for text-based feedback.",
    "Do not claim to hear the learner, assess their spoken sound, assign a pronunciation score, or infer mistakes that are not present in the typed answer.",
    "Return valid JSON only with these string fields: task_en, task_ar, say_aloud, focus_en, focus_ar, typed_question, model_hint.",
    "Lesson information: " + JSON.stringify(activeContext)
  ].join("\n");
}
function makeFeedbackPrompt(typedAnswer) {
  return [
    "You are NativeBeats, a kind but precise English coach.",
    "Give feedback on the learner's typed response to the lesson practice below.",
    "You did not hear audio. Never claim you assessed pronunciation, accent, stress production, fluency, or intelligibility. Do not give a pronunciation score.",
    "You may comment on written accuracy and whether the answer shows understanding of the lesson.",
    "Give exactly one useful speaking target for the learner to repeat aloud.",
    "Return valid JSON only with these string fields: feedback_en, feedback_ar, understood, improve, model_example, speaking_target_en, speaking_target_ar, next_question.",
    "Lesson: " + JSON.stringify(activeContext),
    "AI practice task: " + JSON.stringify(activeTask),
    "Learner's typed response: " + JSON.stringify(typedAnswer)
  ].join("\n");
}
function makeExternalPrompt() {
  return [
    "Act as my NativeBeats English pronunciation coach.",
    "Run one short interactive practice session about this exact lesson: " + JSON.stringify(activeContext) + ".",
    "Ask one question at a time and wait for my answer.",
    "Ask me to say examples aloud privately, but do not pretend you can hear me or score my pronunciation.",
    "Give feedback only on what I type, explain one speaking target in English and Egyptian Arabic, then give me one retry.",
    "Keep the session friendly, focused, and connected to the lesson."
  ].join("\n");
}
function addText(parent, tag, label, className) {
  const node = el(tag, label, className);
  parent.append(node);
  return node;
}
function showTask(data) {
  task.replaceChildren();
  addText(task, "h3", data.task_en);
  addText(task, "p", data.task_ar, "nb-ar");
  addText(task, "b", "Say aloud");
  addText(task, "p", data.say_aloud);
  addText(task, "b", "Focus");
  addText(task, "p", data.focus_en);
  addText(task, "p", data.focus_ar, "nb-ar");
  addText(task, "b", "Your turn");
  addText(task, "p", data.typed_question);
  addText(task, "p", "Hint: " + data.model_hint, "nb-note");
  activeTask = Object.values(data).join("\n");
  task.hidden = false;
  answerBox.hidden = false;
  feedback.hidden = true;
  answer.value = "";
  status.textContent = "Your challenge is ready. Say the example aloud, then answer below.";
}
function showFeedback(data) {
  feedback.replaceChildren();
  addText(feedback, "h3", "Coach feedback");
  addText(feedback, "p", data.feedback_en);
  addText(feedback, "p", data.feedback_ar, "nb-ar");
  addText(feedback, "b", "What you understood");
  addText(feedback, "p", data.understood);
  addText(feedback, "b", "One thing to improve");
  addText(feedback, "p", data.improve);
  addText(feedback, "b", "Model example");
  addText(feedback, "p", data.model_example);
  addText(feedback, "b", "Speaking target");
  addText(feedback, "p", data.speaking_target_en);
  addText(feedback, "p", data.speaking_target_ar, "nb-ar");
  addText(feedback, "b", "One more question");
  addText(feedback, "p", data.next_question);
  feedback.hidden = false;
}
async function startRound() {
  if (busy || !activeContext) return;
  if (!configured()) {
    status.textContent = "In-app practice needs an AI API key in Settings. You can open your chosen AI account instead.";
    return;
  }
  busy = true;
  start.disabled = true;
  next.disabled = true;
  status.textContent = "Your AI Coach is preparing a lesson-specific challenge…";
  task.hidden = true;
  answerBox.hidden = true;
  feedback.hidden = true;
  try {
    const data = await window.NativeBeatsAI.run(makeTaskPrompt());
    const keys = ["task_en", "task_ar", "say_aloud", "focus_en", "focus_ar", "typed_question", "model_hint"];
    if (!keys.every(key => typeof data[key] === "string" && data[key].trim())) throw new Error("Incomplete practice task");
    showTask(data);
  } catch (error) {
    status.textContent = "The in-app AI Coach could not prepare this round. Check AI Settings or open your chosen AI account.";
  }
  busy = false;
  start.disabled = !configured();
  next.disabled = false;
}
async function submitAnswer() {
  const typedAnswer = answer.value.trim();
  if (!typedAnswer || busy || !activeTask) return;
  if (!configured()) {
    status.textContent = "Your in-app AI connection is unavailable. Open your chosen AI account to continue.";
    return;
  }
  busy = true;
  submit.disabled = true;
  status.textContent = "Your AI Coach is reviewing your written answer…";
  try {
    const data = await window.NativeBeatsAI.run(makeFeedbackPrompt(typedAnswer));
    const keys = ["feedback_en", "feedback_ar", "understood", "improve", "model_example", "speaking_target_en", "speaking_target_ar", "next_question"];
    if (!keys.every(key => typeof data[key] === "string" && data[key].trim())) throw new Error("Incomplete feedback");
    showFeedback(data);
    status.textContent = "Feedback ready. Practise the speaking target once more, then try a new challenge.";
  } catch (error) {
    status.textContent = "The AI Coach could not review this answer. Please try again or open your chosen AI account.";
  }
  busy = false;
  submit.disabled = false;
}
function openExternal() {
  if (!activeContext || !window.NativeBeatsAI) return;
  window.NativeBeatsAI.openPrompt(makeExternalPrompt());
  status.textContent = "Opened your chosen AI account. Continue the practice there; NativeBeats did not share audio.";
}
function openPractice(context) {
  activeContext = readContext(context);
  title.textContent = "AI Coach · " + activeContext.title;
  focus.textContent = "Lesson focus: " + activeContext.focus;
  task.hidden = true;
  answerBox.hidden = true;
  feedback.hidden = true;
  answer.value = "";
  activeTask = "";
  status.textContent = configured()
    ? "Start a guided two-minute practice round based on this lesson."
    : "Choose your AI account to practise now, or configure an API key for in-app coaching.";
  start.disabled = !configured();
  start.textContent = configured() ? "🎯 Start guided practice" : "🔑 Configure AI in Settings";
  previousFocus = document.activeElement;
  previousBodyOverflow = document.body.style.overflow;
  document.body.style.overflow = "hidden";
  layer.hidden = false;
  close.focus();
}
function closePractice() {
  layer.hidden = true;
  busy = false;
  document.body.style.overflow = previousBodyOverflow;
  if (previousFocus && typeof previousFocus.focus === "function") previousFocus.focus();
}
close.onclick = closePractice;
layer.addEventListener("click", event => { if (event.target === layer) closePractice(); });
start.onclick = startRound;
external.onclick = openExternal;
submit.onclick = submitAnswer;
next.onclick = startRound;
window.addEventListener("nativebeats:ai-practice", event => openPractice(event.detail || {}));
document.addEventListener("keydown", event => {
  if (layer.hidden) return;
  if (event.key === "Escape") { event.preventDefault(); closePractice(); return; }
  if (event.key !== "Tab") return;
  const focusable = [...dialog.querySelectorAll('button:not([disabled]), textarea:not([disabled]), [href], input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])')].filter(node => !node.hidden);
  if (!focusable.length) { event.preventDefault(); dialog.focus(); return; }
  const first = focusable[0], last = focusable[focusable.length - 1];
  if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
  else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
});
