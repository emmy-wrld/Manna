-- Enable UUID extension if not already enabled
create extension if not exists "uuid-ossp";

-- Profiles table linking custom app metadata to Supabase Auth users
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  full_name text,
  age_bracket text check (age_bracket in ('6-12', '13-18', '19-30', '31-50', '51-60', '61-120')) not null,
  current_book text default 'John' not null,
  current_chapter integer default 1 not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);