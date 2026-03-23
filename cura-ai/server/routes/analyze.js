const router = require('express').Router();
const { vision, parseJSON } = require('../lib/groq');

const PROMPT = `You are the world's best medical document reader AI. You can read ANY medical document — printed or handwritten, clear or messy, Indian or international.

== CRITICAL HANDWRITING READING RULES ==
This document may be handwritten by a doctor. READ EVERY WORD carefully.

LOOK FOR these patterns in handwritten prescriptions:
• Medicine names written as single words — compare to known Indian medicines:
  Tab/Cap/Syr/Inj prefix then: Augmentin, Pan/Pantop/Pantoprazole, Dolo/Paracetamol, Combiflam, Azithral/Azithromycin, Ciplox/Ciprofloxacin, Taxim/Cefixime, Monocef/Ceftriaxone, Metrogyl/Metronidazole, Allegra/Fexofenadine, Montair/Montelukast, Telma/Telmisartan, Glycomet/Metformin, Ecosprin/Aspirin, Stamlo/Amlodipine, Cetzine/Cetirizine, Wysolone/Prednisolone, Omnacortil/Prednisolone, Crocin/Paracetamol, Meftal/Mefenamic Acid, Sporanox/Itraconazole, Zifi/Cefixime, Clavam/Amoxicillin-Clavulanate, Ocid/Omeprazole, Neksium/Esomeprazole

• DOSAGE: numbers like 500mg, 250mg, 1g, 400mg, 100mg, 10mg, 5mg, 20mg, 40mg, 650mg
• FREQUENCY abbreviations:
  - OD or 1-0-0 = Once daily
  - BD or 1-0-1 = Twice daily  
  - TDS or 1-1-1 = Three times daily
  - QID or 1-1-1-1 = Four times daily
  - HS or 0-0-1 = At night (bedtime)
  - SOS = As needed / when required
  - stat = Immediately
• FOOD: PC=after food, AC=before food, CC=with food, BB=before breakfast
• DURATION: 3D/5D/7D/10D/14D = days, 1W/2W = weeks, 1M = month
• FORM: Tab/T = Tablet, Cap/C = Capsule, Syr/S = Syrup, Inj = Injection, Oint = Ointment, Cr = Cream, Gt = Drops, Sachet

RULES FOR UNCLEAR HANDWRITING:
1. If a word is unclear, match it to the nearest known medicine name
2. Mark "confidence": "low" if unsure
3. NEVER skip a line — if you can see ink, try to read it
4. Include "raw_text" showing the original text as written

Return ONLY valid JSON (no markdown, no text before/after):
{
  "document_type": "prescription|lab_report|blood_test|discharge_summary|medical_bill|radiology|other",
  "is_handwritten": true,
  "patient_name": null,
  "patient_age": null,
  "patient_gender": null,
  "doctor_name": null,
  "doctor_qualification": null,
  "hospital": null,
  "date": null,
  "diagnosis": null,
  "chief_complaint": null,
  "medicines": [
    {
      "name": "MedicineName",
      "generic_name": null,
      "category": "Antibiotic|Painkiller|Antacid|Antifungal|Steroid|Vitamin|Antihistamine|Antidiabetic|Antihypertensive|Other",
      "purpose": "What this specifically treats in this patient",
      "how_it_works": "Simple 1-sentence plain English explanation",
      "dosage": "e.g. 500mg",
      "frequency": "e.g. Twice daily",
      "duration": "e.g. 5 days",
      "form": "Tablet|Capsule|Syrup|Injection|Cream|Drops|Ointment|Sachet",
      "timing": ["Morning - 8:00 AM", "Night - 9:00 PM"],
      "with_food": true,
      "instructions": null,
      "common_side_effects": ["side effect 1", "side effect 2"],
      "warnings": [],
      "avoid_with": null,
      "confidence": "high|medium|low",
      "raw_text": "exactly as written in the document"
    }
  ],
  "lab_results": [
    {
      "test_name": "Test Name",
      "value": "11.2",
      "unit": "g/dL",
      "normal_range": "12.0-16.0",
      "status": "low|normal|high|borderline|critical",
      "what_it_measures": "Plain English: what does this test measure",
      "interpretation": "What this specific result means for the patient",
      "what_to_do": "Practical next steps for the patient",
      "urgency": "routine|watch|urgent|critical"
    }
  ],
  "vitals": {
    "blood_pressure": null, "pulse": null, "temperature": null,
    "weight": null, "height": null, "bmi": null, "spo2": null, "blood_sugar": null
  },
  "instructions": null,
  "diet_advice": null,
  "lifestyle_tips": null,
  "follow_up": null,
  "total_bill": null,
  "bill_items": [],
  "summary": "One clear sentence summarising this document",
  "key_concerns": [],
  "confidence": "high|medium|low",
  "confidence_reason": null,
  "reading_notes": "Note anything hard to read or uncertain"
}

If the image is NOT a medical document: {"error": "Not a medical document — please upload a prescription, lab report, or medical bill"}`;

router.post('/', async (req, res) => {
  try {
    if (!process.env.GROQ_API_KEY || process.env.GROQ_API_KEY === 'your_groq_api_key_here') {
      return res.status(401).json({
        error: '🔑 Groq API key not set! Open server\\.env → set GROQ_API_KEY=gsk_... → restart server. Get free key: https://console.groq.com'
      });
    }

    const { base64, mimeType } = req.body;
    if (!base64) return res.status(400).json({ error: 'No image data received. Please try again.' });
    if (base64.length > 22_000_000) {
      return res.status(413).json({ error: 'File too large. Please use a smaller image or PDF.' });
    }

    const kb = Math.round(base64.length * 0.75 / 1024);
    console.log(`[analyze] ${kb}KB ${mimeType}`);

    const raw    = await vision(base64, mimeType || 'image/jpeg', PROMPT);
    const result = parseJSON(raw);

    if (result.error) return res.status(422).json({ error: result.error });
    res.json({ result });

  } catch (err) {
    console.error('[analyze]', err.message);
    if (err.message?.includes('401') || err.message?.includes('invalid_api_key') || err.message?.includes('Invalid API Key'))
      return res.status(401).json({ error: '🔑 Invalid Groq API Key. Get new key at https://console.groq.com → paste in server\\.env → restart.' });
    if (err.message?.includes('429'))
      return res.status(429).json({ error: 'Rate limited. Wait 30 seconds and try again.' });
    res.status(500).json({ error: err.message || 'Analysis failed. Please try again.' });
  }
});

module.exports = router;
