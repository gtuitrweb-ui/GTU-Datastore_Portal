import { portalHead } from "@/lib/head";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PageHeader, Loading } from "@/components/portal/ui";
import { useMe } from "@/lib/me";
import { ROLE_LABEL } from "@/lib/constants";

export const Route = createFileRoute("/app/profile")({
  head: () => portalHead("My Profile", "My Profile for the Gujarat Technological University publication management portal."), component: Profile });

function Profile() {
  const me = useMe();
  const router = useRouter();
  const q = useQuery({ queryKey: ["profile", me.id], queryFn: async () => (await supabase.from("profiles").select("*").eq("id", me.id).single()).data });
  const [f, setF] = useState({ full_name: "", employee_id: "", designation: "", department: "" });
  const [pw, setPw] = useState({ current: "", next: "" });
  useEffect(() => {
    if (q.data) setF({ full_name: q.data.full_name, employee_id: q.data.employee_id ?? "", designation: q.data.designation ?? "", department: q.data.department ?? "" });
  }, [q.data]);
  if (!q.data) return <Loading />;

  async function save() {
    if (!f.full_name.trim()) { toast.error("Name is required."); return; }
    const { error } = await supabase.from("profiles").update({ full_name: f.full_name.trim(), employee_id: f.employee_id || null, designation: f.designation || null, department: f.department || null }).eq("id", me.id);
    if (error) { toast.error(error.message); return; }
    toast.success("Profile saved.");
    router.invalidate();
  }
  async function changePw() {
    if (pw.next.length < 8) { toast.error("Use at least 8 characters."); return; }
    const { error } = await supabase.auth.updateUser({ password: pw.next, current_password: pw.current } as never);
    if (error) { toast.error(error.message); return; }
    setPw({ current: "", next: "" });
    toast.success("Password changed.");
  }
  return (
    <div className="max-w-2xl space-y-6">
      <PageHeader title="My Profile" description={`${ROLE_LABEL[me.role]} · ${me.institute_name ?? "All GTU institutes"} · ${me.email}`} />
      <section className="grid gap-4 rounded-lg border bg-card p-5 sm:grid-cols-2">
        {(["full_name", "employee_id", "designation", "department"] as const).map((k) => (
          <div key={k} className="space-y-1.5">
            <Label htmlFor={k}>{{ full_name: "Full name", employee_id: "Employee ID", designation: "Designation", department: "Department" }[k]}</Label>
            <Input id={k} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} />
          </div>
        ))}
        <div className="sm:col-span-2"><Button onClick={save}>Save profile</Button></div>
      </section>
      <section className="grid gap-4 rounded-lg border bg-card p-5 sm:grid-cols-2">
        <h2 className="text-base font-semibold sm:col-span-2">Change password</h2>
        <div className="space-y-1.5"><Label htmlFor="cur">Current password</Label><Input id="cur" type="password" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} /></div>
        <div className="space-y-1.5"><Label htmlFor="new">New password</Label><Input id="new" type="password" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} /></div>
        <div className="sm:col-span-2"><Button variant="outline" onClick={changePw}>Change password</Button></div>
      </section>
    </div>
  );
}
