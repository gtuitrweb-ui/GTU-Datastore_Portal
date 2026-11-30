import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const roleEnum = z.enum(["iqac_admin", "school_principal", "faculty"]);
const typeEnum = z.enum(["research_article", "book", "book_chapter", "conference_proceeding"]);

async function assertIqac(ctx: { supabase: any; userId: string }) {
  const { data } = await ctx.supabase.rpc("has_role", { _user_id: ctx.userId, _role: "iqac_admin" });
  if (!data) throw new Error("Only the IQAC Administrator can do this");
}

export const adminCreateUser = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z.object({
      email: z.string().email().max(255),
      password: z.string().min(8).max(72),
      full_name: z.string().trim().min(1).max(120),
      role: roleEnum,
      institute_id: z.string().uuid().nullable(),
      designation: z.string().max(120).optional(),
      department: z.string().max(120).optional(),
      employee_id: z.string().max(60).optional(),
    }).parse(d),
  )
  .handler(async ({ data, context }) => {
    await assertIqac(context);
    if (data.role !== "iqac_admin" && !data.institute_id) throw new Error("Choose an institute for this user");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: created, error } = await supabaseAdmin.auth.admin.createUser({
      email: data.email, password: data.password, email_confirm: true, user_metadata: { full_name: data.full_name },
    });
    if (error || !created.user) throw new Error(error?.message ?? "Could not create user");
    const id = created.user.id;
    await supabaseAdmin.from("profiles").upsert({
      id, email: data.email, full_name: data.full_name, institute_id: data.institute_id,
      designation: data.designation ?? null, department: data.department ?? null, employee_id: data.employee_id ?? null,
    });
    await supabaseAdmin.from("user_roles").insert({ user_id: id, role: data.role });
    await supabaseAdmin.from("audit_logs").insert({ actor_id: context.userId, action: "user.create", entity: "user", entity_id: id, details: { email: data.email, role: data.role } });
    return { id };
  });

export const adminUpdateUser = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z.object({
      user_id: z.string().uuid(),
      role: roleEnum.optional(),
      institute_id: z.string().uuid().nullable().optional(),
      is_active: z.boolean().optional(),
    }).parse(d),
  )
  .handler(async ({ data, context }) => {
    await assertIqac(context);
    if (data.user_id === context.userId && (data.role || data.is_active === false))
      throw new Error("You cannot change your own role or deactivate yourself");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const patch: { institute_id?: string | null; is_active?: boolean } = {};
    if (data.institute_id !== undefined) patch.institute_id = data.institute_id;
    if (data.is_active !== undefined) patch.is_active = data.is_active;
    if (Object.keys(patch).length) await supabaseAdmin.from("profiles").update(patch).eq("id", data.user_id);
    if (data.role) {
      await supabaseAdmin.from("user_roles").delete().eq("user_id", data.user_id);
      await supabaseAdmin.from("user_roles").insert({ user_id: data.user_id, role: data.role });
    }
    if (data.is_active !== undefined)
      await supabaseAdmin.auth.admin.updateUserById(data.user_id, { ban_duration: data.is_active ? "none" : "876000h" });
    await supabaseAdmin.from("audit_logs").insert({ actor_id: context.userId, action: "user.update", entity: "user", entity_id: data.user_id, details: data });
    return { ok: true };
  });

const importRow = z.object({
  faculty_email: z.string().email(),
  pub_type: typeEnum,
  title: z.string().trim().min(1).max(500),
  authors: z.string().max(1000).default(""),
  venue: z.string().max(300).nullable().default(null),
  publisher: z.string().max(300).nullable().default(null),
  isbn_issn: z.string().max(60).nullable().default(null),
  doi: z.string().max(200).nullable().default(null),
  pub_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().default(null),
  indexing: z.array(z.string().max(40)).default([]),
  quartile: z.string().max(4).nullable().default(null),
  academic_year: z.string().max(20).nullable().default(null),
});

export const importPublications = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ rows: z.array(importRow).min(1).max(500) }).parse(d))
  .handler(async ({ data, context }) => {
    await assertIqac(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const emails = [...new Set(data.rows.map((r) => r.faculty_email.toLowerCase()))];
    const { data: profs } = await supabaseAdmin.from("profiles").select("id, email, institute_id").in("email", emails);
    const { data: years } = await supabaseAdmin.from("academic_years").select("id, label");
    const errors: string[] = [];
    const now = new Date().toISOString();
    const inserts = data.rows.flatMap((r, i) => {
      const p = profs?.find((x) => x.email.toLowerCase() === r.faculty_email.toLowerCase());
      if (!p) { errors.push(`Row ${i + 2}: no user with email ${r.faculty_email}`); return []; }
      const { faculty_email, academic_year, ...rest } = r;
      return [{ ...rest, faculty_id: p.id, institute_id: p.institute_id, academic_year_id: years?.find((y) => y.label === academic_year)?.id ?? null, status: "approved" as const, submitted_at: now, approved_at: now }];
    });
    let imported = 0;
    if (inserts.length) {
      const { data: ins, error } = await supabaseAdmin.from("publications").insert(inserts).select("id");
      if (error) throw new Error("Import failed: " + error.message);
      imported = ins?.length ?? 0;
      await supabaseAdmin.from("publication_history").insert((ins ?? []).map((x) => ({ publication_id: x.id, to_status: "approved" as const, action: "import", actor_id: context.userId, actor_role: "IQAC Administrator", remarks: "Imported from Excel" })));
      await supabaseAdmin.from("audit_logs").insert({ actor_id: context.userId, action: "publication.import", entity: "publication", details: { count: imported } });
    }
    return { imported, errors };
  });
