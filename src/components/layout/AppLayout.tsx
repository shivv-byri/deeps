import { Outlet } from "react-router-dom";
import { Header } from "@/components/layout/Header";
import { Sidebar, BottomNav } from "@/components/layout/Sidebar";
import { CelebrationToast } from "@/components/dashboard/CelebrationToast";
import type { AppData, UserSettings } from "@/types";

export function AppLayout({ data, settings, currentDayNumber, onThemeChange }: { data: AppData; settings: UserSettings; currentDayNumber: number; onThemeChange: (theme: UserSettings["theme"]) => void }) {
  return (
    <div className="min-h-screen bg-background">
      <div className="flex min-h-screen">
        <Sidebar currentDayNumber={currentDayNumber} />
        <main className="min-w-0 flex-1 pb-20 lg:pb-0">
          <Header data={data} settings={settings} currentDayNumber={currentDayNumber} onThemeChange={onThemeChange} />
          <Outlet />
          <footer className="border-t px-4 py-6 text-center text-sm text-muted-foreground">Made with love just for you</footer>
        </main>
      </div>
      <BottomNav />
      <CelebrationToast />
    </div>
  );
}
