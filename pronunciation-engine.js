/**
 * NativeBeats local pronunciation assessment adapter.
 *
 * This adapter expects the official Pronunciada C++/WebAssembly browser build
 * to be installed under /vendor/pronunciada/. It never loads code or model
 * files from a third-party host and never uploads learner audio.
 *
 * First pilot: English GA targets only. SSBE must remain disabled until its
 * phoneme targets have been generated and independently checked.
 */

const DEFAULT_ASSET_BASE = "./vendor/pronunciada/";
const MODEL_PATH = "en/model.onnx";
const BUNDLE_PATH = "en/pronunciada-en.bin";
const CACHE_NAME = "nativebeats-pronunciada-v1";
const SAMPLE_RATE = 16000;
const MAX_SECONDS = 30;

let runtimePromise = null;

export function validatePronunciadaTarget(target) {
  if (!target || typeof target !== "object") throw new TypeError("A pronunciation target is required.");
  if (target.format !== "pronunciada-target" || target.version !== 1) {
    throw new TypeError("Unsupported Pronunciada target format.");
  }
  if (target.lang !== "en") throw new TypeError("The pilot currently supports English targets only.");
  if (typeof target.text !== "string" || !target.text.trim()) {
    throw new TypeError("The target must include its exact display text.");
  }
  if (!Array.isArray(target.words) || target.words.length === 0) {
    throw new TypeError("The target must contain at least one word.");
  }

  for (const [wordIndex, word] of target.words.entries()) {
    if (!word || typeof word.text !== "string" || !word.text.trim()) {
      throw new TypeError(`Target word ${wordIndex + 1} is missing its text.`);
    }
    if (typeof word.uncertain !== "boolean" || typeof word.oov !== "boolean") {
      throw new TypeError(`Target word "${word.text}" must include the generated uncertain and oov flags.`);
    }
    if (!Array.isArray(word.char_span) || word.char_span.length !== 2 ||
        !word.char_span.every(Number.isInteger) || word.char_span[0] < 0 ||
        word.char_span[1] < word.char_span[0]) {
      throw new TypeError(`Target word "${word.text}" must include a valid character span.`);
    }
    if (!Array.isArray(word.syllables) || word.syllables.length === 0) {
      throw new TypeError(`Target word "${word.text}" has no syllables.`);
    }
    for (const [syllableIndex, syllable] of word.syllables.entries()) {
      if (!Array.isArray(syllable.phones) || syllable.phones.length === 0) {
        throw new TypeError(`Target syllable ${syllableIndex + 1} in "${word.text}" has no phones.`);
      }
      for (const phone of syllable.phones) {
        if (!phone || typeof phone.ipa !== "string" || !phone.ipa.trim() ||
            typeof phone.nucleus !== "boolean") {
          throw new TypeError(`Target word "${word.text}" contains an invalid phone entry.`);
        }
      }
      if (syllable.stress !== undefined && syllable.stress !== null &&
          ![0, 1, 2].includes(syllable.stress)) {
        throw new TypeError(`Target word "${word.text}" contains an unsupported stress value.`);
      }
    }
  }
  return target;
}

export async function decodeAudioBlobToMono16k(blob) {
  if (!(blob instanceof Blob) || blob.size === 0) {
    throw new TypeError("Choose or record a non-empty audio clip.");
  }
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  const OfflineAudioContextClass = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  if (!AudioContextClass || !OfflineAudioContextClass) {
    throw new Error("This browser does not support the required local audio processing.");
  }

  const context = new AudioContextClass();
  let decoded;
  try {
    decoded = await context.decodeAudioData(await blob.arrayBuffer());
  } finally {
    await context.close();
  }

  if (!Number.isFinite(decoded.duration) || decoded.duration < 0.25 || decoded.duration > MAX_SECONDS) {
    throw new RangeError(`Recording must be between 0.25 and ${MAX_SECONDS} seconds.`);
  }

  const frames = Math.ceil(decoded.duration * SAMPLE_RATE);
  const offline = new OfflineAudioContextClass(1, frames, SAMPLE_RATE);
  const source = offline.createBufferSource();
  source.buffer = decoded;
  source.connect(offline.destination);
  source.start(0);
  const rendered = await offline.startRendering();
  const samples = rendered.getChannelData(0).slice();

  let sumSquares = 0;
  let peak = 0;
  for (const sample of samples) {
    if (!Number.isFinite(sample)) throw new Error("The recording contains invalid audio samples.");
    const magnitude = Math.abs(sample);
    sumSquares += sample * sample;
    if (magnitude > peak) peak = magnitude;
  }
  const rms = Math.sqrt(sumSquares / Math.max(1, samples.length));
  const warnings = [];
  if (rms < 0.006) warnings.push("The recording is very quiet; try moving closer to the microphone.");
  if (peak > 0.995) warnings.push("The recording may be clipped; lower the microphone input level.");

  return { samples, sampleRate: SAMPLE_RATE, duration: samples.length / SAMPLE_RATE, rms, peak, warnings };
}

function sameOriginUrl(path, baseUrl) {
  const url = new URL(path, baseUrl);
  if (url.origin !== location.origin) {
    throw new Error("Pronunciation engine assets must be served from NativeBeats itself.");
  }
  return url.href;
}

function loadScriptOnce(src, key) {
  if (document.querySelector(`script[data-nativebeats-pronunciada="${key}"]`)) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = src;
    script.async = true;
    script.dataset.nativebeatsPronunciada = key;
    script.onload = resolve;
    script.onerror = () => reject(new Error(`Could not load the local pronunciation component: ${key}`));
    document.head.append(script);
  });
}

async function fetchCachedAsset(url, label, onProgress) {
  let cache;
  try {
    cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(url);
    if (cached) return new Uint8Array(await cached.arrayBuffer());
  } catch {
    cache = null;
  }

  const response = await fetch(url, { credentials: "same-origin", cache: "no-cache" });
  if (!response.ok) throw new Error(`Missing local pronunciation asset: ${label} (HTTP ${response.status}).`);
  const bytes = new Uint8Array(await response.arrayBuffer());
  if (!bytes.length) throw new Error(`The local pronunciation asset is empty: ${label}.`);
  if (cache) {
    try { await cache.put(url, new Response(bytes.slice())); } catch { /* quota/private mode */ }
  }
  onProgress?.({ phase: "asset-ready", label, bytes: bytes.length });
  return bytes;
}

async function loadRuntime(baseUrl, onProgress) {
  if (runtimePromise) return runtimePromise;
  runtimePromise = (async () => {
    const wrapperUrl = sameOriginUrl("pronunciada.js", baseUrl);
    const wasmUrl = sameOriginUrl("pronunciada-wasm-main.js", baseUrl);
    await loadScriptOnce(wrapperUrl, "wrapper");

    if (typeof window.createPronunciationScorer !== "function") {
      throw new Error("The local Pronunciada JavaScript wrapper did not initialize.");
    }

    if (window.Module?.calledRun) return window.Module;
    let timeout;
    const ready = new Promise((resolve, reject) => {
      const previous = window.Module || {};
      window.Module = {
        ...previous,
        locateFile: (file) => sameOriginUrl(file, baseUrl),
        onRuntimeInitialized() {
          previous.onRuntimeInitialized?.();
          resolve(window.Module);
        },
        onAbort(reason) {
          previous.onAbort?.(reason);
          reject(new Error(`Pronunciada WebAssembly failed to initialize: ${reason || "unknown error"}`));
        }
      };
      timeout = setTimeout(() => reject(new Error("Pronunciada WebAssembly initialization timed out.")), 60000);
    });
    ready.finally(() => clearTimeout(timeout)).catch(() => {});
    await loadScriptOnce(wasmUrl, "wasm-runtime");
    const module = await ready;
    onProgress?.({ phase: "runtime-ready" });
    return module;
  })().catch((error) => {
    runtimePromise = null;
    throw error;
  });
  return runtimePromise;
}

export function createPronunciadaAssessmentEngine({
  assetBase = DEFAULT_ASSET_BASE,
  accent = "ga",
  onProgress = null
} = {}) {
  if (accent !== "ga") {
    throw new Error("The first Pronunciada pilot supports General American targets only. SSBE assessment remains disabled until its targets are validated.");
  }

  const baseUrl = new URL(assetBase, location.href);
  if (baseUrl.origin !== location.origin) {
    throw new Error("The pronunciation engine must use same-origin NativeBeats assets.");
  }
  if (!baseUrl.pathname.endsWith("/")) baseUrl.pathname += "/";

  let scorer = null;
  let loading = null;
  let disposed = false;

  async function load() {
    if (disposed) throw new Error("This pronunciation engine instance has been closed.");
    if (scorer) return scorer;
    if (loading) return loading;

    loading = (async () => {
      onProgress?.({ phase: "loading-runtime" });
      const module = await loadRuntime(baseUrl.href, onProgress);
      const modelUrl = sameOriginUrl(MODEL_PATH, baseUrl.href);
      const bundleUrl = sameOriginUrl(BUNDLE_PATH, baseUrl.href);
      onProgress?.({ phase: "downloading-model" });
      const [modelBytes, bundleBytes] = await Promise.all([
        fetchCachedAsset(modelUrl, "English acoustic model", onProgress),
        fetchCachedAsset(bundleUrl, "English scoring bundle", onProgress)
      ]);
      onProgress?.({ phase: "initializing-scorer" });
      scorer = window.createPronunciationScorer(module, modelBytes, bundleBytes, 1);
      if (scorer.language !== "en") {
        scorer.free();
        scorer = null;
        throw new Error("The loaded Pronunciada bundle is not the English bundle.");
      }
      onProgress?.({ phase: "ready" });
      return scorer;
    })().finally(() => { loading = null; });
    return loading;
  }

  return {
    async load() { await load(); return { language: "en", accent: "ga", onDevice: true }; },
    async assess({ audio, target, strictness = 0.5 }) {
      validatePronunciadaTarget(target);
      if (!(audio instanceof Float32Array) || audio.length < SAMPLE_RATE * 0.25) {
        throw new TypeError("Assessment requires at least 0.25 seconds of mono 16 kHz audio.");
      }
      if (audio.length > SAMPLE_RATE * MAX_SECONDS) {
        throw new RangeError(`Assessment audio cannot exceed ${MAX_SECONDS} seconds.`);
      }
      if (!Number.isFinite(strictness) || strictness < 0 || strictness > 1) {
        throw new RangeError("Strictness must be between 0 and 1.");
      }
      const activeScorer = await load();
      if (disposed) throw new Error("This pronunciation engine instance has been closed.");
      const result = activeScorer.score(audio, SAMPLE_RATE, target, strictness);
      if (result?.error) throw new Error(`Pronunciada could not assess this recording: ${result.error}`);
      return {
        engine: "Pronunciada",
        engineVersion: "pinned-by-local-asset-build",
        language: "en",
        accent: "ga",
        onDevice: true,
        raw: result
      };
    },
    dispose() {
      disposed = true;
      if (scorer) scorer.free();
      scorer = null;
    }
  };
}
