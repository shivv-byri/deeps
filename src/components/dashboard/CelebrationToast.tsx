import { useEffect, useState } from "react";
import { CheckCircle2 } from "lucide-react";

export function CelebrationToast() {
  const [message, setMessage] = useState("");
  useEffect(() => {
    const handler = (event: Event) => {
      const detail = (event as CustomEvent<{ message: string }>).detail;
      setMessage(detail.message);
      window.setTimeout(() => setMessage(""), 5200);
    };
    window.addEventListener("deepu-celebration", handler);
    return () => window.removeEventListener("deepu-celebration", handler);
  }, []);
  if (!message) return null;
  return (
    <div className="fixed right-4 top-20 z-[80] max-w-sm rounded-lg border border-emerald-500/30 bg-card p-4 text-sm shadow-soft">
      <div className="flex gap-3">
        <CheckCircle2 className="mt-0.5 h-5 w-5 text-emerald-500" />
        <p className="font-medium">{message}</p>
      </div>
    </div>
  );
}
