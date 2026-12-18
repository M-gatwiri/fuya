"use client";

import { use, useState } from "react";
import Link from "next/link";
import { ArrowLeft, FileText, Globe, Mail, Pencil, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DashboardPage } from "@/components/layout/page-header";
import { AddWork } from "@/components/entries/add-work";
import { WorkHistory } from "@/components/entries/work-history";
import { useClient, useSaveClient } from "@/hooks/use-clients";
import { ClientForm } from "./client-form";

export function ClientDetails({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const query = useClient(id);
  const save = useSaveClient(id);
  const [editing, setEditing] = useState(false);
  const [notice, setNotice] = useState("");
  const client = query.data;
  const back = (
    <Button asChild variant="ghost" size="icon" className="-ml-2">
      <Link href="/clients" aria-label="All clients"><ArrowLeft /></Link>
    </Button>
  );

  if (!client || query.isError) {
    return (
      <DashboardPage title="Clients" leading={back}>
        {query.isPending ? <p role="status">Loading client…</p>
          : <p role="alert">{query.error?.message ?? "Client unavailable."}</p>}
      </DashboardPage>
    );
  }

  const archived = Boolean(client.archivedAt);
  const contact = "inline-flex min-w-0 items-center gap-1.5 hover:text-primary hover:underline";

  return (
    <DashboardPage title={client.name} leading={back} action={!archived && <AddWork clientId={id} />}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
          {archived && <strong>Archived</strong>}
          {client.email && <a className={contact} href={`mailto:${client.email}`}>
            <Mail className="size-4 shrink-0" aria-hidden="true" /><span className="wrap-anywhere">{client.email}</span>
          </a>}
          {client.phone && <a className={contact} href={`tel:${client.phone}`}>
            <Phone className="size-4 shrink-0" aria-hidden="true" /><span className="wrap-anywhere">{client.phone}</span>
          </a>}
          {client.website && <a className={contact} href={client.website} target="_blank" rel="noopener noreferrer">
            <Globe className="size-4 shrink-0" aria-hidden="true" /><span className="wrap-anywhere">{client.website.replace(/^https?:\/\//i, "").replace(/\/$/, "")}</span>
          </a>}
        </div>
        <div className="ml-auto flex gap-2">
          <Button variant="ghost" disabled={save.isPending} onClick={() => { save.reset(); setEditing(true); }}>
            <Pencil aria-hidden="true" /> Edit client
          </Button>
          <Button asChild variant="outline"><Link href={`/clients/${id}/report`}><FileText /> Report</Link></Button>
        </div>
      </div>
      {notice && <p role="status" className="text-sm text-primary">{notice}</p>}
      <WorkHistory key={id} clientId={id} archived={archived} />
      <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-5">
        <p className="text-sm text-muted-foreground">Archiving hides this client and keeps all work history.</p>
        <Button variant="outline" disabled={save.isPending} onClick={() => {
          setNotice("");
          save.mutate({ archived: !archived }, {
            onSuccess: () => setNotice(archived ? "Client restored." : "Client archived."),
          });
        }}>{save.isPending ? "Saving…" : archived ? "Restore client" : "Archive client"}</Button>
      </div>
      {save.isError && <p role="alert" className="text-destructive">{save.error.message}</p>}
      {editing && <ClientForm client={client} onClose={() => setEditing(false)}
        onSaved={() => { setEditing(false); setNotice("Changes saved."); }} />}
    </DashboardPage>
  );
}
