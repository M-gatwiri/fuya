import { PageHeading } from "@/components/layout/page-heading";
import { Card, CardHeader, CardDescription } from "@/components/ui/card";
export default function Clients() {
  return (
    <>
      <PageHeading title="Clients" />
      <Card>
        <CardHeader>
          <h2 className="text-xl font-semibold">Client directory</h2>
          <CardDescription className="text-base">Client management is coming soon. You’ll be able to add contacts, track work and set report days here.</CardDescription>
        </CardHeader>
      </Card>
    </>
  );
}
