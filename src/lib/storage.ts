import { db } from "@/lib/db";
import type { AppData } from "@/types";

export const storage = {
  async writeAll(data: AppData) {
    await db.transaction("rw", [db.settings, db.calendarDays, db.tasks, db.dsaProblems, db.systemDesignTopics, db.agenticSessions, db.projects, db.references, db.stickyNotes, db.celebrationState], async () => {
      await Promise.all([db.settings.clear(), db.calendarDays.clear(), db.tasks.clear(), db.dsaProblems.clear(), db.systemDesignTopics.clear(), db.agenticSessions.clear(), db.projects.clear(), db.references.clear(), db.stickyNotes.clear(), db.celebrationState.clear()]);
      await db.settings.put(data.settings);
      await db.calendarDays.bulkPut(data.calendarDays);
      await db.tasks.bulkPut(data.tasks);
      await db.dsaProblems.bulkPut(data.dsaProblems);
      await db.systemDesignTopics.bulkPut(data.systemDesignTopics ?? []);
      await db.agenticSessions.bulkPut(data.agenticSessions);
      await db.projects.bulkPut(data.projects);
      await db.references.bulkPut(data.references ?? []);
      await db.stickyNotes.bulkPut(data.stickyNotes ?? []);
      await db.celebrationState.put(data.celebrationState ?? { id: "celebrations", dsaCompletedCelebratedDates: [], fullDayCelebratedDates: [] });
    });
  },
};
