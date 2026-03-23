// In dev: Vite proxies /api → localhost:3001
// In production: /api is served by the same Express server
const BASE = '/api';

async function r(path, opts = {}, timeoutMs = 45000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  let res;
  try {
    res = await fetch(BASE + path, {
      headers: { 'Content-Type': 'application/json', ...opts.headers },
      signal: controller.signal,
      ...opts,
    });
  } catch (e) {
    clearTimeout(timer);
    if (e.name === 'AbortError') throw new Error('Request timed out. Check your internet connection.');
    throw new Error('Cannot reach server. Make sure server is running.');
  }
  clearTimeout(timer);

  const text = await res.text();
  if (!text?.trim()) throw new Error(`Empty response (${res.status}). Check server logs.`);

  let data;
  try { data = JSON.parse(text); }
  catch { throw new Error('Invalid server response. Check server logs.'); }

  if (!res.ok) throw new Error(data.error || `Server error ${res.status}`);
  return data;
}

export const scanDoc       = (b64, mime)     => r('/analyze',      { method:'POST', body:JSON.stringify({ base64:b64, mimeType:mime }) }, 60000);
export const sendChat      = (msgs, result)  => r('/chat',         { method:'POST', body:JSON.stringify({ messages:msgs, result }) },     35000);
export const getPrices     = (meds)          => r('/prices',       { method:'POST', body:JSON.stringify({ medicines:meds }) },            40000);
export const checkInteract = (meds)          => r('/interactions', { method:'POST', body:JSON.stringify({ medicines:meds }) },            35000);
export const createShare   = (result)        => r('/share',        { method:'POST', body:JSON.stringify({ result }) },                    15000);
export const loadShare     = (code)          => r(`/share/${code}`, {},                                                                   15000);
