const m = new Map();
const TTL = 48 * 3600000;
module.exports = {
  set: (k, v) => m.set(k, { v, e: Date.now() + TTL }),
  get: (k) => { const x = m.get(k); if (!x) return null; if (Date.now() > x.e) { m.delete(k); return null; } return x.v; },
  del: (k) => m.delete(k),
};
setInterval(() => { const n = Date.now(); m.forEach((v, k) => { if (n > v.e) m.delete(k); }); }, 3600000);
