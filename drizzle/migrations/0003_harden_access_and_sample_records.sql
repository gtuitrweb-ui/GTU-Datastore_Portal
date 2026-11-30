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