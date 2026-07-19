import { supabase } from '../supabaseClient';

const GRACE_WINDOW_HOURS = 36;

export async function getStreak(userId) {
  const { data, error } = await supabase
    .from('user_streaks')
    .select('*')
    .eq('user_id', userId)
    .single();

  if (error) throw error;
  return data;
}

export async function recordActivity(userId) {
  const streak = await getStreak(userId);
  const now = new Date();
  const last = new Date(streak.last_activity_timestamp);
  const hoursSinceLast = (now - last) / (1000 * 60 * 60);

  let newStreak;
  if (hoursSinceLast <= GRACE_WINDOW_HOURS) {
    newStreak = streak.current_streak + 1;
  } else {
    newStreak = 1; // grace window blown, restart
  }

  const newHighest = Math.max(newStreak, streak.highest_streak);

  const { data, error } = await supabase
    .from('user_streaks')
    .update({
      current_streak: newStreak,
      highest_streak: newHighest,
      last_activity_timestamp: now.toISOString(),
    })
    .eq('user_id', userId)
    .select()
    .single();

  if (error) throw error;
  return data;
}