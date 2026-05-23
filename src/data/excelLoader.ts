import * as XLSX from "xlsx";
import type { AgenticAISession, AppData, CalendarDay, DSAProblem, Project, ReferenceResource, Status, SystemDesignTopic, Task, Track } from "@/types";
import { toISODate } from "@/lib/utils";
import { fallbackSeed } from "@/data/fallbackSeed";
import { normalizePlanData, PLAN_START_DATE, SEED_VERSION } from "@/data/normalizePlan";

const readRows = (workbook: XLSX.WorkBook, sheet: string) => {
  const ws = workbook.Sheets[sheet];
  return ws ? XLSX.utils.sheet_to_json<Record<string, unknown>>(ws, { defval: "" }) : [];
};

const text = (row: Record<string, unknown>, key: string) => String(row[key] ?? "").trim();
const num = (row: Record<string, unknown>, key: string) => Number(row[key] || 0);
const bool = (row: Record<string, unknown>, key: string) => ["yes", "true", "1"].includes(text(row, key).toLowerCase());
const status = (value: string): Status => (["Not Started", "In Progress", "Completed", "Skipped", "Revisit"].includes(value) ? (value as Status) : "Not Started");
const track = (value: string): Track => (["DSA", "System Design", "Full Stack", "Agentic AI"].includes(value) ? (value as Track) : "DSA");

export async function loadSeedFromWorkbook(): Promise<AppData> {
  try {
    const response = await fetch("/placement_prep_tracker_database_v2_24may_start.xlsx");
    if (!response.ok) throw new Error("Workbook not found");
    const buffer = await response.arrayBuffer();
    const workbook = XLSX.read(buffer, { type: "array", cellDates: false });
    const config = readRows(workbook, "config");
    const configMap = Object.fromEntries(config.map((row) => [text(row, "setting_key") || text(row, "key"), row.setting_value ?? row.value]));

    const calendarDays: CalendarDay[] = readRows(workbook, "calendar_days").map((row) => ({
      dayId: text(row, "day_id"),
      programDayNo: num(row, "program_day_no"),
      date: toISODate(row.date),
      weekday: text(row, "weekday"),
      weekNo: num(row, "week_no"),
      isWeekend: bool(row, "is_weekend"),
      outside90Day: bool(row, "outside_90_day"),
      dsaFocus: text(row, "dsa_focus"),
      dsaProblemText: text(row, "dsa_problem_text"),
      dsaRequiredCount: num(row, "dsa_required_count"),
      dsaOptionalCount: num(row, "dsa_optional_count"),
      systemDesignTopic: text(row, "system_design_topic"),
      systemDesignPace: text(row, "system_design_pace"),
      fullStackTask: text(row, "full_stack_task"),
      agenticSessionId: text(row, "agentic_session_id") || undefined,
      targetTotalMinutes: num(row, "target_total_minutes"),
      notes: text(row, "notes"),
    })).filter((day) => day.dayId);

    const tasks: Task[] = readRows(workbook, "tasks_db").map((row) => ({
      taskId: text(row, "task_id"),
      dayId: text(row, "day_id"),
      programDayNo: num(row, "program_day_no"),
      date: toISODate(row.date),
      weekday: text(row, "weekday"),
      weekNo: num(row, "week_no"),
      track: track(text(row, "track")),
      taskType: text(row, "task_type"),
      concept: text(row, "concept"),
      taskTitle: text(row, "task_title"),
      details: text(row, "details"),
      status: status(text(row, "status")),
      priority: (text(row, "priority") || "Medium") as Task["priority"],
      estimatedMinutes: num(row, "estimated_minutes"),
      actualMinutes: num(row, "actual_minutes"),
      dueDate: toISODate(row.due_date),
      completedDate: toISODate(row.completed_date) || undefined,
      deliverable: text(row, "deliverable"),
      referenceKey: text(row, "reference_key"),
      routeSlug: text(row, "website_route_slug"),
      notes: text(row, "notes"),
      timeLogs: [],
    })).filter((task) => task.taskId);

    const dsaProblems: DSAProblem[] = readRows(workbook, "dsa_problems").map((row) => ({
      problemId: text(row, "problem_id"),
      taskId: text(row, "task_id"),
      programDayNo: num(row, "program_day_no"),
      plannedDate: toISODate(row.planned_date),
      questionOrder: num(row, "question_order"),
      problemTitle: text(row, "problem_title"),
      sourcePlatform: text(row, "source_platform") || "LeetCode",
      leetcodeSlug: text(row, "leetcode_slug"),
      difficulty: (text(row, "difficulty") || "Easy") as DSAProblem["difficulty"],
      pattern: text(row, "pattern"),
      subpattern: text(row, "subpattern"),
      repeatType: text(row, "repeat_type"),
      leetcodeUrl: text(row, "leetcode_url") || text(row, "problem_url"),
      problemUrl: text(row, "problem_url") || text(row, "leetcode_url"),
      isRequired: bool(row, "is_required"),
      targetTimeMin: num(row, "target_time_min"),
      status: status(text(row, "status")),
      attempts: num(row, "attempts"),
      solvedWithoutHelp: bool(row, "solved_without_help"),
      sawHintOrSolution: bool(row, "hint_used") || bool(row, "solution_seen"),
      timeSpentMin: num(row, "time_spent_min"),
      firstSolvedDate: toISODate(row.first_solved_date) || undefined,
      redoDate1: toISODate(row.redo_date_1) || undefined,
      redoDate2: toISODate(row.redo_date_2) || undefined,
      confidenceScore: num(row, "confidence_score") || undefined,
      notes: text(row, "notes"),
    })).filter((problem) => problem.problemId);

    const systemDesignTopics: SystemDesignTopic[] = readRows(workbook, "system_design_plan").map((row) => ({
      systemDesignId: text(row, "system_design_id"),
      dayId: text(row, "day_id"),
      programDayNo: num(row, "program_day_no"),
      plannedDate: toISODate(row.planned_date),
      weekday: text(row, "weekday"),
      topic: text(row, "topic"),
      pace: text(row, "pace") || "1.5x accelerated",
      dailyOutput: text(row, "daily_output") || "5 bullet notes + 1 mini diagram + 1 tradeoff answer",
      estimatedMinutes: num(row, "estimated_minutes"),
      status: status(text(row, "status")),
      diagramLink: text(row, "diagram_link"),
      confidenceScore: num(row, "confidence_score") || undefined,
      notes: text(row, "notes"),
    })).filter((topic) => topic.systemDesignId);

    const agenticSessions: AgenticAISession[] = readRows(workbook, "agentic_ai_sessions").map((row) => ({
      aiSessionId: text(row, "ai_session_id"),
      weekendNo: num(row, "weekend_no"),
      sessionNo: num(row, "session_no"),
      plannedDate: toISODate(row.planned_date),
      weekday: text(row, "weekday"),
      outside90Day: bool(row, "outside_90_day"),
      phase: text(row, "phase"),
      title: text(row, "title"),
      concepts: text(row, "concepts"),
      taskBreakdown: text(row, "task_breakdown"),
      deliverable: text(row, "deliverable"),
      projectId: text(row, "project_id") || undefined,
      stack: text(row, "stack"),
      estimatedHours: num(row, "estimated_hours") || Math.round(num(row, "estimated_minutes") / 60),
      status: status(text(row, "status")),
      repoUrl: text(row, "repo_url"),
      demoUrl: text(row, "demo_url"),
      notes: text(row, "notes"),
    })).filter((session) => session.aiSessionId);

    const projects: Project[] = readRows(workbook, "projects").map((row) => ({
      projectId: text(row, "project_id"),
      projectName: text(row, "project_name"),
      projectType: text(row, "project_type") || "Portfolio",
      phase: text(row, "phase") || "Build",
      timeline: text(row, "timeline") || "90-day plan",
      description: text(row, "description"),
      stack: text(row, "stack") || text(row, "tech_stack"),
      status: status(text(row, "status")),
      githubUrl: text(row, "github_url"),
      liveUrl: text(row, "live_url"),
      demoUrl: text(row, "demo_url"),
      resumeBullet: text(row, "resume_bullet") || text(row, "resume_note"),
      features: ["Plan", "Core build", "Polish", "Deploy"].map((title, index) => ({ id: `${text(row, "project_id")}-${index}`, title, done: false })),
    })).filter((project) => project.projectId);

    const references: ReferenceResource[] = readRows(workbook, "references").map((row) => ({
      refKey: text(row, "ref_key") || text(row, "reference_key"),
      category: text(row, "category"),
      title: text(row, "title") || text(row, "name"),
      url: text(row, "url"),
      notes: text(row, "notes"),
    })).filter((reference) => reference.refKey);

    return normalizePlanData({
      settings: {
        id: "settings",
        userName: "Deepu",
        dailyTargetHours: Number(configMap.daily_target_hours || 3.5),
        startDate: toISODate(configMap.program_start_date ?? configMap.start_date) || calendarDays[0]?.date || PLAN_START_DATE,
        theme: "system",
        seedVersion: SEED_VERSION,
      },
      calendarDays,
      tasks,
      dsaProblems,
      systemDesignTopics,
      agenticSessions,
      projects,
      references,
      stickyNotes: [],
      celebrationState: { id: "celebrations", dsaCompletedCelebratedDates: [], fullDayCelebratedDates: [] },
    }).data;
  } catch (error) {
    console.warn("Using fallback seed data", error);
    return normalizePlanData(fallbackSeed).data;
  }
}
