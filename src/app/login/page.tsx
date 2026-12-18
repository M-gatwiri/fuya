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
  return <main>
    <p className="label">Client work log</p>
    <h1>Sign in to Fuya</h1>
    <LoginForm />
  </main>;
}
