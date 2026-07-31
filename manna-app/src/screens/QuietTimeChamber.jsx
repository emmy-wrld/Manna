import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Alert,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { supabase } from '../supabaseClient';
import { initTts, speak, stopSpeaking } from '../services/ttsEngine';
import { recordActivity } from '../services/streakService';
import { fetchPassage } from '../services/bibleApi';
import { advanceReadingProgress } from '../services/readingPlanService';
import {
  loadAndPlaySessionTrack,
  duckTo,
  stopSessionTrack,
} from '../services/audioPlayerService';

export default function QuietTimeChamber({ route, navigation }) {
  const { userId, ageBracket, currentBook, currentChapter } = route.params;
  const [note, setNote] = useState('');
  const [isSessionActive, setIsSessionActive] = useState(false);
  const [isHolyGhostSession, setIsHolyGhostSession] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [passage, setPassage] = useState(null);
  const [passageError, setPassageError] = useState(null);
  const [isLoadingPassage, setIsLoadingPassage] = useState(false);

  useEffect(() => {
    return () => {
      stopSpeaking();
      stopSessionTrack();
    };
  }, []);

  const startQuietTime = async () => {
    setIsSessionActive(true);
    setIsLoadingPassage(true);

    await initTts();
    await loadAndPlaySessionTrack({
      id: 'quiet-time-loop',
      url: require('../../assets/audio/worship-loops/secret-place-instrumental.mp3'),
      title: 'Personal Quiet Time',
      artist: 'Manna',
    });
    await speak(
      `Welcome to your personal secret place. Begin reading ${currentBook} Chapter ${currentChapter}.`
    );

    try {
      const result = await fetchPassage(currentBook, currentChapter);
      setPassage(result);
    } catch (err) {
      console.warn('Passage fetch failed:', err.message);
      setPassageError('The passage text could not be loaded, but you can still read along in your own Bible.');
    } finally {
      setIsLoadingPassage(false);
    }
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

    await duckTo(0.2);
    await speak(
      'Insight recorded. Now let the fire of God saturate your space. Enter into deep intercession and pray in tongues.'
    );
    await duckTo(1.0);
  };

  const endSession = async () => {
    stopSpeaking();
    await stopSessionTrack();

    try {
      await recordActivity(userId);
    } catch (err) {
      console.warn('Streak update failed:', err.message);
    }

    try {
      await advanceReadingProgress(userId, ageBracket, currentBook, currentChapter);
    } catch (err) {
      console.warn('Reading plan advance failed:', err.message);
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
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>
        📖 Reading: {currentBook} {currentChapter}
      </Text>

      <View style={styles.passageBox}>
        {isLoadingPassage ? (
          <ActivityIndicator color="#FFD700" />
        ) : passageError ? (
          <Text style={styles.passageError}>{passageError}</Text>
        ) : (
          passage?.verses.map((v) => (
            <Text key={v.verseNumber} style={styles.verseText}>
              <Text style={styles.verseNumber}>{v.verseNumber}</Text> {v.text}
            </Text>
          ))
        )}
      </View>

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
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, backgroundColor: '#0B0B0C', padding: 20 },
  centered: { flex: 1, backgroundColor: '#0B0B0C', justifyContent: 'center', padding: 24 },
  introTitle: { color: '#FFF', fontSize: 24, fontWeight: 'bold', textAlign: 'center', marginBottom: 16 },
  introSubtitle: { color: '#AAA', fontSize: 14, textAlign: 'center', lineHeight: 20, marginBottom: 30 },
  startButton: { backgroundColor: '#FFD700', paddingVertical: 16, borderRadius: 10, alignItems: 'center' },
  startButtonText: { color: '#0B0B0C', fontWeight: 'bold', fontSize: 16 },
  title: { color: '#FFF', fontSize: 20, fontWeight: 'bold', marginBottom: 15 },
  passageBox: {
    backgroundColor: '#161618',
    borderRadius: 8,
    padding: 15,
    marginBottom: 20,
    borderLeftWidth: 3,
    borderLeftColor: '#FFD700',
  },
  verseText: { color: '#DDD', fontSize: 15, lineHeight: 22, marginBottom: 6 },
  verseNumber: { color: '#FFD700', fontWeight: 'bold', fontSize: 12 },
  passageError: { color: '#888', fontSize: 13, fontStyle: 'italic' },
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