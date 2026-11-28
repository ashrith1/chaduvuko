import React, { useState } from 'react';
import type { PYQPaper, SubjectType } from '../types';
import { X, FileText, CheckCircle2, Circle, Trophy, Calendar } from 'lucide-react';

interface PYQTrackerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const DEFAULT_PYQS: PYQPaper[] = [
  // Physics (Theory 60 Marks)
  { id: 'pyq-p-2024-m', year: 2024, session: 'March', subject: 'Physics', title: 'BIEAP Physics March 2024 Regular', totalMarks: 60, solved: false },
  { id: 'pyq-p-2024-s', year: 2024, session: 'May / Supple', subject: 'Physics', title: 'BIEAP Physics May 2024 Supplementary', totalMarks: 60, solved: false },
  { id: 'pyq-p-2023-m', year: 2023, session: 'March', subject: 'Physics', title: 'BIEAP Physics March 2023 Regular', totalMarks: 60, solved: false },
  { id: 'pyq-p-2022-m', year: 2022, session: 'March', subject: 'Physics', title: 'BIEAP Physics March 2022 Regular', totalMarks: 60, solved: false },
  { id: 'pyq-p-2020-m', year: 2020, session: 'March', subject: 'Physics', title: 'BIEAP Physics March 2020 Regular', totalMarks: 60, solved: false },

  // Chemistry (Theory 60 Marks)
  { id: 'pyq-c-2024-m', year: 2024, session: 'March', subject: 'Chemistry', title: 'BIEAP Chemistry March 2024 Regular', totalMarks: 60, solved: false },
  { id: 'pyq-c-2024-s', year: 2024, session: 'May / Supple', subject: 'Chemistry', title: 'BIEAP Chemistry May 2024 Supplementary', totalMarks: 60, solved: false },
  { id: 'pyq-c-2023-m', year: 2023, session: 'March', subject: 'Chemistry', title: 'BIEAP Chemistry March 2023 Regular', totalMarks: 60, solved: false },
  { id: 'pyq-c-2022-m', year: 2022, session: 'March', subject: 'Chemistry', title: 'BIEAP Chemistry March 2022 Regular', totalMarks: 60, solved: false },
  { id: 'pyq-c-2020-m', year: 2020, session: 'March', subject: 'Chemistry', title: 'BIEAP Chemistry March 2020 Regular', totalMarks: 60, solved: false },

  // Maths (75 Marks)
  { id: 'pyq-m-2024-m', year: 2024, session: 'March', subject: 'Maths', title: 'BIEAP Maths 2A/2B March 2024 Regular', totalMarks: 75, solved: false },
  { id: 'pyq-m-2024-s', year: 2024, session: 'May / Supple', subject: 'Maths', title: 'BIEAP Maths 2A/2B May 2024 Supplementary', totalMarks: 75, solved: false },
  { id: 'pyq-m-2023-m', year: 2023, session: 'March', subject: 'Maths', title: 'BIEAP Maths 2A/2B March 2023 Regular', totalMarks: 75, solved: false },
  { id: 'pyq-m-2022-m', year: 2022, session: 'March', subject: 'Maths', title: 'BIEAP Maths 2A/2B March 2022 Regular', totalMarks: 75, solved: false },
  { id: 'pyq-m-2020-m', year: 2020, session: 'March', subject: 'Maths', title: 'BIEAP Maths 2A/2B March 2020 Regular', totalMarks: 75, solved: false }
];

export const PYQTrackerModal: React.FC<PYQTrackerModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const [papers, setPapers] = useState<PYQPaper[]>(() => {
    try {
      const saved = localStorage.getItem('chaduvuko_pyq_papers');
      if (saved) return JSON.parse(saved);
    } catch {}
    return DEFAULT_PYQS;
  });

  const [activeSubject, setActiveSubject] = useState<'All' | SubjectType>('All');
  const [editingScoreId, setEditingScoreId] = useState<string | null>(null);
  const [scoreInput, setScoreInput] = useState<string>('');

  const filtered = papers.filter((p) => activeSubject === 'All' || p.subject === activeSubject);
  const totalSolved = papers.filter((p) => p.solved).length;
  const completionRate = Math.round((totalSolved / papers.length) * 100);

  const toggleSolved = (id: string) => {
    setPapers((prev) => {
      const next = prev.map((p) => {
        if (p.id === id) {
          const solved = !p.solved;
          return {
            ...p,
            solved,
            solvedAt: solved ? new Date().toISOString().split('T')[0] : undefined
          };
        }
        return p;
      });
      localStorage.setItem('chaduvuko_pyq_papers', JSON.stringify(next));
      return next;
    });
  };

  const handleSaveScore = (id: string) => {
    const scoreVal = parseInt(scoreInput, 10);
    if (!isNaN(scoreVal)) {
      setPapers((prev) => {
        const next = prev.map((p) => (p.id === id ? { ...p, score: scoreVal, solved: true } : p));
        localStorage.setItem('chaduvuko_pyq_papers', JSON.stringify(next));
        return next;
      });
    }
    setEditingScoreId(null);
    setScoreInput('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/85 backdrop-blur-md animate-fade-in">
      <div className="bg-[#0c0c10] border-t sm:border border-white/[0.1] rounded-t-3xl sm:rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        {/* Mobile drag handle */}
        <div className="w-10 h-1 bg-zinc-700/60 rounded-full mx-auto mt-2.5 sm:hidden" />

        {/* Header */}
        <div className="p-4 border-b border-white/[0.08] flex items-center justify-between bg-[#08080a]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#14141a] border border-white/[0.08] flex items-center justify-center text-white">
              <FileText className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-semibold text-white">
                Past 5-Year Papers (PYQ) Tracker
              </h3>
              <p className="text-[11px] text-zinc-400">
                Official BIEAP 2020-2024 board question papers
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-zinc-400 hover:text-white p-1.5 rounded-lg bg-[#14141a] transition active:scale-95"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Overview Stats Bar */}
        <div className="p-4 border-b border-white/[0.06] bg-[#0a0a0d] space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-zinc-300 font-medium flex items-center gap-1.5">
              <Trophy className="w-3.5 h-3.5 text-white" />
              <span>PYQ Mastery:</span>
              <strong className="text-white font-semibold">
                {totalSolved} of {papers.length} solved ({completionRate}%)
              </strong>
            </span>
            <span className="text-[10px] font-mono text-zinc-400">2020 - 2024 Papers</span>
          </div>

          <div className="w-full h-1.5 bg-[#14141a] rounded-full overflow-hidden border border-white/[0.06]">
            <div
              className="h-full bg-white rounded-full transition-all duration-300"
              style={{ width: `${completionRate}%` }}
            />
          </div>
        </div>

        {/* Subject Filter Pills */}
        <div className="px-4 pt-3 flex items-center gap-1.5 overflow-x-auto pb-1">
          {(['All', 'Maths', 'Physics', 'Chemistry'] as const).map((sub) => (
            <button
              key={sub}
              onClick={() => setActiveSubject(sub)}
              className={`px-3 py-1 rounded-xl text-xs font-medium transition ${
                activeSubject === sub
                  ? 'bg-white text-zinc-950 font-semibold shadow-sm'
                  : 'bg-[#101014] text-zinc-400 border border-white/[0.06] hover:text-white'
              }`}
            >
              {sub}
            </button>
          ))}
        </div>

        {/* Papers List */}
        <div className="p-4 space-y-2.5 overflow-y-auto flex-1">
          {filtered.map((paper) => (
            <div
              key={paper.id}
              className={`mono-card rounded-xl p-3 flex items-center justify-between gap-3 transition ${
                paper.solved ? 'border-white/[0.18] bg-[#121217]' : 'border-white/[0.06] bg-[#09090c]'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <button
                  onClick={() => toggleSolved(paper.id)}
                  className="text-zinc-500 hover:text-white active:scale-90 transition shrink-0"
                  title={paper.solved ? 'Mark uncompleted' : 'Mark solved'}
                >
                  {paper.solved ? (
                    <CheckCircle2 className="w-5 h-5 text-white fill-white text-black" />
                  ) : (
                    <Circle className="w-5 h-5 text-zinc-600 hover:text-zinc-300" />
                  )}
                </button>

                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-white truncate">
                      {paper.title}
                    </span>
                    <span className="text-[10px] font-mono text-zinc-400 bg-[#16161c] px-1.5 py-0.2 rounded border border-white/[0.06] shrink-0">
                      {paper.totalMarks}M
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-[10px] text-zinc-500 font-mono mt-0.5">
                    <span>{paper.year} • {paper.session}</span>
                    {paper.solvedAt && <span>• Solved on {paper.solvedAt}</span>}
                  </div>
                </div>
              </div>

              {/* Score / Edit Action */}
              <div className="shrink-0 flex items-center gap-1.5">
                {editingScoreId === paper.id ? (
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      value={scoreInput}
                      onChange={(e) => setScoreInput(e.target.value)}
                      placeholder="Marks"
                      max={paper.totalMarks}
                      min={0}
                      className="w-16 bg-[#16161c] border border-white/20 rounded-lg px-2 py-1 text-xs text-white font-mono outline-none"
                      autoFocus
                    />
                    <button
                      onClick={() => handleSaveScore(paper.id)}
                      className="px-2 py-1 rounded-lg bg-white text-zinc-950 font-semibold text-[10px]"
                    >
                      Save
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => {
                      setEditingScoreId(paper.id);
                      setScoreInput(paper.score ? String(paper.score) : '');
                    }}
                    className="px-2.5 py-1 rounded-lg bg-[#14141a] hover:bg-[#1a1a22] border border-white/[0.08] text-xs font-mono text-zinc-300 hover:text-white transition"
                    title="Log your mock test score"
                  >
                    {paper.score !== undefined ? `${paper.score}/${paper.totalMarks} M` : '+ Log Score'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="p-3.5 border-t border-white/[0.08] bg-[#08080a] flex justify-end">
          <button
            onClick={onClose}
            className="w-full sm:w-auto px-5 py-2 rounded-xl bg-white text-zinc-950 font-semibold text-xs active-press transition"
          >
            Close PYQ Tracker
          </button>
        </div>
      </div>
    </div>
  );
};
