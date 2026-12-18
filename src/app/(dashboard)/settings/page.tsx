import { PageHeading } from "@/components/layout/page-heading";
import { Card, CardHeader, CardDescription } from "@/components/ui/card";
export default function Settings() {
  return (
    <>
      <PageHeading title="Settings" />
      <Card>
        <CardHeader>
          <h2 className="text-xl font-semibold">Business profile</h2>
          <CardDescription className="text-base">Profile editing is coming soon. Your logo and contact details will appear on client reports.</CardDescription>
        </CardHeader>
      </Card>
    </>
  );
}
