const router = require('express').Router();
const { chat } = require('../lib/groq');
router.post('/', async (req, res) => {
  try {
    const { messages, result } = req.body;
    if (!messages?.length) return res.status(400).json({ error: 'No messages' });
    const r = result || {};
    const ctx = r.document_type ? [
      `Patient: ${r.patient_name||'Unknown'}, Age: ${r.patient_age||'?'}, Gender: ${r.patient_gender||'?'}`,
      `Diagnosis: ${r.diagnosis||'N/A'} | Hospital: ${r.hospital||'N/A'} | Dr. ${r.doctor_name||'N/A'}`,
      r.medicines?.length ? `Medicines (${r.medicines.length}): ${r.medicines.map(m=>`${m.name} ${m.dosage||''} ${m.frequency||''}`).join(' | ')}` : '',
      r.lab_results?.length ? `Labs: ${r.lab_results.map(l=>`${l.test_name} ${l.value}${l.unit||''} [${l.status}]`).join(' | ')}` : '',
      r.instructions ? `Instructions: ${r.instructions}` : '',
      r.follow_up ? `Follow-up: ${r.follow_up}` : '',
    ].filter(Boolean).join('\n') : 'No document analyzed yet.';
    const system = `You are Cura AI — a warm, knowledgeable medical assistant helping Indian patients understand health documents.

CONTEXT:\n${ctx}

ROLE: Explain medicines (uses, side effects, timing, interactions), interpret lab results (meaning, severity, action needed), decode medical jargon, give diet/lifestyle advice, suggest doctor questions. Be specific and factual. Use bullet points for lists. Warm friendly tone. Keep responses under 250 words unless more detail truly needed. Always recommend consulting prescribing doctor for final decisions.`;
    const reply = await chat(messages, system);
    res.json({ reply });
  } catch (err) { console.error('[chat]', err.message); res.status(500).json({ error: err.message }); }
});
module.exports = router;
