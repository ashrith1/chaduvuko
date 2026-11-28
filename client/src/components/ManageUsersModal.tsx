import React, { useState } from 'react';
import type { User } from '../types';
import { X, Users, Trash2, Edit2, Check, UserPlus } from 'lucide-react';

interface ManageUsersModalProps {
  isOpen: boolean;
  onClose: () => void;
  users: User[];
  currentUser: User | null;
  onUpdateUser: (id: string, payload: Partial<User>) => Promise<void>;
  onDeleteUser: (id: string) => Promise<void>;
  onOpenAddUserModal: () => void;
}

const AVATAR_PRESETS = ['🚀', '⚡', '📚', '🎯', '🔥', '🧠', '🌟', '🏆', '💎', '💡', '🦁', '🦅'];

export const ManageUsersModal: React.FC<ManageUsersModalProps> = ({
  isOpen,
  onClose,
  users,
  currentUser,
  onUpdateUser,
  onDeleteUser,
  onOpenAddUserModal
}) => {
  if (!isOpen) return null;

  // Editing user state
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editAvatar, setEditAvatar] = useState('🚀');
  const [editTargetScore, setEditTargetScore] = useState('95%+');

  const startEditUser = (user: User) => {
    setEditingUserId(user.id);
    setEditName(user.name);
    setEditAvatar(user.avatar || '🚀');
    setEditTargetScore(user.targetScore || '95%+');
  };

  const handleSaveUser = async (id: string) => {
    if (!editName.trim()) return;
    try {
      await onUpdateUser(id, {
        name: editName.trim(),
        avatar: editAvatar,
        targetScore: editTargetScore
      });
      setEditingUserId(null);
    } catch (e: any) {
      alert(e.message || 'Error updating user');
    }
  };

  const handleDelete = async (user: User) => {
    if (users.length <= 1) {
      alert('You cannot delete the only remaining member.');
      return;
    }
    if (confirm(`Remove "${user.name}" from the study group?`)) {
      try {
        await onDeleteUser(user.id);
      } catch (e: any) {
        alert(e.message || 'Error deleting user');
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-zinc-900 border-t sm:border border-zinc-800 rounded-t-3xl sm:rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-zinc-800 flex items-center justify-between bg-zinc-950/70">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-zinc-800 border border-zinc-700/60 flex items-center justify-center text-zinc-200">
              <Users className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-semibold text-zinc-100">
                Study Group Members ({users.length})
              </h3>
              <p className="text-xs text-zinc-400">
                Manage members in your active study circle
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-zinc-400 hover:text-zinc-100 p-1.5 rounded-lg hover:bg-zinc-800 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 overflow-y-auto flex-1 space-y-3.5">
          <div className="flex items-center justify-between">
            <span className="text-xs text-zinc-400">Active Members:</span>
            <button
              onClick={() => {
                onClose();
                onOpenAddUserModal();
              }}
              className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-zinc-100 hover:bg-white text-zinc-900 text-xs font-semibold shadow-sm active:scale-95 transition"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Add Member</span>
            </button>
          </div>

          {/* List of Users */}
          <div className="space-y-2">
            {users.map((u) => {
              const isEditing = editingUserId === u.id;
              const isCurrent = currentUser?.id === u.id;

              return (
                <div
                  key={u.id}
                  className="p-3 bg-zinc-950/60 border border-zinc-800/80 rounded-xl flex flex-col gap-2 transition"
                >
                  {isEditing ? (
                    <div className="space-y-2.5 p-1">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl p-1 bg-zinc-900 rounded-lg">{editAvatar}</span>
                        <input
                          type="text"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          placeholder="Name"
                          className="flex-1 bg-zinc-900 border border-zinc-700 rounded-lg px-2.5 py-1 text-xs text-zinc-100 font-semibold focus:outline-none focus:border-zinc-500"
                          autoFocus
                        />
                      </div>

                      <div>
                        <div className="text-[10px] text-zinc-400 mb-1">Pick Avatar:</div>
                        <div className="flex flex-wrap gap-1">
                          {AVATAR_PRESETS.map((emoji) => (
                            <button
                              type="button"
                              key={emoji}
                              onClick={() => setEditAvatar(emoji)}
                              className={`p-1.5 rounded-lg border text-sm transition ${
                                editAvatar === emoji
                                  ? 'bg-zinc-800 border-zinc-500'
                                  : 'bg-zinc-900 border-zinc-800'
                              }`}
                            >
                              {emoji}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <select
                          value={editTargetScore}
                          onChange={(e) => setEditTargetScore(e.target.value)}
                          className="bg-zinc-900 border border-zinc-800 rounded-lg px-2 py-1 text-xs text-zinc-300 focus:outline-none"
                        >
                          <option value="98%+">98%+</option>
                          <option value="95%+">95%+</option>
                          <option value="90%+">90%+</option>
                          <option value="85%+">85%+</option>
                        </select>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setEditingUserId(null)}
                            className="px-2.5 py-1 text-xs text-zinc-400 hover:text-zinc-200"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSaveUser(u.id)}
                            className="px-3 py-1 bg-zinc-100 text-zinc-900 rounded-lg text-xs font-semibold flex items-center gap-1"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Save</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="text-2xl p-1 bg-zinc-900 rounded-lg border border-zinc-800 shrink-0">
                          {u.avatar || '🚀'}
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-semibold text-zinc-100 truncate">
                              {u.name}
                            </span>
                            {isCurrent && (
                              <span className="text-[10px] bg-zinc-800 text-zinc-300 px-1.5 py-0.2 rounded border border-zinc-700">
                                You
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2 text-[10px] text-zinc-400 mt-0.5">
                            <span>Target: <strong className="text-zinc-200">{u.targetScore || '95%+'}</strong></span>
                            <span>•</span>
                            <span className="truncate max-w-[120px]">{u.status || 'Ready'}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => startEditUser(u)}
                          className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-200 hover:bg-zinc-850 transition"
                          title="Edit member"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>

                        {users.length > 1 && (
                          <button
                            onClick={() => handleDelete(u)}
                            className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-400 hover:bg-zinc-850 transition"
                            title="Remove member"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
