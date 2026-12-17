// Har bir javobni yozib boradi. VITE_LOG_URL sozlangan bo'lsa serverga yuboradi,
// aks holda faqat brauzerda saqlaydi. CSV'ni exportResponsesCSV() bilan olish mumkin.

const KEY = 'digilab_responses';
const PID_KEY = 'digilab_participant_id';

export interface ResponseRecord {
  participantId: string;
  subject: string;
  questionId: string;
  level: number;
  selected: number;
  correct: number;
  isCorrect: number;
  timeMs: number;
  step: number;
  ts: string;
}

export const getParticipantId = (): string => {
  let id = localStorage.getItem(PID_KEY);
  if (!id) {
    id = 'P' + Math.random().toString(36).slice(2, 10);
    localStorage.setItem(PID_KEY, id);
  }
  return id;
};

export const logResponse = (r: Omit<ResponseRecord, 'participantId' | 'ts'>) => {
  const rec: ResponseRecord = { ...r, participantId: getParticipantId(), ts: new Date().toISOString() };
  try {
    const all: ResponseRecord[] = JSON.parse(localStorage.getItem(KEY) || '[]');
    all.push(rec);
    localStorage.setItem(KEY, JSON.stringify(all));
  } catch {}

  const url = (import.meta as any).env?.VITE_LOG_URL;
  if (url) {
    fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(rec),
    }).catch(() => {});
  }
};

export const exportResponsesCSV = () => {
  const all: ResponseRecord[] = JSON.parse(localStorage.getItem(KEY) || '[]');
  const head = 'participantId,subject,questionId,level,selected,correct,isCorrect,timeMs,step,ts';
  const rows = all.map(r => [r.participantId, r.subject, r.questionId, r.level, r.selected, r.correct, r.isCorrect, r.timeMs, r.step, r.ts].join(','));
  const blob = new Blob([[head, ...rows].join('\n')], { type: 'text/csv' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'digilab_responses.csv';
  a.click();
};
