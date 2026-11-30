import { portalHead } from "@/lib/head";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { PageHeader, Loading, Empty } from "@/components/portal/ui";
import { PublicationForm } from "@/components/portal/PublicationForm";

export const Route = createFileRoute("/app/faculty/edit/$id")({
  head: () => portalHead("Edit Publication", "Edit Publication for the Gujarat Technological University publication management portal."), component: Edit });

function Edit() {
  const { id } = Route.useParams();
  const q = useQuery({ queryKey: ["publication-raw", id], queryFn: async () => (await supabase.from("publications").select("*").eq("id", id).maybeSingle()).data });
  if (q.isLoading) return <Loading />;
  if (!q.data || !["draft", "correction_required", "rejected"].includes(q.data.status)) return <Empty>This record can't be edited right now.</Empty>;
  return (
    <div>
      <PageHeader title="Edit Publication" description="Make your corrections, then resubmit." />
      <PublicationForm initial={q.data} />
    </div>
  );
}
