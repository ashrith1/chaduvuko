import React from 'react';
import type { SyllabusData, ChapterStatus } from '../types';
import { X, Trophy, Target, Award, Sparkles, CheckCircle2 } from 'lucide-react';

interface ScoreSimulatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  syllabus: SyllabusData;
  userProgress: Record<string, { status: ChapterStatus; updatedAt: string }>;
}

export const ScoreSimulatorModal: React.FC<ScoreSimulatorModalProps> = ({
  isOpen,
  onClose,
  syllabus,
  userProgress
}) => {
  if (!isOpen) return null;

  // Maximum standard board exam scaled marks
  const MAX_MARKS = {
    Maths: 75,
    Physics: 60,
    Chemistry: 60
  };

  // Calculate secured marks per subject based on completed / revised chapters
  const calculateSubjectScore = (subject: 'Maths' | 'Physics' | 'Chemistry') => {
    const chapters = syllabus[subject] || [];
    let completedWeightage = 0;
    let gunshot8MCount = 0;
    let gunshot8MDone = 0;

    for (const ch of chapters) {
      const prog = userProgress[ch.id]?.status;
      const isDone = prog === 'completed' || prog === 'revised';
      if (isDone) {
        completedWeightage += ch.weightage || 0;
      }
      if ((ch.breakdown?.['8M'] || 0) > 0) {
        gunshot8MCount += ch.breakdown?.['8M'] || 0;
        if (isDone) gunshot8MDone += ch.breakdown?.['8M'] || 0;
      }
    }

    // Scale to standard board maximum
    const maxSubjectMarks = MAX_MARKS[subject];
    const totalSyllabusWeight = chapters.reduce((a, c) => a + (c.weightage || 0), 0) || 1;
    const securedMarks = Math.min(
      maxSubjectMarks,
      Math.round((completedWeightage / totalSyllabusWeight) * maxSubjectMarks)
    );

    return {
      securedMarks,
      maxMarks: maxSubjectMarks,
      percentage: Math.round((securedMarks / maxSubjectMarks) * 100),
      gunshot8MCount,
      gunshot8MDone,
      totalChapters: chapters.length,
      doneChapters: chapters.filter((c) => userProgress[c.id]?.status === 'completed' || userProgress[c.id]?.status === 'revised').length
    };
  };

  const mathsScore = calculateSubjectScore('Maths');
  const physicsScore = calculateSubjectScore('Physics');
  const chemScore = calculateSubjectScore('Chemistry');

  const grandSecured = mathsScore.securedMarks + physicsScore.securedMarks + chemScore.securedMarks;
  const grandMax = MAX_MARKS.Maths + MAX_MARKS.Physics + MAX_MARKS.Chemistry; // 195 standard scaled total
  const grandPercentage = Math.round((grandSecured / grandMax) * 100);

  // Projected tier
  const getTier = (pct: number) => {
    if (pct >= 95) return { label: 'State Rank Pace (95%+)', color: 'text-white' };
    if (pct >= 85) return { label: 'Distinction Pace (85%+)', color: 'text-zinc-200' };
    if (pct >= 60) return { label: 'First Class (60%+)', color: 'text-zinc-300' };
    return { label: 'Prep In Progress', color: 'text-zinc-400' };
  };

  const tier = getTier(grandPercentage);

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="bg-[#0c0c10] border-t sm:border border-white/[0.1] rounded-t-3xl sm:rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        {/* Drag handle */}
        <div className="w-10 h-1 bg-zinc-700/60 rounded-full mx-auto mt-2.5 sm:hidden" />

        {/* Header */}
        <div className="p-4 border-b border-white/[0.08] flex items-center justify-between bg-[#08080a]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#14141a] border border-white/[0.08] flex items-center justify-center text-white">
              <Trophy className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-semibold text-white">
                Board Exam Score Simulator
              </h3>
              <p className="text-[11px] text-zinc-400">
                Projected BIEAP IPE marks from verified chapter mastery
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

        {/* Content Body */}
        <div className="p-4 sm:p-5 space-y-4 overflow-y-auto flex-1">
          {/* Main Grand Total Card */}
          <div className="mono-card rounded-2xl p-4 sm:p-5 text-center space-y-3 relative overflow-hidden">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#181822] border border-white/[0.08] text-[10px] font-mono text-zinc-300">
              <Sparkles className="w-3 h-3 text-white" />
              <span>{tier.label}</span>
            </div>

            <div>
              <div className="text-5xl sm:text-6xl font-mono font-bold text-white tracking-tight tabular-nums">
                {grandSecured}
                <span className="text-xl sm:text-2xl text-zinc-500 font-normal"> / {grandMax}</span>
              </div>
              <p className="text-xs text-zinc-400 mt-1">
                {grandPercentage}% of scaled core board marks locked in
              </p>
            </div>

            {/* Overall Progress Bar */}
            <div className="w-full h-2 bg-[#181822] rounded-full overflow-hidden p-0.5 border border-white/[0.06]">
              <div
                className="h-full bg-white rounded-full transition-all duration-500"
                style={{ width: `${grandPercentage}%` }}
              />
            </div>
          </div>

          {/* 3 Subject Breakdowns */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-semibold text-zinc-300">Subject Blueprint Breakdown</h4>

            {[
              { name: 'Mathematics (2A / 2B)', score: mathsScore, max: 75, icon: '📐' },
              { name: 'Physics (Theory)', score: physicsScore, max: 60, icon: '⚡' },
              { name: 'Chemistry (Theory)', score: chemScore, max: 60, icon: '🧪' }
            ].map((sub) => (
              <div
                key={sub.name}
                className="mono-card rounded-xl p-3.5 space-y-2"
              >
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2 font-medium text-white">
                    <span>{sub.icon}</span>
                    <span>{sub.name}</span>
                  </div>
                  <div className="font-mono text-white font-semibold">
                    {sub.score.securedMarks} / {sub.max} M
                    <span className="text-[11px] text-zinc-500 font-normal ml-1">
                      ({sub.score.percentage}%)
                    </span>
                  </div>
                </div>

                <div className="w-full h-1.5 bg-[#14141a] rounded-full overflow-hidden border border-white/[0.04]">
                  <div
                    className="h-full bg-white rounded-full transition-all duration-300"
                    style={{ width: `${sub.score.percentage}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-[10px] text-zinc-400 font-mono">
                  <span>{sub.score.doneChapters} of {sub.score.totalChapters} chapters done</span>
                  {sub.score.gunshot8MCount > 0 && (
                    <span className="text-zinc-300">
                      🎯 {sub.score.gunshot8MDone}/{sub.score.gunshot8MCount} 8M LAQs secured
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* High-Yield Gunshot Blueprint Tips */}
          <div className="mono-card rounded-xl p-3.5 space-y-2 text-xs text-zinc-300">
            <div className="flex items-center gap-1.5 font-semibold text-white">
              <Award className="w-4 h-4 text-white" />
              <span>How To Reach 95%+ in BIEAP Board Exams:</span>
            </div>
            <ul className="space-y-1.5 text-[11px] text-zinc-400 list-disc list-inside">
              <li><strong>Physics LAQ:</strong> Master derivations in <em>Waves</em> and <em>Current Electricity</em> for guaranteed 16 marks.</li>
              <li><strong>Chemistry LAQ:</strong> Master <em>Electrochemistry</em> and named organic reactions for guaranteed 16 marks.</li>
              <li><strong>Maths VSAQ:</strong> Never skip 2-mark questions; they decide between 90% and 98%.</li>
            </ul>
          </div>
        </div>

        {/* Footer */}
        <div className="p-3.5 border-t border-white/[0.08] bg-[#08080a] flex justify-end">
          <button
            onClick={onClose}
            className="w-full sm:w-auto px-5 py-2 rounded-xl bg-white text-zinc-950 font-semibold text-xs active-press transition"
          >
            Close Simulator
          </button>
        </div>
      </div>
    </div>
  );
};
