# NativeBeats

NativeBeats is a browser-based English pronunciation and reading practice app, with English and Arabic learning support.

## Web app structure

- `index.html` is the **active web app entry point** and the file GitHub Pages should serve.
- `pronunciation-studio.js` contains the guided Pronunciation Studio used by the current development branch.
- `lesson-ai-practice.js` provides shared lesson-specific AI practice for sound, linking, stress, Reading, Pronunciation Studio, word-family, everyday-English, and scene-based speaking lessons.
- `sw.js` is the **only active service worker**. The app registers this lowercase filename.
- `manifest.json` and the root-level icon files provide install metadata and app icons.
- `NativeBeats.html` is retained as a **legacy snapshot** for reference. It is not the active entry point and should not be used as the Pages homepage.
- The obsolete uppercase `Sw.js` duplicate has been removed to avoid two competing cache versions.

## Run locally

Install dependencies and start the local server:

```bash
npm install
npm run dev
```

Then open the local address printed by the server (normally `http://localhost:3000`).

## GitHub Pages

The intended project-site URL is:

**https://rehammokhtar.github.io/NativeBeats/**

GitHub Pages must be enabled for this repository and configured to publish the intended branch and folder (normally `main` and `/ (root)`). A URL in this README does not itself enable Pages.

The pronunciation improvements are being reviewed in pull requests. They are **not live on the public site** until the relevant changes are approved, merged, and Pages publishes them. This repository cleanup does not merge or deploy anything.

## App notes

- The app is designed for modern browsers; microphone features require a secure HTTPS context.
- Optional AI integrations require a user-provided key. Do not commit API keys or secrets.
- Progress is stored in the browser. Use the app's backup feature before changing devices or clearing browser data.
