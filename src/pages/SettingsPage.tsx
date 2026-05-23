import { Download, RotateCcw, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import type { AppData, UserSettings } from "@/types";

export function SettingsPage({ data, onUpdateSettings, onImport, onReset }: { data: AppData; onUpdateSettings: (settings: UserSettings) => void; onImport: (data: AppData) => void; onReset: () => void }) {
  const exportJson = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "deepu-placement-progress.json";
    anchor.click();
    URL.revokeObjectURL(url);
  };
  const importJson = async (file?: File) => {
    if (!file) return;
    onImport(JSON.parse(await file.text()) as AppData);
  };
  return <div className="page-shell space-y-5"><div><h1 className="text-2xl font-semibold">Settings</h1><p className="text-sm text-muted-foreground">Personal settings, local-first data controls, and resource management.</p></div><Card><CardHeader><CardTitle>Profile and targets</CardTitle></CardHeader><CardContent className="grid gap-3 sm:grid-cols-2"><Input value={data.settings.userName} onChange={(e) => onUpdateSettings({ ...data.settings, userName: e.target.value })} /><Input type="number" value={data.settings.dailyTargetHours} onChange={(e) => onUpdateSettings({ ...data.settings, dailyTargetHours: Number(e.target.value) })} /><Input type="date" value={data.settings.startDate} onChange={(e) => onUpdateSettings({ ...data.settings, startDate: e.target.value })} /><Select value={data.settings.theme} onChange={(e) => onUpdateSettings({ ...data.settings, theme: e.target.value as UserSettings["theme"] })}><option>system</option><option>light</option><option>dark</option></Select></CardContent></Card><Card className="border-orange-500/25"><CardHeader><CardTitle>Weekly backup reminder</CardTitle></CardHeader><CardContent className="text-sm text-muted-foreground">This app is local-first and stores progress in your browser. Export a JSON backup every week, especially before clearing browser data or switching devices. Never paste private API keys into frontend notes or settings.</CardContent></Card><Card><CardHeader><CardTitle>Data</CardTitle></CardHeader><CardContent className="flex flex-wrap gap-2"><Button onClick={exportJson}><Download className="h-4 w-4" />Export Backup</Button><label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-md border px-4 text-sm font-medium hover:bg-accent"><Upload className="h-4 w-4" />Import JSON<input type="file" accept="application/json" className="hidden" onChange={(e) => void importJson(e.target.files?.[0])} /></label><Button variant="destructive" onClick={() => window.confirm("Reset all local progress from the v2 Excel seed? This cannot be undone unless you exported a backup.") && onReset()}><RotateCcw className="h-4 w-4" />Reset progress</Button></CardContent></Card><Card><CardHeader><CardTitle>References</CardTitle></CardHeader><CardContent className="grid gap-2 md:grid-cols-2">{data.references.map((ref) => <a key={ref.refKey} className="rounded-md border p-3 text-sm hover:bg-accent" href={ref.url} target="_blank"><span className="font-medium">{ref.title}</span><p className="text-xs text-muted-foreground">{ref.category} · {ref.notes}</p></a>)}</CardContent></Card></div>;
}
