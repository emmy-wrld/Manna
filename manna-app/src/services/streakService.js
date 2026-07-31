import { supabase } from '../supabaseClient';

// Streak *writing* now happens entirely server-side via a Postgres trigger
// (see manna-backend/supabase/migrations/0005_streak_trigger_and_churches.sql),
// fired automatically when a quiet_time_notes or family_altar_sessions row is
// inserted. This uses the database's clock, not the device's, so a user
// changing their phone's date/time cannot fabricate or protect a streak.
// This service is read-only on purpose — do not reintroduce client-side
// streak math here.
export async function getStreak(userId) {
  const { data, error } = await supabase
    .from('user_streaks')
    .select('*')
    .eq('user_id', userId)
    .single();

  if (error) throw error;
  return data;
}