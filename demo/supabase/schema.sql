-- ClosetIQ accounts: run once in the Supabase SQL editor (Dashboard → SQL Editor → New query → Run).
-- Each row is one garment in a user's closet. Row-level security lets a signed-in user
-- read and change only their own rows; signed-out visitors can read nothing.

create table if not exists public.closet_items (
  user_id    uuid        not null default auth.uid() references auth.users (id) on delete cascade,
  id         text        not null check (char_length(id) between 1 and 64),
  name       text        not null check (char_length(name) between 1 and 60),
  category   text        not null check (category in ('tee','shirt','trousers','shorts','formal','jacket','coat','active','swim','sleep')),
  photo      text        check (photo is null or (char_length(photo) <= 60000 and photo like 'data:image/%')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

-- Re-running this file updates the category list on an existing table.
alter table public.closet_items drop constraint if exists closet_items_category_check;
alter table public.closet_items add constraint closet_items_category_check
  check (category in ('tee','shirt','trousers','shorts','formal','jacket','coat','active','swim','sleep'));

alter table public.closet_items enable row level security;

drop policy if exists "Read own closet" on public.closet_items;
drop policy if exists "Add to own closet" on public.closet_items;
drop policy if exists "Edit own closet" on public.closet_items;
drop policy if exists "Delete from own closet" on public.closet_items;

create policy "Read own closet" on public.closet_items
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Add to own closet" on public.closet_items
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Edit own closet" on public.closet_items
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Delete from own closet" on public.closet_items
  for delete to authenticated using ((select auth.uid()) = user_id);
