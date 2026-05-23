import { useCallback, useEffect, useMemo, useState } from "react";
import { db } from "@/lib/db";
import { storage } from "@/lib/storage";
import { loadSeedFromWorkbook } from "@/data/excelLoader";
import { normalizePlanData } from "@/data/normalizePlan";
import type { AgenticAISession, AppData, CelebrationState, DSAProblem, Project, StickyNote, SystemDesignTopic, Task, UserSettings } from "@/types";

export function useAppData() {
  const [data, setData] = useState<AppData | null>(null);
  const [loading, setLoading] = useState(true);

  const readAll = useCallback(async () => {
    const [settings, calendarDays, tasks, dsaProblems, systemDesignTopics, agenticSessions, projects, references, stickyNotes, celebrationState] = await Promise.all([
      db.settings.get("settings"),
      db.calendarDays.toArray(),
      db.tasks.toArray(),
      db.dsaProblems.toArray(),
      db.systemDesignTopics.toArray(),
      db.agenticSessions.toArray(),
      db.projects.toArray(),
      db.references.toArray(),
      db.stickyNotes.toArray(),
      db.celebrationState.get("celebrations"),
    ]);
    return { settings, calendarDays, tasks, dsaProblems, systemDesignTopics, agenticSessions, projects, references, stickyNotes, celebrationState: celebrationState ?? { id: "celebrations", dsaCompletedCelebratedDates: [], fullDayCelebratedDates: [] } };
  }, []);

  const refresh = useCallback(async () => {
    const current = await readAll();
    if (!current.settings || current.tasks.length === 0 || current.dsaProblems.length < 300 || current.systemDesignTopics.length === 0) {
      const seed = await loadSeedFromWorkbook();
      await storage.writeAll(seed);
      setData(seed);
    } else {
      const normalized = normalizePlanData(current as AppData);
      if (normalized.changed) {
        await storage.writeAll(normalized.data);
      }
      setData(normalized.data);
    }
    setLoading(false);
  }, [readAll]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const updateTask = useCallback(async (task: Task) => {
    await db.tasks.put(task);
    setData((prev) => (prev ? { ...prev, tasks: prev.tasks.map((item) => (item.taskId === task.taskId ? task : item)) } : prev));
  }, []);

  const updateSettings = useCallback(async (settings: UserSettings) => {
    await db.settings.put(settings);
    setData((prev) => (prev ? { ...prev, settings } : prev));
  }, []);

  const updateProject = useCallback(async (project: Project) => {
    await db.projects.put(project);
    setData((prev) => (prev ? { ...prev, projects: prev.projects.map((item) => (item.projectId === project.projectId ? project : item)) } : prev));
  }, []);

  const updateAgenticSession = useCallback(async (session: AgenticAISession) => {
    await db.agenticSessions.put(session);
    setData((prev) => (prev ? { ...prev, agenticSessions: prev.agenticSessions.map((item) => (item.aiSessionId === session.aiSessionId ? session : item)) } : prev));
  }, []);

  const updateDSAProblem = useCallback(async (problem: DSAProblem) => {
    await db.dsaProblems.put(problem);
    const dayProblems = (await db.dsaProblems.where("plannedDate").equals(problem.plannedDate).toArray()).map((item) => (item.problemId === problem.problemId ? problem : item));
    const required = dayProblems.filter((item) => item.isRequired);
    const dsaTask = await db.tasks.where("date").equals(problem.plannedDate).and((task) => task.track === "DSA").first();
    let nextTask: Task | undefined;
    if (dsaTask && required.length) {
      const allRequiredDone = required.every((item) => item.status === "Completed");
      nextTask = { ...dsaTask, status: allRequiredDone ? "Completed" : dsaTask.status === "Completed" ? "In Progress" : dsaTask.status, completedDate: allRequiredDone ? problem.plannedDate : undefined };
      await db.tasks.put(nextTask);
    }
    setData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        dsaProblems: prev.dsaProblems.map((item) => (item.problemId === problem.problemId ? problem : item)),
        tasks: nextTask ? prev.tasks.map((item) => (item.taskId === nextTask.taskId ? nextTask : item)) : prev.tasks,
      };
    });
  }, []);

  const updateSystemDesignTopic = useCallback(async (topic: SystemDesignTopic) => {
    await db.systemDesignTopics.put(topic);
    setData((prev) => (prev ? { ...prev, systemDesignTopics: prev.systemDesignTopics.map((item) => (item.systemDesignId === topic.systemDesignId ? topic : item)) } : prev));
  }, []);

  const upsertStickyNote = useCallback(async (note: StickyNote) => {
    await db.stickyNotes.put(note);
    setData((prev) => {
      if (!prev) return prev;
      const exists = prev.stickyNotes.some((item) => item.id === note.id);
      return { ...prev, stickyNotes: exists ? prev.stickyNotes.map((item) => (item.id === note.id ? note : item)) : [note, ...prev.stickyNotes] };
    });
  }, []);

  const deleteStickyNote = useCallback(async (id: string) => {
    await db.stickyNotes.delete(id);
    setData((prev) => (prev ? { ...prev, stickyNotes: prev.stickyNotes.filter((item) => item.id !== id) } : prev));
  }, []);

  const updateCelebrationState = useCallback(async (celebrationState: CelebrationState) => {
    await db.celebrationState.put(celebrationState);
    setData((prev) => (prev ? { ...prev, celebrationState } : prev));
  }, []);

  const importData = useCallback(async (imported: AppData) => {
    await db.delete();
    await db.open();
    await storage.writeAll(normalizePlanData(imported).data);
    setData(normalizePlanData(imported).data);
  }, []);

  const resetData = useCallback(async () => {
    const seed = await loadSeedFromWorkbook();
    await importData(seed);
  }, [importData]);

  return useMemo(() => ({ data, loading, refresh, updateTask, updateSettings, updateProject, updateAgenticSession, updateDSAProblem, updateSystemDesignTopic, upsertStickyNote, deleteStickyNote, updateCelebrationState, importData, resetData }), [data, loading, refresh, updateTask, updateSettings, updateProject, updateAgenticSession, updateDSAProblem, updateSystemDesignTopic, upsertStickyNote, deleteStickyNote, updateCelebrationState, importData, resetData]);
}
