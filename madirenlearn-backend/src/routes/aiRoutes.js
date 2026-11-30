const express = require('express');
const router = express.Router();
const { getAiTutorResponse, generateStudyNotes } = require('../controllers/aiController');

router.post('/tutor', getAiTutorResponse);
router.post('/notes', generateStudyNotes);
router.post('/quiz', handleGenerateQuiz);

async function handleGenerateQuiz(req, res) {
  const { subject, topic, count = 10, excludeQuestions = [] } = req.body || {};
  if (!subject) {
    return res.status(400).json({ error: 'Subject is required.' });
  }

  const effectiveCount = Math.max(1, Math.min(20, Number(count) || 10));

  try {
    const ai = getAi();
    const shona = /shona/i.test(subject) ? ' Write the questions and options in Shona.' : '';

    const prompt = `Create ${effectiveCount} multiple-choice quiz questions for ZIMSEC O-Level ${topic || subject}.
Each question must have exactly 4 options and exactly one correct answer.
Format the response as strictly valid JSON with this exact structure:
{
  "questions": [
    {
      "question": "the question text",
      "options": ["option1", "option2", "option3", "option4"],
      "answer": "the exact correct option text",
      "explanation": "1-2 sentence explanation of why it is correct"
    }
  ]
}
${shona}
Important: Return ONLY the JSON object, no surrounding text, no markdown, no commentary.
The options must be distinct, and the answer must be identical to one of the four options.`;

    const response = await ai.models.generateContent({
      model: TUTOR_MODEL,
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      config: {
        systemInstruction: 'You are a quiz generator for ZIMSEC O-Level students. Reply with valid JSON only, no commentary, no markdown, no extra text.',
        temperature: 0.3,
        responseMimeType: 'application/json',
      },
    });

    const rawText = response.text || '';
    const match = rawText.match(/\\{[\s\\S]*\\}/);
    if (!match) throw new Error('AI did not return valid JSON.');

    const parsed = JSON.parse(match[0]);
    const allQuestions = Array.isArray(parsed.questions) ? parsed.questions : [];


    const filtered = allQuestions.filter((q) => {
      const qText = (q.question || '').trim();
      return !excludeQuestions.some((ex) => ex.trim().toLowerCase() === qText.toLowerCase());
    });

    const finalQuestions = filtered.length >= effectiveCount
      ? filtered.slice(0, effectiveCount)
      : [...filtered, ...allQuestions.slice(0, effectiveCount - filtered.length)];

    return res.json({ questions: finalQuestions });
  } catch (err) {
    console.error('Quiz generation error:', err?.message || err);
    return res.status(503).json({ error: 'AI service unavailable, using practice questions.', fallback: true });
  }
}

module.exports = router;