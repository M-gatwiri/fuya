import { Card } from "@/components/ui/card";
import { PageHeading } from "@/components/layout/page-heading";
import { redirect } from "next/navigation";
import { auth } from "@/server/lib/auth";
import { LoginForm } from "@/components/auth";

import { Suspense } from "react";
import Loading from "@/app/loading";

export default function Login() {
  return (
    <Suspense fallback={<Loading />}>
      <LoginContent />
    </Suspense>
  );
}

async function LoginContent() {
  if ((await auth())?.user?.id) redirect("/");
  return (
    <main className="mx-auto mt-[10vh] max-w-md px-4">
      <Card className="rounded-2xl p-6 sm:p-10">
        <PageHeading title="Sign in to Fuya" />
        <LoginForm />
      </Card>
    </main>
  );
}
