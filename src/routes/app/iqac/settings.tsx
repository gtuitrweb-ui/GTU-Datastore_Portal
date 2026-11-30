import { portalHead } from "@/lib/head";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Switch } from "@/components/ui/switch";
import { PageHeader, Loading } from "@/components/portal/ui";
import { setDemoEnabled } from "@/lib/demo.functions";

export const Route = createFileRoute("/app/iqac/settings")({
  head: () => portalHead("Portal Settings", "Portal Settings for the Gujarat Technological University publication management portal."), component: Page });

function Page() {
  const qc = useQueryClient();
  const setFn = useServerFn(setDemoEnabled);
  const q = useQuery({ queryKey: ["settings", "demo"], queryFn: async () => (await supabase.from("portal_settings").select("value").eq("key", "demo_accounts_enabled").maybeSingle()).data?.value === true });
  async function toggle(enabled: boolean) {
    try {
      await setFn({ data: { enabled } });
      toast.success(enabled ? "Demo accounts enabled." : "Demo accounts disabled and locked.");
      qc.invalidateQueries({ queryKey: ["settings"] });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not update.");
    }
  }
  return (
    <div className="max-w-2xl space-y-6">
      <PageHeader title="Settings" />
      <section className="flex items-start gap-4 rounded-lg border bg-card p-5">
        <div className="min-w-0 flex-1">
          <h2 className="text-base font-semibold">Demo accounts</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            When off, the three demo accounts cannot sign in and the "Try Demo Accounts" section is hidden. Turn this off before going live.
            The demo section never appears on the published site.
          </p>
        </div>
        {q.data === undefined ? <Loading /> : <Switch checked={q.data} onCheckedChange={toggle} aria-label="Demo accounts enabled" />}
      </section>
    </div>
  );
}
