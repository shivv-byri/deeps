import { useEffect } from "react";
import { Route, Routes } from "react-router-dom";
import { AppLayout } from "@/components/layout/AppLayout";
import { applyTheme } from "@/components/layout/ThemeToggle";
import { Card, CardContent } from "@/components/ui/card";
import { useAppData } from "@/hooks/useAppData";
import { checkAndTriggerCelebrations } from "@/lib/celebrations";
import { findCurrentDay } from "@/lib/utils";
import { AnalyticsPage } from "@/pages/AnalyticsPage";
import { DayDetailPage } from "@/pages/DayDetailPage";
import { DSAPage } from "@/pages/DSAPage";
import { ProjectsPage } from "@/pages/ProjectsPage";
import { RoadmapPage } from "@/pages/RoadmapPage";
import { SettingsPage } from "@/pages/SettingsPage";
import { NotFoundPage } from "@/pages/NotFoundPage";
import { TodayPage } from "@/pages/TodayPage";
import { AgenticAIPage, FullStackPage, SystemDesignPage } from "@/pages/TrackPages";

export function App() {
  const { data, loading, updateTask, updateSettings, updateProject, updateAgenticSession, updateDSAProblem, updateSystemDesignTopic, upsertStickyNote, deleteStickyNote, updateCelebrationState, importData, resetData } = useAppData();
  useEffect(() => {
    const theme = data?.settings?.theme ?? (localStorage.getItem("deepu-theme") as "light" | "dark" | "system" | null) ?? "system";
    applyTheme(theme);
    localStorage.setItem("deepu-theme", theme);
  }, [data?.settings]);

  useEffect(() => {
    if (!data) return;
    const activeDay = findCurrentDay(data.calendarDays);
    checkAndTriggerCelebrations(data, activeDay.dayId, updateCelebrationState);
  }, [data, updateCelebrationState]);

  if (loading || !data) {
    return <div className="grid min-h-screen place-items-center bg-background p-4"><Card className="w-full max-w-sm"><CardContent className="p-6"><div className="h-2 w-full overflow-hidden rounded-full bg-secondary"><div className="h-full w-1/2 animate-pulse rounded-full bg-primary" /></div><p className="mt-4 text-sm text-muted-foreground">Loading Deepu’s placement command center...</p></CardContent></Card></div>;
  }

  const currentDay = findCurrentDay(data.calendarDays);
  const currentDayNumber = currentDay.programDayNo;

  return (
    <Routes>
      <Route element={<AppLayout data={data} settings={data.settings} currentDayNumber={currentDayNumber} onThemeChange={(theme) => updateSettings({ ...data.settings, theme })} />}>
        <Route path="/" element={<TodayPage data={data} onUpdateTask={updateTask} onUpdateDSAProblem={updateDSAProblem} onSaveNote={upsertStickyNote} onDeleteNote={deleteStickyNote} />} />
        <Route path="/today" element={<TodayPage data={data} onUpdateTask={updateTask} onUpdateDSAProblem={updateDSAProblem} onSaveNote={upsertStickyNote} onDeleteNote={deleteStickyNote} />} />
        <Route path="/roadmap" element={<RoadmapPage data={data} />} />
        <Route path="/roadmap/:dayId" element={<DayDetailPage data={data} onUpdateTask={updateTask} onUpdateDSAProblem={updateDSAProblem} onSaveNote={upsertStickyNote} onDeleteNote={deleteStickyNote} />} />
        <Route path="/dsa" element={<DSAPage data={data} onUpdateDSAProblem={updateDSAProblem} />} />
        <Route path="/system-design" element={<SystemDesignPage data={data} onUpdateTask={updateTask} onUpdateSystemDesignTopic={updateSystemDesignTopic} />} />
        <Route path="/full-stack" element={<FullStackPage data={data} onUpdateTask={updateTask} />} />
        <Route path="/agentic-ai" element={<AgenticAIPage data={data} onUpdateAgentic={updateAgenticSession} />} />
        <Route path="/projects" element={<ProjectsPage data={data} onUpdateProject={updateProject} />} />
        <Route path="/analytics" element={<AnalyticsPage data={data} />} />
        <Route path="/settings" element={<SettingsPage data={data} onUpdateSettings={updateSettings} onImport={importData} onReset={resetData} />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
