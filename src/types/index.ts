export type Status = "Not Started" | "In Progress" | "Completed" | "Skipped" | "Revisit";
export type Track = "DSA" | "System Design" | "Full Stack" | "Agentic AI";

export interface UserSettings {
  id: "settings";
  userName: string;
  dailyTargetHours: number;
  startDate: string;
  theme: "light" | "dark" | "system";
  seedVersion?: string;
}

export interface CelebrationState {
  id: "celebrations";
  dsaCompletedCelebratedDates: string[];
  fullDayCelebratedDates: string[];
}

export interface CalendarDay {
  dayId: string;
  programDayNo: number;
  date: string;
  weekday: string;
  weekNo: number;
  isWeekend: boolean;
  outside90Day: boolean;
  dsaFocus?: string;
  dsaProblemText?: string;
  dsaRequiredCount?: number;
  dsaOptionalCount?: number;
  systemDesignTopic?: string;
  systemDesignPace?: string;
  fullStackTask?: string;
  agenticSessionId?: string;
  targetTotalMinutes: number;
  notes?: string;
}

export interface TimeLog {
  id: string;
  taskId: string;
  startedAt: string;
  endedAt?: string;
  minutes: number;
}

export interface Task {
  taskId: string;
  dayId: string;
  programDayNo: number;
  date: string;
  weekday: string;
  weekNo: number;
  track: Track;
  taskType: string;
  concept: string;
  taskTitle: string;
  details: string;
  status: Status;
  priority: "Low" | "Medium" | "High";
  estimatedMinutes: number;
  actualMinutes: number;
  dueDate?: string;
  completedDate?: string;
  deliverable?: string;
  referenceKey?: string;
  routeSlug?: string;
  notes?: string;
  blockers?: string;
  proofLink?: string;
  difficultyRating?: number;
  confidenceRating?: number;
  timerStartedAt?: string;
  timeLogs?: TimeLog[];
}

export interface DSAProblem {
  problemId: string;
  taskId: string;
  programDayNo: number;
  plannedDate: string;
  questionOrder?: number;
  problemTitle: string;
  sourcePlatform?: "LeetCode" | "GFG" | string;
  leetcodeSlug?: string;
  difficulty: "Easy" | "Medium" | "Hard";
  pattern: string;
  subpattern?: string;
  repeatType?: string;
  leetcodeUrl?: string;
  problemUrl?: string;
  isRequired?: boolean;
  targetTimeMin: number;
  status: Status;
  attempts: number;
  firstSolvedDate?: string;
  redoDate1?: string;
  redoDate2?: string;
  solvedWithoutHelp?: boolean;
  sawHintOrSolution?: boolean;
  mistakeNotes?: string;
  complexityNotes?: string;
  confidenceScore?: number;
  timeTakenMin?: number;
  timeSpentMin?: number;
  notes?: string;
}

export interface SystemDesignTopic {
  systemDesignId: string;
  dayId: string;
  programDayNo: number;
  plannedDate: string;
  weekday: string;
  topic: string;
  pace: string;
  dailyOutput: string;
  estimatedMinutes: number;
  status: Status;
  diagramLink?: string;
  confidenceScore?: number;
  notes?: string;
}

export interface AgenticAISession {
  aiSessionId: string;
  weekendNo: number;
  sessionNo: number;
  plannedDate: string;
  weekday: string;
  outside90Day: boolean;
  phase: string;
  title: string;
  concepts: string;
  taskBreakdown: string;
  deliverable: string;
  projectId?: string;
  stack: string;
  estimatedHours: number;
  status: Status;
  repoUrl?: string;
  demoUrl?: string;
  notes?: string;
}

export interface Project {
  projectId: string;
  projectName: string;
  projectType: string;
  phase: string;
  timeline: string;
  description: string;
  stack: string;
  status: Status;
  githubUrl?: string;
  liveUrl?: string;
  demoUrl?: string;
  resumeBullet?: string;
  notes?: string;
  features?: { id: string; title: string; done: boolean }[];
}

export interface ReferenceResource {
  refKey: string;
  category: string;
  title: string;
  url: string;
  notes?: string;
}

export interface StickyNote {
  id: string;
  title?: string;
  content: string;
  assignedDate?: string;
  assignedDayNumber?: number;
  scope: "today" | "tomorrow" | "specific_day" | "global";
  tag?: "DSA" | "System Design" | "Full Stack" | "Agentic AI" | "Personal" | "Reminder";
  priority: "Low" | "Medium" | "High";
  color: "orange" | "green" | "neutral";
  isPinned: boolean;
  isDone: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProgressStats {
  overallCompletion: number;
  totalDaysCompleted: number;
  currentStreak: number;
  longestStreak: number;
  totalHoursStudied: number;
  averageHoursPerDay: number;
  dsaSolved: number;
  projectsCompleted: number;
  pendingTasks: number;
  overdueTasks: number;
}

export interface AppData {
  settings: UserSettings;
  calendarDays: CalendarDay[];
  tasks: Task[];
  dsaProblems: DSAProblem[];
  systemDesignTopics: SystemDesignTopic[];
  agenticSessions: AgenticAISession[];
  projects: Project[];
  references: ReferenceResource[];
  stickyNotes: StickyNote[];
  celebrationState: CelebrationState;
}
