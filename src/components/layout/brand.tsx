import { Check } from "lucide-react";

export function Brand() {
  return (
    <div className="flex items-center gap-2 text-2xl font-bold tracking-tight">
      <span className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground">
        <Check aria-hidden="true" strokeWidth={3} />
      </span>
      Fuya
    </div>
  );
}
