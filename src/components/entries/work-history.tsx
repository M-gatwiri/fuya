"use client";

import { useState } from "react";
import { format, parseISO, startOfMonth } from "date-fns";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useEntries } from "@/hooks/use-entries";
import { historyFilters, monthBounds, workDate } from "@/lib/work-dates";
import { EntryPanel } from "./entry-panel";
import { WorkList } from "./work-list";

export function WorkHistory({ clientId, archived }: { clientId: string; archived: boolean }) {
  const [month, setMonth] = useState(() => startOfMonth(new Date()));
  const [range, setRange] = useState(() => monthBounds(month));
  const [search, setSearch] = useState("");
  const [adding, setAdding] = useState(false);
  const [saved, setSaved] = useState(false);
  const activity = useEntries(clientId, monthBounds(month));
  const days = new Set(activity.data?.map(entry => entry.workDate));
  const selected = range.from && range.from === range.to ? parseISO(range.from) : undefined;
  const valid = range.from && range.to && range.from <= range.to;

  function showMonth(date: Date) {
    setMonth(startOfMonth(date));
    setRange(monthBounds(date));
    setSaved(false);
  }

  function selectDay(date: Date | undefined) {
    if (!date) return showMonth(month);
    setMonth(startOfMonth(date));
    const day = workDate(date);
    setRange({ from: day, to: day });
    setSaved(false);
  }

  return (
    <>
      <Card className="grid items-start gap-6 px-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(16rem,32%)] lg:gap-8">
        <div className="min-w-0">
          <Calendar mode="single" weekStartsOn={1} showOutsideDays={false}
            month={month} onMonthChange={showMonth} selected={selected} onSelect={selectDay}
            className="w-full bg-card p-0 [--cell-size:2.25rem]"
            classNames={{
              day: "group/day relative flex-1 p-0 text-center",
              day_button: "h-10 min-w-0 w-full aspect-auto sm:h-12",
              caption_label: "text-lg font-semibold",
              weekday: "flex-1 text-sm font-medium text-muted-foreground",
              week: "mt-1 flex w-full border-t border-border/60 pt-1",
            }}
            modifiers={{ logged: date => days.has(workDate(date)) }}
            modifiersClassNames={{
              logged: "relative after:pointer-events-none after:absolute after:bottom-1 after:left-1/2 after:size-1.5 after:-translate-x-1/2 after:rounded-full after:bg-primary data-[selected=true]:after:bg-primary-foreground",
            }}
            labels={{
              labelDayButton: date => format(date, "EEEE, d MMMM yyyy") +
                (days.has(workDate(date)) ? ", work logged" : ""),
            }}
          />
          <div className="mt-3 flex items-center justify-between gap-2 text-xs text-muted-foreground">
            <span className="flex items-center gap-2">
              <span className="size-1.5 rounded-full bg-primary" />
              {activity.isPending ? "Loading…" : activity.isError ? "Activity unavailable" : "Work logged"}
            </span>
            <Button variant="link" size="sm" onClick={() => showMonth(new Date())}>This month</Button>
          </div>
        </div>
        <div className="min-w-0 space-y-4 lg:border-l lg:pl-6">
          <h2 className="text-xl font-semibold">Work calendar</h2>
          <label className="grid gap-2 text-sm font-medium">
            Search work
            <Input type="search" placeholder="Title, description, keyword or URL" value={search}
              maxLength={254} onChange={event => setSearch(event.target.value)} />
          </label>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1 2xl:grid-cols-2">
            {(["from", "to"] as const).map(key => (
              <label key={key} className="grid min-w-0 gap-2 text-sm font-medium">
                {key === "from" ? "From" : "To"}
                <Input type="date" required value={range[key]} onChange={event => {
                  const value = event.target.value;
                  setRange({ ...range, [key]: value });
                  if (key === "from" && value) setMonth(startOfMonth(parseISO(value)));
                  setSaved(false);
                }} />
              </label>
            ))}
          </div>
          {!valid && <p role="alert" className="text-sm text-destructive">Choose both dates with the start on or before the end.</p>}
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => { setSearch(""); showMonth(month); }}>
              Reset to {format(month, "MMMM")}
            </Button>
            {selected && !archived && range.from <= workDate(new Date()) && (
              <Button onClick={() => setAdding(true)}>
                <Plus aria-hidden="true" /> Add work for {format(selected, "d MMM")}
              </Button>
            )}
          </div>
          {saved && <p role="status" className="text-sm text-primary">Work saved</p>}
        </div>
      </Card>
      {valid && <WorkList clientId={clientId} filters={historyFilters(range, search)} />}
      {adding && <EntryPanel clientId={clientId} initialDate={range.from}
        onClose={() => setAdding(false)} onSaved={() => { setAdding(false); setSaved(true); }} />}
    </>
  );
}
