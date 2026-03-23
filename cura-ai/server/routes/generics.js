const router = require('express').Router();
const { complete, parseJSON } = require('../lib/groq');

router.post('/', async (req, res) => {
  try {
    const { medicines } = req.body;
    if (!medicines?.length) return res.status(400).json({ error: 'No medicines provided' });

    // Limit to 6 medicines max to avoid timeouts
    const list = medicines.slice(0, 6).map(m => `${m.name}${m.dosage ? ' ' + m.dosage : ''}`).join(', ');

    const prompt =
`You are a Indian pharmacy pricing expert. For each medicine listed, return a JSON array.
Each object must have EXACTLY these fields (no extras):
{
  "brand": "exact brand name",
  "salt": "active ingredient e.g. Paracetamol 500mg",
  "category": "drug class e.g. Painkiller",
  "branded_price": "e.g. Rs.185 for 10 tablets",
  "generic_price": "e.g. Rs.12 for 10 tablets",
  "savings_pct": 85,
  "jan_aushadhi": true,
  "netmeds_q": "search term",
  "pharmeasy_q": "search term",
  "onemg_q": "search term",
  "side_effects": ["side1", "side2", "side3"],
  "tip": "one helpful patient tip"
}

Medicines: ${list}

Return ONLY the JSON array. Start with [ and end with ]. No explanation, no markdown.`;

    const raw  = await complete(prompt, 1500);
    const data = parseJSON(raw);
    if (!Array.isArray(data)) return res.status(422).json({ error: 'Could not parse generics. Please try again.' });
    res.json({ generics: data });

  } catch (err) {
    console.error('[generics]', err.message);
    if (err.message?.includes('429')) return res.status(429).json({ error: 'Rate limited — wait 30 seconds and try again.' });
    res.status(500).json({ error: 'Generics search failed: ' + (err.message || 'Unknown error') });
  }
});

module.exports = router;
