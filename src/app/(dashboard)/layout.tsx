import { Suspense } from "react";
import { redirect } from "next/navigation";
import { auth } from "@/server/lib/auth";
import { getProfile } from "@/server/modules/profile";
import { Logout } from "@/components/auth";
import { Brand } from "@/components/layout/brand";
import { Navigation } from "@/components/layout/navigation";
import { QueryProvider } from "@/providers/query-provider";
import { AddWork } from "@/components/entries/add-work";
import Loading from "@/app/loading";


type Props = { children: React.ReactNode };

export default function DashboardLayout({ children }: Props) {
  return <Suspense fallback={<Loading />}><Workspace>{children}</Workspace></Suspense>;
}

async function Workspace({ children }: Props) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const profile = await getProfile(session.user.id);
  return (
    <div className="min-h-svh md:grid md:grid-cols-[16rem_minmax(0,1fr)]">
      <aside className="flex items-center justify-between border-b bg-card px-5 py-4 md:sticky md:top-0 md:h-svh md:flex-col md:items-stretch md:justify-start md:border-r md:border-b-0 md:py-8">
        <Brand />
        <Navigation />
        <div className="md:mt-auto md:border-t md:pt-6 md:wrap-anywhere">
          <strong className="hidden md:block">{profile?.name ?? session.user.name}</strong>
          <span className="mb-3 hidden text-sm text-muted-foreground md:block">{profile?.email ?? session.user.email}</span>
          <Logout />
        </div>
      </aside>
      <QueryProvider>
        <main className="mx-auto w-full max-w-6xl space-y-6 px-5 pt-8 pb-[calc(7rem+env(safe-area-inset-bottom))] md:p-12 lg:p-20">
          <AddWork />
          {children}
        </main>
      </QueryProvider>
    </div>
  );
}
