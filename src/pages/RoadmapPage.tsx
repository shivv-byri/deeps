import { DayCard } from "@/components/dashboard/DayCard";
import { findCurrentDay } from "@/lib/utils";
import { dayCompletion } from "@/lib/utils";
import type { AppData } from "@/types";

export function RoadmapPage({ data }: { data: AppData }) {
  const current = findCurrentDay(data.calendarDays);
  return <div className="page-shell space-y-5"><div className="rounded-lg border bg-card p-5"><p className="text-sm text-muted-foreground">90-Day Roadmap</p><h1 className="mt-1 text-4xl font-semibold">Today is <span className="text-orange-700 dark:text-orange-300">Day {current.programDayNo}</span> / 90</h1><p className="mt-2 text-sm text-muted-foreground">Every day in the placement plan, color-coded by completion state.</p></div><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{data.calendarDays.filter((day) => !day.outside90Day).map((day) => <DayCard key={day.dayId} day={day} completion={dayCompletion(day, data.tasks)} />)}</div></div>;
}
