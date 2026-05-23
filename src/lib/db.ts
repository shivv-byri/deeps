import Dexie, { type Table } from "dexie";
import type { AgenticAISession, CalendarDay, CelebrationState, DSAProblem, Project, ReferenceResource, StickyNote, SystemDesignTopic, Task, UserSettings } from "@/types";

export class PlacementDB extends Dexie {
  settings!: Table<UserSettings, string>;
  calendarDays!: Table<CalendarDay, string>;
  tasks!: Table<Task, string>;
  dsaProblems!: Table<DSAProblem, string>;
  systemDesignTopics!: Table<SystemDesignTopic, string>;
  agenticSessions!: Table<AgenticAISession, string>;
  projects!: Table<Project, string>;
  references!: Table<ReferenceResource, string>;
  stickyNotes!: Table<StickyNote, string>;
  celebrationState!: Table<CelebrationState, string>;

  constructor() {
    super("deepuPlacementTracker");
    this.version(1).stores({
      settings: "id",
      calendarDays: "dayId, date, programDayNo, weekNo",
      tasks: "taskId, dayId, date, track, status, programDayNo",
      dsaProblems: "problemId, taskId, pattern, difficulty, status, plannedDate",
      agenticSessions: "aiSessionId, plannedDate, phase, projectId, status",
      projects: "projectId, status",
      references: "refKey, category",
    });
    this.version(2).stores({
      settings: "id",
      calendarDays: "dayId, date, programDayNo, weekNo",
      tasks: "taskId, dayId, date, track, status, programDayNo",
      dsaProblems: "problemId, taskId, pattern, difficulty, status, plannedDate",
      agenticSessions: "aiSessionId, plannedDate, phase, projectId, status",
      projects: "projectId, status",
      references: "refKey, category",
      stickyNotes: "id, assignedDate, assignedDayNumber, scope, isPinned, isDone, priority, tag",
    });
    this.version(3).stores({
      settings: "id",
      calendarDays: "dayId, date, programDayNo, weekNo",
      tasks: "taskId, dayId, date, track, status, programDayNo",
      dsaProblems: "problemId, taskId, pattern, difficulty, status, plannedDate, sourcePlatform, isRequired",
      systemDesignTopics: "systemDesignId, dayId, plannedDate, status, pace",
      agenticSessions: "aiSessionId, plannedDate, phase, projectId, status",
      projects: "projectId, status",
      references: "refKey, category",
      stickyNotes: "id, assignedDate, assignedDayNumber, scope, isPinned, isDone, priority, tag",
    });
    this.version(4).stores({
      settings: "id",
      calendarDays: "dayId, date, programDayNo, weekNo",
      tasks: "taskId, dayId, date, track, status, programDayNo",
      dsaProblems: "problemId, taskId, pattern, difficulty, status, plannedDate, sourcePlatform, isRequired",
      systemDesignTopics: "systemDesignId, dayId, plannedDate, status, pace",
      agenticSessions: "aiSessionId, plannedDate, phase, projectId, status",
      projects: "projectId, status",
      references: "refKey, category",
      stickyNotes: "id, assignedDate, assignedDayNumber, scope, isPinned, isDone, priority, tag",
      celebrationState: "id",
    });
  }
}

export const db = new PlacementDB();
