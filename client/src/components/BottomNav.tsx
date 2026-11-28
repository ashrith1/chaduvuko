import React from 'react';
import {
  CheckSquare,
  Calendar as CalendarIcon,
  Clock,
  BookOpen,
  Users,
  Shield
} from 'lucide-react';
import type { User } from '../types';

interface BottomNavProps {
  currentTab: 'daily' | 'group' | 'syllabus' | 'timer' | 'calendar' | 'admin';
  onTabChange: (tab: 'daily' | 'group' | 'syllabus' | 'timer' | 'calendar' | 'admin') => void;
  currentUser: User | null;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  currentTab,
  onTabChange,
  currentUser
}) => {
  const isAdmin = currentUser?.role === 'admin' || currentUser?.id === 'u-1';

  const navItems = [
    {
      id: 'daily' as const,
      label: 'Tasks',
      icon: CheckSquare
    },
    {
      id: 'timer' as const,
      label: 'Focus',
      icon: Clock
    },
    {
      id: 'group' as const,
      label: 'Circle',
      icon: Users
    },
    {
      id: 'syllabus' as const,
      label: 'Syllabus',
      icon: BookOpen
    },
    {
      id: 'calendar' as const,
      label: 'Calendar',
      icon: CalendarIcon
    },
    ...(isAdmin
      ? [
          {
            id: 'admin' as const,
            label: 'Admin',
            icon: Shield
          }
        ]
      : [])
  ];

  return (
    <div className="md:hidden fixed bottom-3 left-0 right-0 px-3 z-40 max-w-md mx-auto pointer-events-none">
      <nav className="glass-nav rounded-2xl p-1.5 shadow-2xl flex items-center justify-around border border-white/[0.09] pointer-events-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;

          return (
            <button
              key={item.id}
              onClick={() => {
                if ('vibrate' in navigator) {
                  try { navigator.vibrate(12); } catch (_) {}
                }
                onTabChange(item.id);
              }}
              className={`relative flex flex-col items-center justify-center py-1.5 px-3 rounded-xl transition-all duration-200 active:scale-90 ${
                isActive
                  ? 'bg-zinc-100 text-zinc-950 font-semibold shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.04]'
              }`}
            >
              <Icon
                className={`w-4 h-4 transition-transform duration-200 ${
                  isActive ? 'scale-105 stroke-[2.2]' : 'stroke-[1.8]'
                }`}
              />
              <span
                className={`text-[10px] tracking-tight mt-0.5 ${
                  isActive ? 'font-semibold text-zinc-950' : 'text-zinc-400 font-medium'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
