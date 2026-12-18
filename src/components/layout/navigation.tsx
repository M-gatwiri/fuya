"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { House, SlidersHorizontal, Users } from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { href: "/", label: "Home", icon: House },
  { href: "/clients", label: "Clients", icon: Users },
  { href: "/settings", label: "Settings", icon: SlidersHorizontal },
];

export function Navigation() {
  const path = usePathname();
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-10 flex gap-1.5 border-t bg-card px-3 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] md:static md:flex-col md:border-0 md:px-5 md:py-6">
      {items.map(({ href, label, icon: Icon }) => {
        const current = path === href ? "page" : path.startsWith(href + "/") ? "location" : undefined;
        return (
          <Link key={href} href={href} aria-current={current}
            className={cn(
              "flex flex-1 flex-col items-center gap-1 rounded-xl py-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-ring md:flex-row md:gap-3 md:px-4 md:py-3 md:text-base",
              current ? "bg-accent text-accent-foreground" : "text-muted-foreground hover:bg-muted",
            )}>
            <Icon aria-hidden="true" className="size-5" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
