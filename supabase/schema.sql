-- ============================================
-- מונדיאלגרם — סכמת מסד נתונים
-- הדביקו את כל הקובץ הזה ב-SQL Editor של Supabase והריצו (Run)
-- ============================================

-- פרופילים
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text unique not null check (username ~ '^[a-z0-9_]{2,30}$'),
  display_name text not null,
  avatar text not null default '⚽',
  avatar_bg text not null default '#1a7a4c',
  bio text default '',
  created_at timestamptz default now()
);

-- פוסטים
create table public.posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  caption text default '',
  image_path text not null,
  created_at timestamptz default now()
);

-- לייקים
create table public.likes (
  post_id uuid references public.posts (id) on delete cascade,
  user_id uuid references public.profiles (id) on delete cascade,
  created_at timestamptz default now(),
  primary key (post_id, user_id)
);

-- תגובות
create table public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  text text not null check (char_length(text) between 1 and 500),
  created_at timestamptz default now()
);

-- עוקבים
create table public.follows (
  follower_id uuid references public.profiles (id) on delete cascade,
  following_id uuid references public.profiles (id) on delete cascade,
  created_at timestamptz default now(),
  primary key (follower_id, following_id),
  check (follower_id <> following_id)
);

-- אינדקסים
create index posts_created_idx on public.posts (created_at desc);
create index posts_user_idx on public.posts (user_id);
create index comments_post_idx on public.comments (post_id);

-- ============================================
-- אבטחה (Row Level Security)
-- ============================================
alter table public.profiles enable row level security;
alter table public.posts enable row level security;
alter table public.likes enable row level security;
alter table public.comments enable row level security;
alter table public.follows enable row level security;

-- כולם (מחוברים) יכולים לקרוא הכל
create policy "read profiles" on public.profiles for select using (true);
create policy "read posts" on public.posts for select using (true);
create policy "read likes" on public.likes for select using (true);
create policy "read comments" on public.comments for select using (true);
create policy "read follows" on public.follows for select using (true);

-- כל אחד מנהל רק את התוכן של עצמו
create policy "insert own profile" on public.profiles for insert with check (auth.uid() = id);
create policy "update own profile" on public.profiles for update using (auth.uid() = id);

create policy "insert own post" on public.posts for insert with check (auth.uid() = user_id);
create policy "delete own post" on public.posts for delete using (auth.uid() = user_id);

create policy "insert own like" on public.likes for insert with check (auth.uid() = user_id);
create policy "delete own like" on public.likes for delete using (auth.uid() = user_id);

create policy "insert own comment" on public.comments for insert with check (auth.uid() = user_id);
create policy "delete own comment" on public.comments for delete using (auth.uid() = user_id);

create policy "insert own follow" on public.follows for insert with check (auth.uid() = follower_id);
create policy "delete own follow" on public.follows for delete using (auth.uid() = follower_id);

-- ============================================
-- אחסון תמונות (Storage)
-- ============================================
insert into storage.buckets (id, name, public) values ('post-images', 'post-images', true);

create policy "public read images" on storage.objects
  for select using (bucket_id = 'post-images');

create policy "users upload own images" on storage.objects
  for insert with check (
    bucket_id = 'post-images'
    and auth.role() = 'authenticated'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "users delete own images" on storage.objects
  for delete using (
    bucket_id = 'post-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
