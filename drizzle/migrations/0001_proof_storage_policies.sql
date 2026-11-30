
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
