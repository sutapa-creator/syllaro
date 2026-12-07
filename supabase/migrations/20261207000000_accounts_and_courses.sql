-- Syllaro: accounts, courses and uploaded images.
-- Apply with the Supabase CLI (`supabase db push`) or paste into the SQL editor.

-- Profiles: one per user, holding the plan that decides which features they can use.
create table public.profiles (
	id uuid primary key references auth.users (id) on delete cascade,
	plan text not null default 'free',
	created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users can read their own profile"
	on public.profiles for select
	to authenticated
	using ((select auth.uid()) = id);

-- Plans are changed by the server (e.g. a billing webhook using the service role), never by users.

create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
	insert into public.profiles (id) values (new.id);
	return new;
end;
$$;

create trigger on_auth_user_created
	after insert on auth.users
	for each row execute function public.handle_new_user();

-- Courses: the whole course document, plus the few columns the dashboard lists.
create table public.courses (
	id text primary key check (id ~ '^[A-Za-z0-9_-]{8,32}$'),
	owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
	title text not null check (char_length(title) between 1 and 200),
	description text not null default '',
	lesson_count integer not null default 0,
	-- The app's own ISO timestamp, kept as text so it compares exactly: it doubles as the
	-- version for "only save if nobody else saved since" checks.
	updated_at text not null,
	course jsonb not null,
	created_at timestamptz not null default now()
);

create index courses_owner_updated_idx on public.courses (owner_id, updated_at desc);

alter table public.courses enable row level security;

create policy "Users can read their own courses"
	on public.courses for select
	to authenticated
	using ((select auth.uid()) = owner_id);

create policy "Users can create courses they own"
	on public.courses for insert
	to authenticated
	with check ((select auth.uid()) = owner_id);

create policy "Users can update their own courses"
	on public.courses for update
	to authenticated
	using ((select auth.uid()) = owner_id)
	with check ((select auth.uid()) = owner_id);

create policy "Users can delete their own courses"
	on public.courses for delete
	to authenticated
	using ((select auth.uid()) = owner_id);

-- Uploaded images: a private bucket, one folder per user (<user id>/<course id>/<file>).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
	'course-assets',
	'course-assets',
	false,
	5000000,
	array['image/png', 'image/jpeg', 'image/gif', 'image/webp', 'image/svg+xml']
);

create policy "Users can read their own images"
	on storage.objects for select
	to authenticated
	using (bucket_id = 'course-assets' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "Users can upload their own images"
	on storage.objects for insert
	to authenticated
	with check (bucket_id = 'course-assets' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "Users can delete their own images"
	on storage.objects for delete
	to authenticated
	using (bucket_id = 'course-assets' and (storage.foldername(name))[1] = (select auth.uid())::text);
