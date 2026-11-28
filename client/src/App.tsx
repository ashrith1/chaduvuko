import React, { useState, useEffect, useCallback } from 'react';
import { api } from './services/api';
import type { SubjectType, SyllabusData, Target, User, GroupOverview, ChapterStatus, Chapter, NotificationItem } from './types';
import { Header } from './components/Header';
import { DailyTargets } from './components/DailyTargets';
import { GroupHub } from './components/GroupHub';
import { SyllabusView } from './components/SyllabusView';
import { StudyTimer } from './components/StudyTimer';
import { TargetModal } from './components/TargetModal';
import { UserModal } from './components/UserModal';
import { SyllabusEditorModal } from './components/SyllabusEditorModal';
import { ManageUsersModal } from './components/ManageUsersModal';
import { AboutModal } from './components/AboutModal';
import { CalendarView } from './components/CalendarView';
import { AdminMonitorView } from './components/AdminMonitorView';
import { LoginModal } from './components/LoginModal';
import { ShareReportModal } from './components/ShareReportModal';
import { LoginPage } from './components/LoginPage';
import { BottomNav } from './components/BottomNav';
import { ScoreSimulatorModal } from './components/ScoreSimulatorModal';
import { FlashcardsModal } from './components/FlashcardsModal';
import { PYQTrackerModal } from './components/PYQTrackerModal';

export const App: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return localStorage.getItem('chaduvuko_session_authenticated') === 'true';
  });
  const [currentTab, setCurrentTab] = useState<'daily' | 'group' | 'syllabus' | 'timer' | 'calendar' | 'admin'>(() => {
    const hash = window.location.hash.replace('#', '');
    if (['daily', 'group', 'syllabus', 'timer', 'calendar', 'admin'].includes(hash)) {
      return hash as any;
    }
    return 'daily';
  });

  const handleTabChange = (tab: 'daily' | 'group' | 'syllabus' | 'timer' | 'calendar' | 'admin') => {
    if (tab === 'admin' && currentUser?.role !== 'admin' && currentUser?.id !== 'u-1') {
      alert('Access Restricted: Supervisor / Admin privileges required.');
      return;
    }
    setCurrentTab(tab);
    window.location.hash = tab;
  };

  useEffect(() => {
    const handleHash = () => {
      const hash = window.location.hash.replace('#', '');
      if (['daily', 'group', 'syllabus', 'timer', 'calendar', 'admin'].includes(hash)) {
        setCurrentTab(hash as any);
      }
    };
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, []);
  const [selectedDate, setSelectedDate] = useState<string>(
    () => new Date().toISOString().split('T')[0]
  );

  // App Settings (Website Name & Badge)
  const [appSettings, setAppSettings] = useState<{ appTitle: string; appBadge: string }>({
    appTitle: '12th Prep',
    appBadge: 'BIEAP State Board'
  });

  // Core Data
  const [users, setUsers] = useState<User[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [syllabus, setSyllabus] = useState<SyllabusData>({ Maths: [], Physics: [], Chemistry: [] });
  const [targets, setTargets] = useState<Target[]>([]);
  const [userProgress, setUserProgress] = useState<Record<string, { status: ChapterStatus; updatedAt: string }>>({});
  const [groupOverview, setGroupOverview] = useState<GroupOverview | null>(null);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  // Active target for Study Timer
  const [activeTimerTargetId, setActiveTimerTargetId] = useState<string | null>(null);

  // Modals
  const [isTargetModalOpen, setIsTargetModalOpen] = useState(false);
  const [targetModalSubject, setTargetModalSubject] = useState<SubjectType>('Maths');
  const [targetModalChapter, setTargetModalChapter] = useState<Chapter | null>(null);

  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [isManageUsersModalOpen, setIsManageUsersModalOpen] = useState(false);
  const [isEditorModalOpen, setIsEditorModalOpen] = useState(false);
  const [isAboutModalOpen, setIsAboutModalOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [loginTargetUser, setLoginTargetUser] = useState<User | null>(null);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [adminOverview, setAdminOverview] = useState<any>(null);

  // High-Yield Accelerators Modals
  const [isScoreSimulatorOpen, setIsScoreSimulatorOpen] = useState(false);
  const [isFlashcardsOpen, setIsFlashcardsOpen] = useState(false);
  const [isPYQTrackerOpen, setIsPYQTrackerOpen] = useState(false);

  const handleJoinLiveSession = (_subject: string, _taskTitle: string) => {
    handleTabChange('timer');
  };

  // Fetch all initial data
  const loadData = useCallback(async () => {
    try {
      const isAuth = localStorage.getItem('chaduvuko_session_authenticated') === 'true';
      const authUserId = localStorage.getItem('chaduvuko_auth_user_id') || undefined;

      const [fetchedSyllabus, fetchedUsers, fetchedTargets, fetchedOverview, fetchedSettings, fetchedAdminOverview, fetchedNotifs] = await Promise.all([
        api.getSyllabus(),
        api.getUsers(authUserId),
        api.getTargets(), // Load all targets so past pending targets are accessible
        api.getGroupOverview(selectedDate, authUserId),
        api.getSettings().catch(() => ({ appTitle: '12th Prep', appBadge: 'BIEAP State Board' })),
        api.getAdminOverview().catch(() => null),
        authUserId ? api.getNotifications(authUserId).catch(() => []) : Promise.resolve([])
      ]);

      setSyllabus(fetchedSyllabus);
      setUsers(fetchedUsers);
      setTargets(fetchedTargets);
      setGroupOverview(fetchedOverview);
      setNotifications(fetchedNotifs);
      if (fetchedAdminOverview) {
        setAdminOverview(fetchedAdminOverview);
      }
      if (fetchedSettings?.appTitle) {
        setAppSettings(fetchedSettings);
        document.title = `${fetchedSettings.appTitle} | ${fetchedSettings.appBadge}`;
      }

      // Determine active user from verified session
      if (isAuth && authUserId) {
        const matched = fetchedUsers.find((u) => u.id === authUserId);
        if (matched) {
          setCurrentUser(matched);
          setIsAuthenticated(true);
          const prog = await api.getProgress(matched.id);
          setUserProgress(prog);
        } else {
          setCurrentUser(null);
          setIsAuthenticated(false);
        }
      } else {
        setCurrentUser(null);
        setIsAuthenticated(false);
      }
    } catch (err) {
      console.error('Failed to load initial data:', err);
    } finally {
      setLoading(false);
    }
  }, [selectedDate]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleLogin = async (user: User) => {
    setCurrentUser(user);
    api.setCurrentUserId(user.id);
    localStorage.setItem('chaduvuko_session_authenticated', 'true');
    localStorage.setItem('chaduvuko_auth_user_id', user.id);
    setIsAuthenticated(true);
    try {
      const prog = await api.getProgress(user.id);
      setUserProgress(prog);
    } catch (e) {
      console.error(e);
    }
    handleTabChange('daily');
  };

  const handleLogout = () => {
    localStorage.removeItem('chaduvuko_session_authenticated');
    localStorage.removeItem('chaduvuko_auth_user_id');
    setIsAuthenticated(false);
    setCurrentUser(null);
    window.location.hash = 'daily';
    setCurrentTab('daily');
  };

  // Periodic poll for peer activity every 10 seconds
  useEffect(() => {
    const timer = setInterval(async () => {
      try {
        const [fetchedTargets, fetchedOverview, fetchedAdminOverview] = await Promise.all([
          api.getTargets(),
          api.getGroupOverview(selectedDate, currentUser?.id),
          api.getAdminOverview().catch(() => null)
        ]);
        setTargets(fetchedTargets);
        setGroupOverview(fetchedOverview);
        if (fetchedAdminOverview) setAdminOverview(fetchedAdminOverview);
      } catch (e) {
        // silent
      }
    }, 10000);
    return () => clearInterval(timer);
  }, [selectedDate, currentUser?.id]);

  // Hourly alert check and notification polling every 60s
  useEffect(() => {
    if (!currentUser) return;
    const checkAlerts = async () => {
      try {
        await api.checkHourlyAlerts(currentUser.id);
        const notifs = await api.getNotifications(currentUser.id);
        setNotifications(notifs);
      } catch (e) {}
    };
    checkAlerts();
    const interval = setInterval(checkAlerts, 60000);
    return () => clearInterval(interval);
  }, [currentUser?.id]);

  // Auto-detect join code in URL hash (#join=GRP-XXXX)
  useEffect(() => {
    const hash = window.location.hash;
    if (hash && hash.startsWith('#join=') && currentUser) {
      const code = hash.replace('#join=', '').trim();
      if (code) {
        if (!currentUser.groupId || window.confirm(`Join study group with code ${code}?`)) {
          handleJoinGroup(code).then(() => {
            window.location.hash = '#group';
          });
        }
      }
    }
  }, [currentUser]);

  // Active user change & authentication
  const handleSelectUser = async (user: User) => {
    setCurrentUser(user);
    api.setCurrentUserId(user.id);
    try {
      const prog = await api.getProgress(user.id);
      setUserProgress(prog);
    } catch (e) {
      console.error(e);
    }
  };

  const handleOpenLoginModal = (targetUser?: User | null) => {
    setLoginTargetUser(targetUser || null);
    setIsLoginModalOpen(true);
  };

  const handleLoginSuccess = async (user: User) => {
    localStorage.setItem('chaduvuko_session_authenticated', 'true');
    localStorage.setItem('chaduvuko_auth_user_id', user.id);
    await handleSelectUser(user);
    if (user.role !== 'admin' && user.id !== 'u-1' && currentTab === 'admin') {
      handleTabChange('daily');
    }
  };

  const handleUpdatePin = async (userId: string, pin: string) => {
    await api.updatePin(userId, pin);
    setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, pin } : u)));
    if (currentUser?.id === userId) {
      setCurrentUser((prev) => (prev ? { ...prev, pin } : null));
    }
  };

  const handleAssignTargetToUser = (user: User) => {
    setCurrentUser(user);
    api.setCurrentUserId(user.id);
    setTargetModalSubject('Maths');
    setTargetModalChapter(null);
    setIsTargetModalOpen(true);
  };

  // Target handlers
  const handleToggleTarget = async (
    id: string,
    options?: { completedQuestionsType?: 'all' | 'custom'; completedQuestionsCount?: number }
  ) => {
    try {
      setTargets((prev) =>
        prev.map((t) =>
          t.id === id
            ? {
                ...t,
                completed: !t.completed,
                completedQuestionsType: options?.completedQuestionsType || (t.completed ? null : 'all'),
                completedQuestionsCount: options?.completedQuestionsCount ?? null
              }
            : t
        )
      );
      await api.toggleTarget(id, options);
      const [updatedTargets, updatedOverview] = await Promise.all([
        api.getTargets(selectedDate),
        api.getGroupOverview(selectedDate)
      ]);
      setTargets(updatedTargets);
      setGroupOverview(updatedOverview);
      if (currentUser) {
        const prog = await api.getProgress(currentUser.id);
        setUserProgress(prog);
      }
    } catch (e) {
      console.error('Error toggling target:', e);
      loadData();
    }
  };

  const handleDeleteTarget = async (id: string) => {
    try {
      setTargets((prev) => prev.filter((t) => t.id !== id));
      await api.deleteTarget(id);
      const updatedOverview = await api.getGroupOverview(selectedDate);
      setGroupOverview(updatedOverview);
    } catch (e) {
      console.error('Error deleting target:', e);
      loadData();
    }
  };

  const handleRescheduleTarget = async (id: string, newDate: string) => {
    try {
      setTargets((prev) =>
        prev.map((t) => (t.id === id ? { ...t, date: newDate } : t))
      );
      await api.rescheduleTarget(id, newDate);
      const updatedOverview = await api.getGroupOverview(selectedDate);
      setGroupOverview(updatedOverview);
    } catch (e) {
      console.error('Error rescheduling target:', e);
      loadData();
    }
  };

  const handleSaveTarget = async (newTargetData: Omit<Target, 'id' | 'completed' | 'completedAt'>) => {
    try {
      const created = await api.createTarget(newTargetData);
      setTargets((prev) => [...prev, created]);
      const updatedOverview = await api.getGroupOverview(selectedDate);
      setGroupOverview(updatedOverview);
    } catch (e) {
      console.error('Error saving target:', e);
      throw e;
    }
  };

  const handleBroadcastTarget = async (targetData: any) => {
    try {
      const payload = {
        ...targetData,
        userId: targetData.userId || currentUser?.id || ''
      };
      const res = await api.broadcastTarget(payload);
      const [updatedTargets, updatedOverview] = await Promise.all([
        api.getTargets(selectedDate),
        api.getGroupOverview(selectedDate, currentUser?.id)
      ]);
      setTargets(updatedTargets);
      setGroupOverview(updatedOverview);
      alert(`🎉 Target broadcasted to study group (${res.count} members)!`);
    } catch (e: any) {
      console.error('Error broadcasting target:', e);
      alert(e.message || 'Failed to broadcast target');
      throw e;
    }
  };

  const handleStartTask = async (targetId: string) => {
    try {
      const updated = await api.startTarget(targetId);
      setTargets((prev) => prev.map((t) => (t.id === targetId ? updated : t)));
      const targetObj = targets.find((t) => t.id === targetId);
      if (targetObj) {
        const newStatus = `Studying: ${targetObj.subject} - ${targetObj.chapterName || targetObj.task}`;
        await handleUpdateStatus(newStatus);
      }
      const updatedOverview = await api.getGroupOverview(selectedDate, currentUser?.id);
      setGroupOverview(updatedOverview);
    } catch (e) {
      console.error('Failed to start task:', e);
    }
  };

  const handleClearNotifications = async () => {
    if (!currentUser) return;
    try {
      await api.clearNotifications(currentUser.id);
      setNotifications([]);
    } catch (e) {
      console.error('Failed to clear notifications:', e);
    }
  };

  const handleCreateGroup = async (name: string) => {
    if (!currentUser) return;
    try {
      const group = await api.createGroup(name, currentUser.id);
      const updatedUser: User = { ...currentUser, groupId: group.id, groupName: group.name };
      setCurrentUser(updatedUser);
      await loadData();
      alert(`🎉 Group "${group.name}" created! Invite code: ${group.inviteCode}`);
    } catch (e: any) {
      alert(e.message || 'Failed to create group');
    }
  };

  const handleJoinGroup = async (code: string) => {
    if (!currentUser) return;
    try {
      const group = await api.joinGroup(code, currentUser.id);
      const updatedUser: User = { ...currentUser, groupId: group.id, groupName: group.name };
      setCurrentUser(updatedUser);
      await loadData();
      alert(`🎉 Successfully joined "${group.name}"!`);
    } catch (e: any) {
      alert(e.message || 'Failed to join group');
    }
  };

  const handleLeaveGroup = async () => {
    if (!currentUser) return;
    if (!window.confirm('Are you sure you want to leave this study group and return to Solo Study?')) return;
    try {
      await api.leaveGroup(currentUser.id);
      const updatedUser: User = { ...currentUser, groupId: null, groupName: undefined };
      setCurrentUser(updatedUser);
      await loadData();
      alert('Returned to Solo Study mode.');
    } catch (e: any) {
      alert(e.message || 'Failed to leave group');
    }
  };

  // Timer log handler
  const handleLogTimer = async (targetId: string, seconds: number) => {
    try {
      await api.logTimer(targetId, seconds);
      const [updatedTargets, updatedOverview] = await Promise.all([
        api.getTargets(selectedDate),
        api.getGroupOverview(selectedDate)
      ]);
      setTargets(updatedTargets);
      setGroupOverview(updatedOverview);
    } catch (e) {
      console.error('Error logging timer:', e);
    }
  };

  // Chapter progress status handler
  const handleUpdateChapterStatus = async (chapterId: string, status: ChapterStatus) => {
    if (!currentUser) return;
    try {
      setUserProgress((prev) => ({
        ...prev,
        [chapterId]: { status, updatedAt: new Date().toISOString() }
      }));
      await api.updateProgress(currentUser.id, chapterId, status);
      const updatedOverview = await api.getGroupOverview(selectedDate);
      setGroupOverview(updatedOverview);
    } catch (e) {
      console.error('Error updating chapter status:', e);
    }
  };

  // Syllabus update handler
  const handleSaveSyllabus = async (updatedSyllabus: SyllabusData) => {
    try {
      const saved = await api.updateSyllabus(updatedSyllabus);
      setSyllabus(saved);
      const updatedOverview = await api.getGroupOverview(selectedDate);
      setGroupOverview(updatedOverview);
    } catch (e) {
      console.error('Error updating syllabus:', e);
      throw e;
    }
  };

  const handleResetSyllabus = async () => {
    try {
      const reset = await api.resetSyllabus();
      setSyllabus(reset);
      const updatedOverview = await api.getGroupOverview(selectedDate);
      setGroupOverview(updatedOverview);
    } catch (e) {
      console.error('Error resetting syllabus:', e);
    }
  };

  // User management handlers
  const handleAddUser = async (data: { name: string; avatar: string; targetScore: string }) => {
    try {
      const created = await api.createUser(data);
      setUsers((prev) => [...prev, created]);
      setCurrentUser(created);
      api.setCurrentUserId(created.id);
      const updatedOverview = await api.getGroupOverview(selectedDate);
      setGroupOverview(updatedOverview);
    } catch (e) {
      console.error('Error adding user:', e);
      throw e;
    }
  };

  const handleUpdateUser = async (id: string, payload: Partial<User>) => {
    try {
      const updated = await api.updateUser(id, payload);
      setUsers((prev) => prev.map((u) => (u.id === id ? updated : u)));
      if (currentUser?.id === id) {
        setCurrentUser(updated);
      }
      const updatedOverview = await api.getGroupOverview(selectedDate);
      setGroupOverview(updatedOverview);
    } catch (e) {
      console.error('Error updating user:', e);
      throw e;
    }
  };

  const handleDeleteUser = async (id: string) => {
    try {
      await api.deleteUser(id);
      const remaining = users.filter((u) => u.id !== id);
      setUsers(remaining);
      if (currentUser?.id === id) {
        const nextUser = remaining[0] || null;
        setCurrentUser(nextUser);
        if (nextUser) api.setCurrentUserId(nextUser.id);
      }
      const [updatedTargets, updatedOverview] = await Promise.all([
        api.getTargets(selectedDate),
        api.getGroupOverview(selectedDate)
      ]);
      setTargets(updatedTargets);
      setGroupOverview(updatedOverview);
    } catch (e) {
      console.error('Error deleting user:', e);
      throw e;
    }
  };

  const handleUpdateStatus = async (statusText: string) => {
    if (!currentUser) return;
    try {
      const updated = await api.updateUser(currentUser.id, { status: statusText });
      setCurrentUser(updated);
      setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
      const updatedOverview = await api.getGroupOverview(selectedDate);
      setGroupOverview(updatedOverview);
    } catch (e) {
      console.error('Error updating status:', e);
    }
  };

  // Website Settings handler
  const handleSaveSettings = async (settings: { appTitle: string; appBadge: string }) => {
    try {
      const updated = await api.updateSettings(settings);
      setAppSettings(updated);
      document.title = `${updated.appTitle} | ${updated.appBadge}`;
    } catch (e) {
      console.error('Error saving settings:', e);
      throw e;
    }
  };

  // Quick action from Syllabus to open Target modal
  const handleQuickAddTarget = (subject: SubjectType, chapter: Chapter) => {
    setTargetModalSubject(subject);
    setTargetModalChapter(chapter);
    setIsTargetModalOpen(true);
  };

  const handleStartTimerForTarget = (targetId: string) => {
    setActiveTimerTargetId(targetId);
    handleTabChange('timer');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#040405] flex flex-col items-center justify-center text-zinc-400 gap-3">
        <div className="w-7 h-7 border-2 border-white/20 border-t-white rounded-full animate-spin" />
        <p className="text-xs font-medium tracking-tight text-zinc-300">Loading {appSettings.appTitle}...</p>
      </div>
    );
  }

  // If not authenticated or no active user, show LoginPage
  if (!isAuthenticated || !currentUser) {
    return (
      <LoginPage
        users={users}
        onLogin={handleLogin}
        appTitle={appSettings.appTitle}
        appBadge={appSettings.appBadge}
      />
    );
  }

  // Filter user's targets for today for the timer selector
  const currentUserTodayTargets = targets.filter(
    (t) => t.userId === currentUser?.id && t.date === selectedDate
  );

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-[#040405] text-zinc-100 flex flex-col selection:bg-zinc-800 selection:text-white">
      {/* Top Header */}
      <Header
        currentUser={currentUser}
        users={users}
        currentTab={currentTab}
        appTitle={appSettings.appTitle}
        appBadge={appSettings.appBadge}
        notifications={notifications}
        onStartTask={handleStartTask}
        onClearNotifications={handleClearNotifications}
        onTabChange={handleTabChange}
        onSelectUser={handleSelectUser}
        onOpenNewUserModal={() => setIsUserModalOpen(true)}
        onOpenManageUsersModal={() => setIsManageUsersModalOpen(true)}
        onOpenAboutModal={() => setIsAboutModalOpen(true)}
        onOpenLoginModal={handleOpenLoginModal}
        onOpenShareModal={() => setIsShareModalOpen(true)}
        onLogout={handleLogout}
        selectedDate={selectedDate}
        onDateChange={setSelectedDate}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-3.5 sm:px-4 py-4 sm:py-5 pb-28 md:pb-8">
        {currentTab === 'daily' && (
          <DailyTargets
            currentUser={currentUser}
            selectedDate={selectedDate}
            targets={targets}
            onToggleTarget={handleToggleTarget}
            onStartTask={handleStartTask}
            onDeleteTarget={handleDeleteTarget}
            onOpenAddModal={(sub) => {
              setTargetModalSubject(sub);
              setTargetModalChapter(null);
              setIsTargetModalOpen(true);
            }}
            onNavigateToSyllabus={() => handleTabChange('syllabus')}
            onStartTimerForTarget={handleStartTimerForTarget}
            onRescheduleTarget={handleRescheduleTarget}
            onOpenScoreSimulator={() => setIsScoreSimulatorOpen(true)}
            onOpenFlashcards={() => setIsFlashcardsOpen(true)}
            onOpenPYQTracker={() => setIsPYQTrackerOpen(true)}
          />
        )}

        {currentTab === 'timer' && (
          <div className="py-2 animate-fade-in">
            <StudyTimer
              targets={currentUserTodayTargets}
              activeTargetId={activeTimerTargetId}
              onSelectTarget={setActiveTimerTargetId}
              onLogTime={handleLogTimer}
            />
          </div>
        )}

        {currentTab === 'calendar' && (
          <div className="py-2 animate-fade-in">
            <CalendarView
              currentUser={currentUser}
              targets={targets}
              selectedDate={selectedDate}
              onSelectDate={(d) => {
                setSelectedDate(d);
              }}
              onNavigateToDaily={() => handleTabChange('daily')}
            />
          </div>
        )}

        {currentTab === 'admin' && (
          <div className="py-2 animate-fade-in">
            <AdminMonitorView
              currentUser={currentUser}
              users={users}
              auditMembers={adminOverview?.members || []}
              onOpenAddUserModal={() => setIsUserModalOpen(true)}
              onOpenBroadcastModal={() => {
                setTargetModalSubject('Maths');
                setTargetModalChapter(null);
                setIsTargetModalOpen(true);
              }}
              onOpenSyllabusEditor={() => setIsEditorModalOpen(true)}
              onDeleteUser={handleDeleteUser}
              onUpdatePin={handleUpdatePin}
              onAssignTargetToUser={handleAssignTargetToUser}
            />
          </div>
        )}

        {currentTab === 'group' && (
          <GroupHub
            currentUser={currentUser}
            overview={groupOverview}
            onOpenNewUserModal={() => setIsUserModalOpen(true)}
            onUpdateStatus={handleUpdateStatus}
            onSelectUser={handleSelectUser}
            onCreateGroup={handleCreateGroup}
            onJoinGroup={handleJoinGroup}
            onLeaveGroup={handleLeaveGroup}
            onJoinSession={handleJoinLiveSession}
          />
        )}

        {currentTab === 'syllabus' && (
          <SyllabusView
            syllabus={syllabus}
            userProgress={userProgress}
            onUpdateStatus={handleUpdateChapterStatus}
            onOpenEditorModal={() => setIsEditorModalOpen(true)}
            onQuickAddTarget={handleQuickAddTarget}
          />
        )}
      </main>

      {/* Floating Bottom Nav for Mobile */}
      <BottomNav
        currentTab={currentTab}
        onTabChange={handleTabChange}
        currentUser={currentUser}
      />

      {/* Target Modal */}
      <TargetModal
        isOpen={isTargetModalOpen}
        onClose={() => setIsTargetModalOpen(false)}
        defaultSubject={targetModalSubject}
        defaultChapter={targetModalChapter}
        syllabus={syllabus}
        userId={currentUser?.id || 'u-1'}
        selectedDate={selectedDate}
        onSaveTarget={handleSaveTarget}
        onBroadcastTarget={handleBroadcastTarget}
      />

      {/* Add User Modal */}
      <UserModal
        isOpen={isUserModalOpen}
        onClose={() => setIsUserModalOpen(false)}
        onAddUser={handleAddUser}
      />

      {/* Manage Users Modal */}
      <ManageUsersModal
        isOpen={isManageUsersModalOpen}
        onClose={() => setIsManageUsersModalOpen(false)}
        users={users}
        currentUser={currentUser}
        onUpdateUser={handleUpdateUser}
        onDeleteUser={handleDeleteUser}
        onOpenAddUserModal={() => setIsUserModalOpen(true)}
      />

      {/* Syllabus & Weightage Editor / Upload Modal */}
      <SyllabusEditorModal
        isOpen={isEditorModalOpen}
        onClose={() => setIsEditorModalOpen(false)}
        syllabus={syllabus}
        onSaveSyllabus={handleSaveSyllabus}
        onResetDefault={handleResetSyllabus}
      />

      {/* About Chaduvuko & Blueprint Modal */}
      <AboutModal
        isOpen={isAboutModalOpen}
        onClose={() => setIsAboutModalOpen(false)}
        appTitle={appSettings.appTitle}
        appBadge={appSettings.appBadge}
      />

      {/* Login & PIN Modal */}
      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        users={users}
        onLoginSuccess={handleLoginSuccess}
        targetUser={loginTargetUser}
      />

      {/* Share Report Modal */}
      <ShareReportModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        currentUser={currentUser}
        selectedDate={selectedDate}
        targets={targets}
      />

      {/* Board Exam Score Simulator Modal */}
      <ScoreSimulatorModal
        isOpen={isScoreSimulatorOpen}
        onClose={() => setIsScoreSimulatorOpen(false)}
        syllabus={syllabus}
        userProgress={userProgress}
      />

      {/* Rapid Flashcards Revision Modal */}
      <FlashcardsModal
        isOpen={isFlashcardsOpen}
        onClose={() => setIsFlashcardsOpen(false)}
      />

      {/* Past 5-Year Papers (PYQ) Tracker */}
      <PYQTrackerModal
        isOpen={isPYQTrackerOpen}
        onClose={() => setIsPYQTrackerOpen(false)}
      />
    </div>
  );
};

export default App;
