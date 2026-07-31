import TrackPlayer, {
  Capability,
  AppKilledPlaybackBehavior,
  RepeatMode,
} from 'react-native-track-player';

let isSetup = false;

// Configures the player once for the whole app: which controls show on the
// lock screen / notification, and what happens if the app is killed while a
// session is running (Android only — iOS always keeps the notification).
export async function setupTrackPlayer() {
  if (isSetup) return;

  try {
    await TrackPlayer.setupPlayer({
      autoHandleInterruptions: true,
    });
  } catch (err) {
    // Thrown if setupPlayer() was already called elsewhere (e.g. hot reload,
    // or a previous screen in this session) — safe to ignore.
    console.warn('TrackPlayer setup skipped:', err.message);
  }

  await TrackPlayer.updateOptions({
    android: {
      appKilledPlaybackBehavior: AppKilledPlaybackBehavior.StopPlaybackAndRemoveNotification,
    },
    capabilities: [Capability.Play, Capability.Pause, Capability.Stop],
    compactCapabilities: [Capability.Play, Capability.Pause],
    notificationCapabilities: [Capability.Play, Capability.Pause, Capability.Stop],
  });

  isSetup = true;
}

// Loads a single looping background track and starts playback. Both altar
// screens call this with their own instrumental file and lock-screen
// title/artist, so the notification always reflects the active session.
export async function loadAndPlaySessionTrack({ id, url, title, artist }) {
  await setupTrackPlayer();
  await TrackPlayer.reset();
  await TrackPlayer.add({ id, url, title, artist });
  await TrackPlayer.setRepeatMode(RepeatMode.Track);
  await TrackPlayer.play();
}

// Ducks the background instrumental down (e.g. while TTS speaks a prompt)
// or swells it back up afterward.
export async function duckTo(volume) {
  await TrackPlayer.setVolume(volume);
}

export async function stopSessionTrack() {
  await TrackPlayer.stop();
}