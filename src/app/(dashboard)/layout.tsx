import { Suspense } from "react";
import { redirect } from "next/navigation";
import { auth } from "@/server/lib/auth";
import { getProfile } from "@/server/modules/profile";
import { Logout } from "@/components/auth";
import { Brand } from "@/components/layout/brand";
import { Navigation } from "@/components/layout/navigation";
import { QueryProvider } from "@/providers/query-provider";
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
      <aside className="bg-card md:sticky md:top-0 md:flex md:h-svh md:flex-col md:border-r">
        <div className="hidden h-20 shrink-0 items-center border-b px-6 md:flex">
          <Brand />
        </div>
        <Navigation />
        <div className="mx-5 mt-auto hidden border-t py-6 wrap-anywhere md:block">
          <strong>{profile?.name ?? session.user.name}</strong>
          <span className="mb-3 block text-sm text-muted-foreground">{profile?.email ?? session.user.email}</span>
          <Logout />
        </div>
      </aside>
      <QueryProvider>{children}</QueryProvider>
    </div>
  );
}
