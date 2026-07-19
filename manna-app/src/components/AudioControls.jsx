import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import TrackPlayer, { usePlaybackState, State } from 'react-native-track-player';

export default function AudioControls() {
  const playbackState = usePlaybackState();
  const [volume, setVolume] = useState(1.0);

  const isPlaying = playbackState.state === State.Playing;

  const togglePlayback = async () => {
    if (isPlaying) {
      await TrackPlayer.pause();
    } else {
      await TrackPlayer.play();
    }
  };

  const adjustVolume = async (delta) => {
    const newVolume = Math.min(1, Math.max(0, volume + delta));
    setVolume(newVolume);
    await TrackPlayer.setVolume(newVolume);
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.button} onPress={togglePlayback}>
        <Text style={styles.buttonText}>{isPlaying ? '⏸ Pause' : '▶ Play'}</Text>
      </TouchableOpacity>

      <View style={styles.volumeRow}>
        <TouchableOpacity style={styles.volumeButton} onPress={() => adjustVolume(-0.1)}>
          <Text style={styles.volumeButtonText}>−</Text>
        </TouchableOpacity>
        <Text style={styles.volumeLabel}>{Math.round(volume * 100)}%</Text>
        <TouchableOpacity style={styles.volumeButton} onPress={() => adjustVolume(0.1)}>
          <Text style={styles.volumeButtonText}>+</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#161618',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  button: {
    backgroundColor: '#FFD700',
    paddingVertical: 10,
    paddingHorizontal: 24,
    borderRadius: 8,
    marginBottom: 12,
  },
  buttonText: { color: '#0B0B0C', fontWeight: 'bold' },
  volumeRow: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  volumeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#FFD700',
    justifyContent: 'center',
    alignItems: 'center',
  },
  volumeButtonText: { color: '#FFD700', fontSize: 18, fontWeight: 'bold' },
  volumeLabel: { color: '#FFF', fontSize: 14 },
});