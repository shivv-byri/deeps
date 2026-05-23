import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { UserSettings } from "@/types";

export function applyTheme(theme: UserSettings["theme"]) {
  const isDark = theme === "dark" || (theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", isDark);
  document.documentElement.style.colorScheme = isDark ? "dark" : "light";
}

export function ThemeToggle({ theme, onChange }: { theme: UserSettings["theme"]; onChange: (theme: UserSettings["theme"]) => void }) {
  const next = theme === "dark" ? "light" : "dark";
  return (
    <Button variant="ghost" size="icon" title="Toggle theme" onClick={() => onChange(next)}>
      <Sun className="h-4 w-4 dark:hidden" />
      <Moon className="hidden h-4 w-4 dark:block" />
    </Button>
  );
}
