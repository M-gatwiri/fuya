"use client";

import { useState } from "react";
import { format, parseISO } from "date-fns";
import { Pencil, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useEntries, useChangeEntry } from "@/hooks/use-entries";
import { categories, type Entry } from "@/schemas/entries";
import { EntryPanel } from "./entry-panel";

type Props = { clientId?: string; filters?: { from: string; to: string; q?: string } };

export function WorkList({ clientId, filters }: Props) {
  const list = useEntries(clientId, filters);
  const change = useChangeEntry();
  const [editing, setEditing] = useState<Entry>();
  const [notice, setNotice] = useState("");

  function remove(entry: Entry) {
    if (!window.confirm(`Delete “${entry.title || entry.description.slice(0, 80)}” from ${entry.clientName}? This cannot be undone.`)) return;
    setNotice("");
    change.mutate({ id: entry.id, remove: true }, { onSuccess: () => setNotice("Entry deleted") });
  }

  return (
    <Card className="gap-3 px-5 sm:px-7">
      <h2 className="text-xl font-semibold">{clientId ? "Work history" : "Recent work"}</h2>
      {notice && <p role="status" className="text-sm text-primary">{notice}</p>}
      {change.isError && <p role="alert" className="text-destructive">{change.error.message}</p>}
      {list.isPending ? <p role="status">Loading work…</p>
        : list.isError ? <p role="alert">{list.error.message} <Button variant="link" onClick={() => list.refetch()}>Retry</Button></p>
        : !list.data.length ? <p className="text-muted-foreground">{filters ? "No work matches the selected dates and filters." : "No work logged yet. Use Add work to record your first entry."}</p>
        : list.data.map((entry, index, rows) => (
          <div key={entry.id}>
            {entry.workDate !== rows[index - 1]?.workDate && (
              <h3 className="mt-3 border-b pb-2 text-sm font-semibold text-muted-foreground">
                {format(parseISO(entry.workDate), "EEEE, d MMM yyyy")}
              </h3>
            )}
            <div className="flex items-start justify-between gap-2 pt-3">
              <div className="min-w-0 wrap-anywhere">
                <p className="text-sm text-primary">
                  {!clientId && <strong>{entry.clientName} · </strong>}
                  {categories[entry.category]} · {entry.status === "done" ? "Done" : "In progress"}
                </p>
                {entry.title && <p className="font-semibold">{entry.title}</p>}
                <p className="whitespace-pre-wrap">{entry.description}</p>
              </div>
              <div className="flex">
                <Button size="icon" variant="ghost" aria-label="Edit work" onClick={() => { change.reset(); setEditing(entry); }}><Pencil /></Button>
                <Button size="icon" variant="ghost" aria-label="Delete work" disabled={change.isPending} onClick={() => remove(entry)}><Trash2 /></Button>
              </div>
            </div>
          </div>
        ))}
      {editing && <EntryPanel entry={editing} onClose={() => setEditing(undefined)}
        onSaved={() => { setEditing(undefined); setNotice("Work updated"); }} />}
    </Card>
  );
}
