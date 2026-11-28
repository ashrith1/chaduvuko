import React, { useState, useEffect, useRef } from 'react';
import type { Target } from '../types';
import { Play, Pause, RotateCcw, Check, Clock, Sparkles, ChevronRight } from 'lucide-react';
import confetti from 'canvas-confetti';

interface StudyTimerProps {
  targets: Target[];
  activeTargetId: string | null;
  onSelectTarget: (id: string | null) => void;
  onLogTime: (targetId: string, seconds: number) => Promise<void>;
}

export const StudyTimer: React.FC<StudyTimerProps> = ({
  targets,
  activeTargetId,
  onSelectTarget,
  onLogTime
}) => {
  const [mode, setMode] = useState<'countdown' | 'stopwatch'>('countdown');
  const [initialMinutes, setInitialMinutes] = useState(25);
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [stopwatchSeconds, setStopwatchSeconds] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [completedSessions, setCompletedSessions] = useState(0);

  const timerRef = useRef<any>(null);

  const selectedTarget = targets.find((t) => t.id === activeTargetId);

  // Set preset
  const handleSetPreset = (mins: number) => {
    setIsRunning(false);
    setMode('countdown');
    setInitialMinutes(mins);
    setTimeLeft(mins * 60);
  };

  const handleSetStopwatch = () => {
    setIsRunning(false);
    setMode('stopwatch');
    setStopwatchSeconds(0);
  };

  // Timer Tick
  useEffect(() => {
    if (isRunning) {
      timerRef.current = setInterval(() => {
        if (mode === 'countdown') {
          setTimeLeft((prev) => {
            if (prev <= 1) {
              clearInterval(timerRef.current);
              setIsRunning(false);
              handleTimerFinish();
              return 0;
            }
            return prev - 1;
          });
        } else {
          setStopwatchSeconds((prev) => prev + 1);
        }
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRunning, mode]);

  const handleTimerFinish = async () => {
    if ('vibrate' in navigator) {
      try { navigator.vibrate([200, 100, 200, 100, 300]); } catch (_) {}
    }

    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.6 }
    });

    setCompletedSessions((c) => c + 1);

    if (activeTargetId) {
      await onLogTime(activeTargetId, initialMinutes * 60);
    }
  };

  const handlePause = async () => {
    setIsRunning(false);
    if (mode === 'stopwatch' && stopwatchSeconds > 60 && activeTargetId) {
      await onLogTime(activeTargetId, stopwatchSeconds);
      setStopwatchSeconds(0);
    }
  };

  const handleReset = () => {
    setIsRunning(false);
    if (mode === 'countdown') {
      setTimeLeft(initialMinutes * 60);
    } else {
      setStopwatchSeconds(0);
    }
  };

  const currentSeconds = mode === 'countdown' ? timeLeft : stopwatchSeconds;
  const mins = Math.floor(currentSeconds / 60);
  const secs = currentSeconds % 60;
  const timeFormatted = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  const progressPercent = mode === 'countdown'
    ? Math.max(0, Math.min(100, ((initialMinutes * 60 - timeLeft) / (initialMinutes * 60)) * 100))
    : 100;

  return (
    <div className="mono-card rounded-2xl sm:rounded-3xl p-5 sm:p-7 max-w-md mx-auto space-y-5 shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-[#14141a] border border-white/[0.08] flex items-center justify-center text-white">
            <Clock className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white">Focus Timer</h3>
            <p className="text-[11px] text-zinc-400">Deep study sessions</p>
          </div>
        </div>

        {completedSessions > 0 && (
          <span className="flex items-center gap-1 text-[11px] font-mono text-zinc-200 bg-[#181822] border border-white/[0.08] px-2.5 py-0.5 rounded-full">
            <Sparkles className="w-3 h-3 text-white" />
            {completedSessions} sessions
          </span>
        )}
      </div>

      {/* Target Selector Card */}
      <div className="bg-[#08080b] border border-white/[0.08] rounded-xl p-3 space-y-1.5">
        <div className="flex items-center justify-between text-[11px] text-zinc-400">
          <span className="font-medium">Active Task</span>
          {selectedTarget ? (
            <span className="text-white font-medium font-mono">[{selectedTarget.subject}]</span>
          ) : (
            <span className="text-zinc-500 font-mono">General</span>
          )}
        </div>

        <select
          value={activeTargetId || ''}
          onChange={(e) => onSelectTarget(e.target.value || null)}
          className="w-full bg-[#121217] border border-white/[0.08] rounded-lg px-2.5 py-2 text-xs text-zinc-200 focus:outline-none focus:border-white/30"
        >
          <option value="">General Study (No task selected)</option>
          {targets.map((t) => (
            <option key={t.id} value={t.id}>
              [{t.subject}] {t.chapterName ? `${t.chapterName} • ` : ''}
              {t.task.slice(0, 36)}...
            </option>
          ))}
        </select>

        {selectedTarget && (
          <div className="text-[11px] text-zinc-400 pt-1 flex items-center gap-1.5">
            <ChevronRight className="w-3 h-3 text-zinc-500 shrink-0" />
            <span className="truncate text-zinc-300">{selectedTarget.task}</span>
            {selectedTarget.timeSpentSeconds ? (
              <span className="text-white ml-auto shrink-0 font-mono text-[10px]">
                {Math.round(selectedTarget.timeSpentSeconds / 60)}m logged
              </span>
            ) : null}
          </div>
        )}
      </div>

      {/* Giant Minimalist Timer Display */}
      <div className="flex flex-col items-center justify-center py-4">
        <div className="text-6xl sm:text-7xl font-mono font-bold tracking-tight text-white tabular-nums select-none">
          {timeFormatted}
        </div>

        {/* Minimal thin progress track */}
        <div className="w-48 h-1.5 bg-[#14141a] rounded-full mt-4 overflow-hidden border border-white/[0.06]">
          <div
            className="h-full bg-white rounded-full transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <div className="text-xs text-zinc-400 mt-2.5 font-mono">
          {mode === 'countdown' ? `${initialMinutes} min countdown` : 'Continuous stopwatch'}
        </div>
      </div>

      {/* Preset Pill Buttons */}
      <div className="grid grid-cols-4 gap-2">
        {[
          { label: '15m', mins: 15 },
          { label: '25m', mins: 25 },
          { label: '45m', mins: 45 },
          { label: '60m', mins: 60 }
        ].map((preset) => (
          <button
            key={preset.mins}
            onClick={() => handleSetPreset(preset.mins)}
            className={`py-2 rounded-xl text-xs font-mono transition active:scale-95 ${
              mode === 'countdown' && initialMinutes === preset.mins
                ? 'bg-white text-zinc-950 font-semibold shadow-sm'
                : 'bg-[#101014] text-zinc-400 border border-white/[0.06] hover:text-white'
            }`}
          >
            {preset.label}
          </button>
        ))}
      </div>

      <div className="flex items-center justify-center">
        <button
          onClick={handleSetStopwatch}
          className={`px-3 py-1 rounded-lg text-xs font-medium transition ${
            mode === 'stopwatch'
              ? 'bg-white text-zinc-950 font-semibold'
              : 'text-zinc-500 hover:text-zinc-300'
          }`}
        >
          Continuous Stopwatch
        </button>
      </div>

      {/* Main Controls */}
      <div className="flex items-center justify-center gap-2.5 pt-1">
        <button
          onClick={handleReset}
          className="w-12 h-12 rounded-xl bg-[#121217] border border-white/[0.08] flex items-center justify-center text-zinc-400 hover:text-white active:scale-95 transition"
          title="Reset"
        >
          <RotateCcw className="w-4 h-4" />
        </button>

        <button
          onClick={() => {
            if (isRunning) {
              handlePause();
            } else {
              setIsRunning(true);
            }
          }}
          className={`flex-1 max-w-[200px] h-12 rounded-xl font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm transition active:scale-95 ${
            isRunning
              ? 'bg-[#1e1e26] border border-white/[0.2] text-white'
              : 'bg-white hover:bg-zinc-200 text-zinc-950 font-semibold'
          }`}
        >
          {isRunning ? (
            <>
              <Pause className="w-4 h-4 fill-current" />
              <span>Pause Focus</span>
            </>
          ) : (
            <>
              <Play className="w-4 h-4 fill-current" />
              <span>Start Focus</span>
            </>
          )}
        </button>

        {selectedTarget && !selectedTarget.completed && (
          <button
            onClick={async () => {
              if (activeTargetId) {
                await onLogTime(activeTargetId, Math.max(300, (initialMinutes * 60 - timeLeft)));
              }
            }}
            className="w-12 h-12 rounded-xl bg-[#121217] border border-white/[0.08] flex items-center justify-center text-white active:scale-95 transition"
            title="Log Time & Submit Target"
          >
            <Check className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};
