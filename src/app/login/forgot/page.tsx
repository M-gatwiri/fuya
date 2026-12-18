import Link from "next/link";
import { ForgotForm } from "@/components/auth/recovery";
import { Card } from "@/components/ui/card";
import { PageHeading } from "@/components/layout/page-heading";

export default function RecoveryPage() {
  return (
    <main className="mx-auto mt-[10vh] max-w-md px-4">
      <Card className="rounded-2xl p-6 sm:p-10">
        <PageHeading title="Forgot password?" />
        <ForgotForm />
        <Link className="text-center text-sm font-medium text-primary hover:underline" href="/login">Back to sign in</Link>
      </Card>
    </main>
  );
}
