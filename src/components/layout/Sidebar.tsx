import { NavLink } from "react-router-dom";
import { BarChart3, Bot, CalendarDays, CheckCircle2, Code2, FolderKanban, Home, LayoutDashboard, Network, Settings } from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { to: "/today", label: "Today", icon: Home },
  { to: "/roadmap", label: "Roadmap", icon: CalendarDays },
  { to: "/dsa", label: "DSA", icon: CheckCircle2 },
  { to: "/system-design", label: "System Design", icon: Network },
  { to: "/full-stack", label: "Full Stack", icon: Code2 },
  { to: "/agentic-ai", label: "Agentic AI", icon: Bot },
  { to: "/projects", label: "Projects", icon: FolderKanban },
  { to: "/analytics", label: "Analytics", icon: BarChart3 },
  { to: "/settings", label: "Settings", icon: Settings },
];

export function Sidebar({ currentDayNumber }: { currentDayNumber: number }) {
  return (
    <aside className="hidden w-64 shrink-0 border-r bg-card/70 backdrop-blur lg:block">
      <div className="flex h-16 items-center gap-2 border-b px-5">
        <LayoutDashboard className="h-5 w-5" />
        <div>
          <p className="text-sm font-semibold">Placement Command</p>
          <p className="text-xs text-muted-foreground">90-day prep tracker</p>
        </div>
      </div>
      <div className="m-3 rounded-lg border border-orange-500/25 bg-orange-500/10 p-4">
        <p className="text-xs font-medium uppercase tracking-wide text-orange-700 dark:text-orange-300">Today is</p>
        <p className="mt-1 text-3xl font-semibold">Day {currentDayNumber}</p>
        <p className="text-xs text-muted-foreground">of 90</p>
      </div>
      <nav className="space-y-1 p-3">
        {navItems.map((item) => (
          <NavLink key={item.to} to={item.to} className={({ isActive }) => cn("flex items-center gap-3 rounded-md px-3 py-2 text-sm text-muted-foreground transition hover:bg-accent hover:text-foreground", isActive && "bg-orange-500/10 text-orange-700 dark:text-orange-300")}>
            <item.icon className="h-4 w-4" />
            {item.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}

export function BottomNav() {
  const mobileItems = navItems.slice(0, 5);
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t bg-card/95 px-2 py-2 backdrop-blur lg:hidden">
      {mobileItems.map((item) => (
        <NavLink key={item.to} to={item.to} className={({ isActive }) => cn("flex flex-col items-center gap-1 rounded-md py-1 text-[11px] text-muted-foreground", isActive && "bg-secondary text-foreground")}>
          <item.icon className="h-4 w-4" />
          {item.label.split(" ")[0]}
        </NavLink>
      ))}
    </nav>
  );
}
