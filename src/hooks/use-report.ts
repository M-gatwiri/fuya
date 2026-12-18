"use client";

import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { requestJson } from "@/lib/api";
import { reportDraft, type Draft, type Period, type ReportData } from "@/schemas/reports";

function put(period: Period, draft?: Draft) {
  return requestJson<{ id: string }>("/api/reports", {
    method: "PUT", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...period, draft }), keepalive: Boolean(draft),
  });
}

export function useReport(period: Period) {
  return useQuery({
    queryKey: ["reports", period],
    gcTime: 0,
    refetchOnWindowFocus: false,
    queryFn: async () => {
      const { id } = await put(period);
      return requestJson<ReportData>(`/api/reports/${id}`);
    },
  });
}

// Serialize writes so a slow save cannot overwrite newer typing.
export function useReportDraft(report: ReportData) {
  const [draft, setDraft] = useState(report.draft);
  const [status, setStatus] = useState<"saved" | "saving" | "failed" | "invalid">("saved");
  const pending = useRef<(() => void) | null>(null);
  const chain = useRef(Promise.resolve());
  const version = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    function flush() { pending.current?.(); }
    window.addEventListener("pagehide", flush);
    return () => {
      window.removeEventListener("pagehide", flush);
      flush();
    };
  }, []);

  function update(changes: Partial<Draft>) {
    const next = { ...draft, ...changes };
    setDraft(next);
    clearTimeout(timer.current);
    pending.current = null;
    const current = ++version.current;
    if (!reportDraft.safeParse(next).success) {
      setStatus("invalid");
      return;
    }
    setStatus("saving");
    pending.current = () => {
      clearTimeout(timer.current);
      pending.current = null;
      chain.current = chain.current.then(async () => {
        try {
          await put(report.period, next);
          if (current === version.current) setStatus("saved");
        } catch {
          if (current === version.current) setStatus("failed");
        }
      });
    };
    timer.current = setTimeout(pending.current, 500);
  }

  return { draft, update, status };
}
