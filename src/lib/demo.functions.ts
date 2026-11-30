import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { isDemoHost } from "./preview-host";

export const getDemoAccess = createServerFn({ method: "GET" }).handler(async () => {
  const host = new URL(getRequest().url).hostname;
  if (!isDemoHost(host)) return { enabled: false as const, accounts: [] };
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data } = await supabaseAdmin.from("portal_settings").select("value").eq("key", "demo_accounts_enabled").maybeSingle();
  if (data?.value !== true) return { enabled: false as const, accounts: [] };
  const { DEMO_ACCOUNTS } = await import("./demo.server");
  return {
    enabled: true as const,
    accounts: DEMO_ACCOUNTS.map((a) => ({ role: a.role, email: a.email, password: a.password, name: a.full_name })),
  };
});

export const setDemoEnabled = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ enabled: z.boolean() }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "iqac_admin" });
    if (!isAdmin) throw new Error("Only the IQAC Administrator can change this setting");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    await supabaseAdmin.from("portal_settings").upsert({ key: "demo_accounts_enabled", value: data.enabled, updated_at: new Date().toISOString() });
    const { setDemoBan } = await import("./demo.server");
    await setDemoBan(supabaseAdmin, data.enabled);
    await supabaseAdmin.from("audit_logs").insert({ actor_id: context.userId, action: data.enabled ? "demo.enable" : "demo.disable", entity: "settings", entity_id: "demo_accounts_enabled" });
    return { ok: true };
  });
