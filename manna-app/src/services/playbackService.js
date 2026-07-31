import TrackPlayer, { Event } from 'react-native-track-player';

// Registered once via TrackPlayer.registerPlaybackService in index.js.
// This is what lets the lock screen, notification shade, and Bluetooth
// devices control playback while the app is backgrounded.
module.exports = async function PlaybackService() {
  TrackPlayer.addEventListener(Event.RemotePlay, () => TrackPlayer.play());
  TrackPlayer.addEventListener(Event.RemotePause, () => TrackPlayer.pause());
  TrackPlayer.addEventListener(Event.RemoteStop, () => TrackPlayer.stop());

  // Another app (a phone call, a voice assistant, another audio app) is
  // requesting audio focus. Pause for the duration, or stop outright if the
  // interruption is permanent (e.g. another app started playing its own audio).
  TrackPlayer.addEventListener(Event.RemoteDuck, async (event) => {
    if (event.permanent) {
      await TrackPlayer.stop();
      return;
    }

    if (event.paused) {
      await TrackPlayer.pause();
    } else {
      await TrackPlayer.play();
    }
  });
};