import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import type { AppRole } from "./constants";

type Admin = SupabaseClient<Database>;

// Development/demo credentials only. Kept server-side; returned to the login page only on preview hosts.
export const DEMO_ACCOUNTS: Array<{
  role: AppRole;
  email: string;
  password: string;
  full_name: string;
  designation: string;
  department: string;
  employee_id: string;
  institute: string | null;
}> = [
  { role: "iqac_admin", email: "iqac.admin@gtu-demo.edu", password: "IQAC@Demo2026", full_name: "Dr. Meera Desai", designation: "IQAC Coordinator", department: "IQAC Cell", employee_id: "GTU-IQAC-001", institute: null },
  { role: "school_principal", email: "principal@gtu-demo.edu", password: "Principal@2026", full_name: "Dr. Rajesh Patel", designation: "Principal", department: "Administration", employee_id: "GTU-ITR-P01", institute: "GTU-ITR" },
  { role: "faculty", email: "faculty@gtu-demo.edu", password: "Faculty@2026", full_name: "Prof. Ananya Shah", designation: "Assistant Professor", department: "Computer Engineering", employee_id: "GTU-ITR-F014", institute: "GTU-ITR" },
];

async function findUserId(admin: Admin, email: string): Promise<string | null> {
  const { data } = await admin.from("profiles").select("id").eq("email", email).maybeSingle();
  if (data) return data.id;
  const { data: list } = await admin.auth.admin.listUsers({ page: 1, perPage: 200 });
  return list?.users.find((u) => u.email === email)?.id ?? null;
}

export async function setDemoBan(admin: Admin, enabled: boolean): Promise<void> {
  for (const acc of DEMO_ACCOUNTS) {
    const id = await findUserId(admin, acc.email);
    if (id) await admin.auth.admin.updateUserById(id, { ban_duration: enabled ? "none" : "876000h" });
  }
}
