export type SubjectType = 'Maths' | 'Physics' | 'Chemistry';

export type ChapterStatus = 'not_started' | 'in_progress' | 'completed' | 'revised';

export type QuestionCategory = '1M' | '2M' | '4M' | '8M' | 'All';

export type GunshotPriority = '8M_LAQ' | '4M_SAQ' | '2M_VSAQ' | 'GENERAL';

export interface QuestionBreakdown {
  '1M': number;
  '2M': number;
  '4M': number;
  '8M': number;
}

export interface Chapter {
  id: string;
  name: string;
  weightage: number; // Marks in board exam
  unit?: string;
  breakdown?: QuestionBreakdown;
  questionTypes?: ('1M' | '2M' | '4M' | '8M')[];
  exercises?: string[]; // Specifically for Mathematics
  gunshot8M?: string[]; // Must-do 8-mark questions
  gunshot4M?: string[]; // Must-do 4-mark questions
}

export interface SyllabusData {
  Maths: Chapter[];
  Physics: Chapter[];
  Chemistry: Chapter[];
}

export interface User {
  id: string;
  name: string;
  username?: string;
  password?: string;
  avatar: string;
  targetScore: string;
  status: string;
  streak: number;
  todayStudySeconds?: number;
  joinedAt: string;
  role?: 'admin' | 'student';
  pin?: string;
  groupId?: string | null;
  groupName?: string;
  activeStudySession?: {
    targetId?: string;
    taskTitle: string;
    subject: SubjectType;
    startedAt: string;
  } | null;
}

export interface Target {
  id: string;
  userId: string;
  groupId?: string | null;
  isGroupTask?: boolean;
  subject: SubjectType;
  chapterId?: string | null;
  chapterName?: string;
  weightage?: number;
  questionCategory?: QuestionCategory | null; // For Physics & Chemistry
  gunshotPriority?: GunshotPriority;
  exercise?: string | null; // For Mathematics
  task: string;
  date: string; // YYYY-MM-DD
  status?: 'pending' | 'in_progress' | 'completed';
  startedAt?: string | null;
  completed: boolean;
  completedAt?: string | null;
  completedQuestionsType?: 'all' | 'custom' | null;
  completedQuestionsCount?: number | null;
  timeSpentSeconds?: number;
}

export interface StudyGroup {
  id: string;
  name: string;
  inviteCode: string;
  createdBy: string;
  createdAt: string;
  memberCount: number;
}

export interface NotificationItem {
  id: string;
  userId: string;
  groupId?: string;
  type: 'group_task_created' | 'hourly_reminder' | 'status_update' | 'nudge';
  title: string;
  message: string;
  taskId?: string;
  createdAt: string;
  read: boolean;
}

export interface MemberProgress extends User {
  targetsToday: {
    total: number;
    completed: number;
    list: Target[];
  };
  dailyCompletionRate: number; // 0 - 100%
  completedWeightage: number;
  grandTotalMarks: number;
  syllabusCompletionRate: number; // 0 - 100%
  todayStudyMinutes: number;
}

export interface GroupOverview {
  inGroup?: boolean;
  group?: StudyGroup | null;
  today: string;
  totalSubjectMarks: {
    Maths: number;
    Physics: number;
    Chemistry: number;
  };
  grandTotalMarks: number;
  todayGroupTargetsCount: number;
  todayGroupCompletedCount: number;
  groupDailyCompletionRate: number; // 0 - 100%
  groupAverageSyllabusRate: number; // 0 - 100%
  groupTodayStudyMinutes: number;
  groupCircleStreak?: number;
  members: MemberProgress[];
}

export interface CalendarDaySummary {
  date: string; // YYYY-MM-DD
  totalTargets: number;
  completedTargets: number;
  studyMinutes: number;
  targets: Target[];
}

export interface PYQPaper {
  id: string;
  year: number;
  session: 'March' | 'May / Supple';
  subject: SubjectType;
  title: string;
  totalMarks: number;
  solved: boolean;
  score?: number;
  solvedAt?: string;
}

export interface FlashcardItem {
  id: string;
  subject: SubjectType;
  chapter: string;
  category: 'Formula' | 'Named Reaction' | 'Derivation' | 'Key Law';
  front: string;
  back: string;
  highYield: boolean;
}

export interface RevisionScheduleItem {
  id: string;
  targetId: string;
  subject: SubjectType;
  chapterName: string;
  task: string;
  intervalDay: 3 | 7 | 14;
  dueDate: string; // YYYY-MM-DD
  completed: boolean;
}
