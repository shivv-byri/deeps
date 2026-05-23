import { CheckCircle2, ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { statusTone } from "@/lib/utils";
import type { DSAProblem, Status } from "@/types";

const statuses: Status[] = ["Not Started", "In Progress", "Completed", "Skipped", "Revisit"];

export function DSAProblemSet({ title, problems, onUpdate, embedded = false }: { title: string; problems: DSAProblem[]; onUpdate: (problem: DSAProblem) => void; embedded?: boolean }) {
  const required = problems.filter((problem) => problem.isRequired);
  const optional = problems.filter((problem) => !problem.isRequired);
  const completedRequired = required.filter((problem) => problem.status === "Completed").length;
  const content = (
    <>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle>{title}</CardTitle>
          <Badge className={completedRequired === required.length && required.length ? "border-emerald-500/25 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300" : "border-orange-500/25 bg-orange-500/12 text-orange-700 dark:text-orange-300"}>{completedRequired} / {required.length} required completed</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-5">
        <ProblemGroup label="Required" problems={required} onUpdate={onUpdate} />
        <ProblemGroup label="Optional" problems={optional} onUpdate={onUpdate} />
      </CardContent>
    </>
  );
  return embedded ? <div className="rounded-lg border border-orange-500/20 bg-background/40">{content}</div> : <Card className="border-orange-500/20">{content}</Card>;
}

function ProblemGroup({ label, problems, onUpdate }: { label: string; problems: DSAProblem[]; onUpdate: (problem: DSAProblem) => void }) {
  if (!problems.length) return null;
  return (
    <section className="space-y-2">
      <p className="text-sm font-semibold text-muted-foreground">{label}</p>
      <div className="space-y-3">
        {[...problems].sort((a, b) => (a.questionOrder ?? 0) - (b.questionOrder ?? 0)).map((problem) => {
          const isCompleted = problem.status === "Completed";
          return (
            <article key={problem.problemId} className={`rounded-lg border p-3 ${isCompleted ? "border-emerald-500/35 bg-emerald-500/5" : "border-border bg-background"}`}>
              <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium">{problem.questionOrder}. {problem.problemTitle}</span>
                    <Badge className={statusTone(problem.status)}>{problem.status}</Badge>
                    <Badge className="bg-secondary text-secondary-foreground">{problem.sourcePlatform}</Badge>
                    <Badge className="bg-secondary text-secondary-foreground">{problem.difficulty}</Badge>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">{problem.pattern} · {problem.subpattern} · {problem.repeatType}</p>
                </div>
                <div className="flex w-full flex-wrap gap-2 lg:w-auto lg:justify-end">
                  <a className="inline-flex h-8 flex-1 items-center justify-center gap-2 rounded-md border bg-background px-3 text-xs font-medium hover:bg-accent lg:flex-none" href={problem.problemUrl || problem.leetcodeUrl} target="_blank"><ExternalLink className="h-3.5 w-3.5" />Open</a>
                  <Button className="flex-1 lg:flex-none" variant={isCompleted ? "secondary" : "success"} size="sm" onClick={() => onUpdate({ ...problem, status: isCompleted ? "Not Started" : "Completed" })}><CheckCircle2 className="h-3.5 w-3.5" />{isCompleted ? "Undo" : "Done"}</Button>
                </div>
              </div>
              <div className="mt-3 grid gap-2 md:grid-cols-4">
                <Select value={problem.status} onChange={(e) => onUpdate({ ...problem, status: e.target.value as Status })}>{statuses.map((status) => <option key={status}>{status}</option>)}</Select>
                <Input type="number" min={0} placeholder="Time min" value={problem.timeSpentMin || ""} onChange={(e) => onUpdate({ ...problem, timeSpentMin: Number(e.target.value || 0) })} />
                <Input type="number" min={0} max={5} placeholder="Confidence 1-5" value={problem.confidenceScore || ""} onChange={(e) => onUpdate({ ...problem, confidenceScore: Number(e.target.value || 0) || undefined })} />
                <Input placeholder="Notes" value={problem.notes ?? ""} onChange={(e) => onUpdate({ ...problem, notes: e.target.value })} />
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
