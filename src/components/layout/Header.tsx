import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { GlobalSearch } from "@/components/search/GlobalSearch";
import type { AppData, UserSettings } from "@/types";

export function Header({ data, settings, currentDayNumber, onThemeChange }: { data: AppData; settings: UserSettings; currentDayNumber: number; onThemeChange: (theme: UserSettings["theme"]) => void }) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b bg-background/90 px-4 backdrop-blur sm:px-6">
      <GlobalSearch data={data} />
      <div className="rounded-md border border-orange-500/25 bg-orange-500/10 px-3 py-1.5 text-right">
        <p className="text-xs font-semibold text-orange-700 dark:text-orange-300">Day {currentDayNumber} / 90</p>
        <p className="hidden text-xs text-muted-foreground sm:block">{settings.dailyTargetHours}h target</p>
      </div>
      <ThemeToggle theme={settings.theme} onChange={onThemeChange} />
    </header>
  );
}
