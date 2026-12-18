"use client";

import { use, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useClient, useSaveClient } from "@/hooks/use-clients";
import { ClientForm } from "./client-form";
import { WorkHistory } from "@/components/entries/work-history";

export function ClientDetails({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const query = useClient(id);
  const save = useSaveClient(id);
  const [editing, setEditing] = useState(false);
  const [notice, setNotice] = useState("");
  const client = query.data;
  const back = <Link href="/clients" className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline">
    <ArrowLeft className="size-4" aria-hidden="true" /> All clients
  </Link>;

  if (query.isPending) return <p role="status">Loading client…</p>;
  if (!client || query.isError) return <>{back}<p role="alert">{query.error?.message ?? "Client unavailable."}</p></>;

  const archived = Boolean(client.archivedAt);
  const details = [
    ["Contact person", client.contactName],
    ["Email", client.email],
    ["Phone", client.phone],
    ["Monthly report day", client.reportDay],
    ["Website", client.website],
    ["Address", client.address],
  ];

  return (
    <>
      {back}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          {archived && <p className="text-sm font-medium text-muted-foreground">Archived</p>}
          <h2 className="text-2xl font-bold tracking-tight wrap-anywhere">{client.name}</h2>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="outline"><Link href={`/clients/${id}/report`}>Report</Link></Button>
          <Button disabled={save.isPending} onClick={() => { save.reset(); setEditing(true); }}>
            <Pencil aria-hidden="true" /> Edit client
          </Button>
        </div>
      </div>
      {notice && <p role="status" className="text-sm text-primary">{notice}</p>}
      <Card>
        <CardContent>
          <dl className="grid gap-6 sm:grid-cols-2">
            {details.map(([label, value]) => (
              <div key={label}>
                <dt className="text-sm text-muted-foreground">{label}</dt>
                <dd className="mt-1 wrap-anywhere">{value || "—"}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-6 border-t pt-5">
            <h2 className="font-semibold">Private notes</h2>
            <p className="text-sm text-muted-foreground">Excluded from client reports.</p>
            <p className="mt-3 whitespace-pre-wrap wrap-anywhere">{client.notes || "No private notes."}</p>
          </div>
        </CardContent>
      </Card>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">Archiving hides this client and keeps all work history.</p>
        <Button variant="outline" disabled={save.isPending} onClick={() => {
          setNotice("");
          save.mutate({ archived: !archived }, {
            onSuccess: () => setNotice(archived ? "Client restored." : "Client archived."),
          });
        }}>{save.isPending ? "Saving…" : archived ? "Restore client" : "Archive client"}</Button>
      </div>
      {save.isError && <p role="alert" className="text-destructive">{save.error.message}</p>}
      <WorkHistory key={id} clientId={id} archived={archived} />
      {editing && <ClientForm client={client} onClose={() => setEditing(false)}
        onSaved={() => { setEditing(false); setNotice("Changes saved."); }} />}
    </>
  );
}
