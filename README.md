# NativeBeats

A free, single-file web app for learning English pronunciation and reading like a native speaker:
sounds, linking (connected speech), stress and rhythm, reading with a "native map", word families,
voice training, and Suits / The Office scenes. English UI with an Arabic toggle.

For adults: 18 sound lessons, 15 linking lessons, 11 stress and rhythm lessons, 12 reading texts,
Ear gym (level check, sound training, dictation), Work English phrases, and a weak-spots list.

Kids section: phonics from zero in two levels (Little 3–5, pictures and sound only; Big 6–9, blending,
spelling and reading). A 7-step sound journey with badges, 170+ picture words, everyday phrases,
6 short stories, songs, per-child stars and stickers, and a report with Arabic tips for parents.

Updates: the app checks for a new version and shows an "Update now" button. Bump `APP_VER` in
`index.html` and the cache name in `sw.js` with every release.

- Open it at https://rehammokhtar.github.io/sound-native/ (served by GitHub Pages from `index.html`).
- Works in Chrome on Android; the microphone needs https.
- AI is optional (Gemini, Groq, OpenRouter or any OpenAI-compatible API). The key is stored only in
  the browser, never in this repository.
- Progress is saved in the browser; use Settings → Backup to move it to another phone.
