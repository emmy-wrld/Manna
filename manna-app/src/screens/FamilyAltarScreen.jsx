import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import TrackPlayer from 'react-native-track-player';
import { initTts, speak, stopSpeaking } from '../services/ttsEngine';
import { recordActivity } from '../services/streakService';

const STEPS = [
  {
    key: 'thanksgiving',
    title: 'Thanksgiving',
    prompt:
      'Let us begin by giving thanks. Reflect together on the mercies of the past day and speak your gratitude out loud as a family.',
  },
  {
    key: 'forgiveness',
    title: 'Forgiveness',
    prompt:
      'Let us examine our hearts. Confess where we have fallen short, and forgive one another as we have been forgiven.',
  },
  {
    key: 'intercession',
    title: 'Intercession & Warfare',
    prompt:
      'Let us stand in the gap. Bring before God the needs of our nation, our church, and those who are struggling, and take authority over every scheme of the enemy.',
  },
  {
    key: 'petitions',
    title: 'Family Petitions',
    prompt:
      'Let us present our family requests. Speak specifically over your health, provision, relationships, and the year ahead.',
  },
  {
    key: 'holyGhost',
    title: 'Holy Ghost Session',
    prompt:
      'Let us yield now to the Holy Spirit. Pray in the Spirit, in tongues, and let Him lead this moment freely.',
  },
  {
    key: 'closing',
    title: 'Closing',
    prompt:
      'Let us close in agreement. Declare Psalm 91 over our household and seal this altar in the name of Jesus.',
  },
];

export default function FamilyAltarScreen({ route, navigation }) {
  const { userId } = route.params;
  const [stepIndex, setStepIndex] = useState(-1); // -1 = not started
  const [isSpeaking, setIsSpeaking] = useState(false);
  const hasStarted = useRef(false);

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
        id: 'family-altar-loop',
        url: require('../../assets/audio/worship-loops/family-altar-instrumental.mp3'),
        title: 'Family Altar Instrumental',
        artist: 'Manna',
      });
    } catch (err) {
      console.warn('Player already set up or failed:', err.message);
    }
  };

  const startAltar = async () => {
    hasStarted.current = true;
    setStepIndex(0);
    await TrackPlayer.play();
    await runStep(0);
  };

  const runStep = async (index) => {
    const step = STEPS[index];
    setIsSpeaking(true);

    // Duck music for the spoken prompt
    await TrackPlayer.setVolume(0.25);
    await speak(step.prompt);
    // Swell music back for reflection/prayer time
    await TrackPlayer.setVolume(1.0);

    setIsSpeaking(false);
  };

  const goToNextStep = async () => {
    const next = stepIndex + 1;

    if (next >= STEPS.length) {
      await finishAltar();
      return;
    }

    setStepIndex(next);
    await runStep(next);
  };

  const finishAltar = async () => {
    stopSpeaking();
    await TrackPlayer.stop();

    try {
      await recordActivity(userId);
    } catch (err) {
      console.warn('Streak update failed:', err.message);
    }

    navigation.replace('Home', { userId });
  };

  if (stepIndex === -1) {
    return (
      <View style={styles.centered}>
        <Text style={styles.introTitle}>🕊️ Family Morning Altar</Text>
        <Text style={styles.introSubtitle}>
          Gather your household. This altar walks through six steps of
          corporate prayer — thanksgiving, forgiveness, intercession, family
          petitions, a Holy Ghost session, and closing.
        </Text>
        <TouchableOpacity style={styles.startButton} onPress={startAltar}>
          <Text style={styles.startButtonText}>Begin the Altar</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const currentStep = STEPS[stepIndex];

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.stepCounter}>
        Step {stepIndex + 1} of {STEPS.length}
      </Text>
      <Text style={styles.stepTitle}>{currentStep.title}</Text>
      <Text style={styles.stepPrompt}>{currentStep.prompt}</Text>

      {isSpeaking ? (
        <Text style={styles.speakingIndicator}>🔊 Speaking...</Text>
      ) : (
        <TouchableOpacity style={styles.nextButton} onPress={goToNextStep}>
          <Text style={styles.nextButtonText}>
            {stepIndex + 1 === STEPS.length ? 'Seal the Altar' : 'Continue'}
          </Text>
        </TouchableOpacity>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, backgroundColor: '#0B0B0C', padding: 24, justifyContent: 'center' },
  centered: { flex: 1, backgroundColor: '#0B0B0C', justifyContent: 'center', padding: 24 },
  introTitle: { color: '#FFF', fontSize: 24, fontWeight: 'bold', textAlign: 'center', marginBottom: 16 },
  introSubtitle: { color: '#AAA', fontSize: 14, textAlign: 'center', lineHeight: 20, marginBottom: 30 },
  startButton: { backgroundColor: '#FFD700', paddingVertical: 16, borderRadius: 10, alignItems: 'center' },
  startButtonText: { color: '#0B0B0C', fontWeight: 'bold', fontSize: 16 },
  stepCounter: { color: '#FFD700', fontSize: 13, fontWeight: '600', marginBottom: 10 },
  stepTitle: { color: '#FFF', fontSize: 22, fontWeight: 'bold', marginBottom: 16 },
  stepPrompt: { color: '#CCC', fontSize: 15, lineHeight: 22, marginBottom: 30 },
  speakingIndicator: { color: '#FFD700', fontSize: 14, textAlign: 'center' },
  nextButton: { backgroundColor: '#161618', borderWidth: 1, borderColor: '#FFD700', paddingVertical: 16, borderRadius: 10, alignItems: 'center' },
  nextButtonText: { color: '#FFD700', fontWeight: 'bold', fontSize: 16 },
});