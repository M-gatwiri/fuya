"use client";

import { useState } from "react";
import { useParams, usePathname } from "next/navigation";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EntryPanel } from "./entry-panel";

export function AddWork() {
  const [open, setOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const params = useParams();
  const path = usePathname();
  const clientId = path.startsWith("/clients/") && typeof params.id === "string" ? params.id : undefined;
  return (
    <div className="flex items-center justify-end gap-4">
      {notice && <span role="status" className="text-sm text-primary">{notice}</span>}
      <Button onClick={() => { setNotice(""); setOpen(true); }}>
        <Plus aria-hidden="true" /> Add work
      </Button>
      {open && <EntryPanel clientId={clientId} onClose={() => setOpen(false)}
        onSaved={() => { setOpen(false); setNotice("Work saved"); }} />}
    </div>
  );
}
