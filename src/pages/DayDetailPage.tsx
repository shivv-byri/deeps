import { useParams } from "react-router-dom";
import { DSAProblemSet } from "@/components/dsa/DSAProblemSet";
import { StickyNotes } from "@/components/notes/StickyNotes";
import { TaskCard } from "@/components/tasks/TaskCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { dayCompletion } from "@/lib/utils";
import type { AppData, DSAProblem, StickyNote, Task } from "@/types";

export function DayDetailPage({ data, onUpdateTask, onUpdateDSAProblem, onSaveNote, onDeleteNote }: { data: AppData; onUpdateTask: (task: Task) => void; onUpdateDSAProblem: (problem: DSAProblem) => void; onSaveNote: (note: StickyNote) => void; onDeleteNote: (id: string) => void }) {
  const { dayId } = useParams();
  const day = data.calendarDays.find((item) => item.dayId === dayId) ?? data.calendarDays[0];
  const tasks = data.tasks.filter((task) => task.dayId === day.dayId);
  const dsaProblems = data.dsaProblems.filter((problem) => problem.plannedDate === day.date);
  const ai = data.agenticSessions.find((session) => session.plannedDate === day.date || session.aiSessionId === day.agenticSessionId);
  const completion = dayCompletion(day, data.tasks);
  return <div className="page-shell space-y-5"><div className="rounded-lg border bg-card p-5"><p className="text-sm text-muted-foreground">{day.date} · {day.weekday}</p><h1 className="mt-1 text-5xl font-semibold text-orange-700 dark:text-orange-300">Day {day.programDayNo} <span className="text-xl text-muted-foreground">/ 90</span></h1><div className="mt-4 max-w-md"><Progress value={completion} /></div></div><DSAProblemSet title={`DSA — ${day.dsaFocus || "Problem set"}`} problems={dsaProblems} onUpdate={onUpdateDSAProblem} /><StickyNotes notes={data.stickyNotes} activeDay={day} onSave={onSaveNote} onDelete={onDeleteNote} compact /><div className="grid gap-4 xl:grid-cols-[1fr_360px]"><div className="space-y-4">{tasks.map((task) => <TaskCard key={task.taskId} task={task} onUpdate={onUpdateTask} />)}</div><aside className="space-y-4"><Card><CardHeader><CardTitle>Plan details</CardTitle></CardHeader><CardContent className="space-y-2 text-sm text-muted-foreground"><p>DSA: {day.dsaProblemText}</p><p>System Design: {day.systemDesignTopic}</p><p>Full Stack: {day.fullStackTask}</p>{ai ? <p>Agentic AI: {ai.title}</p> : null}</CardContent></Card><Card><CardHeader><CardTitle>Reflection</CardTitle></CardHeader><CardContent className="space-y-2 text-sm text-muted-foreground"><p>What went well, what went wrong, and what to revisit can be captured in task notes, blockers, and sticky notes.</p></CardContent></Card></aside></div></div>;
}
