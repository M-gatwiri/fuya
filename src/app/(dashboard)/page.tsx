import { DashboardPage } from "@/components/layout/page-header";
import { AddWork } from "@/components/entries/add-work";
import { Card, CardHeader, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { WorkList } from "@/components/entries/work-list";

export default function Home() {
  return (
    <DashboardPage title="Home" action={<AddWork />}>
      <Card>
        <CardHeader>
          <h2 className="text-xl font-semibold">Reports due soon</h2>
          <CardDescription className="text-base">Set a report day for each client to see upcoming deadlines here.</CardDescription>
        </CardHeader>
        <CardFooter>
          <Button asChild variant="link" className="px-0">
            <Link href="/clients">View clients &rarr;</Link>
          </Button>
        </CardFooter>
      </Card>
      <WorkList />
    </DashboardPage>
  );
}
