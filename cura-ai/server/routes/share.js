const router = require('express').Router();
const store  = require('../lib/store');
const mk = () => Math.random().toString(36).slice(2, 8).toUpperCase();
router.post('/', (req, res) => {
  const { result } = req.body;
  if (!result) return res.status(400).json({ error: 'No data' });
  let code; do { code = mk(); } while (store.get(code));
  store.set(code, result);
  res.json({ code });
});
router.get('/:code', (req, res) => {
  const data = store.get(req.params.code.toUpperCase());
  if (!data) return res.status(404).json({ error: 'Code not found or expired (48h)' });
  res.json({ result: data });
});
module.exports = router;
