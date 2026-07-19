-- Enable Row Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.quiet_time_notes enable row level security;
alter table public.user_streaks enable row level security;

-- Basic RLS policies: users can only read/write their own records
create policy "Users can manage their own profile."
  on public.profiles
  for all
  using (auth.uid() = id);

create policy "Users can manage their own notes."
  on public.quiet_time_notes
  for all
  using (auth.uid() = user_id);

create policy "Users can manage their own streak metrics."
  on public.user_streaks
  for all
  using (auth.uid() = user_id);