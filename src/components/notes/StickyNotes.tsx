import { CheckCircle2, MoreHorizontal, Pin, Plus, StickyNote as StickyIcon, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { cn, getTodayISO } from "@/lib/utils";
import type { CalendarDay, StickyNote } from "@/types";

const tomorrowISO = () => {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  return date.toISOString().slice(0, 10);
};

function noteAssignedDate(note: StickyNote) {
  if (note.scope === "today") return getTodayISO();
  if (note.scope === "tomorrow") return tomorrowISO();
  return note.assignedDate;
}

export function notesForDate(notes: StickyNote[], date: string) {
  return notes
    .filter((note) => note.scope === "global" || note.isPinned || noteAssignedDate(note) === date)
    .sort((a, b) => Number(b.isPinned) - Number(a.isPinned) || Number(a.isDone) - Number(b.isDone) || b.updatedAt.localeCompare(a.updatedAt));
}

export function StickyNotes({ notes, activeDay, onSave, onDelete, compact = false }: { notes: StickyNote[]; activeDay?: CalendarDay; onSave: (note: StickyNote) => void; onDelete: (id: string) => void; compact?: boolean }) {
  const date = activeDay?.date ?? getTodayISO();
  const visible = notesForDate(notes, date);
  const tomorrow = useMemo(() => notes.filter((note) => note.scope === "tomorrow" || note.assignedDate === tomorrowISO()).slice(0, 2), [notes]);
  const [quickContent, setQuickContent] = useState("");
  const [editingNote, setEditingNote] = useState<StickyNote | null>(null);

  const newNote = (content = ""): StickyNote => {
    const now = new Date().toISOString();
    return {
      id: crypto.randomUUID(),
      content,
      assignedDate: date,
      assignedDayNumber: activeDay?.programDayNo,
      scope: activeDay ? "specific_day" : "today",
      priority: "Medium",
      color: "orange",
      tag: "Reminder",
      isPinned: false,
      isDone: false,
      createdAt: now,
      updatedAt: now,
    };
  };

  const save = (note: StickyNote) => {
    onSave({ ...note, updatedAt: new Date().toISOString() });
    setEditingNote(null);
    setQuickContent("");
  };

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className={cn("font-semibold", compact ? "text-base" : "text-xl")}>Sticky Notes</h2>
          <p className="text-sm text-muted-foreground">Fast thoughts for today, tomorrow, or any prep day.</p>
        </div>
        <Button onClick={() => setEditingNote(newNote())} size="sm"><Plus className="h-4 w-4" />Add note</Button>
      </div>
      <div className="flex flex-col gap-2 rounded-lg border bg-card p-3 sm:flex-row">
        <Input value={quickContent} onChange={(event) => setQuickContent(event.target.value)} placeholder="Quick add a sticky note..." onKeyDown={(event) => { if (event.key === "Enter" && quickContent.trim()) save(newNote(quickContent.trim())); }} />
        <Button className="sm:w-36" onClick={() => quickContent.trim() ? save(newNote(quickContent.trim())) : setEditingNote(newNote())}><Plus className="h-4 w-4" />Quick add</Button>
      </div>
      {visible.length ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((note) => <StickyNoteCard key={note.id} note={note} onEdit={setEditingNote} onSave={onSave} onDelete={onDelete} />)}
        </div>
      ) : (
        <div className="rounded-lg border border-dashed bg-muted/30 p-8 text-center text-sm text-muted-foreground">
          <StickyIcon className="mx-auto mb-2 h-6 w-6" />
          No sticky notes yet. Drop a thought before it disappears.
        </div>
      )}
      {!compact && tomorrow.length ? <div className="rounded-lg border bg-card p-3"><p className="mb-2 text-sm font-medium">Tomorrow preview</p>{tomorrow.map((note) => <p key={note.id} className="text-sm text-muted-foreground">{note.content || "Untitled note"}</p>)}</div> : null}
      {editingNote ? <StickyNoteModal note={editingNote} activeDay={activeDay} onCancel={() => setEditingNote(null)} onSave={save} /> : null}
    </section>
  );
}

function StickyNoteCard({ note, onEdit, onSave, onDelete }: { note: StickyNote; onEdit: (note: StickyNote) => void; onSave: (note: StickyNote) => void; onDelete: (id: string) => void }) {
  const [open, setOpen] = useState(false);
  const update = (patch: Partial<StickyNote>) => {
    onSave({ ...note, ...patch, updatedAt: new Date().toISOString() });
    setOpen(false);
  };
  return (
    <article className={cn("relative min-h-44 overflow-visible rounded-lg border p-4 shadow-sm before:absolute before:right-0 before:top-0 before:h-8 before:w-8 before:rounded-bl-lg before:border-b before:border-l before:bg-white/35 dark:before:bg-black/20", note.color === "orange" && "border-orange-300/60 bg-orange-100/80 dark:border-orange-800/50 dark:bg-orange-950/35", note.color === "green" && "border-emerald-300/60 bg-emerald-100/75 dark:border-emerald-800/50 dark:bg-emerald-950/35", note.color === "neutral" && "border-slate-300/70 bg-slate-100/80 dark:border-slate-700 dark:bg-slate-900/70", note.isDone && "opacity-65")}>
      <div className="mb-2 flex items-start justify-between gap-2">
        <div className="min-w-0">
          {note.title ? <p className="truncate text-sm font-semibold text-muted-foreground">{note.title}</p> : null}
          {note.tag ? <p className="mt-0.5 text-xs text-muted-foreground">{note.tag}</p> : null}
        </div>
        <div className="relative z-10 shrink-0">
          <button title="Note menu" className="rounded p-1 hover:bg-black/5 dark:hover:bg-white/10" onClick={() => setOpen((value) => !value)}><MoreHorizontal className="h-4 w-4" /></button>
          {open ? (
            <div className="absolute right-0 top-7 z-30 w-44 rounded-lg border bg-card p-1 text-sm shadow-soft">
              <button className="w-full rounded px-2 py-1.5 text-left hover:bg-accent" onClick={() => { onEdit(note); setOpen(false); }}>Edit</button>
              <button className="w-full rounded px-2 py-1.5 text-left hover:bg-accent" onClick={() => update({ isPinned: !note.isPinned })}>{note.isPinned ? "Unpin" : "Pin"}</button>
              <button className="w-full rounded px-2 py-1.5 text-left hover:bg-accent" onClick={() => update({ isDone: !note.isDone })}>{note.isDone ? "Mark active" : "Mark done"}</button>
              <button className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-destructive hover:bg-destructive/10" onClick={() => onDelete(note.id)}><Trash2 className="h-4 w-4" />Delete</button>
            </div>
          ) : null}
        </div>
      </div>
      <p className={cn("whitespace-pre-wrap break-words text-xl leading-8", note.isDone && "line-through decoration-emerald-700/50")}>{note.content || "Empty note"}</p>
      <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
        {note.isPinned ? <Pin className="h-3.5 w-3.5 text-orange-700 dark:text-orange-300" /> : null}
        {note.isDone ? <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-300" /> : null}
      </div>
    </article>
  );
}

function StickyNoteModal({ note, activeDay, onCancel, onSave }: { note: StickyNote; activeDay?: CalendarDay; onCancel: () => void; onSave: (note: StickyNote) => void }) {
  const [draft, setDraft] = useState(note);
  const setScope = (scope: StickyNote["scope"]) => {
    setDraft((current) => ({
      ...current,
      scope,
      assignedDate: scope === "today" ? getTodayISO() : scope === "tomorrow" ? tomorrowISO() : scope === "specific_day" ? activeDay?.date ?? current.assignedDate : undefined,
      assignedDayNumber: scope === "specific_day" ? activeDay?.programDayNo ?? current.assignedDayNumber : undefined,
    }));
  };
  return (
    <div className="fixed inset-0 z-[90] grid place-items-center bg-black/50 p-4">
      <div className="w-full max-w-lg rounded-lg border bg-card p-5 shadow-soft">
        <h3 className="text-lg font-semibold">Sticky note</h3>
        <div className="mt-4 space-y-3">
          <Input placeholder="Optional title" value={draft.title ?? ""} onChange={(event) => setDraft({ ...draft, title: event.target.value })} />
          <Textarea className="min-h-36 text-base" placeholder="Write the thought..." value={draft.content} onChange={(event) => setDraft({ ...draft, content: event.target.value })} />
          <div className="grid gap-3 sm:grid-cols-2">
            <Select value={draft.scope} onChange={(event) => setScope(event.target.value as StickyNote["scope"])}>
              <option value="today">Today</option>
              <option value="tomorrow">Tomorrow</option>
              <option value="specific_day">Specific day</option>
              <option value="global">Global</option>
            </Select>
            <Select value={draft.color} onChange={(event) => setDraft({ ...draft, color: event.target.value as StickyNote["color"] })}>
              <option value="orange">Orange</option>
              <option value="green">Green</option>
              <option value="neutral">Neutral</option>
            </Select>
          </div>
          {draft.scope === "specific_day" ? <div className="grid gap-3 sm:grid-cols-2"><Input type="date" value={draft.assignedDate ?? ""} onChange={(event) => setDraft({ ...draft, assignedDate: event.target.value })} /><Input type="number" min={1} max={90} placeholder="Day number" value={draft.assignedDayNumber ?? ""} onChange={(event) => setDraft({ ...draft, assignedDayNumber: Number(event.target.value || 0) || undefined })} /></div> : null}
        </div>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="ghost" onClick={onCancel}>Cancel</Button>
          <Button onClick={() => onSave(draft)}>Save</Button>
        </div>
      </div>
    </div>
  );
}
