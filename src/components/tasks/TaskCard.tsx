import { CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { TimerButton } from "@/components/tasks/TimerButton";
import { minutesToHours, statusTone } from "@/lib/utils";
import type { Status, Task } from "@/types";

const statuses: Status[] = ["Not Started", "In Progress", "Completed", "Skipped", "Revisit"];

export function TaskCard({ task, onUpdate }: { task: Task; onUpdate: (task: Task) => void }) {
  return (
    <Card className={`overflow-hidden ${task.status === "Completed" ? "border-emerald-500/35 bg-emerald-500/5" : ""}`}>
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <CardTitle className="text-sm">{task.taskTitle}</CardTitle>
            <p className="mt-1 text-xs text-muted-foreground">{task.track} · {task.concept}</p>
          </div>
          <Badge className={statusTone(task.status)}>{task.status}</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">{task.details}</p>
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-md border p-3 text-sm"><span className="text-muted-foreground">Planned</span><p className="font-medium">{minutesToHours(task.estimatedMinutes)}</p></div>
          <div className="rounded-md border p-3 text-sm"><span className="text-muted-foreground">Spent</span><p className="font-medium">{minutesToHours(task.actualMinutes || 0)}</p></div>
          <div className="rounded-md border p-3 text-sm sm:hidden"><span className="text-muted-foreground">Delta</span><p className="font-medium">{task.actualMinutes > task.estimatedMinutes ? "+" : ""}{minutesToHours((task.actualMinutes || 0) - task.estimatedMinutes)}</p></div>
          <Select value={task.status} onChange={(event) => onUpdate({ ...task, status: event.target.value as Status })}>{statuses.map((item) => <option key={item}>{item}</option>)}</Select>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Input placeholder="Proof link, commit, LeetCode, deployment..." value={task.proofLink ?? ""} onChange={(event) => onUpdate({ ...task, proofLink: event.target.value })} />
          <Input type="number" min={0} placeholder="Manual minutes" value={task.actualMinutes || ""} onChange={(event) => onUpdate({ ...task, actualMinutes: Number(event.target.value || 0) })} />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Textarea placeholder="Notes" value={task.notes ?? ""} onChange={(event) => onUpdate({ ...task, notes: event.target.value })} />
          <Textarea placeholder="Blockers / mistakes / revisit points" value={task.blockers ?? ""} onChange={(event) => onUpdate({ ...task, blockers: event.target.value })} />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <TimerButton task={task} onUpdate={onUpdate} />
          <Button variant={task.status === "Completed" ? "secondary" : "success"} size="sm" onClick={() => onUpdate({ ...task, status: task.status === "Completed" ? "Not Started" : "Completed" })}>
            <CheckCircle2 className="h-4 w-4" /> {task.status === "Completed" ? "Undo" : "Complete"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
