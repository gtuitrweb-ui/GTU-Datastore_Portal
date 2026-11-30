import { portalHead } from "@/lib/head";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { PageHeader, Loading } from "@/components/portal/ui";
import { PeopleTable } from "@/components/portal/PeopleTable";
import { fetchPeople, fetchPublications, pubKey } from "@/lib/data";

export const Route = createFileRoute("/app/iqac/faculty")({
  head: () => portalHead("GTU Faculty Management", "GTU Faculty Management for the Gujarat Technological University publication management portal."), component: Page });

function Page() {
  const people = useQuery({ queryKey: ["people", "all"], queryFn: () => fetchPeople() });
  const f = { excludeDraft: true };
  const pubs = useQuery({ queryKey: pubKey(f), queryFn: () => fetchPublications(f) });
  return (
    <div>
      <PageHeader title="Faculty Management" description="Faculty across all institutes and their contributions. Add or edit accounts in User Management." />
      {people.data && pubs.data ? <PeopleTable showInstitute pubs={pubs.data} people={people.data.filter((p) => p.user_roles.some((r) => r.role === "faculty"))} /> : <Loading />}
    </div>
  );
}
