"use client";

import { useEffect, useState } from "react";
import { useParams, usePathname } from "next/navigation";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EntryPanel } from "./entry-panel";

export function AddWork() {
  const [open, setOpen] = useState(false);
  const [notice, setNotice] = useState("");
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 3000);
    return () => clearTimeout(timer);
  }, [notice]);

  const params = useParams();
  const path = usePathname();
  const clientId = path.startsWith("/clients/") && typeof params.id === "string" ? params.id : undefined;
  return (
    <div className="flex items-center justify-end gap-4">
      {notice && <span role="status" className="fixed bottom-24 left-1/2 z-20 -translate-x-1/2 rounded-lg bg-primary px-4 py-2 text-sm text-primary-foreground shadow-md md:static md:translate-x-0 md:bg-transparent md:p-0 md:text-primary md:shadow-none">{notice}</span>}
      <Button onClick={() => { setNotice(""); setOpen(true); }}>
        <Plus aria-hidden="true" /> Add work
      </Button>
      {open && <EntryPanel clientId={clientId} onClose={() => setOpen(false)}
        onSaved={() => { setOpen(false); setNotice("Work saved"); }} />}
    </div>
  );
}
