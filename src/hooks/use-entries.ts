"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { requestJson } from "@/lib/api";
import type { Entry, EntryFields } from "@/schemas/entries";

export function useEntries(clientId?: string, filters: { from?: string; to?: string; q?: string } = {}) {
  const params = clientId ? new URLSearchParams({ clientId, ...filters }) : new URLSearchParams({ limit: "10" });
  return useQuery({
    queryKey: ["entries", clientId ?? "recent", filters],
    queryFn: ({ signal }) => requestJson<Entry[]>(`/api/entries?${params}`, { signal }),
  });
}

type Change = { id?: string; fields: EntryFields } | { id: string; remove: true };

export function useChangeEntry() {
  const cache = useQueryClient();
  return useMutation({
    mutationFn: (change: Change) => requestJson(
      change.id ? `/api/entries/${encodeURIComponent(change.id)}` : "/api/entries",
      "remove" in change ? { method: "DELETE" } : {
        method: change.id ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(change.fields),
      }),
    onSuccess: () => Promise.all([
      cache.invalidateQueries({ queryKey: ["entries"] }),
      cache.invalidateQueries({ queryKey: ["reports"] }),
      cache.invalidateQueries({ queryKey: ["clients", "list"] }),
    ]),
  });
}
