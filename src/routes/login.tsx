import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ShieldCheck, School, GraduationCap, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { GtuLogo } from "@/components/portal/Logo";
import { getDemoAccess } from "@/lib/demo.functions";
import { ROLE_LABEL, type AppRole } from "@/lib/constants";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Sign in — GTU Publication Data Management Portal" },
      { name: "description", content: "Sign in to the GTU Publication Data Management Portal." },
      { property: "og:title", content: "Sign in — GTU Publication Portal" },
      { property: "og:description", content: "Sign in to the GTU Publication Data Management Portal." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: LoginPage,
});

const ROLE_ICON: Record<AppRole, typeof ShieldCheck> = {
  iqac_admin: ShieldCheck,
  school_principal: School,
  faculty: GraduationCap,
};

function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [busy, setBusy] = useState(false);
  const demoFn = useServerFn(getDemoAccess);
  const demo = useQuery({ queryKey: ["demo-access"], queryFn: () => demoFn(), staleTime: Infinity, retry: false });

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate({ to: "/app" });
    });
  }, [navigate]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (error) {
      toast.error(error.message.includes("banned") ? "This account has been deactivated." : "Incorrect email or password.");
      return;
    }
    // Without "Remember Me" the session ends when the browser closes.
    if (remember) localStorage.removeItem("gtu-ephemeral");
    else localStorage.setItem("gtu-ephemeral", "1");
    sessionStorage.setItem("gtu-alive", "1");
    navigate({ to: "/app" });
  }

  return (
    <div className="min-h-screen border-t-4 border-accent">
      <main className="flex min-h-screen items-center justify-center px-5 py-10">
        <div className="w-full max-w-md">
          <p className="mb-4 text-center text-xs font-medium uppercase tracking-wide text-muted-foreground">Gujarat Technological University · IQAC</p>
          <div className="mb-8 flex flex-col items-center text-center">
            <GtuLogo className="h-20 w-20" />
            <h1 className="mt-4 text-2xl font-semibold text-primary">GTU Publication Data Management Portal</h1>
            <p className="mt-1 text-sm text-muted-foreground">Sign in with your university account</p>
          </div>

          <form onSubmit={onSubmit} className="space-y-4 rounded-lg border bg-card p-6 shadow-sm">
            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <Input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2">
                <Checkbox checked={remember} onCheckedChange={(v) => setRemember(v === true)} /> Remember Me
              </label>
              <Link to="/forgot-password" className="font-medium text-accent hover:underline">Forgot Password?</Link>
            </div>
            <Button type="submit" className="w-full" disabled={busy}>
              {busy && <Loader2 className="animate-spin" />} Login
            </Button>
          </form>

          {demo.data?.enabled && (
            <section className="mt-6 rounded-lg border border-dashed border-accent/40 bg-accent/5 p-4">
              <p className="text-sm font-semibold text-accent">Try Demo Accounts</p>
              <p className="mb-3 text-xs text-muted-foreground">For demonstration only. Pick a role, then click Login.</p>
              <div className="grid gap-2 sm:grid-cols-3">
                {demo.data.accounts.map((a) => {
                  const Icon = ROLE_ICON[a.role];
                  return (
                    <Button
                      variant="outline"
                      key={a.role}
                      type="button"
                      onClick={() => { setEmail(a.email); setPassword(a.password); }}
                      className="h-auto min-h-24 flex-col items-start justify-start gap-2 whitespace-normal bg-card p-3 text-left text-xs hover:border-primary"
                    >
                      <Icon className="h-4 w-4 text-primary" />
                      <span className="font-medium">Login as {ROLE_LABEL[a.role]}</span>
                    </Button>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}
