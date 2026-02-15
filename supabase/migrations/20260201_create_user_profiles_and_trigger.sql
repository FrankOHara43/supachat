-- Migration: create user_profiles table, trigger function, and trigger
-- This migration creates `public.user_profiles`, a trigger function that
-- inserts a row into `public.user_profiles` whenever a new user is inserted
-- into `auth.users`, and the trigger that attaches the function.

-- Create the user_profiles table if it doesn't exist
create table if not exists public.user_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text,
  username text,
  full_name text,
  avatar_url text,
  created_at timestamptz not null default now()
);

-- Function: insert a user profile after a new auth user is created
create or replace function public.create_user_profile_on_user_insert()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  -- Insert a profile for the new user, do nothing if one already exists
  insert into public.user_profiles (user_id, email, created_at)
  values (new.id, new.email, now())
  on conflict (user_id) do nothing;

  return new;
end;
$$;

-- Trigger: call function after insert on auth.users
create trigger create_user_profile_after_insert
after insert on auth.users
for each row
execute function public.create_user_profile_on_user_insert();
