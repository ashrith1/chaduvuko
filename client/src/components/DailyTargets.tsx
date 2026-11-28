import React, { useState } from 'react';
import type { SubjectType, Target, User } from '../types';
import {
  CheckCircle2,
  Circle,
  Plus,
  Trash2,
  BookOpen,
  Users,
  Play,
  Clock,
  Check,
  Trophy,
  Sparkles,
  FileText,
  RotateCw,
  Flame,
  Zap
} from 'lucide-react';
import { CompleteTaskModal } from './CompleteTaskModal';

interface DailyTargetsProps {
  currentUser: User | null;
  selectedDate: string;
  targets: Target[];
  onToggleTarget: (id: string, options?: { completedQuestionsType?: 'all' | 'custom'; completedQuestionsCount?: number }) => void;
  onDeleteTarget: (id: string) => void;
  onOpenAddModal: (subject: SubjectType, broadcast?: boolean) => void;
  onNavigateToSyllabus: () => void;
  onStartTimerForTarget: (targetId: string) => void;
  onRescheduleTarget?: (id: string, newDate: string) => void;
  onStartTask?: (id: string) => Promise<void>;
  onOpenScoreSimulator?: () => void;
  onOpenFlashcards?: () => void;
  onOpenPYQTracker?: () => void;
}

const SUBJECT_CONFIG: Record<
  SubjectType,
  {
    icon: string;
    code: string;
  }
> = {
  Maths: {
    icon: '📐',
    code: 'MATH'
  },
  Physics: {
    icon: '⚡',
    code: 'PHYS'
  },
  Chemistry: {
    icon: '🧪',
    code: 'CHEM'
  }
};

export const DailyTargets: React.FC<DailyTargetsProps> = ({
  currentUser,
  selectedDate,
  targets,
  onToggleTarget,
  onDeleteTarget,
  onOpenAddModal,
  onNavigateToSyllabus,
  onStartTimerForTarget,
  onRescheduleTarget,
  onStartTask,
  onOpenScoreSimulator,
  onOpenFlashcards,
  onOpenPYQTracker
}) => {
  const subjects: SubjectType[] = ['Maths', 'Physics', 'Chemistry'];

  // State for completion dialog
  const [completingTarget, setCompletingTarget] = useState<Target | null>(null);

  // Filter targets for current user and date
  const userTargets = targets.filter(
    (t) => t.userId === currentUser?.id && t.date === selectedDate
  );

  // Pending targets from previous days
  const pendingPreviousTargets = targets.filter(
    (t) => t.userId === currentUser?.id && !t.completed && t.date < selectedDate
  );

  // Spaced Repetition Due: Targets completed 3, 7, or 14 days ago by this user
  const todayMs = new Date(selectedDate + 'T00:00:00').getTime();
  const spacedRevisionTargets = targets.filter((t) => {
    if (t.userId !== currentUser?.id || !t.completed || !t.completedAt) return false;
    const completedDateMs = new Date(t.completedAt.split('T')[0] + 'T00:00:00').getTime();
    const diffDays = Math.round((todayMs - completedDateMs) / (1000 * 60 * 60 * 24));
    return diffDays === 3 || diffDays === 7 || diffDays === 14;
  });

  // Days left to Board Exams (Standard target: March 1st)
  const examDate = new Date('2025-03-01T00:00:00');
  const now = new Date();
  const daysUntilExam = Math.max(1, Math.ceil((examDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));

  const targetsBySubject = subjects.reduce((acc, sub) => {
    acc[sub] = userTargets.filter((t) => t.subject === sub);
    return acc;
  }, {} as Record<SubjectType, Target[]>);

  const totalTargets = userTargets.length;
  const completedTargets = userTargets.filter((t) => t.completed).length;

  const memberDailyCompletionPercent = totalTargets > 0
    ? Math.round((completedTargets / totalTargets) * 100)
    : 0;

  const subjectsCompletedCount = subjects.filter((sub) =>
    targetsBySubject[sub].some((t) => t.completed)
  ).length;

  const totalWeightageToday = userTargets.reduce(
    (acc, t) => acc + (t.weightage || 0),
    0
  );

  const completedWeightageToday = userTargets
    .filter((t) => t.completed)
    .reduce((acc, t) => acc + (t.weightage || 0), 0);

  const handleCheckboxClick = (target: Target) => {
    if (target.completed) {
      onToggleTarget(target.id);
    } else {
      setCompletingTarget(target);
    }
  };

  const handleConfirmCompletion = (targetId: string, completedQuestionsType: 'all' | 'custom', count?: number) => {
    onToggleTarget(targetId, {
      completedQuestionsType,
      completedQuestionsCount: count
    });
  };

  return (
    <div className="space-y-4 pb-14 sm:pb-6">
      {/* Daily Progress Minimalist Hero Card */}
      <div className="mono-card rounded-2xl sm:rounded-3xl p-4 sm:p-5 space-y-4 relative overflow-hidden">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3.5">
          <div className="flex items-center gap-3">
            <span className="text-2xl p-2 rounded-xl bg-[#14141a] border border-white/[0.08] shadow-sm">
              {currentUser?.avatar || '👤'}
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm sm:text-base font-semibold text-white tracking-tight">
                  {currentUser?.name ? `${currentUser.name}'s Checklist` : 'Daily Checklist'}
                </h2>
                {currentUser?.streak ? (
                  <span className="text-[10px] font-mono text-zinc-300 bg-[#181822] border border-white/[0.08] px-2 py-0.5 rounded-full">
                    🔥 {currentUser.streak}d streak
                  </span>
                ) : null}
              </div>
              <p className="text-xs text-zinc-400 mt-0.5">
                Class 12 Board Prep • <strong className="text-white font-mono">{daysUntilExam} Days</strong> until March Board Exams
              </p>
            </div>
          </div>

          {/* Quick Action: Group Broadcast */}
          <div className="w-full sm:w-auto flex items-center gap-2">
            <button
              onClick={() => onOpenAddModal('Maths', true)}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl bg-white text-zinc-950 hover:bg-zinc-200 text-xs font-semibold shadow-sm active-press transition"
            >
              <Users className="w-3.5 h-3.5" />
              <span>Broadcast Goal to Group</span>
            </button>
          </div>
        </div>

        {/* Dynamic Minimalist Progress Meter */}
        <div className="space-y-2 pt-2 border-t border-white/[0.06]">
          <div className="flex items-center justify-between text-xs">
            <span className="text-zinc-300 font-medium flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-white" />
              <span>Today's Progress:</span>
              <strong className="text-white font-semibold">
                {completedTargets} of {totalTargets} ({memberDailyCompletionPercent}%)
              </strong>
            </span>
            <span className="text-[11px] font-mono text-zinc-300 bg-[#14141a] px-2 py-0.5 rounded-lg border border-white/[0.06]">
              {completedWeightageToday}/{totalWeightageToday} Marks
            </span>
          </div>

          {/* Monochromatic Solid Progress Bar */}
          <div className="w-full h-2 bg-[#14141a] rounded-full overflow-hidden p-0.5 border border-white/[0.06]">
            <div
              className="h-full bg-white rounded-full transition-all duration-500 shadow-sm"
              style={{ width: `${memberDailyCompletionPercent}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-[11px] text-zinc-400 pt-0.5">
            <span className="text-zinc-400">
              Active: <strong className="text-zinc-200">{subjectsCompletedCount}/3 subjects done</strong>
            </span>
            <span className="font-mono text-zinc-500">{selectedDate}</span>
          </div>
        </div>

        {/* 3-Subject Monochromatic Status Indicators */}
        <div className="grid grid-cols-3 gap-2">
          {subjects.map((sub) => {
            const hasDone = targetsBySubject[sub].some((t) => t.completed);
            const hasAny = targetsBySubject[sub].length > 0;
            const cfg = SUBJECT_CONFIG[sub];

            return (
              <div
                key={sub}
                className={`py-2 px-2.5 rounded-xl border text-center transition-all ${
                  hasDone
                    ? 'bg-[#181822] border-white/[0.2] text-white'
                    : hasAny
                    ? 'bg-[#101014] border-white/[0.08] text-zinc-300'
                    : 'bg-[#08080a] border-white/[0.04] text-zinc-500'
                }`}
              >
                <div className="flex items-center justify-center gap-1.5 text-xs font-semibold">
                  <span className="text-xs">{cfg.icon}</span>
                  <span>{sub}</span>
                </div>
                <div className="text-[10px] mt-0.5 font-mono">
                  {hasDone ? (
                    <span className="text-white font-medium">✓ Completed</span>
                  ) : hasAny ? (
                    <span className="text-zinc-400">In Progress</span>
                  ) : (
                    <span className="text-zinc-600">No Goals</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* QUICK STUDY ACCELERATOR TOOLS (Score Simulator, Flashcards, PYQ) */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        {onOpenScoreSimulator && (
          <button
            onClick={onOpenScoreSimulator}
            className="mono-card rounded-2xl p-2.5 sm:p-3 text-left hover:border-white/20 transition active:scale-95 flex flex-col justify-between"
          >
            <div className="flex items-center justify-between">
              <span className="text-base sm:text-lg">🎯</span>
              <span className="text-[9px] font-mono uppercase bg-[#181820] text-zinc-400 px-1.5 py-0.2 rounded border border-white/[0.06]">
                Blueprint
              </span>
            </div>
            <div className="mt-2">
              <div className="text-xs font-semibold text-white">Score Simulator</div>
              <div className="text-[10px] text-zinc-400 font-mono">Lock in 95%+ marks</div>
            </div>
          </button>
        )}

        {onOpenFlashcards && (
          <button
            onClick={onOpenFlashcards}
            className="mono-card rounded-2xl p-2.5 sm:p-3 text-left hover:border-white/20 transition active:scale-95 flex flex-col justify-between"
          >
            <div className="flex items-center justify-between">
              <span className="text-base sm:text-lg">⚡</span>
              <span className="text-[9px] font-mono uppercase bg-[#181820] text-zinc-400 px-1.5 py-0.2 rounded border border-white/[0.06]">
                Rapid
              </span>
            </div>
            <div className="mt-2">
              <div className="text-xs font-semibold text-white">Flashcards</div>
              <div className="text-[10px] text-zinc-400 font-mono">Formulas & Reactions</div>
            </div>
          </button>
        )}

        {onOpenPYQTracker && (
          <button
            onClick={onOpenPYQTracker}
            className="mono-card rounded-2xl p-2.5 sm:p-3 text-left hover:border-white/20 transition active:scale-95 flex flex-col justify-between"
          >
            <div className="flex items-center justify-between">
              <span className="text-base sm:text-lg">📄</span>
              <span className="text-[9px] font-mono uppercase bg-[#181820] text-zinc-400 px-1.5 py-0.2 rounded border border-white/[0.06]">
                2020-24
              </span>
            </div>
            <div className="mt-2">
              <div className="text-xs font-semibold text-white">PYQ Papers</div>
              <div className="text-[10px] text-zinc-400 font-mono">Past 5-Year Tracker</div>
            </div>
          </button>
        )}
      </div>

      {/* 3-7-14 Day Spaced Repetition Due Banner */}
      {spacedRevisionTargets.length > 0 && (
        <div className="mono-card border-white/[0.14] rounded-2xl p-3.5 bg-[#101015] space-y-2 animate-fade-in shadow-sm">
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2 text-white font-semibold">
              <RotateCw className="w-4 h-4 text-white animate-spin-slow" />
              <span>Spaced Revision Due ({spacedRevisionTargets.length} topics)</span>
            </div>
            <span className="text-[10px] font-mono text-zinc-400">3-7-14 Day Cycle</span>
          </div>
          <div className="space-y-1.5 pt-1">
            {spacedRevisionTargets.slice(0, 3).map((st) => (
              <div
                key={st.id}
                className="flex items-center justify-between p-2 rounded-xl bg-[#09090c] border border-white/[0.06] text-xs"
              >
                <div className="truncate mr-2">
                  <span className="text-zinc-400 font-mono mr-1.5">[{st.subject}]</span>
                  <span className="text-white font-medium">{st.chapterName || st.task}</span>
                </div>
                <button
                  onClick={() => onStartTimerForTarget(st.id)}
                  className="px-2.5 py-1 rounded-lg bg-white text-zinc-950 font-semibold text-[10px] shrink-0 active:scale-95 transition"
                >
                  Quick 15m Review
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Unfinished Previous Targets Banner */}
      {pendingPreviousTargets.length > 0 && (
        <div className="mono-card border-white/[0.12] rounded-2xl p-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs animate-fade-in shadow-md">
          <div className="flex items-center gap-2 text-zinc-300">
            <Clock className="w-4 h-4 shrink-0 text-white" />
            <span>
              You have <strong className="text-white font-bold">{pendingPreviousTargets.length}</strong> unfinished goal(s) from earlier days.
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              pendingPreviousTargets.forEach((t) => onRescheduleTarget?.(t.id, selectedDate));
            }}
            className="px-3.5 py-1.5 bg-white text-zinc-950 hover:bg-zinc-200 rounded-xl font-semibold text-xs whitespace-nowrap transition active-press"
          >
            Carry Over to Today &rarr;
          </button>
        </div>
      )}

      {/* 3 Subject Columns / Minimalist Monochromatic Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3.5 sm:gap-4">
        {subjects.map((subject) => {
          const cfg = SUBJECT_CONFIG[subject];
          const subTargets = targetsBySubject[subject];
          const doneCount = subTargets.filter((t) => t.completed).length;
          const subjectWeightage = subTargets.reduce(
            (acc, t) => acc + (t.weightage || 0),
            0
          );

          return (
            <div
              key={subject}
              className="mono-card rounded-2xl sm:rounded-3xl flex flex-col justify-between overflow-hidden shadow-sm"
            >
              {/* Header */}
              <div className="p-3.5 sm:p-4 border-b border-white/[0.06] bg-[#09090c] flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="text-lg p-1.5 rounded-xl bg-[#14141a] border border-white/[0.08]">{cfg.icon}</span>
                  <div>
                    <h3 className="font-semibold text-white text-xs sm:text-sm">
                      {subject}
                    </h3>
                    <div className="flex items-center gap-1.5 text-[11px] text-zinc-400 font-mono">
                      <span>{doneCount}/{subTargets.length} done</span>
                      {subjectWeightage > 0 && <span>• {subjectWeightage} Marks</span>}
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => onOpenAddModal(subject, false)}
                  className="flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-xl bg-[#16161c] hover:bg-[#202028] text-white border border-white/[0.08] font-medium active-press transition"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add</span>
                </button>
              </div>

              {/* Task Cards List */}
              <div className="p-3 space-y-2.5 flex-1 min-h-[140px]">
                {subTargets.length === 0 ? (
                  <div className="h-full min-h-[130px] flex flex-col items-center justify-center text-center p-4 border border-dashed border-white/[0.06] rounded-2xl bg-[#08080a]">
                    <p className="text-xs text-zinc-500 font-medium">No {subject} goals for today</p>
                    <button
                      onClick={() => onOpenAddModal(subject, false)}
                      className="mt-2 text-xs font-semibold px-3 py-1.5 rounded-xl bg-white text-zinc-950 hover:bg-zinc-200 transition active-press flex items-center gap-1.5 shadow-sm"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Set {subject} Goal</span>
                    </button>
                  </div>
                ) : (
                  subTargets.map((target) => {
                    const isGunshot8M = target.questionCategory === '8M';
                    const isPriority4M = target.questionCategory === '4M';

                    return (
                      <div
                        key={target.id}
                        className={`group p-3.5 rounded-2xl border transition-all duration-200 active:scale-[0.99] ${
                          target.completed
                            ? 'bg-[#08080a] border-white/[0.04] opacity-65'
                            : 'bg-[#101014] hover:bg-[#14141a] border-white/[0.08] shadow-sm'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          {/* Interactive Checkbox */}
                          <button
                            onClick={() => handleCheckboxClick(target)}
                            className="mt-0.5 p-0.5 text-zinc-400 hover:text-white active:scale-90 transition shrink-0"
                            title={target.completed ? "Mark incomplete" : "End & complete task"}
                          >
                            {target.completed ? (
                              <CheckCircle2 className="w-5 h-5 text-white fill-white text-black" />
                            ) : (
                              <Circle className="w-5 h-5 text-zinc-600 hover:text-zinc-300" />
                            )}
                          </button>

                          <div className="flex-1 min-w-0">
                            {/* Badges & High-Yield Tags */}
                            <div className="flex items-center gap-1.5 flex-wrap mb-1.5">
                              {/* 8M Gunshot Indicator */}
                              {isGunshot8M && (
                                <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-white text-zinc-950 flex items-center gap-0.5 shadow-sm">
                                  <Zap className="w-2.5 h-2.5 fill-current" />
                                  8M GUNSHOT
                                </span>
                              )}

                              {/* 4M Priority Indicator */}
                              {isPriority4M && (
                                <span className="text-[9px] font-mono font-semibold px-1.5 py-0.5 rounded bg-[#1c1c24] text-white border border-white/[0.1]">
                                  4M PRIORITY
                                </span>
                              )}

                              {target.chapterName && (
                                <span className="text-[10px] font-medium text-zinc-200 bg-[#181820] px-2 py-0.5 rounded-md truncate max-w-[140px] border border-white/[0.06]">
                                  {target.chapterName}
                                </span>
                              )}

                              {target.exercise && (
                                <span className="text-[10px] font-mono text-zinc-300 px-2 py-0.5 rounded-md bg-[#181820] border border-white/[0.06]">
                                  {target.exercise}
                                </span>
                              )}

                              {target.weightage ? (
                                <span className="text-[10px] font-mono text-zinc-300 px-1.5 py-0.5 rounded-md bg-[#181820] border border-white/[0.06]">
                                  {target.weightage}M
                                </span>
                              ) : null}
                            </div>

                            {/* Task Description */}
                            <p
                              className={`text-xs leading-relaxed font-normal ${
                                target.completed
                                  ? 'line-through text-zinc-500'
                                  : 'text-zinc-100'
                              }`}
                            >
                              {target.task}
                            </p>

                            {/* Completed Questions Log Badge */}
                            {target.completed && (
                              <div className="mt-2 inline-flex items-center gap-1.5 text-[10px] font-medium text-white bg-white/[0.08] border border-white/[0.1] px-2 py-0.5 rounded-md">
                                <Check className="w-3 h-3 stroke-[2.5]" />
                                <span>
                                  {target.completedQuestionsType === 'all'
                                    ? 'All Questions Completed'
                                    : `${target.completedQuestionsCount || ''} Questions Logged`}
                                </span>
                              </div>
                            )}

                            {/* Status Badge */}
                            {!target.completed && target.status === 'in_progress' && (
                              <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/[0.1] border border-white/[0.2] text-white text-[10px] font-semibold animate-pulse">
                                <span className="w-1.5 h-1.5 rounded-full bg-white" />
                                <span>In Progress</span>
                              </div>
                            )}

                            {/* Action footer */}
                            <div className="mt-2.5 flex items-center justify-between text-[11px] pt-2 border-t border-white/[0.06]">
                              <span className="text-zinc-500 flex items-center gap-1 font-mono">
                                <Clock className="w-3 h-3 text-zinc-500" />
                                {target.timeSpentSeconds
                                  ? `${Math.round(target.timeSpentSeconds / 60)}m`
                                  : '0m'}
                              </span>

                              <div className="flex items-center gap-1.5">
                                {!target.completed ? (
                                  target.status === 'in_progress' ? (
                                    <button
                                      onClick={() => setCompletingTarget(target)}
                                      className="px-2.5 py-1 rounded-lg bg-white hover:bg-zinc-200 text-black font-semibold text-[11px] active:scale-95 transition shadow-sm flex items-center gap-1"
                                      title="Submit and finish this task"
                                    >
                                      <Check className="w-3 h-3 stroke-[3]" />
                                      <span>End Task</span>
                                    </button>
                                  ) : (
                                    <button
                                      onClick={async () => {
                                        if (onStartTask) {
                                          await onStartTask(target.id);
                                        } else {
                                          onStartTimerForTarget(target.id);
                                        }
                                      }}
                                      className="px-2.5 py-1 rounded-lg bg-white hover:bg-zinc-200 text-black font-semibold text-[11px] active:scale-95 transition shadow-sm flex items-center gap-1"
                                      title="Start working on this task"
                                    >
                                      <Play className="w-2.5 h-2.5 fill-current text-black" />
                                      <span>Start Task</span>
                                    </button>
                                  )
                                ) : null}

                                <button
                                  onClick={() => onStartTimerForTarget(target.id)}
                                  className="px-2 py-1 rounded-lg bg-[#16161c] hover:bg-[#202028] text-zinc-300 border border-white/[0.08] flex items-center gap-1 active:scale-95 transition text-[11px] font-medium"
                                  title="Open timer for this goal"
                                >
                                  <Clock className="w-2.5 h-2.5 text-zinc-400" />
                                  <span>Timer</span>
                                </button>

                                <button
                                  onClick={() => onDeleteTarget(target.id)}
                                  className="p-1 text-zinc-600 hover:text-white transition"
                                  title="Delete task"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Completion Modal */}
      <CompleteTaskModal
        isOpen={!!completingTarget}
        target={completingTarget}
        onClose={() => setCompletingTarget(null)}
        onConfirmComplete={handleConfirmCompletion}
      />

      {/* Footer link to syllabus */}
      <div className="flex items-center justify-between p-3.5 mono-card rounded-2xl text-xs text-zinc-400">
        <div className="flex items-center gap-2">
          <BookOpen className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
          <span className="truncate">View AP BIEAP chapter blueprint & weightages</span>
        </div>
        <button
          onClick={onNavigateToSyllabus}
          className="text-white hover:underline font-medium transition text-xs shrink-0 ml-2"
        >
          View Blueprint →
        </button>
      </div>
    </div>
  );
};
