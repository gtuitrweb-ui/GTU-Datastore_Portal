import { supabase } from "@/integrations/supabase/client";
import type { PubStatus, PubType } from "./constants";

export const PUB_SELECT =
  "id, title, authors, pub_type, status, venue, publisher, doi, isbn_issn, pub_date, url, volume_issue, pages, indexing, quartile, faculty_id, institute_id, academic_year_id, submitted_at, approved_at, updated_at, profiles(full_name, department), institutes(code, name), academic_years(label)";

export interface PubFilter {
  facultyId?: string;
  instituteId?: string;
  statuses?: PubStatus[];
  types?: PubType[];
  excludeDraft?: boolean;
}

export async function fetchPublications(f: PubFilter = {}) {
  let q = supabase.from("publications").select(PUB_SELECT).order("updated_at", { ascending: false }).order("id");
  if (f.facultyId) q = q.eq("faculty_id", f.facultyId);
  if (f.instituteId) q = q.eq("institute_id", f.instituteId);
  if (f.statuses?.length) q = q.in("status", f.statuses);
  if (f.types?.length) q = q.in("pub_type", f.types);
  if (f.excludeDraft) q = q.neq("status", "draft");
  const { data, error } = await q.range(0, 999);
  if (error) throw error;
  const rows = [...data];
  if (data.length === 1000) {
    for (let offset = 1000; ; offset += 1000) {
      const page = await q.range(offset, offset + 999);
      if (page.error) throw page.error;
      rows.push(...page.data);
      if (page.data.length < 1000) break;
    }
  }
  return rows;
}
export type PubRow = Awaited<ReturnType<typeof fetchPublications>>[number];

export async function fetchInstitutes() {
  const { data, error } = await supabase.from("institutes").select("*").order("name");
  if (error) throw error;
  return data;
}
export async function fetchYears() {
  const { data, error } = await supabase.from("academic_years").select("*").order("start_date", { ascending: false });
  if (error) throw error;
  return data;
}
export async function fetchPeople(instituteId?: string) {
  let q = supabase.from("profiles").select("id, full_name, email, employee_id, designation, department, institute_id, is_active, is_demo, institutes(name, code)").order("full_name");
  if (instituteId) q = q.eq("institute_id", instituteId);
  const [{ data, error }, { data: roles }] = await Promise.all([q, supabase.from("user_roles").select("user_id, role")]);
  if (error) throw error;
  return data.map((p) => ({ ...p, user_roles: (roles ?? []).filter((r) => r.user_id === p.id).map((r) => ({ role: r.role })) }));
}
export type PersonRow = Awaited<ReturnType<typeof fetchPeople>>[number];

export function pubKey(f: PubFilter) {
  return ["publications", f] as const;
}
