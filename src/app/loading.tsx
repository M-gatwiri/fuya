import { LoaderCircle } from "lucide-react";

export default function Loading() {
  return (
    <main role="status" className="mt-[10vh] flex items-center justify-center gap-2 text-muted-foreground">
      <LoaderCircle aria-hidden="true" className="size-5 motion-safe:animate-spin" />
      Checking your session…
    </main>
  );
}
