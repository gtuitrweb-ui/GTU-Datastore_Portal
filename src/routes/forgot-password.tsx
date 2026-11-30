import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { GtuLogo } from "@/components/portal/Logo";

export const Route = createFileRoute("/forgot-password")({
  head: () => ({
    meta: [
      { title: "Forgot password — GTU Publication Portal" },
      { name: "description", content: "Reset your GTU Publication Portal password." },
      { property: "og:title", content: "Forgot password — GTU Publication Portal" },
      { property: "og:description", content: "Reset your GTU Publication Portal password." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Forgot,
});

function Forgot() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${window.location.origin}/reset-password` });
    if (error) toast.error("Could not send the reset email. Try again shortly.");
    else setSent(true);
  }
  return (
    <div className="flex min-h-screen items-center justify-center px-6">
      <div className="w-full max-w-sm text-center">
        <GtuLogo className="mx-auto h-16 w-16" />
        <h1 className="mt-4 text-2xl font-semibold text-primary">Reset your password</h1>
        {sent ? (
          <p className="mt-4 text-sm text-muted-foreground">If an account exists for {email}, a reset link is on its way.</p>
        ) : (
          <form onSubmit={submit} className="mt-6 space-y-4 text-left">
            <div className="space-y-2"><Label htmlFor="email">Email Address</Label><Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></div>
            <Button type="submit" className="w-full">Send reset link</Button>
          </form>
        )}
        <Link to="/login" className="mt-6 inline-block text-sm text-accent hover:underline">Back to login</Link>
      </div>
    </div>
  );
}
