-- Habit streak history table using a lenient time-window evaluation
create table public.user_streaks (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade unique not null,
  current_streak integer default 0 not null,
  highest_streak integer default 0 not null,
  last_activity_timestamp timestamp with time zone default timezone('utc'::text, now()) not null
);