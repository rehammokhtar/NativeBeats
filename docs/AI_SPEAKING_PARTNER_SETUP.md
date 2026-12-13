# NativeBeats AI Speaking Partner — local setup

## What the preview does
- Uses browser speech recognition for microphone input where supported.
- Provides a text-entry fallback.
- Sends recognized text and recent conversation turns to the NativeBeats server.
- Calls the OpenAI Responses API from the server, never directly from the browser.
- Reads the coach's next question and correction aloud using browser text-to-speech.
- Keeps conversation turns in page memory only; this feature does not save them to learner history.
- Does not upload raw microphone recordings to the NativeBeats server and does not claim to assess phoneme-level pronunciation.

## Connect the AI service on Windows PowerShell

1. Create an API key in your OpenAI developer account.
2. In the PowerShell window used to start NativeBeats, set the key (replace the placeholder with your own secret):

   $env:OPENAI_API_KEY="YOUR_API_KEY"

3. Optional: set a different API model if your account uses another supported model:

   $env:OPENAI_MODEL="gpt-6.2-sol"

4. Start or restart the local server:

   npm.cmd start

5. Open http://localhost:3000/ and choose AI Speaking Partner from Practice & Review.
6. Confirm the adult-only notice, allow microphone access, and start speaking. Use the text box if browser speech recognition is unavailable.

The environment variable is available only to processes started from that PowerShell session. Do not paste your API key into index.html, JavaScript, GitHub commits, screenshots, or chat messages. Never commit a real .env file.

## Important limitations
- A working AI conversation requires a valid API key, API access, and available model access. API usage may incur charges.
- Microphone recognition depends on browser support and browser/vendor privacy behavior. The browser may process audio outside NativeBeats.
- The coach corrects the recognized transcript; it cannot infer how accurately individual sounds were spoken from text alone.
- This preview is adult-only. Do not enable it for children or teens until separate consent, safety, privacy, and age-specific validation are completed.
- The local Express endpoint has a basic in-memory rate limit. A public deployment additionally needs authenticated users, stronger abuse controls, monitoring, and server-side secret management.
- GitHub Pages is static hosting and cannot run this Express API. Production deployment needs a backend host and protected environment variables.
