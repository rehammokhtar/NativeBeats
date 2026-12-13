# NativeBeats AI Speaking Partner — free, in-app experience

## Product promise
NativeBeats is designed to be free to learners. The AI Speaking Partner must not require an OpenAI key, paid API, subscription, credits, or per-message payment. The learner stays inside the NativeBeats interface; the feature must not redirect them to ChatGPT, another AI website, or an external practice service.

## How the free AI coach works
- The language model runs locally in the learner's browser through WebLLM/WebGPU.
- No learner conversation is sent to a NativeBeats AI server or paid AI API.
- The model is downloaded once (approximately 1 GB; exact size depends on the model) and cached by the browser. The first download requires an internet connection.
- Browser speech synthesis reads the coach's responses aloud.
- Microphone input uses browser speech recognition where supported. Browser recognition may use the browser provider's own service; typed input is available as an alternative.
- Conversation history remains in page memory only and is not saved to the learner's account by this prototype.

## Run locally
1. Update the branch:
   `git fetch origin`
   `git switch feature/ai-speaking-partner`
   `git pull origin feature/ai-speaking-partner`
2. Start NativeBeats:
   `npm.cmd start`
3. Open `http://localhost:3000/`.
4. Choose **AI Speaking Partner** under **Practice & Review**.
5. Select British or American English and press **Load free AI model**.
6. Wait for the initial model download to finish.
7. Confirm the adult-only notice, then speak or type an answer.

## Device requirements
- A modern browser with WebGPU support. Current Chrome or Edge on compatible hardware is the recommended starting point.
- Sufficient available memory and graphics resources. Some older or lower-powered devices may not run the model reliably.
- Internet access for the initial model and module download. After caching, model inference runs on-device.
- If WebGPU is unavailable, show a clear in-app message. Do not redirect the learner to another site and do not silently fall back to a paid cloud API.

## Important limits
- Free for learners means no AI API billing, subscription, credits, or per-message charge. Hosting, development and maintenance still have operating costs.
- Speech recognition support varies by browser. Typed input remains available inside NativeBeats.
- The coach corrects recognized or typed text. It cannot score actual phoneme production, accent, stress or intonation from a transcript.
- This prototype is adult-only. Do not enable it for children or teens until separate age-appropriate safety, consent, privacy and validation work is completed.
- Keep all learning flows and feedback inside NativeBeats. Do not send learners to external AI websites or practice tools.
