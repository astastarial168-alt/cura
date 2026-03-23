const router = require('express').Router();
const { complete, parseJSON } = require('../lib/groq');
router.post('/', async (req, res) => {
  try {
    const { medicines } = req.body;
    if (!medicines || medicines.length < 2) return res.status(400).json({ error: 'Need at least 2 medicines' });
    const list = medicines.map(m => m.name).join(', ');
    const prompt = `Check drug interactions between: ${list}
Return ONLY this JSON:
{"pairs":[{"drug1":"A","drug2":"B","severity":"none|minor|moderate|major|contraindicated","description":"what happens","recommendation":"what to do"}],"overall_risk":"low|medium|high","summary":"one sentence","safe_to_take_together":true}
Only include pairs with actual interactions (not "none"). Be accurate.`;
    const raw = await complete(prompt, 1500);
    const data = parseJSON(raw);
    res.json(data);
  } catch (err) { console.error('[interactions]', err.message); res.status(500).json({ error: err.message }); }
});
module.exports = router;
