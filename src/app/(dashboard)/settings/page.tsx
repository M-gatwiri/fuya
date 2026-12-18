import { DashboardPage } from "@/components/layout/page-header";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { auth } from "@/server/lib/auth";
import { getProfile, logoConfigured } from "@/server/modules/profile";
import { ProfileForm } from "@/components/settings/profile-form";
import { LogoForm } from "@/components/settings/logo-form";

export default function Settings() {
  return (
    <DashboardPage title="Settings">
      <Suspense fallback={<p role="status">Loading profile…</p>}>
        <Profile />
      </Suspense>
    </DashboardPage>
  );
}

async function Profile() {
  const id = (await auth())?.user?.id;
  if (!id) redirect("/login");
  const profile = await getProfile(id);
  if (!profile) return <p role="alert">Account unavailable. Sign out and sign in again.</p>;
  const { name, email, phone, businessName, address, website, hours } = profile;
  return (
    <div className="max-w-4xl space-y-6">
      <LogoForm enabled={logoConfigured()} hasLogo={Boolean(profile.logoUrl)} />
      <ProfileForm initial={{ name, email, phone, businessName, address, website, hours }} />
    </div>
  );
}
