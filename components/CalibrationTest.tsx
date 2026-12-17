import React, { useState } from 'react';
import { informaticsBank } from '../data/informaticsBank';
import { Question } from '../types';
import { logResponse, getParticipantId } from '../utils/responseLogger';

const SET_KEY = 'digilab_calib_set';
const DONE_KEY = 'digilab_calib_done';
const PER_LEVEL = 10;

const shuffle = <T,>(a: T[]): T[] => {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
};

// Har bir talaba har darajadan PER_LEVEL ta tasodifiy savol oladi.
// Tanlov brauzerda saqlanadi, sahifa yangilansa o'zgarmaydi.
const buildSet = (): Question[] => {
  try {
    const saved = localStorage.getItem(SET_KEY);
    if (saved) return JSON.parse(saved);
  } catch {}
  const all: Question[] = [];
  [1, 2, 3, 4, 5].forEach(l => all.push(...shuffle(informaticsBank[l]).slice(0, PER_LEVEL)));
  const set = shuffle(all);
  try { localStorage.setItem(SET_KEY, JSON.stringify(set)); } catch {}
  return set;
};

const CalibrationTest: React.FC = () => {
  const [questions] = useState<Question[]>(buildSet);
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(() => {
    try { return localStorage.getItem(DONE_KEY) === '1'; } catch { return false; }
  });
  const startRef = React.useRef(Date.now());

  const answer = (opt: number) => {
    const q = questions[idx];
    const ok = opt === q.correct ? 1 : 0;
    logResponse({
      subject: 'calibration',
      questionId: q.id,
      level: q.level,
      selected: opt,
      correct: q.correct,
      isCorrect: ok,
      timeMs: Date.now() - startRef.current,
      step: idx + 1,
    });
    setScore(s => s + ok);
    if (idx + 1 >= questions.length) {
      try { localStorage.setItem(DONE_KEY, '1'); } catch {}
      setFinished(true);
    } else {
      setIdx(idx + 1);
      startRef.current = Date.now();
    }
  };

  const box = 'min-h-screen flex items-center justify-center p-4 bg-slate-50';
  const card = 'w-full max-w-xl bg-white rounded-2xl shadow p-8';

  if (finished) {
    return (
      <div className={box}><div className={card + ' text-center'}>
        <h2 className="text-2xl font-bold mb-3">Rahmat!</h2>
        <p className="text-slate-600">Test yakunlandi. Javoblaringiz saqlandi. Bu sahifani yopishingiz mumkin.</p>
      </div></div>
    );
  }

  if (!started) {
    return (
      <div className={box}><div className={card}>
        <h2 className="text-2xl font-bold mb-3">Informatika testi</h2>
        <p className="text-slate-600 mb-2">Test {questions.length} ta savoldan iborat va taxminan 15-20 daqiqa oladi.</p>
        <p className="text-slate-600 mb-2">Bu ilmiy tadqiqot uchun. Natijalar baholanmaydi va faqat umumiy tahlilda anonim ishlatiladi.</p>
        <p className="text-slate-600 mb-6">Iltimos, hech kimdan yordam olmasdan va qidirmasdan, o'zingiz bilganicha yeching.</p>
        <p className="text-xs text-slate-400 mb-4">Ishtirokchi ID: {getParticipantId()}</p>
        <button onClick={() => { setStarted(true); startRef.current = Date.now(); }}
          className="w-full py-3 bg-blue-600 text-white rounded-xl font-bold">Boshlash</button>
      </div></div>
    );
  }

  const q = questions[idx];
  return (
    <div className={box}><div className={card}>
      <div className="flex justify-between text-sm text-slate-500 mb-4">
        <span>Savol {idx + 1} / {questions.length}</span>
      </div>
      <div className="h-2 bg-slate-100 rounded-full mb-6">
        <div className="h-2 bg-blue-600 rounded-full" style={{ width: `${(idx / questions.length) * 100}%` }} />
      </div>
      <h3 className="text-xl font-bold mb-6">{q.text}</h3>
      <div className="grid gap-3">
        {q.options.map((o, i) => (
          <button key={i} onClick={() => answer(i)}
            className="w-full text-left p-4 rounded-xl border-2 border-slate-100 hover:border-blue-600 font-medium">{o}</button>
        ))}
      </div>
    </div></div>
  );
};

export default CalibrationTest;
