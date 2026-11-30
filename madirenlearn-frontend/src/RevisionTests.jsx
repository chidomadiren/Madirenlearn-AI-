import { useEffect, useRef, useState } from 'react';
import {
  FaArrowLeft,
  FaCheckCircle,
  FaFileAlt,
  FaPaperPlane,
  FaPenFancy,
  FaTimesCircle,
} from 'react-icons/fa';
import { API_BASE, apiFetch } from './api';
import { RichText } from './RichText';

export const REVISION_SUBJECTS = [
  'Shona',
  'Mathematics',
  'English',
  'Combined Science',
  'Accounts',
  'History',
  'Geography',
  'Commerce',
  'FRS',
  'Heritage Studies',
  'Extra Course',
];

const PASS_MARK = 50;
const PAPER_1_MAX_QUESTIONS = 20;

const shuffle = (items) => [...items].sort(() => Math.random() - 0.5);

async function postJson(path, body) {
  const response = await apiFetch(`${API_BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || `Request failed (${response.status}).`);
  return data;
}


function findLocalBank(label, bankMap = {}) {
  const want = String(label || '').toLowerCase().trim();
  if (!want) return null;
  const keys = Object.keys(bankMap);
  const exact = keys.find((key) => key.toLowerCase() === want);
  const partial =
    want.length > 3
      ? keys.find((key) => key.toLowerCase().includes(want) || want.includes(key.toLowerCase()))
      : null;
  const bank = bankMap[exact || partial];
  return Array.isArray(bank) && bank.length ? bank : null;
}

function buildPaper1(bank) {
  return shuffle(bank)
    .slice(0, PAPER_1_MAX_QUESTIONS)
    .map((q, index) => ({
      id: q.id || `p1-${index + 1}`,
      question: q.question,
      options: shuffle(q.options || []),
      answer: q.answer,
      explanation: q.explanation || '',
    }));
}

function buildPaper2Fallback(bank, paperNumber) {
  const questions = [];
  for (let i = 0; i < 5; i++) {
    const q = bank[i];
    if (!q) break;
    questions.push({
      id: q.id || `p${paperNumber}-${i + 1}`,
      question: `Paper ${paperNumber} · Q${i + 1}: ${q.question}`,
      options: q.options,
      correct: q.answer,
      explanation: q.explanation || '',
    });
  }
  return questions;
}

export default function RevisionTests({ subject, onSelectSubject, quizBank, extraCourses = [] }) {
  const [extraTitle, setExtraTitle] = useState('');
  const [paper, setPaper] = useState(0);
  const [phase, setPhase] = useState('choose'); 
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [help, setHelp] = useState({});
  const topRef = useRef(null);

  useEffect(() => {
    setExtraTitle('');
    setPaper(0);
    setPhase('choose');
    setQuestions([]);
    setAnswers({});
    setResult(null);
    setError('');
    setHelp({});
  }, [subject]);

  useEffect(() => {
    topRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
  }, [phase]);

  const name = subject === 'Extra Course' ? extraTitle : subject;

  const loadPaper = async (number) => {
    setPaper(number);
    setError('');
    setResult(null);
    setAnswers({});
    setHelp({});

    if (number === 1) {
      const local = findLocalBank(name, quizBank);
      if (local) {
        setQuestions(buildPaper1(local));
        setPhase('working');
        return;
      }
    }

    setPhase('loading');
    try {
      const data = await postJson('/tutor/paper', { subject: name, paper: number });
      const list = Array.isArray(data.questions) ? data.questions : [];
      if (!list.length) throw new Error('The paper came back empty. Please try again.');
      setQuestions(list.map((q, index) => ({ ...q, id: q.id || `p${number}-${index + 1}` })));
      setPhase('working');
    } catch (err) {
      let diagnostic = '';
      if (err instanceof TypeError) {
        diagnostic = 'Cannot reach the server right now. Check your connection and try again.';
      } else if (err.message && err.message.includes('GEMINI_API_KEY')) {
        diagnostic = 'AI tutor is not configured (missing GEMINI_API_KEY). Using practice questions instead.';
      } else if (err.message && err.message.includes('404') || err.message && err.message.includes('not deployed')) {
        diagnostic = 'Paper generation route is not yet deployed. Using built-in practice questions.';
      } else {
        diagnostic = err.message || 'Could not prepare this paper. Please try again.';
      }
      setError(diagnostic);

    
      const fallbackBank = quizBank[name] || quizBank.Mathematics || [];
      const fallbackQuestions = buildPaper2Fallback(fallbackBank, number);
      setQuestions(fallbackQuestions);
      setPhase('working');
    }
  };

  const answeredCount = questions.filter((q) => (answers[q.id] || '').trim()).length;

  const submitAssignment = async () => {
    if (paper === 1) {
      const rows = questions.map((q) => {
        const selected = answers[q.id] || '';
        return { ...q, selected, correct: selected === q.answer };
      });
      const score = rows.filter((r) => r.correct).length;
      setResult({
        rows,
        score,
        total: rows.length,
        percent: Math.round((score / Math.max(rows.length, 1)) * 100),
        marked: true,
      });
      setPhase('done');
      return;
    }

    setPhase('marking');
    const payload = questions.map((q) => ({
      id: q.id,
      question: q.question,
      marks: q.marks,
      modelAnswer: q.modelAnswer,
      markingPoints: q.markingPoints,
      studentAnswer: (answers[q.id] || '').trim(),
    }));

    try {
      const data = await postJson('/tutor/mark', { subject: name, questions: payload });
      const byId = new Map((data.results || []).map((r) => [r.id, r]));
      const rows = questions.map((q) => {
        const r = byId.get(q.id) || {};
        const max = Number(q.marks) || 0;
        const awarded = Math.max(0, Math.min(max, Math.round(Number(r.awarded) || 0)));
        return {
          ...q,
          studentAnswer: (answers[q.id] || '').trim(),
          max,
          awarded,
          feedback: r.feedback || '',
          steps: Array.isArray(r.steps) ? r.steps : [],
        };
      });
      const score = rows.reduce((sum, r) => sum + r.awarded, 0);
      const total = rows.reduce((sum, r) => sum + r.max, 0);
      setResult({ rows, score, total, percent: Math.round((score / Math.max(total, 1)) * 100), marked: true });
    } catch (err) {
      const rows = questions.map((q) => ({
        ...q,
        studentAnswer: (answers[q.id] || '').trim(),
        max: Number(q.marks) || 0,
        awarded: null,
        feedback: '',
        steps: [],
      }));
      setResult({
        rows,
        score: null,
        total: rows.reduce((sum, r) => sum + r.max, 0),
        percent: null,
        marked: false,
        note: err.message,
      });
    }
    setPhase('done');
  };

  const askForSteps = async (row) => {
    setHelp((current) => ({ ...current, [row.id]: { loading: true } }));
    try {
      const prompt =
        `Subject: ${name}.\nQuestion: ${row.question}\nOptions: ${row.options.join(' | ')}\n` +
        `Correct answer: ${row.answer}\nThe student chose: ${row.selected || 'no answer'}.\n` +
        'Give a clear numbered step-by-step correction: how to work out the correct answer, ' +
        "and exactly why the student's choice was wrong.";
      const data = await postJson('/tutor/ask', {
        question: prompt,
        subject: name,
        language: name === 'Shona' ? 'auto' : 'english',
        mode: 'correction',
      });
      const text = data.tutorResponse || data.reply || data.answer || data.response || data.message;
      setHelp((current) => ({ ...current, [row.id]: { text } }));
    } catch (err) {
      setHelp((current) => ({ ...current, [row.id]: { error: err.message || 'Could not load steps.' } }));
    }
  };

  const heading = (
    <div className="mu-rev-head" ref={topRef}>
      <button type="button" className="secondary-btn" onClick={() => onSelectSubject('')}>
        <FaArrowLeft /> All subjects
      </button>
      <div>
        <span className="panel-kicker">REVISION TESTS</span>
        <h2>{name || subject || 'Choose a subject'}</h2>
      </div>
    </div>
  );

 
  if (!subject) {
    return (
      <div className="panel mu-rev">
        <div className="mu-rev-head" ref={topRef}>
          <div>
            <span className="panel-kicker">REVISION TESTS</span>
            <h2>Choose a subject</h2>
            <p>Each subject has a Paper 1 (multiple choice) and a Paper 2 (written). No timer — take your time.</p>
          </div>
        </div>
        <div className="subjects-grid">
          {REVISION_SUBJECTS.map((item) => (
            <button key={item} type="button" className="subject-chip" onClick={() => onSelectSubject(item)}>
              <span>{item}</span>
            </button>
          ))}
        </div>
      </div>
    );
  }


  if (subject === 'Extra Course' && !extraTitle) {
    return (
      <div className="panel mu-rev">
        {heading}
        <p>Pick the extra course you want to revise.</p>
        <div className="subjects-grid">
          {extraCourses.length === 0 && <p>No extra courses are available yet.</p>}
          {extraCourses.map((course) => (
            <button key={course.title} type="button" className="subject-chip" onClick={() => setExtraTitle(course.title)}>
              <span>{course.title}</span>
            </button>
          ))}
        </div>
      </div>
    );
  }


  if (phase === 'choose') {
    return (
      <div className="panel mu-rev">
        {heading}
        <p>Choose a paper. There is no timer and no quiz — just the question paper, then Submit Assignment for your marks and corrections.</p>
        {error && <div className="mu-alert">{error}</div>}
        <div className="mu-paper-grid">
          <button type="button" className="mu-paper-card" onClick={() => loadPaper(1)}>
            <FaFileAlt />
            <strong>Paper 1</strong>
            <span>Multiple choice. Pick the best answer for each question.</span>
          </button>
          <button type="button" className="mu-paper-card" onClick={() => loadPaper(2)}>
            <FaPenFancy />
            <strong>Paper 2</strong>
            <span>Structured written questions. Type your answers and get marked with feedback.</span>
          </button>
        </div>
      </div>
    );
  }

  if (phase === 'loading' || phase === 'marking') {
    return (
      <div className="panel mu-rev">
        {heading}
        <p className="mu-status">
          {phase === 'loading' ? `Preparing Paper ${paper}…` : 'Marking your answers…'}
        </p>
      </div>
    );
  }


  if (phase === 'working') {
    return (
      <div className="panel mu-rev">
        {heading}
        <div className="mu-paper-title">
          <h3>
            Paper {paper} — {paper === 1 ? 'Multiple Choice' : 'Structured Questions'}
          </h3>
          <span>
            {answeredCount} of {questions.length} answered
          </span>
        </div>

        <ol className="mu-question-list">
          {questions.map((q, index) => (
            <li key={q.id} className="mu-question">
              <div className="mu-question-top">
                <span className="mu-qnum">Q{index + 1}</span>
                {paper === 2 && <span className="mu-marks">{q.marks} marks</span>}
              </div>
              <p className="mu-question-text">{q.question}</p>

              {paper === 1 ? (
                <div className="options-column-list">
                  {q.options.map((option) => (
                    <label key={option} className={`option-row-label ${answers[q.id] === option ? 'selected' : ''}`}>
                      <input
                        type="radio"
                        name={`rev-${q.id}`}
                        checked={answers[q.id] === option}
                        onChange={() => setAnswers((current) => ({ ...current, [q.id]: option }))}
                      />
                      <span>{option}</span>
                    </label>
                  ))}
                </div>
              ) : (
                <textarea
                  className="mu-answer-box"
                  rows={6}
                  placeholder="Write your answer here. Show your working and explain each step."
                  value={answers[q.id] || ''}
                  onChange={(event) => setAnswers((current) => ({ ...current, [q.id]: event.target.value }))}
                />
              )}
            </li>
          ))}
        </ol>

        <div className="mu-submit-row">
          <button type="button" className="secondary-btn" onClick={() => setPhase('choose')}>
            Leave paper
          </button>
          <button
            type="button"
            className="primary-btn"
            onClick={submitAssignment}
            disabled={answeredCount === 0}
          >
            <FaPaperPlane /> Submit Assignment
          </button>
        </div>
      </div>
    );
  }


  const passed = result?.percent != null && result.percent >= PASS_MARK;
  const wrongRows =
    paper === 1 ? result.rows.filter((r) => !r.correct) : result.rows.filter((r) => r.awarded == null || r.awarded < r.max);

  return (
    <div className="panel mu-rev">
      {heading}

      <div className={`mu-result ${result.percent == null ? '' : passed ? 'is-pass' : 'is-fail'}`}>
        {result.percent != null ? (
          <>
            <strong className="mu-result-score">
              {result.score} / {result.total} ({result.percent}%)
            </strong>
            <span>
              {passed
                ? 'Well done — you passed this paper.'
                : `Below the ${PASS_MARK}% pass mark. Work through every correction below, then try the paper again.`}
            </span>
          </>
        ) : (
          <>
            <strong className="mu-result-score">Submitted</strong>
            <span>
              We could not mark this automatically{result.note ? ` (${result.note})` : ''}. Compare your answers with the
              model answers below.
            </span>
          </>
        )}
      </div>

      {wrongRows.length === 0 && result.percent != null && (
        <p className="mu-status">Every answer was correct. Nothing to correct.</p>
      )}

      {wrongRows.length > 0 && <h3 className="mu-corrections-title">Corrections, step by step</h3>}

      {paper === 1 &&
        wrongRows.map((row) => {
          const number = result.rows.indexOf(row) + 1;
          const aid = help[row.id];
          return (
            <article key={row.id} className="mu-correction">
              <header>
                <FaTimesCircle className="mu-bad" />
                <strong>Question {number}</strong>
              </header>
              <ol className="mu-steps">
                <li>
                  <strong>Read the question.</strong> {row.question}
                </li>
                <li>
                  <strong>Your answer:</strong> {row.selected || 'No answer given'} — this is not correct.
                </li>
                <li>
                  <strong>Correct answer:</strong> <span className="mu-good-text">{row.answer}</span>
                </li>
                {row.explanation && (
                  <li>
                    <strong>Why:</strong> {row.explanation}
                  </li>
                )}
              </ol>
              {!aid && (
                <button type="button" className="small-btn" onClick={() => askForSteps(row)}>
                  Explain it step by step
                </button>
              )}
              {aid?.loading && <p className="mu-status">Writing the steps…</p>}
              {aid?.error && <p className="mu-alert">{aid.error}</p>}
              {aid?.text && <RichText text={aid.text} className="mu-ai-steps" />}
            </article>
          );
        })}

      {paper === 2 &&
        result.rows.map((row, index) => {
          const full = row.awarded != null && row.awarded >= row.max;
          return (
            <article key={row.id} className={`mu-correction ${full ? 'is-full' : ''}`}>
              <header>
                {full ? <FaCheckCircle className="mu-good" /> : <FaTimesCircle className="mu-bad" />}
                <strong>
                  Question {index + 1}
                  {row.awarded != null ? ` — ${row.awarded}/${row.max} marks` : ` — ${row.max} marks`}
                </strong>
              </header>
              <p className="mu-question-text">{row.question}</p>
              <p>
                <strong>Your answer:</strong> {row.studentAnswer || 'No answer given'}
              </p>
              {row.feedback && (
                <p>
                  <strong>Feedback:</strong> {row.feedback}
                </p>
              )}
              {!full && row.steps.length > 0 && (
                <>
                  <strong>How to get full marks:</strong>
                  <ol className="mu-steps">
                    {row.steps.map((step, i) => (
                      <li key={i}>{String(step).replace(/^step\s*\d+\s*[:.-]\s*/i, '')}</li>
                    ))}
                  </ol>
                </>
              )}
              {!full && (
                <details className="mu-model">
                  <summary>Show model answer and marking points</summary>
                  <RichText text={row.modelAnswer || ''} />
                  {Array.isArray(row.markingPoints) && row.markingPoints.length > 0 && (
                    <ul>
                      {row.markingPoints.map((point, i) => (
                        <li key={i}>{point}</li>
                      ))}
                    </ul>
                  )}
                </details>
              )}
            </article>
          );
        })}

      <div className="mu-submit-row">
        <button type="button" className="secondary-btn" onClick={() => setPhase('choose')}>
          Back to papers
        </button>
        <button type="button" className="primary-btn" onClick={() => loadPaper(paper)}>
          Try {paper === 1 ? 'a fresh Paper 1' : 'a new Paper 2'}
        </button>
      </div>
    </div>
  );
}