import type { AppData, CalendarDay, Project, Task } from "@/types";

const startDate = new Date("2026-05-24T00:00:00");
const tracks = ["DSA", "System Design", "Full Stack"] as const;
const dsaPatterns = ["Arrays & Hashing", "Two Pointers", "Sliding Window", "Stack", "Binary Search", "Trees", "Graphs", "Dynamic Programming"];

const calendarDays: CalendarDay[] = Array.from({ length: 90 }, (_, index) => {
  const date = new Date(startDate);
  date.setDate(startDate.getDate() + index);
  const weekday = date.toLocaleDateString("en-US", { weekday: "long" });
  return {
    dayId: `DAY${String(index + 1).padStart(3, "0")}`,
    programDayNo: index + 1,
    date: date.toISOString().slice(0, 10),
    weekday,
    weekNo: Math.floor(index / 7) + 1,
    isWeekend: weekday === "Saturday" || weekday === "Sunday",
    outside90Day: false,
    dsaFocus: dsaPatterns[index % dsaPatterns.length],
    dsaProblemText: `Pattern practice ${index + 1}`,
    systemDesignTopic: `System design topic ${index + 1}`,
    fullStackTask: `Full stack build task ${index + 1}`,
    targetTotalMinutes: 210,
  };
});

const tasks: Task[] = calendarDays.flatMap((day) =>
  tracks.map((track, i) => ({
    taskId: `${day.dayId}-${track.replace(/\s/g, "").toUpperCase()}`,
    dayId: day.dayId,
    programDayNo: day.programDayNo,
    date: day.date,
    weekday: day.weekday,
    weekNo: day.weekNo,
    track,
    taskType: i === 0 ? "Practice" : "Build",
    concept: track === "DSA" ? day.dsaFocus ?? "" : track === "System Design" ? day.systemDesignTopic ?? "" : day.fullStackTask ?? "",
    taskTitle: track === "DSA" ? day.dsaProblemText ?? "" : track === "System Design" ? day.systemDesignTopic ?? "" : day.fullStackTask ?? "",
    details: `Complete the planned ${track} work and capture notes, links, blockers, and confidence.`,
    status: "Not Started",
    priority: i === 0 ? "High" : "Medium",
    estimatedMinutes: i === 0 ? 90 : 60,
    actualMinutes: 0,
    dueDate: day.date,
    deliverable: "Notes, proof link, or completed artifact",
  })),
);

const projects: Project[] = [
  "Placement Tracker Website",
  "AI Research Assistant",
  "Autonomous Coding Agent",
  "Personal AI Chief of Staff",
  "Final Full Stack Placement Project",
].map((projectName, index) => ({
  projectId: `P${String(index).padStart(3, "0")}`,
  projectName,
  projectType: index === 0 || index === 4 ? "Full Stack" : "Agentic AI",
  phase: index < 2 ? "Foundation" : "Shipping",
  timeline: "90-day placement plan",
  description: `${projectName} portfolio project`,
  stack: "React, TypeScript, Tailwind, API, database",
  status: "Not Started",
  features: ["Plan", "Build", "Test", "Deploy"].map((title, featureIndex) => ({ id: `${index}-${featureIndex}`, title, done: false })),
}));

export const fallbackSeed: AppData = {
  settings: { id: "settings", userName: "Deepu", dailyTargetHours: 3.5, startDate: "2026-05-24", theme: "system", seedVersion: "2026-05-24-v2" },
  calendarDays,
  tasks,
  dsaProblems: calendarDays.map((day, index) => ({
    problemId: `LC${String(index + 1).padStart(3, "0")}`,
    taskId: `${day.dayId}-DSA`,
    programDayNo: day.programDayNo,
    plannedDate: day.date,
    problemTitle: day.dsaProblemText ?? `Problem ${index + 1}`,
    difficulty: index % 9 === 0 ? "Hard" : index % 3 === 0 ? "Medium" : "Easy",
    pattern: day.dsaFocus ?? dsaPatterns[index % dsaPatterns.length],
    targetTimeMin: 45,
    status: "Not Started",
    attempts: 0,
  })),
  systemDesignTopics: calendarDays.filter((day) => day.programDayNo > 1).map((day) => ({
    systemDesignId: `SD${String(day.programDayNo).padStart(3, "0")}`,
    dayId: day.dayId,
    programDayNo: day.programDayNo,
    plannedDate: day.date,
    weekday: day.weekday,
    topic: day.systemDesignTopic ?? `System design topic ${day.programDayNo}`,
    pace: "1.5x accelerated",
    dailyOutput: "5 bullet notes + 1 mini diagram + 1 tradeoff answer",
    estimatedMinutes: 60,
    status: "Not Started",
  })),
  agenticSessions: calendarDays
    .filter((day) => day.isWeekend)
    .slice(0, 26)
    .map((day, index) => ({
      aiSessionId: `AI${String(index + 1).padStart(3, "0")}`,
      weekendNo: Math.floor(index / 2) + 1,
      sessionNo: index + 1,
      plannedDate: day.date,
      weekday: day.weekday,
      outside90Day: false,
      phase: index < 8 ? "Phase 1: Foundations" : index < 14 ? "Phase 2: Frameworks" : index < 22 ? "Phase 3: Projects" : "Phase 4: Deploy & Ship",
      title: `Agentic AI session ${index + 1}`,
      concepts: "Agents, tools, memory, evaluation",
      taskBreakdown: "Study, build, document, ship",
      deliverable: "Working agent artifact or notes",
      projectId: projects[(index % 3) + 1].projectId,
      stack: "LangGraph, OpenAI/Anthropic SDK, FastAPI",
      estimatedHours: 4,
      status: "Not Started",
    })),
  projects,
  references: [],
  stickyNotes: [],
  celebrationState: { id: "celebrations", dsaCompletedCelebratedDates: [], fullDayCelebratedDates: [] },
};
