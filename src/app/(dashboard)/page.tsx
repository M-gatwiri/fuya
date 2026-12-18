import { PageHeading } from "@/components/layout/page-heading";
import { Card, CardHeader, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function Home() {
  return (
    <>
      <PageHeading title="Home" />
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
      <Card>
        <CardHeader>
          <h2 className="text-xl font-semibold">Recent work</h2>
          <CardDescription className="text-base">Your latest work entries will appear here, grouped by date.</CardDescription>
        </CardHeader>
      </Card>
    </>
  );
}
