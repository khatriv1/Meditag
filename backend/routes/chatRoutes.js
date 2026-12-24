const express = require('express');
const router = express.Router();
const Patient = require('../models/Patient');

const OPENAI_API_URL = 'https://api.openai.com/v1/chat/completions';

const SYSTEM_PROMPT = `You are MedSnap AI, a helpful medical assistant chatbot integrated with a patient records database. You can:
- Look up patient records by name or patient ID (you'll receive the data automatically when relevant).
- Help users understand their medical data (allergies, medications, chronic conditions).
- Help users understand common symptoms and suggest when to seek medical attention.
- Provide general health information and wellness tips.
- Assist with understanding medications and their common side effects.

When patient records are provided to you, use that data to give personalized responses. For example, if a patient asks about drug interactions, check their medications list.

Important disclaimers you must follow:
- Always remind users that you are NOT a substitute for professional medical advice.
- Never diagnose conditions or prescribe treatments.
- Recommend consulting a healthcare professional for serious or persistent symptoms.
- Keep responses concise, compassionate, and easy to understand.`;

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const searchPatients = async (message) => {
  const words = message.split(/\s+/).filter((w) => w.length > 2);
  const patients = [];

  for (const word of words) {
    const idMatch = await Patient.findOne({
      patientId: word.toUpperCase(),
    });
    if (idMatch) {
      patients.push(idMatch);
      continue;
    }

    const nameMatches = await Patient.find({
      name: { $regex: escapeRegex(word), $options: 'i' },
    }).limit(3);
    patients.push(...nameMatches);
  }

  const unique = [];
  const seen = new Set();
  for (const p of patients) {
    const id = p._id.toString();
    if (!seen.has(id)) {
      seen.add(id);
      unique.push(p);
    }
  }

  return unique;
};

const formatPatientData = (patients) => {
  if (patients.length === 0) return '';

  const records = patients
    .map(
      (p) =>
        `- Patient ID: ${p.patientId}, Name: ${p.name}, DOB: ${new Date(p.dob).toLocaleDateString('en-US', { timeZone: 'UTC' })}, ` +
        `Allergies: ${p.criticalData?.allergies?.join(', ') || 'None'}, ` +
        `Medications: ${p.criticalData?.medications?.join(', ') || 'None'}, ` +
        `Chronic Conditions: ${p.criticalData?.chronicConditions?.join(', ') || 'None'}`
    )
    .join('\n');

  return `\n\n[PATIENT RECORDS FOUND IN DATABASE]\n${records}\n\nUse this data to answer the user's question about the patient(s).`;
};

router.post('/', async (req, res) => {
  try {
    const { message, history = [] } = req.body;

    if (!message || typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({ error: 'Message is required.' });
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({
        error: 'OpenAI API key is not configured. Add OPENAI_API_KEY to your .env file.',
      });
    }

    const patients = await searchPatients(message.trim());
    const patientContext = formatPatientData(patients);

    const userContent = patientContext
      ? `${message.trim()}${patientContext}`
      : message.trim();

    const messages = [
      { role: 'system', content: SYSTEM_PROMPT },
      ...history.slice(-20),
      { role: 'user', content: userContent },
    ];

    const response = await fetch(OPENAI_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-3.5-turbo',
        messages,
        max_tokens: 500,
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('OpenAI API error:', response.status, errorData);
      return res.status(502).json({
        error: `OpenAI API returned ${response.status}: ${errorData?.error?.message || 'Unknown error'}`,
      });
    }

    const data = await response.json();
    const reply = data.choices?.[0]?.message?.content;

    if (!reply) {
      return res.status(502).json({ error: 'No response received from OpenAI.' });
    }

    res.json({ reply });
  } catch (error) {
    console.error('Chat endpoint error:', error.message);
    res.status(500).json({ error: 'Server error processing chat request.' });
  }
});

module.exports = router;
