-- Combined schema for GTU Publication Portal (migrations 0000-0003).
-- Run once in Supabase Dashboard -> SQL Editor on a fresh project.

-- Private storage bucket for publication proofs (policies are in section 0001)
insert into storage.buckets (id, name, public) values ('publication-proofs','publication-proofs',false) on conflict (id) do nothing;


-- ============================================================
-- 0000_gtu_portal_core.sql
-- ============================================================

create type public.app_role as enum ('iqac_admin','school_principal','faculty');
create type public.pub_type as enum ('research_article','book','book_chapter','conference_proceeding');
create type public.pub_status as enum ('draft','submitted','under_principal_review','correction_required','recommended_to_iqac','under_iqac_verification','approved','rejected');

create table public.institutes (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
grant select on public.institutes to authenticated;
grant insert, update, delete on public.institutes to authenticated;
grant all on public.institutes to service_role;
alter table public.institutes enable row level security;

create table public.academic_years (
  id uuid primary key default gen_random_uuid(),
  label text not null unique,
  start_date date not null,
  end_date date not null,
  is_current boolean not null default false,
  created_at timestamptz not null default now()
);
grant select, insert, update, delete on public.academic_years to authenticated;
grant all on public.academic_years to service_role;
alter table public.academic_years enable row level security;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  employee_id text,
  full_name text not null default '',
  email text not null default '',
  designation text,
  institute_id uuid references public.institutes(id),
  department text,
  is_active boolean not null default true,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role public.app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;

create or replace function public.my_institute()
returns uuid language sql stable security definer set search_path = public as $$
  select institute_id from public.profiles where id = auth.uid()
$$;

create table public.portal_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);
grant select, insert, update on public.portal_settings to authenticated;
grant select on public.portal_settings to anon;
grant all on public.portal_settings to service_role;
alter table public.portal_settings enable row level security;

create table public.publications (
  id uuid primary key default gen_random_uuid(),
  faculty_id uuid not null,
  institute_id uuid references public.institutes(id),
  academic_year_id uuid references public.academic_years(id),
  pub_type public.pub_type not null,
  title text not null,
  authors text not null default '',
  venue text,
  publisher text,
  volume_issue text,
  pages text,
  isbn_issn text,
  doi text,
  url text,
  pub_date date,
  indexing text[] not null default '{}',
  quartile text,
  status public.pub_status not null default 'draft',
  submitted_at timestamptz,
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.publications (faculty_id);
create index on public.publications (institute_id);
create index on public.publications (status);
grant select, insert, update, delete on public.publications to authenticated;
grant all on public.publications to service_role;
alter table public.publications enable row level security;

create or replace function public.can_view_publication(_pub uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.publications p where p.id = _pub and (
      p.faculty_id = auth.uid()
      or public.has_role(auth.uid(),'iqac_admin')
      or (public.has_role(auth.uid(),'school_principal') and p.institute_id = public.my_institute() and p.status <> 'draft')
    )
  )
$$;

create table public.publication_documents (
  id uuid primary key default gen_random_uuid(),
  publication_id uuid not null references public.publications(id) on delete cascade,
  file_path text not null,
  file_name text not null,
  uploaded_by uuid not null default auth.uid(),
  created_at timestamptz not null default now()
);
grant select, insert, delete on public.publication_documents to authenticated;
grant all on public.publication_documents to service_role;
alter table public.publication_documents enable row level security;

create table public.publication_history (
  id uuid primary key default gen_random_uuid(),
  publication_id uuid not null references public.publications(id) on delete cascade,
  from_status public.pub_status,
  to_status public.pub_status not null,
  action text not null,
  actor_id uuid,
  actor_name text,
  actor_role text,
  remarks text,
  created_at timestamptz not null default now()
);
grant select on public.publication_history to authenticated;
grant all on public.publication_history to service_role;
alter table public.publication_history enable row level security;

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  publication_id uuid references public.publications(id) on delete cascade,
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);
create index on public.notifications (user_id, created_at desc);
grant select, update on public.notifications to authenticated;
grant all on public.notifications to service_role;
alter table public.notifications enable row level security;

create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid,
  action text not null,
  entity text not null,
  entity_id text,
  details jsonb not null default '{}',
  created_at timestamptz not null default now()
);
grant select on public.audit_logs to authenticated;
grant all on public.audit_logs to service_role;
alter table public.audit_logs enable row level security;

-- Policies
create policy "read institutes" on public.institutes for select to authenticated using (true);
create policy "iqac manage institutes" on public.institutes for all to authenticated
  using (public.has_role(auth.uid(),'iqac_admin')) with check (public.has_role(auth.uid(),'iqac_admin'));

create policy "read years" on public.academic_years for select to authenticated using (true);
create policy "iqac manage years" on public.academic_years for all to authenticated
  using (public.has_role(auth.uid(),'iqac_admin')) with check (public.has_role(auth.uid(),'iqac_admin'));

create policy "read own profile" on public.profiles for select to authenticated using (id = auth.uid());
create policy "iqac read profiles" on public.profiles for select to authenticated using (public.has_role(auth.uid(),'iqac_admin'));
create policy "principal read institute profiles" on public.profiles for select to authenticated
  using (public.has_role(auth.uid(),'school_principal') and institute_id = public.my_institute());
create policy "update own profile" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
create policy "iqac update profiles" on public.profiles for update to authenticated
  using (public.has_role(auth.uid(),'iqac_admin')) with check (public.has_role(auth.uid(),'iqac_admin'));

create policy "read own roles" on public.user_roles for select to authenticated using (user_id = auth.uid());
create policy "iqac read roles" on public.user_roles for select to authenticated using (public.has_role(auth.uid(),'iqac_admin'));
create policy "principal read institute roles" on public.user_roles for select to authenticated
  using (public.has_role(auth.uid(),'school_principal') and exists (select 1 from public.profiles p where p.id = user_roles.user_id and p.institute_id = public.my_institute()));

create policy "anyone read settings" on public.portal_settings for select to anon, authenticated using (true);
create policy "iqac write settings" on public.portal_settings for all to authenticated
  using (public.has_role(auth.uid(),'iqac_admin')) with check (public.has_role(auth.uid(),'iqac_admin'));

create policy "view publications" on public.publications for select to authenticated using (
  faculty_id = auth.uid()
  or public.has_role(auth.uid(),'iqac_admin')
  or (public.has_role(auth.uid(),'school_principal') and institute_id = public.my_institute() and status <> 'draft')
);
create policy "faculty insert own" on public.publications for insert to authenticated
  with check (faculty_id = auth.uid() and public.has_role(auth.uid(),'faculty'));
create policy "faculty edit own editable" on public.publications for update to authenticated
  using (faculty_id = auth.uid() and status in ('draft','correction_required'))
  with check (faculty_id = auth.uid());
create policy "faculty delete own drafts" on public.publications for delete to authenticated
  using (faculty_id = auth.uid() and status = 'draft');

create policy "view docs" on public.publication_documents for select to authenticated using (public.can_view_publication(publication_id));
create policy "owner add docs" on public.publication_documents for insert to authenticated with check (
  exists (select 1 from public.publications p where p.id = publication_id and p.faculty_id = auth.uid() and p.status in ('draft','correction_required'))
);
create policy "owner delete docs" on public.publication_documents for delete to authenticated using (
  exists (select 1 from public.publications p where p.id = publication_id and p.faculty_id = auth.uid() and p.status in ('draft','correction_required'))
);

create policy "view history" on public.publication_history for select to authenticated using (public.can_view_publication(publication_id));

create policy "own notifications" on public.notifications for select to authenticated using (user_id = auth.uid());
create policy "mark own read" on public.notifications for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "iqac audit" on public.audit_logs for select to authenticated using (public.has_role(auth.uid(),'iqac_admin'));

-- Triggers
create or replace function public.touch_updated_at() returns trigger language plpgsql set search_path = public as $$
begin new.updated_at = now(); return new; end $$;
create trigger t_profiles_upd before update on public.profiles for each row execute function public.touch_updated_at();

create or replace function public.guard_profile() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not public.has_role(auth.uid(),'iqac_admin') then
    new.institute_id := old.institute_id;
    new.is_active := old.is_active;
    new.email := old.email;
    new.is_demo := old.is_demo;
  end if;
  return new;
end $$;
create trigger t_profiles_guard before update on public.profiles for each row execute function public.guard_profile();

create or replace function public.guard_publication() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    if auth.uid() is not null then
      new.faculty_id := auth.uid();
      new.institute_id := public.my_institute();
      if coalesce(current_setting('app.transition', true),'') <> 'on' then
        new.status := 'draft';
      end if;
    end if;
  else
    new.updated_at := now();
    if coalesce(current_setting('app.transition', true),'') <> 'on' then
      new.status := old.status;
      new.faculty_id := old.faculty_id;
      new.institute_id := old.institute_id;
      new.submitted_at := old.submitted_at;
      new.approved_at := old.approved_at;
    end if;
  end if;
  return new;
end $$;
create trigger t_pub_guard before insert or update on public.publications for each row execute function public.guard_publication();

create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, coalesce(new.email,''), coalesce(new.raw_user_meta_data->>'full_name', split_part(coalesce(new.email,''),'@',1)))
  on conflict (id) do nothing;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- Workflow
create or replace function public.transition_publication(_pub uuid, _action text, _remarks text default null)
returns public.pub_status language plpgsql security definer set search_path = public as $$
declare
  p public.publications;
  uid uuid := auth.uid();
  new_status public.pub_status;
  role_label text;
  actor text;
  r record;
begin
  if uid is null then raise exception 'Not signed in'; end if;
  if not exists (select 1 from public.profiles where id = uid and is_active) then raise exception 'Account is inactive'; end if;
  select * into p from public.publications where id = _pub for update;
  if not found then raise exception 'Publication not found'; end if;
  select full_name into actor from public.profiles where id = uid;

  if _action = 'submit' then
    if p.faculty_id <> uid then raise exception 'Only the owner can submit'; end if;
    if p.status not in ('draft','correction_required') then raise exception 'This record cannot be submitted now'; end if;
    new_status := 'submitted'; role_label := 'Faculty';
  elsif _action in ('start_review','recommend','return') then
    if not (public.has_role(uid,'school_principal') and p.institute_id = public.my_institute()) then raise exception 'Not allowed'; end if;
    role_label := 'School Principal';
    if _action = 'start_review' then
      if p.status <> 'submitted' then raise exception 'Invalid status'; end if;
      new_status := 'under_principal_review';
    elsif _action = 'recommend' then
      if p.status not in ('submitted','under_principal_review') then raise exception 'Invalid status'; end if;
      new_status := 'recommended_to_iqac';
    else
      if p.status not in ('submitted','under_principal_review') then raise exception 'Invalid status'; end if;
      if coalesce(trim(_remarks),'') = '' then raise exception 'Remarks are required'; end if;
      new_status := 'correction_required';
    end if;
  elsif _action in ('start_verification','approve','reject','request_correction') then
    if not public.has_role(uid,'iqac_admin') then raise exception 'Not allowed'; end if;
    role_label := 'IQAC Administrator';
    if _action = 'start_verification' then
      if p.status <> 'recommended_to_iqac' then raise exception 'Invalid status'; end if;
      new_status := 'under_iqac_verification';
    else
      if p.status not in ('recommended_to_iqac','under_iqac_verification') then raise exception 'Invalid status'; end if;
      if _action <> 'approve' and coalesce(trim(_remarks),'') = '' then raise exception 'Remarks are required'; end if;
      new_status := case _action when 'approve' then 'approved'::public.pub_status when 'reject' then 'rejected'::public.pub_status else 'correction_required'::public.pub_status end;
    end if;
  else
    raise exception 'Unknown action';
  end if;

  perform set_config('app.transition','on', true);
  update public.publications set status = new_status,
    submitted_at = case when new_status = 'submitted' then now() else submitted_at end,
    approved_at = case when new_status = 'approved' then now() else approved_at end
  where id = _pub;
  perform set_config('app.transition','off', true);

  insert into public.publication_history (publication_id, from_status, to_status, action, actor_id, actor_name, actor_role, remarks)
  values (_pub, p.status, new_status, _action, uid, actor, role_label, nullif(trim(coalesce(_remarks,'')),''));

  insert into public.audit_logs (actor_id, action, entity, entity_id, details)
  values (uid, 'publication.' || _action, 'publication', _pub::text, jsonb_build_object('from', p.status, 'to', new_status, 'title', p.title));

  if p.faculty_id <> uid then
    insert into public.notifications (user_id, publication_id, message)
    values (p.faculty_id, _pub, format('"%s" is now %s', p.title, replace(new_status::text,'_',' ')));
  end if;
  if new_status = 'submitted' then
    for r in select pr.id from public.profiles pr join public.user_roles ur on ur.user_id = pr.id
      where ur.role = 'school_principal' and pr.institute_id = p.institute_id loop
      insert into public.notifications (user_id, publication_id, message) values (r.id, _pub, format('New submission for review: "%s"', p.title));
    end loop;
  elsif new_status = 'recommended_to_iqac' then
    for r in select user_id as id from public.user_roles where role = 'iqac_admin' loop
      insert into public.notifications (user_id, publication_id, message) values (r.id, _pub, format('Recommended for IQAC verification: "%s"', p.title));
    end loop;
  end if;
  return new_status;
end $$;
revoke execute on function public.transition_publication(uuid, text, text) from public, anon;
grant execute on function public.transition_publication(uuid, text, text) to authenticated;

-- Seed reference data
insert into public.institutes (code, name) values
  ('GTU-ITR','GTU Institute of Technology & Research'),
  ('GSMS','GTU School of Management Studies'),
  ('GSP','GTU School of Pharmacy'),
  ('GSET','GTU School of Engineering & Technology');
insert into public.academic_years (label, start_date, end_date, is_current) values
  ('2023-24','2023-07-01','2024-06-30', false),
  ('2024-25','2024-07-01','2025-06-30', false),
  ('2025-26','2025-07-01','2026-06-30', false),
  ('2026-27','2026-07-01','2027-06-30', true);
insert into public.portal_settings (key, value) values ('demo_accounts_enabled', 'true'::jsonb);


-- ============================================================
-- 0001_proof_storage_policies.sql
-- ============================================================

create policy "view proofs" on storage.objects for select to authenticated
  using (bucket_id = 'publication-proofs' and public.can_view_publication(((storage.foldername(name))[1])::uuid));
create policy "owner upload proofs" on storage.objects for insert to authenticated
  with check (bucket_id = 'publication-proofs' and exists (
    select 1 from public.publications p where p.id = ((storage.foldername(name))[1])::uuid
      and p.faculty_id = auth.uid() and p.status in ('draft','correction_required')));
create policy "owner delete proofs" on storage.objects for delete to authenticated
  using (bucket_id = 'publication-proofs' and exists (
    select 1 from public.publications p where p.id = ((storage.foldername(name))[1])::uuid
      and p.faculty_id = auth.uid() and p.status in ('draft','correction_required')));


-- ============================================================
-- 0002_pub_faculty_fk.sql
-- ============================================================
alter table public.publications add constraint publications_faculty_id_fkey foreign key (faculty_id) references public.profiles(id) on delete cascade;

-- ============================================================
-- 0003_harden_access_and_sample_records.sql
-- ============================================================
create or replace function public.account_enabled(_uid uuid) returns boolean language sql stable security definer set search_path=public as $$ select exists(select 1 from public.profiles p where p.id=_uid and p.is_active and (not p.is_demo or exists(select 1 from public.portal_settings s where s.key='demo_accounts_enabled' and s.value='true'::jsonb))) $$;
revoke execute on function public.account_enabled(uuid) from public,anon;
grant execute on function public.account_enabled(uuid) to authenticated;
create or replace function public.has_role(_user_id uuid,_role public.app_role) returns boolean language sql stable security definer set search_path=public as $$ select public.account_enabled(_user_id) and exists(select 1 from public.user_roles where user_id=_user_id and role=_role) $$;
DO $$ declare t text; begin foreach t in array ARRAY['profiles','user_roles','institutes','academic_years','publications','publication_documents','publication_history','notifications','audit_logs','portal_settings'] loop execute format('create policy enabled_account on public.%I as restrictive for all to authenticated using (public.account_enabled(auth.uid())) with check (public.account_enabled(auth.uid()))',t); end loop; end $$;
create policy enabled_proof_account on storage.objects as restrictive for all to authenticated using (bucket_id<>'publication-proofs' or public.account_enabled(auth.uid())) with check (bucket_id<>'publication-proofs' or public.account_enabled(auth.uid()));
create policy faculty_edit_rejected on public.publications for update to authenticated using(faculty_id=auth.uid() and status='rejected' and public.has_role(auth.uid(),'faculty')) with check(faculty_id=auth.uid());
create policy faculty_add_rejected_proof on public.publication_documents for insert to authenticated with check(exists(select 1 from public.publications p where p.id=publication_id and p.faculty_id=auth.uid() and p.status='rejected'));
create policy faculty_upload_rejected_proof on storage.objects for insert to authenticated with check(bucket_id='publication-proofs' and exists(select 1 from public.publications p where p.id=((storage.foldername(name))[1])::uuid and p.faculty_id=auth.uid() and p.status='rejected'));
-- Permit the same checked submit action for rejected records without duplicating workflow logic.
DO $$ declare body text; begin select pg_get_functiondef('public.transition_publication(uuid,text,text)'::regprocedure) into body; body:=replace(body, 'p.status not in (''draft'',''correction_required'')','p.status not in (''draft'',''correction_required'',''rejected'')'); execute body; end $$;
alter table public.publications add column sample_key text unique;
-- Seeded publication contents are literal migration data, never generated on page load.
insert into public.publications(sample_key,faculty_id,institute_id,academic_year_id,pub_type,title,authors,venue,publisher,status,indexing,quartile,pub_date)
select v.key,p.id,p.institute_id,y.id,v.typ::public.pub_type,v.title,'Ananya Shah, Rajesh Patel',v.venue,v.publisher,v.status::public.pub_status,v.indexing,v.quartile,v.date::date
from (values
('demo-federated','research_article','Federated Learning for Privacy-Preserving Healthcare Analytics','IEEE Access','IEEE','approved',ARRAY['Scopus','Web of Science'],'Q1','2025-09-14','2025-26'),
('demo-crop','research_article','Lightweight CNN Models for Crop Disease Detection on Edge Devices','Computers and Electronics in Agriculture','Elsevier','approved',ARRAY['Scopus'],'Q2','2024-11-03','2024-25'),
('demo-blockchain','book_chapter','Blockchain in Academic Credential Verification','Emerging Technologies in Higher Education','Springer','recommended_to_iqac',ARRAY['Scopus'],null,'2026-08-01','2026-27'),
('demo-dropout','conference_proceeding','Explainable AI for Student Dropout Prediction','ICACDS 2026','Springer CCIS','submitted',ARRAY['Scopus'],null,'2026-07-20','2026-27'),
('demo-python','book','Data Structures with Python: A Practical Approach',null,'Pearson India','correction_required',ARRAY[]::text[],null,'2026-06-15','2026-27'),
('demo-language','research_article','A Survey of Large Language Models in Indian Language Processing','Journal of Intelligent Systems','De Gruyter','rejected',ARRAY['UGC CARE'],'Q3','2026-10-05','2026-27'),
('demo-traffic','research_article','Graph Neural Networks for Traffic Forecasting in Ahmedabad','Transportation Research Part C','Elsevier','draft',ARRAY[]::text[],null,'2026-11-01','2026-27'),
('demo-review','research_article','Energy-Efficient Scheduling for Campus IoT Networks','Internet of Things','Elsevier','under_principal_review',ARRAY['Scopus'],'Q2','2026-09-12','2026-27'),
('demo-verification','conference_proceeding','Secure Digital Infrastructure for Smart University Campuses','ICICT 2026','IEEE','under_iqac_verification',ARRAY['IEEE Xplore'],null,'2026-08-18','2026-27')
) v(key,typ,title,venue,publisher,status,indexing,quartile,date,year)
join public.profiles p on p.email='faculty@gtu-demo.edu'
join public.academic_years y on y.label=v.year
where not exists(select 1 from public.publications existing where existing.faculty_id=p.id and existing.title=v.title)
on conflict(sample_key) do nothing;
