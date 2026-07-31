-- Compulsory notes/journaling entries captured during Quiet Time sessions.
-- The Locked-Gate Mechanism in QuietTimeChamber.jsx writes here before it
-- unlocks the Holy Ghost session, so this table must exist before that flow runs.
create table public.quiet_time_notes (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  book_referenced text not null,
  chapter_referenced integer not null,
  note_content text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);