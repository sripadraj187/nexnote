create table public.handwriting_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 80),
  font_storage_path text not null unique,
  supported_characters text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (font_storage_path in (user_id::text || '/' || id::text || '.otf', user_id::text || '/' || id::text || '.ttf'))
);

alter table public.handwriting_profiles enable row level security;
revoke all on public.handwriting_profiles from anon;
grant select, insert, update, delete on public.handwriting_profiles to authenticated;

create policy "Users manage their own handwriting profiles"
  on public.handwriting_profiles for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create function public.update_handwriting_profile_timestamp()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger handwriting_profile_timestamp
  before update on public.handwriting_profiles
  for each row execute function public.update_handwriting_profile_timestamp();

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('handwriting-fonts', 'handwriting-fonts', false, 5242880, array['font/otf', 'font/ttf']);

create policy "Users manage their own handwriting font files"
  on storage.objects for all to authenticated
  using (bucket_id = 'handwriting-fonts' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (
    bucket_id = 'handwriting-fonts'
    and storage.foldername(name) = array[(select auth.uid())::text]
    and storage.extension(name) in ('otf', 'ttf')
  );
