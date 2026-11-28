import React, { useState } from 'react';
import type { GroupOverview, User } from '../types';
import {
  Flame,
  Users,
  Copy,
  Check,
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
  onJoinSession?: (subject: string, taskTitle: string) => void;
}

export const GroupHub: React.FC<GroupHubProps> = ({
  currentUser,
  overview,
  onUpdateStatus,
  onCreateGroup,
  onJoinGroup,
  onLeaveGroup,
  onJoinSession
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
        confetti({ particleCount: 50, spread: 70, origin: { y: 0.6 } });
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
        confetti({ particleCount: 50, spread: 70, origin: { y: 0.6 } });
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to join group. Please check invite code.');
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
  // 1. SOLO STUDY MODE
  // =========================================================
  if (!inGroup) {
    return (
      <div className="space-y-4 sm:space-y-6 max-w-4xl mx-auto pb-14 sm:pb-6">
        {/* Solo Study Privacy Card */}
        <div className="mono-card rounded-2xl sm:rounded-3xl p-5 sm:p-6 space-y-4 shadow-sm">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-[#14141a] border border-white/[0.08] flex items-center justify-center text-xl shadow-inner">
                {currentUser?.avatar || '🚀'}
              </div>
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#181820] border border-white/[0.08] text-[10px] font-mono text-zinc-300 mb-1">
                  <ShieldCheck className="w-3 h-3 text-white" />
                  <span>Solo Study Mode</span>
                </div>
                <h2 className="text-base sm:text-lg font-semibold text-white tracking-tight">
                  Welcome, {currentUser?.name || 'Student'}
                </h2>
                <p className="text-xs text-zinc-400">
                  Your goals and syllabus progress are completely private.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <div className="px-3.5 py-2 rounded-xl bg-[#101014] border border-white/[0.06] text-center flex-1 sm:flex-none">
                <div className="text-[10px] text-zinc-500 font-mono uppercase">Streak</div>
                <div className="text-sm font-semibold text-white flex items-center justify-center gap-1 font-mono">
                  <Flame className="w-3 h-3" />
                  <span>{currentUser?.streak || 1}d</span>
                </div>
              </div>

              <div className="px-3.5 py-2 rounded-xl bg-[#101014] border border-white/[0.06] text-center flex-1 sm:flex-none">
                <div className="text-[10px] text-zinc-500 font-mono uppercase">Target</div>
                <div className="text-sm font-semibold text-white font-mono">
                  {currentUser?.targetScore || '95%+'}
                </div>
              </div>
            </div>
          </div>
        </div>

        {errorMsg && (
          <div className="p-3.5 rounded-2xl bg-white/[0.04] border border-white/[0.14] text-zinc-200 text-xs flex items-center gap-2">
            <span>{errorMsg}</span>
          </div>
        )}

        {/* 2 Study Group Options: Create or Join */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4">
          {/* Card A: Create Group */}
          <div className="mono-card rounded-2xl sm:rounded-3xl p-5 space-y-4 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="w-8 h-8 rounded-xl bg-[#181822] border border-white/[0.08] flex items-center justify-center text-white">
                <Users className="w-4 h-4" />
              </div>
              <h3 className="text-sm sm:text-base font-semibold text-white">Create a Study Group</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Create a private circle for your study partners. You'll get an invite code and link to share.
              </p>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-3 pt-1">
              <div>
                <label className="text-xs font-medium text-zinc-300 block mb-1">Group Name</label>
                <input
                  type="text"
                  value={groupNameInput}
                  onChange={(e) => setGroupNameInput(e.target.value)}
                  placeholder="e.g. Maths 2B / Physics Blitz"
                  required
                  className="w-full bg-[#0a0a0d] border border-white/[0.08] focus:border-white/30 rounded-xl px-3.5 py-2 text-xs text-white placeholder-zinc-600 outline-none transition"
                />
              </div>

              <button
                type="submit"
                disabled={isCreating || !groupNameInput.trim()}
                className="w-full py-2.5 rounded-xl bg-white hover:bg-zinc-200 disabled:opacity-40 text-black text-xs font-semibold transition active-press flex items-center justify-center gap-1.5 shadow-sm"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{isCreating ? 'Creating...' : 'Create Study Group'}</span>
              </button>
            </form>
          </div>

          {/* Card B: Join with Code */}
          <div className="mono-card rounded-2xl sm:rounded-3xl p-5 space-y-4 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="w-8 h-8 rounded-xl bg-[#181822] border border-white/[0.08] flex items-center justify-center text-white">
                <LinkIcon className="w-4 h-4" />
              </div>
              <h3 className="text-sm sm:text-base font-semibold text-white">Join with Invite Code</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Received an invite code or link from a friend? Enter the code below to join their study circle.
              </p>
            </div>

            <form onSubmit={handleJoinSubmit} className="space-y-3 pt-1">
              <div>
                <label className="text-xs font-medium text-zinc-300 block mb-1">Invite Code</label>
                <input
                  type="text"
                  value={inviteCodeInput}
                  onChange={(e) => setInviteCodeInput(e.target.value)}
                  placeholder="e.g. GRP-7X2A"
                  required
                  className="w-full bg-[#0a0a0d] border border-white/[0.08] focus:border-white/30 rounded-xl px-3.5 py-2 text-xs text-white placeholder-zinc-600 uppercase tracking-widest font-mono outline-none transition"
                />
              </div>

              <button
                type="submit"
                disabled={isJoining || !inviteCodeInput.trim()}
                className="w-full py-2.5 rounded-xl bg-[#181822] hover:bg-[#22222e] border border-white/[0.1] disabled:opacity-40 text-white text-xs font-semibold transition active-press flex items-center justify-center gap-1.5"
              >
                <ChevronRight className="w-4 h-4" />
                <span>{isJoining ? 'Joining...' : 'Join Study Group'}</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================
  // 2. ACTIVE STUDY GROUP VIEW
  // =========================================================
  return (
    <div className="space-y-4 sm:space-y-5 max-w-5xl mx-auto pb-14 sm:pb-6">
      {/* Group Header Card */}
      <div className="mono-card rounded-2xl sm:rounded-3xl p-5 space-y-4 shadow-sm">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-lg">👥</span>
              <h2 className="text-base sm:text-lg font-semibold text-white">
                {group?.name || 'Study Circle'}
              </h2>
              <span className="px-2 py-0.5 rounded-full bg-[#181822] border border-white/[0.08] text-zinc-300 font-mono text-[10px]">
                {members.length} Members
              </span>
            </div>
            <p className="text-xs text-zinc-400">
              Only members of this group can view shared tasks and study progress.
            </p>
          </div>

          {/* Action Buttons: Copy Invite Code / Link & Leave Group */}
          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <button
              onClick={handleCopyCode}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-zinc-200 text-black text-xs font-semibold transition active-press shadow-sm"
              title="Copy 6-character Invite Code"
            >
              {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedCode ? 'Code Copied' : `Code: ${group?.inviteCode}`}</span>
            </button>

            <button
              onClick={handleCopyLink}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#181822] hover:bg-[#20202c] text-white border border-white/[0.08] text-xs font-medium transition active-press"
              title="Copy Shareable Invite Link"
            >
              {copiedLink ? <Check className="w-3.5 h-3.5" /> : <LinkIcon className="w-3.5 h-3.5" />}
              <span>{copiedLink ? 'Link Copied' : 'Invite Link'}</span>
            </button>

            {onLeaveGroup && (
              <button
                onClick={() => {
                  if (confirm(`Leave "${group?.name}" and return to Solo Study mode?`)) {
                    onLeaveGroup();
                  }
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-zinc-400 hover:text-white border border-white/[0.06] text-xs font-medium transition active-press"
                title="Leave this study group"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Leave</span>
              </button>
            )}
          </div>
        </div>

        {/* Live Study Status Updater & Group Circle Streak */}
        <div className="pt-2 border-t border-white/[0.06] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-zinc-300">
            <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
            <span className="text-zinc-400">Live Status:</span>
            <strong className="text-white font-medium">{currentUser?.status || 'Ready to study'}</strong>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#14141a] border border-white/[0.08] text-[11px] font-mono text-zinc-300">
              <ShieldCheck className="w-3.5 h-3.5 text-white" />
              <span>Circle Streak: <strong>{overview?.groupCircleStreak || 1}d</strong></span>
            </div>

            {isEditingStatus ? (
              <form onSubmit={handleStatusSubmit} className="flex items-center gap-1.5 w-full sm:w-auto">
                <input
                  type="text"
                  value={statusInput}
                  onChange={(e) => setStatusInput(e.target.value)}
                  placeholder="What are you studying right now?"
                  className="flex-1 sm:w-64 bg-[#0a0a0d] border border-white/[0.1] rounded-xl px-3 py-1 text-xs text-white outline-none focus:border-white/30"
                  autoFocus
                />
                <button
                  type="submit"
                  className="px-3 py-1 bg-white text-black rounded-xl text-xs font-semibold active:scale-95 transition"
                >
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => setIsEditingStatus(false)}
                  className="px-2 py-1 text-zinc-400 hover:text-white text-xs"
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
                className="text-zinc-300 hover:text-white text-xs font-medium underline underline-offset-4"
              >
                Update Status
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Live Study Room Presence Banner */}
      {members.some((m) => m.id !== currentUser?.id && m.status && m.status.toLowerCase().includes('studying')) && (
        <div className="mono-card rounded-2xl p-4 border-white/[0.16] bg-[#121217] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 animate-fade-in shadow-md">
          <div className="flex items-center gap-3">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-white"></span>
            </span>
            <div>
              <div className="text-xs font-semibold text-white flex items-center gap-1.5">
                <span>Group Study Session Active</span>
              </div>
              <p className="text-[11px] text-zinc-400 font-mono mt-0.5">
                {members.find((m) => m.id !== currentUser?.id && m.status?.toLowerCase().includes('studying'))?.name}: {members.find((m) => m.id !== currentUser?.id && m.status?.toLowerCase().includes('studying'))?.status}
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              const active = members.find((m) => m.id !== currentUser?.id && m.status?.toLowerCase().includes('studying'));
              if (active && onJoinSession) {
                const raw = active.status;
                const sub = raw.includes('Maths') ? 'Maths' : raw.includes('Physics') ? 'Physics' : 'Chemistry';
                onJoinSession(sub, raw);
              }
            }}
            className="w-full sm:w-auto px-4 py-2 rounded-xl bg-white text-zinc-950 hover:bg-zinc-200 text-xs font-semibold transition active-press shadow-sm flex items-center justify-center gap-1.5"
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Study Together Now</span>
          </button>
        </div>
      )}

      {/* Group Members List with Live Activity */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-xs sm:text-sm font-semibold text-white flex items-center gap-2">
            <span>Group Members ({members.length})</span>
          </h3>
          <span className="text-[11px] text-zinc-500 font-mono">Live Activity</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {members.map((member) => {
            const isMe = member.id === currentUser?.id;
            const isStudying = member.status && member.status.toLowerCase().includes('studying');

            return (
              <div
                key={member.id}
                className={`mono-card rounded-2xl p-4 transition space-y-3 ${
                  isMe
                    ? 'border-white/[0.18] bg-[#121217]'
                    : 'border-white/[0.08] bg-[#0d0d11] hover:border-white/[0.14]'
                }`}
              >
                {/* Member Identity & Status */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-xl p-1.5 bg-[#181820] rounded-xl border border-white/[0.08] shrink-0">
                      {member.avatar || '🚀'}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs sm:text-sm font-semibold text-white truncate">
                          {member.name}
                        </span>
                        {isMe && (
                          <span className="text-[9px] bg-white text-black px-1.5 py-0.2 rounded font-bold font-mono">
                            YOU
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-[11px] text-zinc-400 mt-0.5 font-mono">
                        <span>Target: {member.targetScore || '95%+'}</span>
                        <span>•</span>
                        <span>Streak: {member.streak || 1}d</span>
                      </div>
                    </div>
                  </div>

                  {/* Study Time Badge */}
                  <div className="text-right shrink-0">
                    <div className="text-xs font-semibold text-white flex items-center gap-1 justify-end font-mono">
                      <Clock className="w-3 h-3 text-zinc-400" />
                      <span>{member.todayStudyMinutes}m</span>
                    </div>
                    <span className="text-[10px] text-zinc-500">Studied Today</span>
                  </div>
                </div>

                {/* Live Activity Status Pill */}
                <div className="p-2.5 rounded-xl bg-[#09090c] border border-white/[0.06] flex items-center gap-2 text-xs">
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 ${
                      isStudying
                        ? 'bg-white animate-ping'
                        : member.targetsToday.completed > 0
                        ? 'bg-zinc-300'
                        : 'bg-zinc-600'
                    }`}
                  />
                  <span className="text-zinc-400 truncate">
                    Status: <strong className="text-white font-medium">{member.status || 'Ready to study'}</strong>
                  </span>
                </div>

                {/* Daily Progress */}
                <div className="space-y-1.5 pt-1">
                  <div className="flex items-center justify-between text-xs text-zinc-300 font-mono">
                    <span className="flex items-center gap-1 text-[11px] text-zinc-400">
                      <TargetIcon className="w-3 h-3 text-zinc-400" />
                      <span>Goals:</span>
                    </span>
                    <span className="text-white font-medium">
                      {member.targetsToday.completed} / {member.targetsToday.total} ({member.dailyCompletionRate}%)
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-[#181820] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-white rounded-full transition-all duration-300"
                      style={{ width: `${member.dailyCompletionRate}%` }}
                    />
                  </div>
                </div>

                {/* Accountability Nudge Button */}
                {!isMe && (
                  <div className="pt-1 flex items-center justify-end">
                    <button
                      onClick={() => {
                        const text = encodeURIComponent(`Hey ${member.name}! I'm studying our Class 12 board targets on Chaduvuko. Let's finish today's goals together! 🎯`);
                        window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank');
                      }}
                      className="px-2.5 py-1 rounded-lg bg-[#14141a] hover:bg-[#1a1a22] border border-white/[0.08] text-[10px] text-zinc-300 hover:text-white transition flex items-center gap-1 font-mono active:scale-95"
                      title="Send a friendly study nudge via WhatsApp"
                    >
                      <span>💬 Nudge to Study</span>
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
