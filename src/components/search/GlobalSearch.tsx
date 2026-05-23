import React from "react";
import { Link } from "react-router-dom";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { findCurrentDay } from "@/lib/utils";
import type { AppData } from "@/types";

type Result = { group: string; title: string; meta: string; href: string };

const haystack = (...values: unknown[]) => values.filter(Boolean).join(" ").toLowerCase();

export function GlobalSearch({ data }: { data: AppData }) {
  const today = findCurrentDay(data.calendarDays);
  const search = (query: string): Result[] => {
    const normalized = query.trim().toLowerCase().replace(/\s+/g, " ");
    if (!normalized) return [];
    const isToday = normalized === "today";
    const match = (...values: unknown[]) => isToday ? haystack(...values).includes(today.date) || haystack(...values).includes(`day ${today.programDayNo}`) : haystack(...values).includes(normalized);
    return [
      ...data.tasks.filter((task) => match(task.taskTitle, task.details, task.track, task.concept, task.status, task.notes, task.date, `day ${task.programDayNo}`)).map((task) => ({ group: "Tasks", title: task.taskTitle, meta: `${task.track} · Day ${task.programDayNo} · ${task.status}`, href: `/roadmap/${task.dayId}` })),
      ...data.dsaProblems.filter((problem) => match(problem.problemTitle, problem.pattern, problem.subpattern, problem.sourcePlatform, problem.difficulty, problem.status, problem.notes, problem.plannedDate, `day ${problem.programDayNo}`, "leetcode")).map((problem) => ({ group: "DSA Problems", title: problem.problemTitle, meta: `${problem.pattern} · ${problem.sourcePlatform} · ${problem.difficulty}`, href: "/dsa" })),
      ...data.systemDesignTopics.filter((topic) => match(topic.topic, topic.pace, topic.dailyOutput, topic.status, topic.notes, topic.plannedDate, `day ${topic.programDayNo}`)).map((topic) => ({ group: "System Design", title: topic.topic, meta: `${topic.pace} · Day ${topic.programDayNo}`, href: "/system-design" })),
      ...data.agenticSessions.filter((session) => match(session.title, session.phase, session.concepts, session.taskBreakdown, session.deliverable, session.stack, session.status, session.notes, session.plannedDate)).map((session) => ({ group: "Agentic AI", title: session.title, meta: `${session.phase} · ${session.weekday}`, href: "/agentic-ai" })),
      ...data.projects.filter((project) => match(project.projectName, project.description, project.stack, project.status, project.resumeBullet, project.notes)).map((project) => ({ group: "Projects", title: project.projectName, meta: `${project.status} · ${project.stack}`, href: "/projects" })),
      ...data.stickyNotes.filter((note) => match(note.title, note.content, note.tag, note.priority, note.scope, note.assignedDate, `day ${note.assignedDayNumber}`)).map((note) => ({ group: "Sticky Notes", title: note.title || note.content.slice(0, 50) || "Untitled note", meta: `${note.priority} · ${note.tag ?? "Note"}`, href: note.assignedDayNumber ? `/roadmap/DAY${String(note.assignedDayNumber).padStart(3, "0")}` : "/today" })),
      ...data.calendarDays.filter((day) => match(day.dsaFocus, day.dsaProblemText, day.systemDesignTopic, day.fullStackTask, day.date, day.weekday, `day ${day.programDayNo}`, isToday ? today.date : "")).map((day) => ({ group: "Roadmap Days", title: `Day ${day.programDayNo}`, meta: `${day.date} · ${day.dsaFocus || day.fullStackTask || "Roadmap"}`, href: `/roadmap/${day.dayId}` })),
    ].slice(0, 30);
  };

  return <SearchBox runSearch={search} />;
}

function SearchBox({ runSearch }: { runSearch: (query: string) => Result[] }) {
  const [query, setQuery] = React.useState("");
  const results = runSearch(query);
  const grouped = results.reduce<Record<string, Result[]>>((acc, result) => {
    acc[result.group] = acc[result.group] ?? [];
    acc[result.group].push(result);
    return acc;
  }, {});
  return (
    <div className="relative max-w-xl flex-1">
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <Input className="pl-9" placeholder="Search tasks, DSA, notes, projects..." value={query} onChange={(event) => setQuery(event.target.value)} />
      {query.trim() ? (
        <div className="absolute left-0 right-0 top-12 z-50 max-h-[70vh] overflow-y-auto rounded-lg border bg-card p-2 shadow-soft">
          {results.length ? Object.entries(grouped).map(([group, items]) => (
            <section key={group} className="py-1">
              <Badge className="mb-1 bg-secondary text-secondary-foreground">{group}</Badge>
              {items.map((item, index) => <Link key={`${group}-${index}-${item.title}`} to={item.href} onClick={() => setQuery("")} className="block rounded-md px-3 py-2 hover:bg-accent"><p className="truncate text-sm font-medium">{item.title}</p><p className="truncate text-xs text-muted-foreground">{item.meta}</p></Link>)}
            </section>
          )) : <p className="p-4 text-center text-sm text-muted-foreground">No matching results found.</p>}
        </div>
      ) : null}
    </div>
  );
}
