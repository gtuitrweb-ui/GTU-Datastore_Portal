import { createFileRoute, Outlet, redirect, Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Bell, LogOut, Menu, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { GtuLogo } from "@/components/portal/Logo";
import { NAV } from "@/lib/nav";
import { ROLE_LABEL, type AppRole } from "@/lib/constants";
import { isDemoHost } from "@/lib/preview-host";
import type { Me } from "@/lib/me";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/app")({
  ssr: false,
  head: () => ({ meta: [{ title: "GTU Publication Portal" }, { name: "robots", content: "noindex" }] }),
  beforeLoad: async (): Promise<{ me: Me }> => {
    if (localStorage.getItem("gtu-ephemeral") === "1" && !sessionStorage.getItem("gtu-alive")) {
      await supabase.auth.signOut();
      throw redirect({ to: "/login" });
    }
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw redirect({ to: "/login" });
    const [{ data: profile }, { data: roles }] = await Promise.all([
      supabase.from("profiles").select("full_name, email, institute_id, designation, is_active, is_demo, institutes(name)").eq("id", user.id).maybeSingle(),
      supabase.from("user_roles").select("role").eq("user_id", user.id),
    ]);
    const order: AppRole[] = ["iqac_admin", "school_principal", "faculty"];
    const role = order.find((r) => roles?.some((x) => x.role === r));
    if (!profile || !profile.is_active || !role || (profile.is_demo && !isDemoHost(window.location.hostname))) {
      await supabase.auth.signOut();
      throw redirect({ to: "/login" });
    }
    return {
      me: {
        id: user.id,
        email: profile.email,
        full_name: profile.full_name,
        role,
        institute_id: profile.institute_id,
        institute_name: profile.institutes?.name ?? null,
        designation: profile.designation,
      },
    };
  },
  component: AppShell,
});

function AppShell() {
  const { me } = Route.useRouteContext();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [open, setOpen] = useState(false);
  const unread = useQuery({
    queryKey: ["notifications", "unread"],
    queryFn: async () => {
      const { count } = await supabase.from("notifications").select("id", { count: "exact", head: true }).eq("is_read", false);
      return count ?? 0;
    },
    refetchInterval: 60_000,
  });

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") navigate({ to: "/login" });
    });
    return () => data.subscription.unsubscribe();
  }, [navigate]);
  useEffect(() => setOpen(false), [pathname]);

  const items = NAV[me.role];
  const home = items[0]?.to;
  return (
    <div className="flex min-h-screen">
      <aside className={cn("fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-sidebar text-sidebar-foreground transition-transform lg:translate-x-0", open ? "translate-x-0" : "-translate-x-full")}>
        <div className="flex items-center gap-3 border-b border-sidebar-border px-4 py-4">
          <div className="shrink-0 rounded-full bg-card p-1"><GtuLogo className="h-9 w-9" /></div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">GTU Publications</p>
            <p className="truncate text-xs opacity-70">{ROLE_LABEL[me.role]}</p>
          </div>
          <Button variant="ghost" size="icon" className="ml-auto lg:hidden" onClick={() => setOpen(false)} aria-label="Close menu"><X className="h-5 w-5" /></Button>
        </div>
        <nav className="flex-1 space-y-0.5 overflow-y-auto p-3">
          {items.map((it) => {
            const active = it.to === home ? pathname === it.to : pathname.startsWith(it.to);
            return (
              <Link key={it.to} to={it.to} className={cn("flex items-center gap-3 rounded-md px-3 py-2 text-sm transition", active ? "bg-sidebar-primary text-sidebar-primary-foreground" : "opacity-85 hover:bg-sidebar-accent")}>
                <it.icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{it.label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-sidebar-border p-3">
          <p className="truncate px-2 text-sm font-medium">{me.full_name}</p>
          <p className="truncate px-2 text-xs opacity-70">{me.institute_name ?? "All GTU institutes"}</p>
          <Button variant="ghost" onClick={() => supabase.auth.signOut()} className="mt-2 flex w-full items-center gap-2 rounded-md px-2 py-2 text-sm opacity-85 hover:bg-sidebar-accent">
            <LogOut className="h-4 w-4" /> Sign out
          </Button>
        </div>
      </aside>
      {open && <div className="fixed inset-0 z-30 bg-foreground/40 lg:hidden" onClick={() => setOpen(false)} />}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b bg-background/90 px-4 backdrop-blur lg:px-8">
          <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu"><Menu /></Button>
          <p className="truncate text-sm text-muted-foreground">{me.institute_name ?? "Gujarat Technological University"}</p>
          <Link to="/app/notifications" className="relative ml-auto rounded-md p-2 hover:bg-muted" aria-label="Notifications">
            <Bell className="h-5 w-5" />
            {(unread.data ?? 0) > 0 && <span className="absolute right-1 top-1 rounded-full bg-accent px-1.5 text-[10px] font-semibold text-accent-foreground">{unread.data}</span>}
          </Link>
        </header>
        <main className="flex-1 px-4 py-6 lg:px-8"><Outlet /></main>
      </div>
    </div>
  );
}
