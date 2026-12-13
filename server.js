import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
const PORT = Number(process.env.PORT) || 3000;
const rateBuckets = new Map();

app.use(express.json({ limit: '24kb' }));

function rateLimit(req, res, next) {
  const key = req.ip || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const bucket = rateBuckets.get(key) || { count: 0, resetAt: now + 60_000 };
  if (now > bucket.resetAt) { bucket.count = 0; bucket.resetAt = now + 60_000; }
  bucket.count += 1; rateBuckets.set(key, bucket);
  if (bucket.count > 20) return res.status(429).json({ error: 'Too many practice turns. Please wait a minute and try again.' });
  next();
}

app.post('/api/speaking-coach', rateLimit, async (req, res) => {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return res.status(503).json({ error: 'AI speaking is not connected yet. Add OPENAI_API_KEY to your local server environment, then restart NativeBeats.' });

  const { messages, accent } = req.body || {};
  if (!Array.isArray(messages) || messages.length < 1 || messages.length > 12) {
    return res.status(400).json({ error: 'Conversation must contain between 1 and 12 messages.' });
  }
  const safeMessages = [];
  for (const item of messages) {
    if (!item || !['user', 'assistant'].includes(item.role) || typeof item.content !== 'string' || item.content.length > 1200) {
      return res.status(400).json({ error: 'One of the conversation messages is invalid.' });
    }
    safeMessages.push({ role: item.role, content: item.content });
  }
  const accentName = accent === 'en-US' ? 'General American English' : 'Contemporary Standard Southern British English';
  const instructions = [
    'You are NativeBeats, a warm, patient English speaking partner for adult English learners in Egypt.',
    'Hold a natural conversation; do not turn every reply into a lecture.',
    'Gently correct important grammar, vocabulary, word order and unnatural phrasing. Do not overcorrect stylistic choices.',
    'Explain the most useful correction in simple English. Use brief Egyptian Arabic only when it clearly helps.',
    'Offer one natural alternative and one short speaking tip. Ask exactly one relevant follow-up question.',
    'Encourage without exaggerated praise or shame. Keep replies concise and suitable for spoken playback.',
    'Use ' + accentName + ' as the requested pronunciation reference model.',
    'You receive browser-generated text, not learner audio. Never claim to hear, measure, score or diagnose pronunciation, accent, phonemes, stress or intonation from this text.',
    'You may give general pronunciation guidance for a word, but distinguish it from assessment of the learner.',
    'Do not use markdown tables or IPA unless asked.'
  ].join(' ');

  const schema = {
    type: 'object', additionalProperties: false,
    properties: {
      encouragement: { type: 'string' }, corrected_sentence: { type: 'string' },
      explanation: { type: 'string' }, natural_alternative: { type: 'string' },
      speaking_tip: { type: 'string' }, next_question: { type: 'string' }
    },
    required: ['encouragement', 'corrected_sentence', 'explanation', 'natural_alternative', 'speaking_tip', 'next_question']
  };

  try {
    const apiResponse = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: { 'Authorization': 'Bearer ' + apiKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || 'gpt-6.2-sol',
        instructions, input: safeMessages, max_output_tokens: 350, store: false,
        text: { format: { type: 'json_schema', name: 'nativebeats_speaking_coach', strict: true, schema } }
      })
    });
    const payload = await apiResponse.json().catch(() => ({}));
    if (!apiResponse.ok) return res.status(apiResponse.status === 429 ? 429 : 502).json({ error: payload?.error?.message || 'The AI provider request failed.' });
    const output = payload.output?.flatMap(item => item.content || []).find(item => item.type === 'output_text')?.text || '';
    let coaching;
    try { coaching = JSON.parse(output); }
    catch { return res.status(502).json({ error: 'The AI coach returned an invalid response. Please try again.' }); }
    return res.json({ coaching });
  } catch {
    return res.status(502).json({ error: 'Could not reach the AI service. Check your connection and try again.' });
  }
});

app.use((req, res, next) => {
  if (['/server.js', '/package.json', '/package-lock.json', '/.env', '/.env.example'].includes(req.path)) return res.status(404).end();
  next();
});
app.use(express.static(__dirname));
app.listen(PORT, '0.0.0.0', () => console.log('NativeBeats server listening on http://0.0.0.0:' + PORT));
