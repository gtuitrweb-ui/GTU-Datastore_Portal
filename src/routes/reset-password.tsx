import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { GtuLogo } from "@/components/portal/Logo";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Set new password — GTU Publication Portal" },
      { name: "description", content: "Choose a new password for the GTU Publication Portal." },
      { property: "og:title", content: "Set new password — GTU Publication Portal" },
      { property: "og:description", content: "Choose a new password for the GTU Publication Portal." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Reset,
});

function Reset() {
  const navigate = useNavigate();
  const [pw, setPw] = useState("");
  const [recovery, setRecovery] = useState(false);
  useEffect(() => {
    const isRecovery = new URLSearchParams(window.location.hash.slice(1)).get("type") === "recovery";
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") setRecovery(true);
    });
    if (isRecovery) setRecovery(true);
    return () => data.subscription.unsubscribe();
  }, []);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!recovery) { toast.error("Open the reset link from your email first."); return; }
    if (pw.length < 8) { toast.error("Use at least 8 characters."); return; }
    const { error } = await supabase.auth.updateUser({ password: pw });
    if (error) { toast.error("This reset link has expired. Request a new one."); return; }
    toast.success("Password updated.");
    navigate({ to: "/app" });
  }
  return (
    <div className="flex min-h-screen items-center justify-center px-6">
      <form onSubmit={submit} className="w-full max-w-sm space-y-4">
        <GtuLogo className="mx-auto h-16 w-16" />
        {!recovery && <p className="text-sm text-muted-foreground">Open the password reset link from your email, or <Link to="/forgot-password" className="text-accent underline">request a new one</Link>.</p>}
        <h1 className="text-center text-2xl font-semibold text-primary">Set a new password</h1>
        <div className="space-y-2"><Label htmlFor="pw">New password</Label><Input id="pw" type="password" required value={pw} onChange={(e) => setPw(e.target.value)} /></div>
        <Button type="submit" className="w-full" disabled={!recovery}>Update password</Button>
      </form>
    </div>
  );
}
