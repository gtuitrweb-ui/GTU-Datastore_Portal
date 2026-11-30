import { portalHead } from "@/lib/head";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { PageHeader, Loading } from "@/components/portal/ui";
import { PeopleTable } from "@/components/portal/PeopleTable";
import { fetchPeople, fetchPublications, pubKey } from "@/lib/data";
import { useMe } from "@/lib/me";

export const Route = createFileRoute("/app/principal/faculty")({
  head: () => portalHead("Institute Faculty Members", "Institute Faculty Members for the Gujarat Technological University publication management portal."), component: Page });

function Page() {
  const me = useMe();
  const people = useQuery({ queryKey: ["people", me.institute_id], queryFn: () => fetchPeople(me.institute_id ?? "") });
  const f = { instituteId: me.institute_id ?? "", excludeDraft: true };
  const pubs = useQuery({ queryKey: pubKey(f), queryFn: () => fetchPublications(f) });
  return (
    <div>
      <PageHeader title="Faculty Members" description="Faculty of your institute and their publication contributions." />
      {people.data && pubs.data ? <PeopleTable people={people.data.filter((p) => p.user_roles.some((r) => r.role === "faculty"))} pubs={pubs.data} /> : <Loading />}
    </div>
  );
}
