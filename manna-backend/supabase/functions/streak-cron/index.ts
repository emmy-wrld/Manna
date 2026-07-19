import { serve } from 'https://deno.land/std@0.203.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0';

const GRACE_WINDOW_HOURS = 36;

serve(async (_req) => {
  const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

  const supabase = createClient(supabaseUrl, serviceRoleKey);

  const cutoff = new Date(
    Date.now() - GRACE_WINDOW_HOURS * 60 * 60 * 1000
  ).toISOString();

  const { data: staleStreaks, error: fetchError } = await supabase
    .from('user_streaks')
    .select('id, user_id, current_streak, last_activity_timestamp')
    .lt('last_activity_timestamp', cutoff)
    .gt('current_streak', 0);

  if (fetchError) {
    return new Response(JSON.stringify({ error: fetchError.message }), {
      status: 500,
    });
  }

  if (!staleStreaks || staleStreaks.length === 0) {
    return new Response(
      JSON.stringify({ message: 'No stale streaks to reset.', reset: 0 }),
      { status: 200 }
    );
  }

  const staleIds = staleStreaks.map((s) => s.id);

  const { error: resetError } = await supabase
    .from('user_streaks')
    .update({ current_streak: 0 })
    .in('id', staleIds);

  if (resetError) {
    return new Response(JSON.stringify({ error: resetError.message }), {
      status: 500,
    });
  }

  return new Response(
    JSON.stringify({
      message: 'Stale streaks reset.',
      reset: staleStreaks.length,
      userIds: staleStreaks.map((s) => s.user_id),
    }),
    { status: 200 }
  );
});