do $$
begin
  if exists (
    select 1
    from pg_policies
    where schemaname = 'storage'
      and tablename = 'objects'
      and policyname = 'Authenticated users can upload their profile avatar'
  ) then
    execute 'drop policy "Authenticated users can upload their profile avatar" on storage.objects';
  end if;

  if exists (
    select 1
    from pg_policies
    where schemaname = 'storage'
      and tablename = 'objects'
      and policyname = 'Authenticated users can update their profile avatar'
  ) then
    execute 'drop policy "Authenticated users can update their profile avatar" on storage.objects';
  end if;

  if exists (
    select 1
    from pg_policies
    where schemaname = 'storage'
      and tablename = 'objects'
      and policyname = 'Authenticated users can delete their profile avatar'
  ) then
    execute 'drop policy "Authenticated users can delete their profile avatar" on storage.objects';
  end if;
end $$;

create policy "Authenticated users can upload their profile avatar"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'profile-avatars'
  and auth.uid() is not null
  and array_length(storage.foldername(name), 1) >= 1
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy "Authenticated users can update their profile avatar"
on storage.objects for update
to authenticated
using (
  bucket_id = 'profile-avatars'
  and auth.uid() is not null
  and array_length(storage.foldername(name), 1) >= 1
  and (storage.foldername(name))[1] = auth.uid()::text
)
with check (
  bucket_id = 'profile-avatars'
  and auth.uid() is not null
  and array_length(storage.foldername(name), 1) >= 1
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy "Authenticated users can delete their profile avatar"
on storage.objects for delete
to authenticated
using (
  bucket_id = 'profile-avatars'
  and auth.uid() is not null
  and array_length(storage.foldername(name), 1) >= 1
  and (storage.foldername(name))[1] = auth.uid()::text
);
