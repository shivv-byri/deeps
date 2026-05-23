import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn, getTodayISO } from "@/lib/utils";
import type { CalendarDay } from "@/types";

export function DayCard({ day, completion }: { day: CalendarDay; completion: number }) {
  const today = getTodayISO();
  const isToday = day.date === today;
  const tone = isToday ? "border-orange-500 bg-orange-500/10" : completion === 100 ? "border-emerald-500/40" : day.date < today ? completion > 0 ? "border-orange-500/40" : "border-border opacity-80" : "border-border";
  return (
    <Link to={`/roadmap/${day.dayId}`}>
      <Card className={cn("h-full transition hover:-translate-y-0.5 hover:shadow-soft", tone)}>
        <CardContent className="space-y-3 p-4">
          <div className="flex items-start justify-between gap-3">
            <div><p className="text-sm font-semibold">Day {day.programDayNo}</p><p className="text-xs text-muted-foreground">{day.date} · {day.weekday}</p></div>
            <Badge className="bg-secondary text-secondary-foreground">{isToday ? "Today" : completion === 100 ? "Done" : day.date < today ? "Due" : "Soon"}</Badge>
          </div>
          <Progress value={completion} />
          <p className="line-clamp-2 text-xs text-muted-foreground">{[day.dsaFocus, day.systemDesignTopic, day.fullStackTask].filter(Boolean).join(" · ")}</p>
        </CardContent>
      </Card>
    </Link>
  );
}
