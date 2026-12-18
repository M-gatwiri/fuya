"use client";

import { usePathname } from "next/navigation";
import { Logout } from "@/components/auth";
import { AddWork } from "@/components/entries/add-work";

function pageTitle(path: string) {
  if (path === "/") return "Home";
  if (path === "/settings") return "Settings";
  if (path === "/clients") return "Clients";
  if (path.endsWith("/report")) return "Report builder";
  if (path.startsWith("/clients/")) return "Client details";
  return "Fuya";
}

export function PageHeader() {
  const path = usePathname();

  return (
    <header className="flex min-h-16 items-center gap-2 border-b bg-card px-4 md:h-20 md:px-8 lg:px-10">
      <h1 className="min-w-0 flex-1 text-xl leading-tight font-bold tracking-tight md:text-2xl">
        {pageTitle(path)}
      </h1>
      <AddWork key={path} />
      <div className="md:hidden">
        <Logout compact />
      </div>
    </header>
  );
}
