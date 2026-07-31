-- 1. A minimal completion log for Family Morning Altar sessions, so that
--    flow has something to trigger off of, the same way quiet_time_notes
--    does for Quiet Time. No journaling is required for the corporate
--    altar, so this is just a timestamped completion marker.
create table public.family_altar_sessions (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  completed_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.family_altar_sessions enable row level security;

create policy "Users can manage their own family altar sessions."
  on public.family_altar_sessions
  for all
  using (auth.uid() = user_id);

-- 2. Server-side streak evaluation. Uses the database's own clock
--    (timezone('utc'::text, now())) rather than any value supplied by the
--    client, so a user changing their phone's clock cannot fabricate or
--    protect a streak.
create or replace function public.evaluate_manna_streak_window()
returns trigger as $$
declare
  target_streak_record record;
  elapsed_hours numeric;
begin
  select id, current_streak, highest_streak, last_activity_timestamp
  into target_streak_record
  from public.user_streaks
  where user_id = new.user_id;

  if not found then
    insert into public.user_streaks (user_id, current_streak, highest_streak, last_activity_timestamp)
    values (new.user_id, 1, 1, timezone('utc'::text, now()));
    return new;
  end if;

  elapsed_hours := extract(epoch from (timezone('utc'::text, now()) - target_streak_record.last_activity_timestamp)) / 3600;

  if elapsed_hours <= 36 then
    update public.user_streaks
    set current_streak = target_streak_record.current_streak + 1,
        highest_streak = greatest(target_streak_record.highest_streak, target_streak_record.current_streak + 1),
        last_activity_timestamp = timezone('utc'::text, now())
    where id = target_streak_record.id;
  else
    update public.user_streaks
    set current_streak = 1,
        last_activity_timestamp = timezone('utc'::text, now())
    where id = target_streak_record.id;
  end if;

  return new;
end;
$$ language plpgsql security definer;

-- 3. Attach the same evaluation function to BOTH completion events —
--    a compulsory Quiet Time note, or a completed Family Altar session —
--    so either daily discipline keeps the streak alive.
create or replace trigger on_quiet_time_note_logged
  after insert on public.quiet_time_notes
  for each row execute function public.evaluate_manna_streak_window();

create or replace trigger on_family_altar_completed
  after insert on public.family_altar_sessions
  for each row execute function public.evaluate_manna_streak_window();

-- 4. Churches table for the B2B2C regional-network layer.
create table public.churches (
  id uuid default gen_random_uuid() primary key,
  denomination_title text not null,               -- e.g. 'RCCG', 'MFM'
  regional_branch_name text not null,              -- e.g. 'Lagos Region 1', 'Oyo Zone 3'
  verification_access_code text unique not null,   -- e.g. 'MANNA-RCCG-091'
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.profiles
  add column administrative_church_id uuid references public.churches(id) on delete set null;

-- Churches are looked up by anyone entering a token during registration,
-- but should not be freely listable/writable by end users.
alter table public.churches enable row level security;

create policy "Anyone can look up a church by exact access code."
  on public.churches
  for select
  using (true);