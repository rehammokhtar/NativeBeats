import {
  createPronunciadaAssessmentEngine,
  decodeAudioBlobToMono16k,
  validatePronunciadaTarget
} from "./pronunciation-engine.js";
import { buildPronunciationFeedback } from "./pronunciation-feedback.js";

const root = document.getElementById("ps-pronunciation-analysis");
if (!root) throw new Error("Pronunciation analysis mount point not found");

const style = document.createElement("style");
style.textContent = `
#ps-pronunciation-analysis .pa-card{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:16px;margin-top:14px}
#ps-pronunciation-analysis .pa-controls{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}
#ps-pronunciation-analysis button,#ps-pronunciation-analysis select{font:inherit;min-height:44px;border-radius:10px;padding:9px 12px}
#ps-pronunciation-analysis button{border:0;background:var(--blue);color:#fff;cursor:pointer}
#ps-pronunciation-analysis button.alt{background:var(--blue2);color:var(--ink);border:1px solid var(--line)}
#ps-pronunciation-analysis button:disabled{opacity:.45;cursor:not-allowed}
#ps-pronunciation-analysis select{max-width:100%;color:var(--ink);background:var(--bg);border:1px solid var(--line)}
#ps-pronunciation-analysis .pa-status{font-size:14px;color:var(--muted);min-height:24px;margin-top:8px}
#ps-pronunciation-analysis .pa-focus{background:var(--bg);border:1px solid var(--line);border-radius:13px;padding:13px;margin-top:10px}
#ps-pronunciation-analysis .pa-focus h4{margin:0 0 6px}
#ps-pronunciation-analysis .pa-ar{direction:rtl;text-align:right;color:var(--muted);margin-top:8px}
#ps-pronunciation-analysis .pa-metrics{display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:8px;margin-top:10px}
#ps-pronunciation-analysis .pa-metric{background:var(--bg);border:1px solid var(--line);border-radius:10px;padding:10px}
#ps-pronunciation-analysis .pa-metric b{display:block;font-size:20px}
#ps-pronunciation-analysis .pa-small{font-size:12px;color:var(--muted);margin-top:8px}
`;
document.head.append(style);

root.innerHTML = `
  <section class="pa-card" aria-labelledby="pa-title">
    <h3 id="pa-title" style="margin-top:0">3. Try & analyse your pronunciation</h3>
    <p class="hint">Say the phrase once. NativeBeats analyses the sounds and words, then gives you a few focused next steps.</p>
    <p class="pa-small">On-device assessment pilot. Your temporary microphone input is analysed on this device only; it is not uploaded, replayed, or saved as a recording. This is not an accent or nativeness test.</p>
    <label for="pa-prompt"><b>Choose a practice phrase</b></label>
    <select id="pa-prompt" style="display:block;width:100%;margin-top:6px">
      <option value="">Checking the local phrase pack…</option>
    </select>
    <div class="pa-controls">
      <button type="button" id="pa-load">Enable local analysis</button>
      <button type="button" class="alt" id="pa-start" disabled>Start speaking</button>
      <button type="button" class="alt" id="pa-stop" disabled>Stop & analyse</button>
    </div>
    <div class="pa-status" id="pa-status" role="status" aria-live="polite">Checking the local assessment files…</div>
    <div class="pa-small">First setup uses a locally hosted speech model (about 52 MB), the English scoring data and the WebAssembly runtime. It may need several hundred MB of working memory. The model is cached by this browser after a successful load.</div>
    <div id="pa-result" aria-live="polite"></div>
  </section>
`;

const promptSelect = root.querySelector("#pa-prompt");
const loadButton = root.querySelector("#pa-load");
const startButton = root.querySelector("#pa-start");
const stopButton = root.querySelector("#pa-stop");
const statusBox = root.querySelector("#pa-status");
const resultBox = root.querySelector("#pa-result");
const accentSelect = document.getElementById("ps-accent");

let targetPack = [];
let engine = null;
let mediaStream = null;
let recorder = null;
let chunks = [];
let stopTimer = null;
let loading = false;
let analysing = false;
const MAX_RECORDING_MS = 20000;

function setStatus(message) {
  statusBox.textContent = message;
}

function getAccent() {
  return accentSelect?.value || "ssbe";
}

function accentIsSupported() {
  return getAccent() === "ga";
}

function showEngineState() {
  if (!accentIsSupported()) {
    setStatus("Automated assessment is currently available for General American only. SSBE guided lessons remain available, but no British assessment score will be shown.");
    loadButton.disabled = true;
    startButton.disabled = true;
    return;
  }
  if (!targetPack.length) {
    setStatus("The local English phrase targets are not installed yet. No pronunciation score can be generated until the pinned target pack is built and reviewed.");
    loadButton.disabled = true;
    startButton.disabled = true;
    return;
  }
  if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
    setStatus("This browser does not support the local microphone capture required for pronunciation analysis. Try a current browser over HTTPS.");
    loadButton.disabled = true;
    startButton.disabled = true;
    return;
  }
  if (!window.isSecureContext) {
    setStatus("Microphone access requires HTTPS or localhost. The assessment remains unavailable on this connection.");
    loadButton.disabled = true;
    startButton.disabled = true;
    return;
  }
  loadButton.disabled = !!engine || loading;
  startButton.disabled = !engine || loading || analysing || !!recorder;
  setStatus(engine ? "Local General American assessment is ready. Choose a phrase, then start speaking." :
    "Phrase targets are ready. Enable the local assessment engine to continue.");
}

function makeNode(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function renderFeedback(feedback) {
  resultBox.replaceChildren();
  const heading = makeNode("h4", "", feedback.headline.en);
  resultBox.append(heading, makeNode("p", "pa-ar", feedback.headline.ar));

  if (feedback.metrics.length) {
    const metrics = makeNode("div", "pa-metrics");
    for (const metric of feedback.metrics) {
      const card = makeNode("div", "pa-metric");
      card.append(
        makeNode("span", "pa-small", metric.label),
        makeNode("b", "", metric.valueOutOf10.toFixed(1) + " / 10")
      );
      metrics.append(card);
    }
    resultBox.append(metrics);
    resultBox.append(makeNode("p", "pa-small",
      "Sentence dimensions are separate human-rating estimates. They are not percentages and are not averaged with word or sound probabilities."));
  }

  if (feedback.focusAreas.length) {
    resultBox.append(makeNode("h4", "", "Your next practice steps"));
    for (const item of feedback.focusAreas) {
      const card = makeNode("section", "pa-focus");
      const typeLabel = item.type === "sound" ? "Sound to practise" :
        item.type === "stress" ? "Word stress to practise" : "Word to practise";
      card.append(makeNode("h4", "", typeLabel + " · " + item.word));
      if (item.expectedSound) card.append(makeNode("p", "", "Target sound: " + item.expectedSound));
      if (item.lowestSound) card.append(makeNode("p", "", "Lowest-scoring expected sound in this word: " + item.lowestSound));
      if (item.explanation?.en) card.append(makeNode("p", "", item.explanation.en));
      if (item.articulation?.en) card.append(makeNode("p", "", item.articulation.en));
      if (item.nextStep?.en) card.append(makeNode("p", "", "Try next: " + item.nextStep.en));
      if (item.explanation?.ar) card.append(makeNode("p", "pa-ar", item.explanation.ar));
      if (item.articulation?.ar) card.append(makeNode("p", "pa-ar", item.articulation.ar));
      if (item.nextStep?.ar) card.append(makeNode("p", "pa-ar", "الخطوة الجاية: " + item.nextStep.ar));
      resultBox.append(card);
      document.dispatchEvent(new CustomEvent("nativebeats:pronunciation-analysis-focus", {
        detail: { word: item.word, sound: item.expectedSound || item.lowestSound || (item.type === "stress" ? "stress" : "") }
      }));
    }
  } else {
    resultBox.append(makeNode("p", "pa-small",
      "No individual sound or word was clearly flagged in this attempt. That does not mean every aspect of pronunciation was perfect."));
  }

  if (feedback.audio.issues.length || feedback.audio.retryRecommended) {
    const warning = makeNode("section", "pa-focus");
    warning.append(makeNode("b", "", "Recording conditions"));
    for (const issue of feedback.audio.issues) warning.append(makeNode("p", "", issue));
    if (feedback.audio.message?.en) warning.append(makeNode("p", "", feedback.audio.message.en));
    if (feedback.audio.message?.ar) warning.append(makeNode("p", "pa-ar", feedback.audio.message.ar));
    resultBox.append(warning);
  }

  resultBox.append(makeNode("p", "pa-small", feedback.limitations.en));
  resultBox.append(makeNode("p", "pa-ar pa-small", feedback.limitations.ar));
}

function chooseMimeType() {
  const choices = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"];
  return choices.find(type => MediaRecorder.isTypeSupported?.(type)) || "";
}

async function enableEngine() {
  if (loading || engine || !accentIsSupported() || !targetPack.length) return;
  loading = true;
  loadButton.disabled = true;
  setStatus("Loading the local pronunciation model and English scoring bundle…");
  try {
    engine = createPronunciadaAssessmentEngine({
      accent: "ga",
      onProgress: event => {
        if (event.phase === "asset-ready") setStatus("Loaded local asset: " + event.label);
        else if (event.phase) setStatus("Local assessment: " + event.phase.replaceAll("-", " ") + "…");
      }
    });
    await engine.load();
    setStatus("Local assessment is ready. Your microphone input will stay on this device.");
    startButton.disabled = false;
  } catch (error) {
    engine?.dispose?.();
    engine = null;
    setStatus("The local assessment engine could not be loaded. Check that the approved Pronunciada WebAssembly, model and English bundle files are installed under vendor/pronunciada/. No substitute score was generated.");
    resultBox.replaceChildren(makeNode("p", "pa-small", error?.message || "Local assessment assets are unavailable."));
  } finally {
    loading = false;
    loadButton.disabled = !!engine || !targetPack.length || !accentIsSupported();
    startButton.disabled = !engine || analysing || !!recorder;
  }
}

function stopTracks() {
  if (mediaStream) {
    for (const track of mediaStream.getTracks()) track.stop();
    mediaStream = null;
  }
}

async function analyseBlob(blob) {
  if (!blob || !blob.size) {
    setStatus("No audio was captured. Try again and speak clearly.");
    return;
  }
  const selected = targetPack[Number(promptSelect.value)];
  if (!selected?.target) {
    setStatus("Choose a valid phrase target before analysing.");
    return;
  }
  analysing = true;
  startButton.disabled = true;
  stopButton.disabled = true;
  setStatus("Analysing your attempt locally…");
  let decoded = null;
  try {
    decoded = await decodeAudioBlobToMono16k(blob);
    const assessed = await engine.assess({
      audio: decoded.samples,
      target: selected.target,
      strictness: 0.5
    });
    const feedback = buildPronunciationFeedback(assessed);
    renderFeedback(feedback);
    setStatus("Analysis complete. Review the suggested practice steps below.");
  } catch (error) {
    setStatus("We could not analyse this attempt. Try again with a clear, short recording.");
    resultBox.replaceChildren(makeNode("p", "pa-small", error?.message || "The local assessment could not complete."));
  } finally {
    // Zero the transient PCM buffer even when decoding, scoring or rendering fails.
    decoded?.samples?.fill(0);
    decoded = null;
    blob = null;
    analysing = false;
    startButton.disabled = !engine || !!recorder;
    stopButton.disabled = true;
  }
}

async function startRecording() {
  if (!engine || recorder || analysing) return;
  if (!accentIsSupported()) {
    showEngineState();
    return;
  }
  try {
    mediaStream = await navigator.mediaDevices.getUserMedia({
      audio: {
        channelCount: 1,
        echoCancellation: false,
        noiseSuppression: false,
        autoGainControl: false
      }
    });
    chunks = [];
    const mimeType = chooseMimeType();
    recorder = new MediaRecorder(mediaStream, mimeType ? { mimeType } : undefined);
    recorder.addEventListener("dataavailable", event => {
      if (event.data?.size) chunks.push(event.data);
    });
    recorder.addEventListener("error", () => {
      chunks = [];
      stopTracks();
      recorder = null;
      clearTimeout(stopTimer);
      stopTimer = null;
      setStatus("Microphone capture stopped unexpectedly. Check microphone permission and try again.");
      startButton.disabled = !engine;
      stopButton.disabled = true;
    }, { once: true });
    recorder.addEventListener("stop", async () => {
      clearTimeout(stopTimer);
      stopTimer = null;
      stopTracks();
      const blob = new Blob(chunks, { type: recorder?.mimeType || mimeType || "application/octet-stream" });
      chunks = [];
      recorder = null;
      startButton.disabled = true;
      stopButton.disabled = true;
      await analyseBlob(blob);
    }, { once: true });
    recorder.start();
    startButton.disabled = true;
    stopButton.disabled = false;
    setStatus("Listening… speak the selected phrase, then tap Stop & analyse. Audio is processed on this device.");
    stopTimer = setTimeout(() => {
      if (recorder?.state === "recording") recorder.stop();
    }, MAX_RECORDING_MS);
  } catch (error) {
    stopTracks();
    recorder = null;
    setStatus("Microphone permission or capture is unavailable. Allow microphone access for this site and try again.");
    resultBox.replaceChildren(makeNode("p", "pa-small", error?.message || "Microphone access failed."));
    startButton.disabled = !engine;
    stopButton.disabled = true;
  }
}

function stopRecording() {
  if (recorder && recorder.state !== "inactive") recorder.stop();
}

async function loadTargets() {
  try {
    const response = await fetch("./pronunciation-targets/en.json", { cache: "no-cache" });
    if (!response.ok) throw new Error("Target pack not found");
    const data = await response.json();
    if (!Array.isArray(data) || !data.length) throw new Error("Target pack is empty");
    targetPack = data.filter(item => item && typeof item.text === "string" && item.target)
      .filter(item => {
        try { validatePronunciadaTarget(item.target); return true; }
        catch { return false; }
      });
    if (!targetPack.length) throw new Error("No valid targets in the phrase pack");
    promptSelect.replaceChildren();
    targetPack.forEach((item, index) => promptSelect.add(new Option(item.text, String(index))));
    showEngineState();
  } catch {
    promptSelect.replaceChildren(new Option("Local phrase pack not installed", ""));
    targetPack = [];
    showEngineState();
  }
}

loadButton.addEventListener("click", enableEngine);
startButton.addEventListener("click", startRecording);
stopButton.addEventListener("click", stopRecording);
accentSelect?.addEventListener("change", showEngineState);
promptSelect.addEventListener("change", () => {
  resultBox.replaceChildren();
});
window.addEventListener("pagehide", () => {
  stopRecording();
  clearTimeout(stopTimer);
  stopTracks();
  chunks = [];
  engine?.dispose?.();
});
loadTargets();
showEngineState();
