import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Alert,
} from 'react-native';
import TrackPlayer from 'react-native-track-player';
import { supabase } from '../supabaseClient';
import { initTts, speak, stopSpeaking } from '../services/ttsEngine';
import { recordActivity } from '../services/streakService';

export default function QuietTimeChamber({ route, navigation }) {
  const { userId, currentBook, currentChapter } = route.params;
  const [note, setNote] = useState('');
  const [isSessionActive, setIsSessionActive] = useState(false);
  const [isHolyGhostSession, setIsHolyGhostSession] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    initTts();
    setupPlayer();

    return () => {
      stopSpeaking();
      TrackPlayer.stop();
    };
  }, []);

  const setupPlayer = async () => {
    try {
      await TrackPlayer.setupPlayer();
      await TrackPlayer.add({
        id: 'quiet-time-loop',
        url: require('../../assets/audio/worship-loops/secret-place-instrumental.mp3'),
        title: 'Secret Place Instrumental',
        artist: 'Manna',
      });
    } catch (err) {
      console.warn('Player already set up or failed:', err.message);
    }
  };

  const startQuietTime = async () => {
    setIsSessionActive(true);
    await TrackPlayer.play();
    await speak(
      `Welcome to your personal secret place. Begin reading ${currentBook} Chapter ${currentChapter}.`
    );
  };

  const transitionToHolyGhostSession = async () => {
    const wordCount = note.trim().split(/\s+/).filter(Boolean).length;

    if (wordCount < 5) {
      Alert.alert(
        'A Little More',
        'The Holy Spirit values your reflection. Please share a substantive note to unlock the Upper Room session.'
      );
      return;
    }

    setIsSaving(true);

    // Save mandatory note before unlocking, so the gate can't be bypassed on failure
    const { error } = await supabase.from('quiet_time_notes').insert([
      {
        user_id: userId,
        book_referenced: currentBook,
        chapter_referenced: currentChapter,
        note_content: note,
      },
    ]);

    setIsSaving(false);

    if (error) {
      Alert.alert('Save Failed', 'Your note could not be saved. Please try again.');
      return;
    }

    setIsHolyGhostSession(true);

    await TrackPlayer.setVolume(0.2);
    await speak(
      'Insight recorded. Now let the fire of God saturate your space. Enter into deep intercession and pray in tongues.'
    );
    await TrackPlayer.setVolume(1.0);
  };

  const endSession = async () => {
    stopSpeaking();
    await TrackPlayer.stop();

    try {
      await recordActivity(userId);
    } catch (err) {
      console.warn('Streak update failed:', err.message);
    }

    navigation.replace('Home', { userId });
  };

  if (!isSessionActive) {
    return (
      <View style={styles.centered}>
        <Text style={styles.introTitle}>🔥 Personal Quiet Time</Text>
        <Text style={styles.introSubtitle}>
          A distraction-free space. Read the next passage, journal what the
          Spirit reveals, then enter into deep intercession.
        </Text>
        <TouchableOpacity style={styles.startButton} onPress={startQuietTime}>
          <Text style={styles.startButtonText}>Enter Secret Place</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        📖 Reading: {currentBook} {currentChapter}
      </Text>

      <TextInput
        style={styles.input}
        multiline
        placeholder="Jotting down insights is compulsory. What is God speaking to you?"
        placeholderTextColor="#888"
        value={note}
        onChangeText={setNote}
        editable={!isHolyGhostSession}
      />

      {!isHolyGhostSession ? (
        <TouchableOpacity
          style={styles.unlockButton}
          onPress={transitionToHolyGhostSession}
          disabled={isSaving}
        >
          <Text style={styles.unlockButtonText}>
            {isSaving ? 'Saving...' : 'Unlock Holy Ghost Session'}
          </Text>
        </TouchableOpacity>
      ) : (
        <>
          <Text style={styles.burningText}>
            🔥 Holy Ghost Atmosphere Active (60–120 Min Intercession) 🔥
          </Text>
          <TouchableOpacity style={styles.endButton} onPress={endSession}>
            <Text style={styles.endButtonText}>Seal This Session</Text>
          </TouchableOpacity>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0B0B0C', justifyContent: 'center', padding: 20 },
  centered: { flex: 1, backgroundColor: '#0B0B0C', justifyContent: 'center', padding: 24 },
  introTitle: { color: '#FFF', fontSize: 24, fontWeight: 'bold', textAlign: 'center', marginBottom: 16 },
  introSubtitle: { color: '#AAA', fontSize: 14, textAlign: 'center', lineHeight: 20, marginBottom: 30 },
  startButton: { backgroundColor: '#FFD700', paddingVertical: 16, borderRadius: 10, alignItems: 'center' },
  startButtonText: { color: '#0B0B0C', fontWeight: 'bold', fontSize: 16 },
  title: { color: '#FFF', fontSize: 20, fontWeight: 'bold', marginBottom: 15 },
  input: {
    backgroundColor: '#161618',
    color: '#FFF',
    padding: 15,
    borderRadius: 8,
    minHeight: 120,
    textAlignVertical: 'top',
    marginBottom: 20,
  },
  unlockButton: { backgroundColor: '#FFD700', paddingVertical: 16, borderRadius: 10, alignItems: 'center' },
  unlockButtonText: { color: '#0B0B0C', fontWeight: 'bold', fontSize: 16 },
  burningText: {
    color: '#FF4500',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 10,
    letterSpacing: 1,
  },
  endButton: {
    backgroundColor: '#161618',
    borderWidth: 1,
    borderColor: '#FFD700',
    paddingVertical: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 24,
  },
  endButtonText: { color: '#FFD700', fontWeight: 'bold', fontSize: 16 },
});