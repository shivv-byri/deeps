import confetti from "canvas-confetti";
import type { AppData, CelebrationState, Task } from "@/types";

function fireConfetti() {
  const end = Date.now() + 6500;
  const colors = ["#f97316", "#22c55e", "#ffffff"];
  const frame = () => {
    confetti({ particleCount: 4, angle: 60, spread: 70, origin: { x: 0 }, colors });
    confetti({ particleCount: 4, angle: 120, spread: 70, origin: { x: 1 }, colors });
    if (Date.now() < end) requestAnimationFrame(frame);
  };
  frame();
}

export function showCelebration(message: string) {
  fireConfetti();
  window.dispatchEvent(new CustomEvent("deepu-celebration", { detail: { message } }));
}

export function checkAndTriggerCelebrations(data: AppData, activeDayId: string, updateCelebrationState: (state: CelebrationState) => void) {
  const day = data.calendarDays.find((item) => item.dayId === activeDayId);
  if (!day) return;
  const date = day.date;
  const state = data.celebrationState;
  const todayProblems = data.dsaProblems.filter((problem) => problem.plannedDate === date);
  const required = todayProblems.filter((problem) => problem.isRequired);
  const optional = todayProblems.filter((problem) => !problem.isRequired);
  const requiredDone = required.length > 0 && required.every((problem) => problem.status === "Completed");
  const optionalDone = optional.length > 0 && optional.every((problem) => problem.status === "Completed");

  let next = state;
  if (requiredDone && !state.dsaCompletedCelebratedDates.includes(date)) {
    showCelebration(optionalDone ? "DSA crushed for today, Deepu! Bonus problem done too. Beast mode." : "DSA crushed for today, Deepu!");
    next = { ...next, dsaCompletedCelebratedDates: [...next.dsaCompletedCelebratedDates, date] };
  }

  const coreTasks = data.tasks.filter((task) => task.dayId === activeDayId && task.track !== "DSA");
  const taskDone = (task: Task) => task.status === "Completed";
  const coreDone = requiredDone && coreTasks.every(taskDone);
  if (coreDone && !next.fullDayCelebratedDates.includes(date)) {
    showCelebration("Day completed, Deepu. Placement grind locked in.");
    next = { ...next, fullDayCelebratedDates: [...next.fullDayCelebratedDates, date] };
  }
  if (next !== state) updateCelebrationState(next);
}
