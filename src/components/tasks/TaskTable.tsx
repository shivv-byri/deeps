import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { minutesToHours, statusTone } from "@/lib/utils";
import type { Task } from "@/types";

export function TaskTable({ tasks, onUpdate }: { tasks: Task[]; onUpdate: (task: Task) => void }) {
  return (
    <div className="overflow-x-auto rounded-lg border bg-card">
      <table className="w-full min-w-[760px] text-sm">
        <thead className="bg-muted/60 text-left text-xs uppercase text-muted-foreground">
          <tr><th className="px-4 py-3">Task</th><th className="px-4 py-3">Track</th><th className="px-4 py-3">Day</th><th className="px-4 py-3">Time</th><th className="px-4 py-3">Status</th><th className="px-4 py-3"></th></tr>
        </thead>
        <tbody>
          {tasks.map((task) => (
            <tr key={task.taskId} className="border-t">
              <td className="px-4 py-3"><p className="font-medium">{task.taskTitle}</p><p className="text-xs text-muted-foreground">{task.concept}</p></td>
              <td className="px-4 py-3">{task.track}</td>
              <td className="px-4 py-3">Day {task.programDayNo}</td>
              <td className="px-4 py-3">{minutesToHours(task.actualMinutes || 0)} / {minutesToHours(task.estimatedMinutes)}</td>
              <td className="px-4 py-3"><Badge className={statusTone(task.status)}>{task.status}</Badge></td>
              <td className="px-4 py-3 text-right"><Button size="sm" variant="outline" onClick={() => onUpdate({ ...task, status: "Completed" })}>Done</Button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
