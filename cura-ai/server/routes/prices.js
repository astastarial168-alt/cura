const router = require('express').Router();
const { complete, parseJSON } = require('../lib/groq');

router.post('/', async (req, res) => {
  try {
    const { medicines } = req.body;
    if (!medicines?.length) return res.status(400).json({ error: 'No medicines' });

    // Limit to 5 to keep prompt small and fast
    const list = medicines.slice(0, 5)
      .map((m, i) => `${i+1}. ${m.name}${m.dosage?' '+m.dosage:''}`)
      .join('\n');

    const prompt =
`List Indian pharmacy prices for these medicines. Return a JSON array only. No markdown.

For each item include:
"name","salt","branded_price","generic_price","savings_pct","search_name"

Example format:
[{"name":"Dolo 650","salt":"Paracetamol 650mg","branded_price":"Rs.30 for 15 tablets","generic_price":"Rs.5 for 15 tablets","savings_pct":83,"search_name":"paracetamol 650"},...]

Medicines:
${list}

Reply with ONLY the JSON array starting with [`;

    // Set a 25 second timeout for the AI call
    const timeoutPromise = new Promise((_, rej) =>
      setTimeout(() => rej(new Error('Price lookup timed out. Please try again.')), 25000)
    );

    const raw  = await Promise.race([complete(prompt, 800), timeoutPromise]);
    const data = parseJSON(raw);
    if (!Array.isArray(data)) return res.status(422).json({ error: 'Bad response from AI. Try again.' });
    res.json({ prices: data });

  } catch (err) {
    console.error('[prices]', err.message);
    res.status(500).json({ error: err.message || 'Price lookup failed. Please try again.' });
  }
});

module.exports = router;
