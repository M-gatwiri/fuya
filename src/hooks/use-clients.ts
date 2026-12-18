"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { requestJson } from "@/lib/api";
import type { Client, ClientPatch, DirectoryRow } from "@/schemas/clients";

export function useClients(search: string, archived: boolean) {
  const params = new URLSearchParams({ search, archived: String(archived) });
  return useQuery({
    queryKey: ["clients", "list", search, archived],
    queryFn: ({ signal }) => requestJson<DirectoryRow[]>(`/api/clients?${params}`, { signal }),
  });
}

export function useClient(id: string) {
  return useQuery({
    queryKey: ["clients", "detail", id],
    queryFn: ({ signal }) => requestJson<Client>(`/api/clients/${encodeURIComponent(id)}`, { signal }),
  });
}

export function useSaveClient(id?: string) {
  const cache = useQueryClient();
  return useMutation({
    mutationFn: (fields: ClientPatch) => requestJson<Client>(
      id ? `/api/clients/${encodeURIComponent(id)}` : "/api/clients",
      { method: id ? "PATCH" : "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(fields) },
    ),
    onSuccess(client) {
      cache.setQueryData(["clients", "detail", client.id], client);
      return cache.invalidateQueries({ queryKey: ["clients", "list"] });
    },
  });
}
