# NativeBeats AI Speaking Partner — free local setup

## Free-by-design approach
- No OpenAI API key, paid AI API, subscription, or per-message charge is required.
- The language model runs locally in the learner's browser using WebLLM/WebGPU.
- The model is downloaded once (approximately 1 GB; exact size depends on the selected model) and cached by the browser for later use.
- Browser speech synthesis reads the coach's responses aloud.
- Browser speech recognition is optional and depends on the browser. Some browsers may process recognition audio using their own online service. For a more private option, learners can type their answers.
- The conversation is kept in page memory only and is not saved to learner history.

## Run locally
1. Update the branch:
   `git fetch origin`
   `git switch feature/ai-speaking-partner`
   `git pull origin feature/ai-speaking-partner`
2. Start NativeBeats:
   `npm.cmd start`
3. Open http://localhost:3000/
4. Choose **AI Speaking Partner** under **Practice & Review**.
5. Select British or American English and press **Load free AI model**.
6. Wait for the initial model download to finish. The first download requires an internet connection.
7. Confirm the adult-only notice, then speak or type an answer.

## Device and browser requirements
- A modern browser with WebGPU support (current Chrome or Edge on a compatible computer is the recommended starting point).
- Enough free memory and graphics resources to load the local model. Older or low-memory devices may not run it reliably.
- Internet access for the initial model download and the browser module; after the model is cached, model inference runs on-device.
- If WebGPU is unavailable, the app displays a message and the learner can still use the other NativeBeats lessons. Do not silently switch to a paid API.

## Important limits
- “Free to use” means no AI API billing or subscription is required for this feature. It does not mean every device can run the model or that hosting, development and maintenance have zero costs.
- Speech recognition support varies. Browser speech recognition may use an external browser-provider service; typed input is the fully optional fallback.
- The coach corrects recognized or typed text. It cannot score the learner's actual phoneme production, accent, stress or intonation from text.
- This preview is adult-only. Do not enable it for children or teens until separate age-appropriate safety, consent, privacy and validation work is completed.
- The app does not send learner messages to a NativeBeats AI backend. Do not add a paid cloud fallback without an explicit product decision and clear user disclosure.
