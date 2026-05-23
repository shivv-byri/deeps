import { Pause, Play, Square, TimerReset } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Task } from "@/types";

export function TimerButton({ task, onUpdate }: { task: Task; onUpdate: (task: Task) => void }) {
  const running = Boolean(task.timerStartedAt);
  const completed = task.status === "Completed";
  const start = () => onUpdate({ ...task, status: task.status === "Not Started" ? "In Progress" : task.status, timerStartedAt: new Date().toISOString() });
  const pause = () => {
    if (!task.timerStartedAt) return;
    const minutes = Math.max(1, Math.round((Date.now() - new Date(task.timerStartedAt).getTime()) / 60000));
    const log = { id: crypto.randomUUID(), taskId: task.taskId, startedAt: task.timerStartedAt, endedAt: new Date().toISOString(), minutes };
    onUpdate({ ...task, timerStartedAt: undefined, actualMinutes: (task.actualMinutes || 0) + minutes, timeLogs: [...(task.timeLogs ?? []), log] });
  };
  const stop = () => {
    if (!task.timerStartedAt) return;
    const minutes = Math.max(1, Math.round((Date.now() - new Date(task.timerStartedAt).getTime()) / 60000));
    const log = { id: crypto.randomUUID(), taskId: task.taskId, startedAt: task.timerStartedAt, endedAt: new Date().toISOString(), minutes };
    onUpdate({ ...task, timerStartedAt: undefined, actualMinutes: (task.actualMinutes || 0) + minutes, timeLogs: [...(task.timeLogs ?? []), log] });
  };
  const complete = () => {
    const next = { ...task, status: "Completed" as const, completedDate: new Date().toISOString().slice(0, 10), timerStartedAt: undefined };
    if (task.timerStartedAt) {
      const minutes = Math.max(1, Math.round((Date.now() - new Date(task.timerStartedAt).getTime()) / 60000));
      next.actualMinutes = (task.actualMinutes || 0) + minutes;
    }
    onUpdate(next);
  };
  const undo = () => onUpdate({ ...task, status: task.actualMinutes ? "In Progress" : "Not Started", completedDate: undefined, timerStartedAt: undefined });
  if (completed) {
    return (
      <div className="flex w-full flex-wrap gap-2 md:w-auto md:justify-end">
        <Button className="min-w-0 flex-1 border-emerald-500/30 bg-emerald-500/10 text-emerald-700 hover:bg-emerald-500/15 dark:text-emerald-300 md:flex-none" variant="outline" size="sm" onClick={undo}><Square className="h-3.5 w-3.5" />Undo</Button>
      </div>
    );
  }
  return (
    <div className="flex w-full flex-wrap gap-2 md:w-auto md:justify-end">
      <Button className="min-w-0 flex-1 md:flex-none" variant="outline" size="sm" onClick={running ? pause : start}>{running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}{running ? "Pause" : task.actualMinutes ? "Resume" : "Start"}</Button>
      <Button className="min-w-0 flex-1 md:flex-none" variant="ghost" size="sm" disabled={!running} onClick={stop}><TimerReset className="h-3.5 w-3.5" />Stop</Button>
      <Button className="min-w-0 flex-1 md:flex-none" variant="success" size="sm" onClick={complete}><Square className="h-3.5 w-3.5" />Complete</Button>
    </div>
  );
}
