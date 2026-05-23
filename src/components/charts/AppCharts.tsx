import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ChartCard } from "@/components/charts/ChartCard";
import { completionPercent, groupBy } from "@/lib/utils";
import type { CalendarDay, DSAProblem, Task } from "@/types";

const palette = ["#059669", "#f97316", "#64748b", "#94a3b8"];

export function TrackTimeChart({ tasks }: { tasks: Task[] }) {
  const data = Object.entries(groupBy(tasks, (task) => task.track)).map(([track, items]) => ({ track, hours: Math.round(items.reduce((sum, task) => sum + (task.actualMinutes || 0), 0) / 6) / 10 }));
  return <ChartCard title="Track-wise time spent"><ResponsiveContainer><BarChart data={data}><CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.12} /><XAxis dataKey="track" /><YAxis /><Tooltip /><Bar dataKey="hours" radius={[6, 6, 0, 0]}>{data.map((_, index) => <Cell key={index} fill={palette[index % palette.length]} />)}</Bar></BarChart></ResponsiveContainer></ChartCard>;
}

export function DailyTimeChart({ tasks }: { tasks: Task[] }) {
  const data = Object.entries(groupBy(tasks, (task) => task.date)).slice(0, 90).map(([date, items]) => ({ date: date.slice(5), planned: Math.round(items.reduce((sum, task) => sum + task.estimatedMinutes, 0) / 60), actual: Math.round(items.reduce((sum, task) => sum + (task.actualMinutes || 0), 0) / 60) }));
  return <ChartCard title="Planned vs actual time"><ResponsiveContainer><LineChart data={data}><CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.12} /><XAxis dataKey="date" minTickGap={24} /><YAxis /><Tooltip /><Line dataKey="planned" stroke="#64748b" dot={false} /><Line dataKey="actual" stroke="#059669" strokeWidth={2} dot={false} /></LineChart></ResponsiveContainer></ChartCard>;
}

export function DSACharts({ problems }: { problems: DSAProblem[] }) {
  const patternData = Object.entries(groupBy(problems, (problem) => problem.pattern || "Unknown")).map(([pattern, items]) => ({ pattern, value: completionPercent(items.map((problem) => ({ status: problem.status }) as Task)) }));
  const difficultyData = Object.entries(groupBy(problems, (problem) => problem.difficulty)).map(([difficulty, items]) => ({ difficulty, solved: items.filter((problem) => problem.status === "Completed").length }));
  return (
    <>
      <ChartCard title="DSA pattern progress"><ResponsiveContainer><BarChart data={patternData.slice(0, 8)}><CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.12} /><XAxis dataKey="pattern" hide /><YAxis /><Tooltip /><Bar dataKey="value" fill="#059669" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer></ChartCard>
      <ChartCard title="Difficulty breakdown"><ResponsiveContainer><PieChart><Tooltip /><Pie data={difficultyData} dataKey="solved" nameKey="difficulty" outerRadius={92}>{difficultyData.map((_, index) => <Cell key={index} fill={palette[index % palette.length]} />)}</Pie></PieChart></ResponsiveContainer></ChartCard>
    </>
  );
}

export function WeeklyProgressChart({ days, tasks }: { days: CalendarDay[]; tasks: Task[] }) {
  const data = Object.entries(groupBy(days.filter((day) => !day.outside90Day), (day) => `W${day.weekNo}`)).map(([week, weekDays]) => ({ week, completion: completionPercent(tasks.filter((task) => weekDays.some((day) => day.dayId === task.dayId))) }));
  return <ChartCard title="Weekly progress"><ResponsiveContainer><BarChart data={data}><CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.12} /><XAxis dataKey="week" /><YAxis /><Tooltip /><Bar dataKey="completion" fill="#f97316" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer></ChartCard>;
}
