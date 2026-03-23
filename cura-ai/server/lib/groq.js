const Groq = require('groq-sdk');
let _groq = null;
function g() { if (!_groq) _groq = new Groq({ apiKey: process.env.GROQ_API_KEY }); return _groq; }

const VISION = 'meta-llama/llama-4-scout-17b-16e-instruct';
const CHAT   = 'llama-3.3-70b-versatile';

async function vision(b64, mime, prompt) {
  const r = await g().chat.completions.create({
    model: VISION,
    messages: [{ role: 'user', content: [
      { type: 'image_url', image_url: { url: `data:${mime};base64,${b64}` } },
      { type: 'text', text: prompt }
    ]}],
    max_tokens: 3000, temperature: 0.05,
  });
  return r.choices[0]?.message?.content || '';
}

async function chat(messages, system, max = 1200) {
  const r = await g().chat.completions.create({
    model: CHAT,
    messages: [{ role: 'system', content: system }, ...messages],
    max_tokens: max, temperature: 0.3,
  });
  return r.choices[0]?.message?.content || '';
}

async function complete(prompt, max = 2000) {
  const r = await g().chat.completions.create({
    model: CHAT,
    messages: [{ role: 'user', content: prompt }],
    max_tokens: max, temperature: 0.1,
  });
  return r.choices[0]?.message?.content || '';
}

function parseJSON(text) {
  const t = text.trim();
  try { return JSON.parse(t); } catch {}
  const f = t.match(/```(?:json)?\s*([\s\S]*?)```/); if (f) try { return JSON.parse(f[1].trim()); } catch {}
  const o = t.match(/(\{[\s\S]*\})/); if (o) try { return JSON.parse(o[1]); } catch {}
  const a = t.match(/(\[[\s\S]*\])/); if (a) try { return JSON.parse(a[1]); } catch {}
  throw new Error('AI returned malformed response. Please try again.');
}

module.exports = { vision, chat, complete, parseJSON };
