import { BookOpen, CalendarCheck, Clock, Flame, Target } from "lucide-react";
import { ProgressCard } from "@/components/dashboard/ProgressCard";
import { StatCard } from "@/components/dashboard/StatCard";
import { DSAProblemSet } from "@/components/dsa/DSAProblemSet";
import { StickyNotes } from "@/components/notes/StickyNotes";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TaskCard } from "@/components/tasks/TaskCard";
import { TimerButton } from "@/components/tasks/TimerButton";
import { completionPercent, findCurrentDay, greetingForNow, groupBy, minutesToHours } from "@/lib/utils";
import type { AppData, DSAProblem, StickyNote, Task } from "@/types";

export function TodayPage({ data, onUpdateTask, onUpdateDSAProblem, onSaveNote, onDeleteNote }: { data: AppData; onUpdateTask: (task: Task) => void; onUpdateDSAProblem: (problem: DSAProblem) => void; onSaveNote: (note: StickyNote) => void; onDeleteNote: (id: string) => void }) {
  const day = findCurrentDay(data.calendarDays);
  const todayTasks = data.tasks.filter((task) => task.dayId === day.dayId);
  const pending = data.tasks.filter((task) => task.date < day.date && task.status !== "Completed" && task.status !== "Skipped").slice(0, 6);
  const dsaProblems = data.dsaProblems.filter((problem) => problem.plannedDate === day.date);
  const grouped = groupBy(todayTasks, (task) => task.track);
  return (
    <div className="page-shell space-y-6">
      <section className="rounded-lg border border-orange-500/25 bg-gradient-to-br from-orange-500/10 via-card to-card p-5 shadow-sm">
        <div className="grid gap-5 lg:grid-cols-[1fr_320px] lg:items-end">
          <div><p className="text-sm text-muted-foreground">{new Date().toLocaleDateString(undefined, { dateStyle: "full" })}</p><h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">{greetingForNow(data.settings.userName)}</h1><div className="mt-4 flex flex-wrap items-end gap-3"><p className="text-5xl font-semibold tracking-tight text-orange-700 dark:text-orange-300 sm:text-6xl">Day {day.programDayNo}</p><p className="pb-2 text-xl font-medium text-muted-foreground">/ 90</p></div><p className="mt-2 text-sm text-muted-foreground">{day.weekday} · Placement command center</p></div>
          <ProgressCard title="Overall progress" value={completionPercent(data.tasks.filter((task) => task.programDayNo <= 90))} detail="Placement preparation" />
        </div>
      </section>
      <section className="rounded-lg border border-orange-500/25 bg-card shadow-sm">
        <div className="border-b p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-orange-700 dark:text-orange-300">Today’s Non-Negotiables</p>
          <h2 className="mt-1 text-2xl font-semibold">Must Complete Today</h2>
          <p className="mt-1 text-sm text-muted-foreground">Your main work lives here: start timers, update notes, and close the loop.</p>
        </div>
        <div className="divide-y">
          {todayTasks.map((task) => (
            task.track === "DSA" ? (
              <div key={task.taskId} className="space-y-3 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div><Badge className="border-orange-500/25 bg-orange-500/12 text-orange-700 dark:text-orange-300">DSA</Badge><p className="mt-2 text-xs text-muted-foreground">{task.concept}</p></div>
                  <p className="text-sm text-muted-foreground">{minutesToHours(dsaProblems.reduce((sum, problem) => sum + (problem.timeSpentMin || 0), 0))} spent / {minutesToHours(task.estimatedMinutes)} planned</p>
                </div>
                <DSAProblemSet title={`DSA — ${dsaProblems[0]?.pattern || day.dsaFocus || "Today’s set"}`} problems={dsaProblems} onUpdate={onUpdateDSAProblem} embedded />
              </div>
            ) : (
              <div key={task.taskId} className={`grid min-w-0 gap-4 p-4 lg:grid-cols-[160px_minmax(0,1fr)_minmax(0,260px)] lg:items-center ${task.status === "Completed" ? "bg-emerald-500/5" : ""}`}>
                <div><Badge className={task.status === "Completed" ? "border-emerald-500/25 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300" : "border-orange-500/25 bg-orange-500/12 text-orange-700 dark:text-orange-300"}>{task.track}</Badge><p className="mt-2 text-xs text-muted-foreground">{task.status}</p></div>
                <div className="min-w-0"><p className="truncate font-medium">{task.taskTitle}</p><p className="mt-1 text-sm text-muted-foreground">{minutesToHours(task.actualMinutes || 0)} spent / {minutesToHours(task.estimatedMinutes)} planned</p><input className="mt-3 h-9 w-full rounded-md border bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring" placeholder="Quick note for this task" value={task.notes ?? ""} onChange={(event) => onUpdateTask({ ...task, notes: event.target.value })} /></div>
                <TimerButton task={task} onUpdate={onUpdateTask} />
              </div>
            )
          ))}
        </div>
      </section>
      <StickyNotes notes={data.stickyNotes} activeDay={day} onSave={onSaveNote} onDelete={onDeleteNote} />
      <div className="section-grid">
        <StatCard label="Today planned" value={minutesToHours(todayTasks.reduce((s, t) => s + t.estimatedMinutes, 0))} icon={Clock} />
        <StatCard label="Today spent" value={minutesToHours(todayTasks.reduce((s, t) => s + (t.actualMinutes || 0), 0) + dsaProblems.reduce((s, p) => s + (p.timeSpentMin || 0), 0))} icon={Flame} />
        <StatCard label="Tasks done" value={`${todayTasks.filter((t) => t.status === "Completed").length}/${todayTasks.length}`} icon={CalendarCheck} />
        <StatCard label="Pending carryover" value={pending.length} icon={Target} />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card><CardHeader><CardTitle>Pending / missed tasks</CardTitle></CardHeader><CardContent className="space-y-2 text-sm">{pending.length ? pending.map((task) => <p key={task.taskId} className="text-muted-foreground">{task.date} · {task.taskTitle}</p>) : <p className="text-muted-foreground">No carryover. Clean slate.</p>}</CardContent></Card>
        <Card><CardHeader><CardTitle>Analytics preview</CardTitle></CardHeader><CardContent className="grid grid-cols-3 gap-3 text-sm"><div className="rounded-md border p-3"><p className="text-muted-foreground">DSA done</p><p className="text-xl font-semibold text-emerald-700 dark:text-emerald-300">{dsaProblems.filter((p) => p.status === "Completed").length}/{dsaProblems.length}</p></div><div className="rounded-md border p-3"><p className="text-muted-foreground">Focus time</p><p className="text-xl font-semibold">{minutesToHours(todayTasks.reduce((s, t) => s + (t.actualMinutes || 0), 0))}</p></div><div className="rounded-md border p-3"><p className="text-muted-foreground">Day</p><p className="text-xl font-semibold text-orange-700 dark:text-orange-300">{completionPercent(todayTasks)}%</p></div></CardContent></Card>
      </div>
      <div className="grid gap-4 xl:grid-cols-[1fr_360px]">
        <div className="space-y-4">
          {Object.entries(grouped).map(([track, tasks]) => <section key={track} className="space-y-3"><div className="flex items-center justify-between"><h2 className="text-lg font-semibold">{track}</h2><Badge className="bg-secondary text-secondary-foreground">{tasks.length} tasks</Badge></div>{tasks.map((task) => <TaskCard key={task.taskId} task={task} onUpdate={onUpdateTask} />)}</section>)}
        </div>
        <aside className="space-y-4">
          <Card><CardHeader><CardTitle>What should I learn today?</CardTitle></CardHeader><CardContent className="space-y-2 text-sm text-muted-foreground"><p>{day.dsaFocus}</p><p>{day.systemDesignTopic}</p><p>{day.fullStackTask}</p></CardContent></Card>
          <Card><CardHeader><CardTitle>Today’s LeetCode problems</CardTitle></CardHeader><CardContent className="space-y-2">{dsaProblems.map((p) => <a key={p.problemId} className="block rounded-md border p-3 text-sm hover:bg-accent" href={p.leetcodeUrl} target="_blank">{p.problemTitle}<span className="ml-2 text-xs text-muted-foreground">{p.difficulty} · {p.pattern}</span></a>)}</CardContent></Card>
          <Card><CardHeader><CardTitle>Today’s deliverables</CardTitle></CardHeader><CardContent className="space-y-2 text-sm">{todayTasks.map((task) => <p key={task.taskId}>• {task.deliverable || task.taskTitle}</p>)}</CardContent></Card>
          <Card><CardHeader><CardTitle>Missed / pending</CardTitle></CardHeader><CardContent className="space-y-2 text-sm">{pending.length ? pending.map((task) => <p key={task.taskId} className="text-muted-foreground">{task.date} · {task.taskTitle}</p>) : <p className="text-muted-foreground">No carryover. Clean slate.</p>}</CardContent></Card>
        </aside>
      </div>
    </div>
  );
}
