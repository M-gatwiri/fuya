"use client";

import Image from "next/image";
import { useState } from "react";
import { ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { maxLogoBytes } from "@/schemas/profile";

export function LogoForm({ enabled, hasLogo }: { enabled: boolean; hasLogo: boolean }) {
  const [version, setVersion] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function upload(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const file = data.get("logo");
    if (!(file instanceof File) || !file.size || file.size > maxLogoBytes) {
      setError("Choose a PNG or JPEG up to 2 MB.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/profile/logo", { method: "POST", body: data });
      if (!response.ok) {
        setError((await response.json()).error.message);
        return;
      }
      form.reset();
      setVersion(Date.now());
    } catch {
      setError("Logo upload failed. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <CardContent className="flex flex-col gap-5 sm:flex-row sm:items-center">
        <div className="grid size-20 shrink-0 place-items-center rounded-xl border bg-muted text-muted-foreground">
          {hasLogo || version > 0
            ? <Image unoptimized width={80} height={80} className="size-full object-contain" alt="Business logo" src={`/api/profile/logo?v=${version}`} />
            : <ImageIcon aria-hidden="true" />}
        </div>
        <div className="min-w-0 space-y-2">
          <h2 className="text-xl font-semibold">Business logo</h2>
          {enabled ? (
            <form onSubmit={upload} className="space-y-2">
              <label htmlFor="logo" className="text-sm text-muted-foreground">PNG or JPEG, up to 2 MB and 16 megapixels.</label>
              <div className="flex flex-wrap gap-3">
                <Input id="logo" type="file" name="logo" className="sm:w-64" accept="image/png,image/jpeg" required disabled={busy} />
                <Button type="submit" variant="outline" disabled={busy}>{busy ? "Uploading…" : "Upload logo"}</Button>
              </div>
              {error ? <p role="alert" className="text-sm text-destructive">{error}</p>
                : version > 0 && <p role="status" className="text-sm text-primary">Logo saved</p>}
            </form>
          ) : <p className="text-sm text-muted-foreground">Logo uploads will be available once private storage is connected.</p>}
        </div>
      </CardContent>
    </Card>
  );
}
