import React, { useState, useEffect } from 'react';
import type { User, NotificationItem } from '../types';
import {
  Flame,
  Calendar as CalendarIcon,
  Plus,
  BookOpen,
  CheckSquare,
  Clock,
  Settings,
  Download,
  Check,
  X,
  Info,
  Shield,
  Share2,
  Lock,
  LogOut,
  Bell,
  Play,
  Users
} from 'lucide-react';

interface HeaderProps {
  currentUser: User | null;
  users: User[];
  currentTab: 'daily' | 'group' | 'syllabus' | 'timer' | 'calendar' | 'admin';
  appTitle?: string;
  appBadge?: string;
  notifications?: NotificationItem[];
  onStartTask?: (id: string) => void;
  onClearNotifications?: () => void;
  onTabChange: (tab: 'daily' | 'group' | 'syllabus' | 'timer' | 'calendar' | 'admin') => void;
  onSelectUser: (user: User) => void;
  onOpenNewUserModal: () => void;
  onOpenManageUsersModal: () => void;
  onOpenAboutModal?: () => void;
  onOpenLoginModal?: (targetUser?: User | null) => void;
  onOpenShareModal?: () => void;
  onLogout?: () => void;
  selectedDate: string;
  onDateChange: (date: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentUser,
  users,
  currentTab,
  appTitle = 'Chaduvuko',
  appBadge = 'BIEAP 12th',
  notifications = [],
  onStartTask,
  onClearNotifications,
  onTabChange,
  onSelectUser,
  onOpenNewUserModal,
  onOpenManageUsersModal,
  onOpenAboutModal,
  onOpenLoginModal,
  onOpenShareModal,
  onLogout,
  selectedDate,
  onDateChange
}) => {
  const [userDrawerOpen, setUserDrawerOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [showInstallGuide, setShowInstallGuide] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstalled, setIsInstalled] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    if (window.matchMedia('(display-mode: standalone)').matches || (window.navigator as any).standalone) {
      setIsInstalled(true);
    }

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    });

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const choiceResult = await deferredPrompt.userChoice;
      if (choiceResult.outcome === 'accepted') {
        setIsInstalled(true);
      }
      setDeferredPrompt(null);
    } else {
      setShowInstallGuide(true);
    }
  };

  const handleSwitchUser = (user: User) => {
    if ('vibrate' in navigator) {
      try { navigator.vibrate(20); } catch (_) {}
    }
    setUserDrawerOpen(false);
    if (onOpenLoginModal && user.id !== currentUser?.id) {
      onOpenLoginModal(user);
    } else {
      onSelectUser(user);
    }
  };

  const isAdmin = currentUser?.role === 'admin' || currentUser?.id === 'u-1';

  // Format date display (e.g. "Today" or "Nov 28")
  const todayStr = new Date().toISOString().split('T')[0];
  const isToday = selectedDate === todayStr;
  const formattedDate = isToday
    ? 'Today'
    : new Date(selectedDate + 'T00:00:00').toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    });

  return (
    <>
      {/* Sleek Minimalist Top Navigation */}
      <header className="border-b border-white/[0.07] bg-[#040405]/90 backdrop-blur-2xl sticky top-0 z-30 transition-all">
        <div className="max-w-5xl mx-auto px-3.5 sm:px-4 h-13 sm:h-14 flex items-center justify-between gap-2.5">
          {/* Brand Logo & Title */}
          <button
            onClick={() => onTabChange('daily')}
            className="flex items-center gap-2 text-left group transition active:opacity-75 focus:outline-none"
            title="Chaduvuko Home"
          >
            <div className="w-7 h-7 rounded-lg bg-[#141418] border border-white/[0.12] flex items-center justify-center text-xs font-bold text-white shadow-sm group-hover:border-white/30 transition">
              C
            </div>
            <div className="flex items-center gap-2">
              <span className="font-semibold text-white tracking-tight text-sm">
                {appTitle}
              </span>
              <span className="hidden sm:inline-block text-[10px] text-zinc-400 bg-[#121216] border border-white/[0.08] px-1.5 py-0.5 rounded font-mono">
                {appBadge}
              </span>
            </div>
          </button>

          {/* Desktop Minimal Segmented Nav */}
          <div className="hidden md:flex items-center bg-[#0d0d10] p-1 rounded-xl border border-white/[0.08]">
            <button
              onClick={() => onTabChange('daily')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                currentTab === 'daily'
                  ? 'bg-zinc-100 text-zinc-950 font-semibold shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <CheckSquare className="w-3.5 h-3.5" />
              <span>Tasks</span>
            </button>

            <button
              onClick={() => onTabChange('timer')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                currentTab === 'timer'
                  ? 'bg-zinc-100 text-zinc-950 font-semibold shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Focus</span>
            </button>

            <button
              onClick={() => onTabChange('group')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                currentTab === 'group'
                  ? 'bg-zinc-100 text-zinc-950 font-semibold shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Circle</span>
            </button>

            <button
              onClick={() => onTabChange('syllabus')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                currentTab === 'syllabus'
                  ? 'bg-zinc-100 text-zinc-950 font-semibold shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Syllabus</span>
            </button>

            <button
              onClick={() => onTabChange('calendar')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                currentTab === 'calendar'
                  ? 'bg-zinc-100 text-zinc-950 font-semibold shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <CalendarIcon className="w-3.5 h-3.5" />
              <span>Calendar</span>
            </button>

            {isAdmin && (
              <button
                onClick={() => onTabChange('admin')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                  currentTab === 'admin'
                    ? 'bg-white text-zinc-950 font-semibold shadow-sm'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Shield className="w-3.5 h-3.5" />
                <span>Admin</span>
              </button>
            )}
          </div>

          {/* Right Section: Date, Notifications & Profile */}
          <div className="flex items-center gap-1.5 shrink-0">
            {/* Exam Countdown Pill (Desktop) */}
            <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#0e0e12] border border-white/[0.08] text-[11px] font-mono text-zinc-300 shrink-0">
              <span>⏱</span>
              <span><strong className="text-white">45d</strong> to Boards</span>
            </div>

            {/* Minimal Date Pill */}
            <label className="flex items-center gap-1 bg-[#0e0e12] hover:bg-[#16161c] border border-white/[0.08] px-2 sm:px-2.5 py-1.5 rounded-xl text-xs text-zinc-300 cursor-pointer transition active:scale-95 shrink-0">
              <CalendarIcon className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
              <span className="font-medium text-[11px] sm:text-xs">{formattedDate}</span>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => onDateChange(e.target.value)}
                className="opacity-0 absolute w-0 h-0 pointer-events-none"
              />
            </label>

            {/* Quick Share Report Icon (Desktop/Tablet) */}
            {onOpenShareModal && (
              <button
                onClick={onOpenShareModal}
                className="hidden sm:flex p-1.5 sm:p-2 rounded-xl bg-[#0e0e12] hover:bg-[#16161c] border border-white/[0.08] text-zinc-400 hover:text-zinc-100 transition active:scale-95 shrink-0"
                title="Share Study Report"
              >
                <Share2 className="w-3.5 h-3.5" />
              </button>
            )}

            {/* Notification Bell with Hourly Alert Dropdown */}
            <div className="relative shrink-0">
              <button
                type="button"
                onClick={() => setIsNotifOpen(!isNotifOpen)}
                className="relative p-1.5 sm:p-2 rounded-xl bg-[#0e0e12] hover:bg-[#16161c] border border-white/[0.08] text-zinc-400 hover:text-zinc-100 transition active:scale-95"
                title="Notifications"
              >
                <Bell className="w-3.5 h-3.5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-white text-black rounded-full text-[9px] font-bold flex items-center justify-center shadow-md animate-pulse">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {/* Notification Dropdown */}
              {isNotifOpen && (
                <div className="absolute right-0 mt-2 w-72 sm:w-88 max-w-[90vw] bg-[#0c0c10] border border-white/[0.1] rounded-2xl shadow-2xl z-50 p-3.5 space-y-3 animate-slide-up backdrop-blur-2xl">
                  <div className="flex items-center justify-between pb-2 border-b border-white/[0.08]">
                    <div className="flex items-center gap-1.5">
                      <Bell className="w-3.5 h-3.5 text-zinc-300" />
                      <span className="text-xs font-semibold text-white">Notifications & Alerts</span>
                      {unreadCount > 0 && (
                        <span className="px-1.5 py-0.5 bg-white text-black rounded text-[9px] font-bold">
                          {unreadCount} new
                        </span>
                      )}
                    </div>
                    {onClearNotifications && notifications.length > 0 && (
                      <button
                        onClick={onClearNotifications}
                        className="text-[10px] text-zinc-400 hover:text-white transition"
                      >
                        Clear All
                      </button>
                    )}
                  </div>

                  <div className="max-h-80 overflow-y-auto space-y-2">
                    {notifications.length === 0 ? (
                      <div className="py-6 text-center text-xs text-zinc-500">
                        No new notifications. You're all caught up!
                      </div>
                    ) : (
                      notifications.map((n) => (
                        <div
                          key={n.id}
                          className={`p-3 rounded-xl border text-xs space-y-1.5 transition ${
                            !n.read
                              ? 'bg-[#141418] border-white/[0.14] text-zinc-200'
                              : 'bg-[#0a0a0d] border-white/[0.06] text-zinc-400'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="font-semibold text-white text-[11px] flex items-center gap-1">
                              {n.type === 'hourly_reminder' ? '⏰ ' : '👥 '}
                              {n.title}
                            </span>
                            <span className="text-[9px] text-zinc-500 shrink-0 font-mono">
                              {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                          <p className="text-[11px] leading-relaxed text-zinc-300">
                            {n.message}
                          </p>
                          {n.taskId && onStartTask && (
                            <button
                              onClick={() => {
                                onStartTask(n.taskId!);
                                setIsNotifOpen(false);
                              }}
                              className="mt-1 px-3 py-1 rounded-lg bg-white hover:bg-zinc-200 text-black font-semibold text-[10px] flex items-center gap-1 active:scale-95 transition"
                            >
                              <Play className="w-2.5 h-2.5 fill-current" />
                              <span>Start Task Now</span>
                            </button>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* User Profile Pill / Button */}
            <button
              onClick={() => setUserDrawerOpen(true)}
              className="flex items-center gap-1 sm:gap-1.5 bg-[#0e0e12] hover:bg-[#16161c] border border-white/[0.08] px-2 sm:px-2.5 py-1.5 rounded-xl text-xs text-zinc-200 transition active:scale-95 shrink-0"
              title="Profile & Settings"
            >
              <span className="text-sm">{currentUser?.avatar || '👤'}</span>
              <span className="hidden sm:inline-block font-medium max-w-[70px] truncate text-white">
                {currentUser?.name || 'User'}
              </span>
              {currentUser?.streak ? (
                <span className="flex items-center text-zinc-300 font-mono text-[10px] ml-0.5 bg-[#181820] px-1.5 py-0.2 rounded border border-white/[0.06]">
                  <Flame className="w-2.5 h-2.5 text-white mr-0.5" />
                  {currentUser.streak}d
                </span>
              ) : null}
            </button>

            {/* Log Out Button (Desktop only, mobile accesses from profile sheet) */}
            {onLogout && (
              <button
                type="button"
                onClick={onLogout}
                className="hidden sm:flex p-1.5 sm:p-2 rounded-xl bg-[#0e0e12] hover:bg-[#16161c] border border-white/[0.08] text-zinc-400 hover:text-zinc-100 transition active:scale-95 shrink-0"
                title="Log Out"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            )}

            {/* Quick About & Settings Icons (Desktop) */}
            {onOpenAboutModal && (
              <button
                onClick={onOpenAboutModal}
                className="hidden sm:flex p-2 rounded-xl bg-[#0e0e12] hover:bg-[#16161c] border border-white/[0.08] text-zinc-400 hover:text-zinc-200 transition"
                title="About Chaduvuko"
              >
                <Info className="w-3.5 h-3.5" />
              </button>
            )}

            <button
              onClick={onOpenManageUsersModal}
              className="hidden sm:flex p-2 rounded-xl bg-[#0e0e12] hover:bg-[#16161c] border border-white/[0.08] text-zinc-400 hover:text-zinc-200 transition"
              title="Manage Users"
            >
              <Settings className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* MINIMAL USER DRAWER / MOBILE BOTTOM SHEET */}
      {userDrawerOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 animate-fade-in">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-md"
            onClick={() => setUserDrawerOpen(false)}
          />

          {/* Modal / Sheet Card */}
          <div className="relative w-full sm:max-w-md bg-[#0c0c10] border-t sm:border border-white/[0.1] rounded-t-3xl sm:rounded-2xl p-5 shadow-2xl z-50 max-h-[85vh] overflow-y-auto space-y-4 pb-8 sm:pb-5 animate-slide-up">
            {/* Drag handle */}
            <div className="w-10 h-1 bg-zinc-700/60 rounded-full mx-auto sm:hidden" />

            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-white">Student Account</h3>
                <p className="text-xs text-zinc-400">Switch profile or adjust settings</p>
              </div>
              <button
                type="button"
                onClick={() => setUserDrawerOpen(false)}
                className="p-1.5 rounded-lg bg-[#16161c] text-zinc-400 hover:text-white transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Students List */}
            <div className="space-y-1.5 pt-1">
              {users.map((u) => {
                const isSelected = currentUser?.id === u.id;
                return (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => handleSwitchUser(u)}
                    className={`w-full p-3 rounded-xl flex items-center justify-between border transition text-left active:scale-[0.99] ${
                      isSelected
                        ? 'bg-[#181820] border-white/[0.2] text-white font-medium'
                        : 'bg-[#0f0f14] border-white/[0.06] text-zinc-300 hover:bg-[#14141a]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-lg p-1.5 rounded-lg bg-[#08080a] border border-white/[0.08]">
                        {u.avatar}
                      </span>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="font-semibold text-xs sm:text-sm text-white">{u.name}</span>
                          {(u.role === 'admin' || u.id === 'u-1') && (
                            <span className="text-[9px] bg-white text-black px-1.5 py-0.2 rounded font-bold flex items-center gap-0.5">
                              Admin
                            </span>
                          )}
                          {isSelected && (
                            <span className="text-[10px] bg-[#24242e] text-zinc-200 px-1.5 py-0.2 rounded font-medium">
                              Active
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] text-zinc-400 font-mono">
                          {u.streak ? `${u.streak} day streak` : 'Ready to study'}
                        </span>
                      </div>
                    </div>
                    {isSelected && <Check className="w-4 h-4 text-white" />}
                  </button>
                );
              })}
            </div>

            {/* Action Buttons */}
            <div className="pt-2 border-t border-white/[0.08] grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => {
                  setUserDrawerOpen(false);
                  onOpenNewUserModal();
                }}
                className="py-2.5 px-3 rounded-xl bg-[#14141a] hover:bg-[#1a1a22] border border-white/[0.08] text-zinc-200 font-medium flex items-center justify-center gap-1.5 transition active:scale-95"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Account</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setUserDrawerOpen(false);
                  onOpenManageUsersModal();
                }}
                className="py-2.5 px-3 rounded-xl bg-[#14141a] hover:bg-[#1a1a22] border border-white/[0.08] text-zinc-200 font-medium flex items-center justify-center gap-1.5 transition active:scale-95"
              >
                <Settings className="w-3.5 h-3.5" />
                <span>Settings</span>
              </button>
            </div>

            {/* Quick Share & Lock Buttons */}
            <div className="grid grid-cols-2 gap-2 text-xs">
              {onOpenShareModal && (
                <button
                  type="button"
                  onClick={() => {
                    setUserDrawerOpen(false);
                    onOpenShareModal();
                  }}
                  className="py-2 px-3 rounded-xl bg-[#14141a] hover:bg-[#1a1a22] border border-white/[0.08] text-zinc-200 font-medium flex items-center justify-center gap-1.5 transition active:scale-95"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Share Report</span>
                </button>
              )}

              {onOpenLoginModal && (
                <button
                  type="button"
                  onClick={() => {
                    setUserDrawerOpen(false);
                    onOpenLoginModal(null);
                  }}
                  className="py-2 px-3 rounded-xl bg-[#14141a] hover:bg-[#1a1a22] border border-white/[0.08] text-zinc-200 font-medium flex items-center justify-center gap-1.5 transition active:scale-95"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>Switch / PIN</span>
                </button>
              )}
            </div>

            {/* About & Info Button */}
            {onOpenAboutModal && (
              <button
                type="button"
                onClick={() => {
                  setUserDrawerOpen(false);
                  onOpenAboutModal();
                }}
                className="w-full py-2.5 px-3 rounded-xl bg-[#14141a] hover:bg-[#1a1a22] border border-white/[0.08] text-zinc-300 text-xs font-medium flex items-center justify-center gap-2 transition"
              >
                <Info className="w-3.5 h-3.5" />
                <span>About Chaduvuko & Syllabus Blueprint</span>
              </button>
            )}

            {/* Log Out Button */}
            {onLogout && (
              <button
                type="button"
                onClick={() => {
                  setUserDrawerOpen(false);
                  onLogout();
                }}
                className="w-full py-2.5 px-3 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.1] text-zinc-200 text-xs font-semibold flex items-center justify-center gap-2 transition active:scale-98"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Log Out of Account</span>
              </button>
            )}

            {/* Install App Link */}
            {!isInstalled && (
              <button
                onClick={() => {
                  setUserDrawerOpen(false);
                  handleInstallClick();
                }}
                className="w-full py-2.5 px-3 rounded-xl bg-[#14141a] hover:bg-[#1a1a22] border border-white/[0.08] text-zinc-300 text-xs font-medium flex items-center justify-center gap-2 transition"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Install App on Phone</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* PWA INSTALL GUIDE */}
      {showInstallGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#0c0c10] border border-white/[0.1] rounded-2xl p-5 max-w-sm w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-[#181820] text-white flex items-center justify-center">
                  <Download className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-semibold text-white text-sm">Install App</h3>
                  <p className="text-[11px] text-zinc-400">Launch directly from home screen</p>
                </div>
              </div>
              <button
                onClick={() => setShowInstallGuide(false)}
                className="text-zinc-500 hover:text-zinc-300 p-1 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-[#070709] p-3.5 rounded-xl border border-white/[0.06] space-y-2.5 text-xs text-zinc-300">
              <p className="font-medium text-white">On Mobile Browser:</p>
              <ol className="list-decimal list-inside space-y-1.5 text-zinc-400 text-[11px]">
                <li>Tap browser menu <strong>(⋮ or Share)</strong>.</li>
                <li>Tap <strong>"Install app"</strong> or <strong>"Add to Home Screen"</strong>.</li>
                <li>Confirm to install.</li>
              </ol>
            </div>

            <button
              onClick={() => setShowInstallGuide(false)}
              className="w-full py-2.5 bg-white hover:bg-zinc-200 text-black rounded-xl text-xs font-semibold shadow-sm active:scale-95 transition"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </>
  );
};
