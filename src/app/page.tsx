import { redirect } from "next/navigation";
import { auth } from "@/server/lib/auth";
import { Logout } from "@/components/auth";

import { Suspense } from "react";
import Loading from "@/app/loading";

export default function Home() {
  return (
    <Suspense fallback={<Loading />}>
      <HomeContent />
    </Suspense>
  );
}

async function HomeContent() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  return <main>
    <p className="label">Home</p>
    <h1>Welcome, {session.user.name}</h1>
    <p>Signed in as {session.user.email}</p>
    <Logout />
  </main>;
}
