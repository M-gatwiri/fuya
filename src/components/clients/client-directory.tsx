"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus, Search } from "lucide-react";
import { PageHeading } from "@/components/layout/page-heading";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useClients } from "@/hooks/use-clients";
import { ClientForm } from "./client-form";

export function ClientDirectory() {
  const [search, setSearch] = useState("");
  const [archived, setArchived] = useState(false);
  const [adding, setAdding] = useState(false);
  const [notice, setNotice] = useState("");
  const list = useClients(search.trim(), archived);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <PageHeading title="Clients" />
        <Button onClick={() => setAdding(true)}><Plus aria-hidden="true" /> Add client</Button>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <label className="relative w-full sm:max-w-sm">
          <Search className="absolute top-3 left-3 size-4 text-muted-foreground" aria-hidden="true" />
          <Input type="search" aria-label="Search clients" placeholder="Search clients, contacts or websites"
            className="h-10 bg-card pl-9" maxLength={254} value={search}
            onChange={event => { setSearch(event.target.value); setNotice(""); }} />
        </label>
        <label className="flex items-center gap-2 text-sm font-medium">
          <input type="checkbox" className="size-4 accent-primary" checked={archived}
            onChange={event => { setArchived(event.target.checked); setNotice(""); }} />
          Show archived only
        </label>
      </div>
      {notice && <p role="status" className="text-sm text-primary">{notice}</p>}
      <Card className="overflow-hidden py-0">
        {list.isPending ? <p role="status" className="p-6">Loading clients…</p>
          : list.isError ? <div role="alert" className="p-6">{list.error.message} <Button variant="link" onClick={() => list.refetch()}>Retry</Button></div>
          : !list.data.length ? (
            <p className="p-10 text-center text-muted-foreground">
              {search.trim() ? "No clients match your search." : archived ? "No archived clients." : "Add your first client to start tracking work."}
            </p>
          ) : (
            <table className="w-full table-fixed text-left text-sm">
              <thead className="bg-muted text-muted-foreground">
                <tr>
                  <th className="p-4 sm:w-1/3">Client</th>
                  <th className="hidden p-4 sm:table-cell">Website</th>
                  <th className="w-20 py-4 text-center sm:w-28">Entries this month</th>
                  <th className="w-20 py-4 text-center sm:w-28">Report day</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {list.data.map(client => (
                  <tr key={client.id} className="hover:bg-muted/50">
                    <td className="p-4 wrap-anywhere">
                      <Link href={`/clients/${client.id}`} className="font-semibold text-primary hover:underline">{client.name}</Link>
                      <span className="block text-xs text-muted-foreground sm:hidden">{client.website}</span>
                    </td>
                    <td className="hidden p-4 wrap-anywhere sm:table-cell">{client.website || "—"}</td>
                    <td className="text-center tabular-nums">{client.entryCount}</td>
                    <td className="text-center tabular-nums">{client.reportDay ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
      </Card>
      {adding && <ClientForm onClose={() => setAdding(false)} onSaved={client => {
        setAdding(false);
        setSearch("");
        setArchived(false);
        setNotice(`${client.name} added.`);
      }} />}
    </>
  );
}
