import { portalHead } from "@/lib/head";
import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/portal/ui";
import { PublicationForm } from "@/components/portal/PublicationForm";

export const Route = createFileRoute("/app/faculty/new")({
  head: () => portalHead("Add Publication", "Add Publication for the Gujarat Technological University publication management portal."), component: () => (
  <div>
    <PageHeader title="Add Publication" description="Save as a draft any time, or submit for principal review." />
    <PublicationForm />
  </div>
) });
