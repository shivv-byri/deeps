import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { CalendarDay, DSAProblem, ProgressStats, Status, Task } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function toISODate(value: unknown): string {
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  if (typeof value === "number") {
    const excelEpoch = new Date(Date.UTC(1899, 11, 30));
    excelEpoch.setUTCDate(excelEpoch.getUTCDate() + value);
    return excelEpoch.toISOString().slice(0, 10);
  }
  if (typeof value === "string" && value.trim()) {
    const parsed = new Date(value);
    if (!Number.isNaN(parsed.getTime())) return parsed.toISOString().slice(0, 10);
    return value.slice(0, 10);
  }
  return "";
}

export function minutesToHours(minutes: number) {
  return `${Math.floor(minutes / 60)}h ${Math.round(minutes % 60)}m`;
}

export function statusTone(status: Status) {
  return {
    Completed: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/25",
    "In Progress": "bg-orange-500/12 text-orange-700 dark:text-orange-300 border-orange-500/25",
    Revisit: "bg-orange-500/12 text-orange-700 dark:text-orange-300 border-orange-500/25",
    Skipped: "bg-muted text-muted-foreground border-border",
    "Not Started": "bg-muted text-muted-foreground border-border",
  }[status];
}

export function completionPercent(tasks: Task[]) {
  if (!tasks.length) return 0;
  return Math.round((tasks.filter((task) => task.status === "Completed").length / tasks.length) * 100);
}

export function dayCompletion(day: CalendarDay, tasks: Task[]) {
  return completionPercent(tasks.filter((task) => task.dayId === day.dayId));
}

export function getTodayISO() {
  return new Date().toISOString().slice(0, 10);
}

export function greetingForNow(name: string) {
  const hour = new Date().getHours();
  if (hour < 12) return `Heyy ${name}, good morning`;
  if (hour < 17) return `Heyy ${name}, good afternoon`;
  if (hour < 21) return `Heyy ${name}, good evening`;
  return `Heyy ${name}, good night`;
}

export function findCurrentDay(days: CalendarDay[], today = getTodayISO()) {
  const inRange = days.find((day) => day.date === today && !day.outside90Day);
  if (inRange) return inRange;
  const sorted = [...days].filter((day) => !day.outside90Day).sort((a, b) => a.date.localeCompare(b.date));
  return sorted.find((day) => day.date > today) ?? sorted[sorted.length - 1] ?? days[0];
}

export function computeStats(days: CalendarDay[], tasks: Task[], dsaProblems: DSAProblem[]): ProgressStats {
  const requiredDays = days.filter((day) => !day.outside90Day);
  const completedDays = requiredDays.filter((day) => dayCompletion(day, tasks) === 100).length;
  const studiedMinutes = tasks.reduce((sum, task) => sum + (task.actualMinutes || 0), 0);
  const today = getTodayISO();
  const overdueTasks = tasks.filter((task) => task.date < today && task.status !== "Completed" && task.status !== "Skipped").length;
  const dayDoneFlags = requiredDays.map((day) => dayCompletion(day, tasks) === 100);
  let longest = 0;
  let run = 0;
  dayDoneFlags.forEach((done) => {
    run = done ? run + 1 : 0;
    longest = Math.max(longest, run);
  });
  let current = 0;
  for (let i = requiredDays.findIndex((day) => day.date >= today) - 1; i >= 0; i -= 1) {
    if (dayCompletion(requiredDays[i], tasks) !== 100) break;
    current += 1;
  }
  return {
    overallCompletion: completionPercent(tasks.filter((task) => task.programDayNo <= 90)),
    totalDaysCompleted: completedDays,
    currentStreak: current,
    longestStreak: longest,
    totalHoursStudied: Math.round((studiedMinutes / 60) * 10) / 10,
    averageHoursPerDay: completedDays ? Math.round((studiedMinutes / 60 / completedDays) * 10) / 10 : 0,
    dsaSolved: dsaProblems.filter((problem) => problem.status === "Completed").length,
    projectsCompleted: 0,
    pendingTasks: tasks.filter((task) => task.status !== "Completed").length,
    overdueTasks,
  };
}

export function groupBy<T>(items: T[], keyFn: (item: T) => string) {
  return items.reduce<Record<string, T[]>>((acc, item) => {
    const key = keyFn(item);
    acc[key] = acc[key] ?? [];
    acc[key].push(item);
    return acc;
  }, {});
}
