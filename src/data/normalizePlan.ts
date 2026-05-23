import type { AppData, CalendarDay } from "@/types";

export const PLAN_START_DATE = "2026-05-24";
export const SEED_VERSION = "2026-05-24-v3-dsa4";

const MS_PER_DAY = 86_400_000;
const iso = (date: Date) => date.toISOString().slice(0, 10);
const addDays = (start: string, days: number) => {
  const date = new Date(`${start}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return iso(date);
};
const weekday = (date: string) => new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", { weekday: "long", timeZone: "UTC" });
const daysBetween = (from: string, to: string) => Math.round((new Date(`${to}T00:00:00Z`).getTime() - new Date(`${from}T00:00:00Z`).getTime()) / MS_PER_DAY);

function weekendDates(count: number) {
  const dates: string[] = [];
  let cursor = PLAN_START_DATE;
  while (dates.length < count) {
    const day = new Date(`${cursor}T00:00:00Z`).getUTCDay();
    if (day === 0 || day === 6) dates.push(cursor);
    cursor = addDays(cursor, 1);
  }
  return dates;
}

export function normalizePlanData(data: AppData): { data: AppData; changed: boolean } {
  let changed = data.settings.startDate !== PLAN_START_DATE || data.settings.seedVersion !== SEED_VERSION || data.calendarDays[0]?.date !== PLAN_START_DATE;
  const dayDate = new Map<string, string>();
  const normalizedDays: CalendarDay[] = data.calendarDays.map((day) => {
    if (day.programDayNo < 1 || day.programDayNo > 90) return day;
    const date = addDays(PLAN_START_DATE, day.programDayNo - 1);
    dayDate.set(day.dayId, date);
    const next = {
      ...day,
      date,
      weekday: weekday(date),
      isWeekend: [0, 6].includes(new Date(`${date}T00:00:00Z`).getUTCDay()),
      outside90Day: false,
    };
    if (next.date !== day.date || next.weekday !== day.weekday || next.isWeekend !== day.isWeekend) changed = true;
    return next;
  });
  const weekends = weekendDates(Math.max(26, data.agenticSessions.length));
  const normalizedSessions = data.agenticSessions.map((session, index) => {
    const date = weekends[(session.sessionNo || index + 1) - 1] ?? session.plannedDate;
    return {
      ...session,
      plannedDate: date,
      weekday: weekday(date),
      outside90Day: daysBetween(PLAN_START_DATE, date) >= 90,
    };
  });
  const sessionByDate = new Map(normalizedSessions.map((session) => [session.plannedDate, session.aiSessionId]));
  const daysWithAi = normalizedDays.map((day) => ({ ...day, agenticSessionId: sessionByDate.get(day.date) ?? day.agenticSessionId }));
  return {
    changed,
    data: {
      ...data,
      settings: { ...data.settings, startDate: PLAN_START_DATE, seedVersion: SEED_VERSION },
      calendarDays: daysWithAi,
      tasks: data.tasks.map((task) => {
        const date = dayDate.get(task.dayId) ?? addDays(PLAN_START_DATE, Math.max(0, task.programDayNo - 1));
        return { ...task, date, dueDate: date, weekday: weekday(date) };
      }),
      dsaProblems: data.dsaProblems.map((problem) => ({ ...problem, plannedDate: addDays(PLAN_START_DATE, Math.max(0, problem.programDayNo - 1)) })),
      systemDesignTopics: (data.systemDesignTopics ?? []).map((topic) => ({ ...topic, plannedDate: addDays(PLAN_START_DATE, Math.max(0, topic.programDayNo - 1)), weekday: weekday(addDays(PLAN_START_DATE, Math.max(0, topic.programDayNo - 1))) })),
      agenticSessions: normalizedSessions,
      stickyNotes: data.stickyNotes ?? [],
      celebrationState: data.celebrationState ?? { id: "celebrations", dsaCompletedCelebratedDates: [], fullDayCelebratedDates: [] },
    },
  };
}
