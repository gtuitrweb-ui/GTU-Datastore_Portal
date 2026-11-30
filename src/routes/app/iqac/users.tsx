import { portalHead } from "@/lib/head";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";
import { UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PageHeader, Loading } from "@/components/portal/ui";
import { PeopleTable } from "@/components/portal/PeopleTable";
import { fetchInstitutes, fetchPeople } from "@/lib/data";
import { adminCreateUser, adminUpdateUser } from "@/lib/admin.functions";
import { ROLE_LABEL, type AppRole } from "@/lib/constants";
import { useMe } from "@/lib/me";

export const Route = createFileRoute("/app/iqac/users")({
  head: () => portalHead("User Management", "User Management for the Gujarat Technological University publication management portal."), component: Page });

const ROLES = Object.keys(ROLE_LABEL) as AppRole[];

function Page() {
  const me = useMe();
  const qc = useQueryClient();
  const people = useQuery({ queryKey: ["people", "all"], queryFn: () => fetchPeople() });
  const inst = useQuery({ queryKey: ["institutes"], queryFn: fetchInstitutes });
  const createFn = useServerFn(adminCreateUser);
  const updateFn = useServerFn(adminUpdateUser);
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ email: "", password: "", full_name: "", role: "faculty" as AppRole, institute_id: "", designation: "", department: "", employee_id: "" });

  async function create() {
    try {
      await createFn({ data: { ...f, institute_id: f.institute_id || null } });
      toast.success("Account created.");
      setOpen(false);
      setF({ ...f, email: "", password: "", full_name: "", employee_id: "" });
      qc.invalidateQueries({ queryKey: ["people"] });
    } catch (e) { toast.error(e instanceof Error ? e.message : "Could not create account."); }
  }
  async function update(user_id: string, patch: { role?: AppRole; institute_id?: string | null; is_active?: boolean }) {
    try {
      await updateFn({ data: { user_id, ...patch } });
      toast.success("Updated.");
      qc.invalidateQueries({ queryKey: ["people"] });
    } catch (e) { toast.error(e instanceof Error ? e.message : "Could not update."); }
  }

  return (
    <div>
      <PageHeader title="User Management" description="Create accounts, assign roles and institutes, and deactivate users."
        actions={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild><Button><UserPlus /> Add user</Button></DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>New account</DialogTitle></DialogHeader>
              <div className="grid gap-3 sm:grid-cols-2">
                {([["full_name", "Full name"], ["email", "Email"], ["password", "Temporary password"], ["employee_id", "Employee ID"], ["designation", "Designation"], ["department", "Department"]] as const).map(([k, l]) => (
                  <div key={k} className="space-y-1.5"><Label htmlFor={`u-${k}`}>{l}</Label><Input id={`u-${k}`} type={k === "password" ? "password" : "text"} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} /></div>
                ))}
                <div className="space-y-1.5"><Label>Role</Label>
                  <Select value={f.role} onValueChange={(v) => setF({ ...f, role: v as AppRole })}><SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{ROLES.map((r) => <SelectItem key={r} value={r}>{ROLE_LABEL[r]}</SelectItem>)}</SelectContent></Select></div>
                <div className="space-y-1.5"><Label>Institute</Label>
                  <Select value={f.institute_id} onValueChange={(v) => setF({ ...f, institute_id: v })}><SelectTrigger><SelectValue placeholder="Select institute" /></SelectTrigger>
                    <SelectContent>{inst.data?.map((i) => <SelectItem key={i.id} value={i.id}>{i.name}</SelectItem>)}</SelectContent></Select></div>
              </div>
              <Button onClick={create} className="mt-2">Create account</Button>
            </DialogContent>
          </Dialog>
        } />
      {!people.data ? <Loading /> : (
        <PeopleTable people={people.data} showInstitute actions={(p) => p.id === me.id ? <span className="text-xs text-muted-foreground">You</span> : (
          <div className="flex justify-end gap-2">
            <Select value={p.user_roles[0]?.role ?? ""} onValueChange={(v) => update(p.id, { role: v as AppRole })}>
              <SelectTrigger className="h-8 w-40"><SelectValue placeholder="Role" /></SelectTrigger>
              <SelectContent>{ROLES.map((r) => <SelectItem key={r} value={r}>{ROLE_LABEL[r]}</SelectItem>)}</SelectContent>
            </Select>
            <Select value={p.institute_id ?? ""} onValueChange={(v) => update(p.id, { institute_id: v })}>
              <SelectTrigger className="h-8 w-32"><SelectValue placeholder="Institute" /></SelectTrigger>
              <SelectContent>{inst.data?.map((i) => <SelectItem key={i.id} value={i.id}>{i.code}</SelectItem>)}</SelectContent>
            </Select>
            <Button size="sm" variant="outline" onClick={() => update(p.id, { is_active: !p.is_active })}>{p.is_active ? "Deactivate" : "Activate"}</Button>
          </div>
        )} />
      )}
    </div>
  );
}
