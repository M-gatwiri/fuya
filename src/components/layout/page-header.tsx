import { Logout } from "@/components/auth";

type Props = {
  title: string;
  action?: React.ReactNode;
  leading?: React.ReactNode;
  children: React.ReactNode;
};

export function DashboardPage({ title, leading, action, children }: Props) {
  return (
    <div className="min-w-0">
      <header className="flex min-h-16 items-center gap-2 border-b bg-card px-4 md:h-20 md:px-8 lg:px-10">
        {leading}
        <h1 title={title} className="min-w-0 flex-1 truncate text-xl leading-tight font-bold tracking-tight md:text-2xl">
          {title}
        </h1>
        {action}
        <div className="md:hidden">
          <Logout compact />
        </div>
      </header>
      <main className="space-y-6 px-4 pt-6 pb-[calc(7rem+env(safe-area-inset-bottom))] md:px-8 md:py-8 lg:px-10">
        {children}
      </main>
    </div>
  );
}
