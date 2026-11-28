import React, { useState } from 'react';
import type { GroupOverview, User } from '../types';
import {
  Flame,
  Trophy,
  Users,
  Copy,
  Check,
  UserPlus,
  LogOut,
  Sparkles,
  Link as LinkIcon,
  Clock,
  ChevronRight,
  ShieldCheck,
  Target as TargetIcon
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface GroupHubProps {
  currentUser: User | null;
  overview: GroupOverview | null;
  onOpenNewUserModal: () => void;
  onUpdateStatus: (status: string) => void;
  onSelectUser?: (user: User) => void;
  onCreateGroup?: (name: string) => Promise<void>;
  onJoinGroup?: (code: string) => Promise<void>;
  onLeaveGroup?: () => Promise<void>;
}

export const GroupHub: React.FC<GroupHubProps> = ({
  currentUser,
  overview,
  onOpenNewUserModal,
  onUpdateStatus,
  onCreateGroup,
  onJoinGroup,
  onLeaveGroup
}) => {
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // Group creation / join states
  const [groupNameInput, setGroupNameInput] = useState('');
  const [inviteCodeInput, setInviteCodeInput] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [isJoining, setIsJoining] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Status edit state
  const [statusInput, setStatusInput] = useState('');
  const [isEditingStatus, setIsEditingStatus] = useState(false);

  const inGroup = Boolean(overview?.inGroup && overview?.group);
  const group = overview?.group;
  const members = overview?.members || [];

  const handleCopyCode = () => {
    if (!group?.inviteCode) return;
    navigator.clipboard.writeText(group.inviteCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleCopyLink = () => {
    if (!group?.inviteCode) return;
    const link = `${window.location.origin}${window.location.pathname}#join=${group.inviteCode}`;
    navigator.clipboard.writeText(link);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupNameInput.trim()) return;
    setIsCreating(true);
    setErrorMsg(null);
    try {
      if (onCreateGroup) {
        await onCreateGroup(groupNameInput.trim());
        setGroupNameInput('');
        confetti({ particleCount: 60, spread: 80, origin: { y: 0.6 } });
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to create group');
    } finally {
      setIsCreating(false);
    }
  };

  const handleJoinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteCodeInput.trim()) return;
    setIsJoining(true);
    setErrorMsg(null);
    try {
      if (onJoinGroup) {
        await onJoinGroup(inviteCodeInput.trim());
        setInviteCodeInput('');
        confetti({ particleCount: 70, spread: 90, origin: { y: 0.6 } });
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to join group. Please check the invite code.');
    } finally {
      setIsJoining(false);
    }
  };

  const handleStatusSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (statusInput.trim()) {
      onUpdateStatus(statusInput.trim());
      setIsEditingStatus(false);
      setStatusInput('');
    }
  };

  // =========================================================
  // 1. SOLO STUDY MODE (User is studying alone)
  // =========================================================
  if (!inGroup) {
    return (
      <div className="space-y-6 max-w-4xl mx-auto">
        {/* Solo Study Privacy Banner */}
        <div className="glass-panel border-white/10 rounded-3xl p-6 sm:p-7 relative overflow-hidden shadow-2xl space-y-4">
          <div className="absolute -top-16 -right-16 w-44 h-44 bg-violet-600/15 rounded-full blur-3xl pointer-events-none" />

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-zinc-800/90 border border-white/10 flex items-center justify-center text-2xl shadow-inner">
                {currentUser?.avatar || '🚀'}
              </div>
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[11px] font-semibold text-emerald-300 mb-1">
                  <ShieldCheck className="w-3 h-3" />
                  <span>Solo Study Mode</span>
                </div>
                <h2 className="text-lg sm:text-xl font-bold text-white">
                  Welcome, {currentUser?.name || 'Student'}!
                </h2>
                <p className="text-xs text-zinc-400">
                  Your daily targets and board exam syllabus progress are completely private.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <div className="px-3.5 py-2 rounded-xl bg-zinc-950/70 border border-white/10 text-center flex-1 sm:flex-none">
                <div className="text-[10px] text-zinc-400 font-medium">Daily Streak</div>
                <div className="text-sm font-bold text-amber-400 flex items-center justify-center gap-1">
                  <Flame className="w-3.5 h-3.5 fill-current" />
                  <span>{currentUser?.streak || 1} Days</span>
                </div>
              </div>

              <div className="px-3.5 py-2 rounded-xl bg-zinc-950/70 border border-white/10 text-center flex-1 sm:flex-none">
                <div className="text-[10px] text-zinc-400 font-medium">Target Score</div>
                <div className="text-sm font-bold text-violet-300">
                  {currentUser?.targetScore || '95%+'}
                </div>
              </div>
            </div>
          </div>
        </div>

        {errorMsg && (
          <div className="p-3.5 rounded-2xl bg-rose-950/40 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2 animate-shake">
            <span>{errorMsg}</span>
          </div>
        )}

        {/* 2 Study Group Options: Create or Join */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Card A: Create Group */}
          <div className="glass-panel border-white/10 rounded-3xl p-5 sm:p-6 space-y-4 hover:border-violet-500/30 transition shadow-xl flex flex-col justify-between">
            <div className="space-y-2">
              <div className="w-9 h-9 rounded-xl bg-violet-500/15 border border-violet-500/30 flex items-center justify-center text-violet-400">
                <Users className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white">Create a Study Group</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Start a private study circle with your friends. You'll get an invite code and link to share with your classmates.
              </p>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-3 pt-2">
              <div>
                <label className="text-xs font-semibold text-zinc-300 block mb-1">Group Name:</label>
                <input
                  type="text"
                  value={groupNameInput}
                  onChange={(e) => setGroupNameInput(e.target.value)}
                  placeholder="e.g. Maths 2B Blitz / IPE Toppers"
                  required
                  className="w-full bg-zinc-950/80 border border-white/10 hover:border-white/20 focus:border-violet-400 rounded-xl px-3.5 py-2 text-xs text-zinc-100 placeholder-zinc-500 outline-none transition"
                />
              </div>

              <button
                type="submit"
                disabled={isCreating || !groupNameInput.trim()}
                className="w-full py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white text-xs font-bold transition shadow-lg shadow-violet-600/20 active-press flex items-center justify-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{isCreating ? 'Creating Group...' : 'Create Study Group'}</span>
              </button>
            </form>
          </div>

          {/* Card B: Join with Code */}
          <div className="glass-panel border-white/10 rounded-3xl p-5 sm:p-6 space-y-4 hover:border-sky-500/30 transition shadow-xl flex flex-col justify-between">
            <div className="space-y-2">
              <div className="w-9 h-9 rounded-xl bg-sky-500/15 border border-sky-500/30 flex items-center justify-center text-sky-400">
                <LinkIcon className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white">Join with Invite Code</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Have an invite code or link from a friend? Enter it below to join their study group and study together.
              </p>
            </div>

            <form onSubmit={handleJoinSubmit} className="space-y-3 pt-2">
              <div>
                <label className="text-xs font-semibold text-zinc-300 block mb-1">Invite Code:</label>
                <input
                  type="text"
                  value={inviteCodeInput}
                  onChange={(e) => setInviteCodeInput(e.target.value)}
                  placeholder="e.g. GRP-7X2A"
                  required
                  className="w-full bg-zinc-950/80 border border-white/10 hover:border-white/20 focus:border-sky-400 rounded-xl px-3.5 py-2 text-xs text-zinc-100 placeholder-zinc-500 uppercase tracking-wider font-mono outline-none transition"
                />
              </div>

              <button
                type="submit"
                disabled={isJoining || !inviteCodeInput.trim()}
                className="w-full py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white text-xs font-bold transition shadow-lg shadow-sky-600/20 active-press flex items-center justify-center gap-1.5"
              >
                <ChevronRight className="w-4 h-4" />
                <span>{isJoining ? 'Joining Group...' : 'Join Study Group'}</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================
  // 2. ACTIVE STUDY GROUP VIEW (Private to Group Members)
  // =========================================================
  return (
    <div className="space-y-5 max-w-5xl mx-auto">
      {/* Group Header Card */}
      <div className="glass-panel border-white/10 rounded-3xl p-5 sm:p-6 shadow-2xl relative overflow-hidden space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xl">👥</span>
              <h2 className="text-lg sm:text-xl font-bold text-white">
                {group?.name || 'Study Circle'}
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-violet-500/15 border border-violet-500/30 text-violet-300 text-[11px] font-semibold">
                {members.length} Members
              </span>
            </div>
            <p className="text-xs text-zinc-400">
              Only members of this private group can view shared tasks and study progress.
            </p>
          </div>

          {/* Action Buttons: Copy Invite Code / Link & Leave Group */}
          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <button
              onClick={handleCopyCode}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-900 border border-white/10 hover:border-white/20 text-xs font-semibold text-zinc-200 transition active-press"
              title="Copy 6-character Invite Code"
            >
              {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-violet-400" />}
              <span>{copiedCode ? 'Code Copied!' : `Code: ${group?.inviteCode}`}</span>
            </button>

            <button
              onClick={handleCopyLink}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-violet-600/20 hover:bg-violet-600/30 text-violet-300 border border-violet-500/30 text-xs font-semibold transition active-press"
              title="Copy Shareable Invite Link"
            >
              {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <LinkIcon className="w-3.5 h-3.5" />}
              <span>{copiedLink ? 'Link Copied!' : 'Invite Link'}</span>
            </button>

            {onLeaveGroup && (
              <button
                onClick={() => {
                  if (confirm(`Leave "${group?.name}" and return to Solo Study mode?`)) {
                    onLeaveGroup();
                  }
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/20 text-xs font-semibold transition active-press"
                title="Leave this study group"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Leave</span>
              </button>
            )}
          </div>
        </div>

        {/* Live Study Status Updater */}
        <div className="pt-2 border-t border-white/5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-zinc-300">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Your Live Status:</span>
            <strong className="text-white font-semibold">{currentUser?.status || 'Ready to study'}</strong>
          </div>

          {isEditingStatus ? (
            <form onSubmit={handleStatusSubmit} className="flex items-center gap-1.5 w-full sm:w-auto">
              <input
                type="text"
                value={statusInput}
                onChange={(e) => setStatusInput(e.target.value)}
                placeholder="What are you studying right now?"
                className="flex-1 sm:w-64 bg-zinc-950 border border-white/10 rounded-xl px-3 py-1 text-xs text-white outline-none focus:border-violet-400"
                autoFocus
              />
              <button
                type="submit"
                className="px-3 py-1 bg-violet-600 text-white rounded-xl text-xs font-semibold"
              >
                Save
              </button>
              <button
                type="button"
                onClick={() => setIsEditingStatus(false)}
                className="px-2 py-1 text-zinc-400 hover:text-zinc-200 text-xs"
              >
                Cancel
              </button>
            </form>
          ) : (
            <button
              onClick={() => {
                setStatusInput(currentUser?.status || '');
                setIsEditingStatus(true);
              }}
              className="text-violet-400 hover:text-violet-300 text-xs font-semibold underline underline-offset-2"
            >
              Update Live Status
            </button>
          )}
        </div>
      </div>

      {/* Group Members List with Live Status Badges */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-sm font-bold text-zinc-200 flex items-center gap-2">
            <Trophy className="w-4 h-4 text-amber-400" />
            <span>Group Members & Live Activity ({members.length})</span>
          </h3>
          <span className="text-[11px] text-zinc-400">Live Status Visible to Group</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {members.map((member) => {
            const isMe = member.id === currentUser?.id;
            const isStudying = member.status && member.status.toLowerCase().includes('studying');

            return (
              <div
                key={member.id}
                className={`glass-panel border rounded-2xl p-4 transition shadow-lg space-y-3 ${
                  isMe
                    ? 'border-violet-500/30 bg-violet-950/10'
                    : 'border-white/10 hover:border-white/20 bg-zinc-900/60'
                }`}
              >
                {/* Member Identity & Status */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-2xl p-1 bg-zinc-800/80 rounded-xl border border-white/10 shrink-0">
                      {member.avatar || '🚀'}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-bold text-white truncate">
                          {member.name}
                        </span>
                        {isMe && (
                          <span className="text-[10px] bg-violet-500/20 text-violet-300 border border-violet-500/30 px-1.5 py-0.2 rounded font-semibold">
                            You
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-[11px] text-zinc-400 mt-0.5">
                        <span>Target: <strong className="text-zinc-200">{member.targetScore || '95%+'}</strong></span>
                        <span>•</span>
                        <span>Streak: <strong className="text-amber-400">{member.streak || 1}d</strong></span>
                      </div>
                    </div>
                  </div>

                  {/* Study Time Badge */}
                  <div className="text-right shrink-0">
                    <div className="text-xs font-bold text-zinc-200 flex items-center gap-1 justify-end">
                      <Clock className="w-3 h-3 text-zinc-400" />
                      <span>{member.todayStudyMinutes}m</span>
                    </div>
                    <span className="text-[10px] text-zinc-500">Studied Today</span>
                  </div>
                </div>

                {/* Live Activity Status Pill */}
                <div className="p-2.5 rounded-xl bg-zinc-950/70 border border-white/5 flex items-center gap-2 text-xs">
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 ${
                      isStudying
                        ? 'bg-emerald-400 animate-ping'
                        : member.targetsToday.completed > 0
                        ? 'bg-amber-400'
                        : 'bg-zinc-600'
                    }`}
                  />
                  <span className="text-zinc-400 truncate">
                    Status: <strong className="text-zinc-100 font-semibold">{member.status || 'Ready to study'}</strong>
                  </span>
                </div>

                {/* Daily Progress */}
                <div className="space-y-1.5 pt-1">
                  <div className="flex items-center justify-between text-xs text-zinc-300">
                    <span className="flex items-center gap-1 text-[11px] text-zinc-400">
                      <TargetIcon className="w-3 h-3 text-violet-400" />
                      <span>Goals Today:</span>
                    </span>
                    <span className="font-semibold text-white">
                      {member.targetsToday.completed} / {member.targetsToday.total} ({member.dailyCompletionRate}%)
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-violet-500 rounded-full transition-all duration-300"
                      style={{ width: `${member.dailyCompletionRate}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
