import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { supabase } from '../supabaseClient';
import { getStreak } from '../services/streakService';
import StreakBadge from '../components/StreakBadge';

export default function HomeScreen({ route, navigation }) {
  const { userId } = route.params;
  const [profile, setProfile] = useState(null);
  const [streak, setStreak] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (profileError) throw profileError;

      const streakData = await getStreak(userId);

      setProfile(profileData);
      setStreak(streakData);
    } catch (err) {
      console.warn('Home load error:', err.message);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator color="#FFD700" size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.greeting}>Welcome, {profile?.full_name?.split(' ')[0] || 'Friend'}</Text>
      <Text style={styles.currentReading}>
        Currently reading: {profile?.current_book} {profile?.current_chapter}
      </Text>

      {streak && (
        <StreakBadge current={streak.current_streak} highest={streak.highest_streak} />
      )}

      <View style={styles.altarSection}>
        <TouchableOpacity
          style={styles.altarCard}
          onPress={() =>
            navigation.navigate('FamilyAltar', {
              userId,
              currentBook: profile.current_book,
              currentChapter: profile.current_chapter,
            })
          }
        >
          <Text style={styles.altarIcon}>🕊️</Text>
          <Text style={styles.altarTitle}>Family Morning Altar</Text>
          <Text style={styles.altarSubtitle}>60–90 min · Corporate</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.altarCard}
          onPress={() =>
            navigation.navigate('QuietTime', {
              userId,
              ageBracket: profile.age_bracket,
              currentBook: profile.current_book,
              currentChapter: profile.current_chapter,
            })
          }
        >
          <Text style={styles.altarIcon}>🔥</Text>
          <Text style={styles.altarTitle}>Personal Quiet Time</Text>
          <Text style={styles.altarSubtitle}>60–120 min · Private</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0B0B0C', padding: 20 },
  centered: { flex: 1, backgroundColor: '#0B0B0C', justifyContent: 'center', alignItems: 'center' },
  greeting: { color: '#FFF', fontSize: 22, fontWeight: 'bold', marginTop: 20 },
  currentReading: { color: '#AAA', fontSize: 14, marginTop: 6, marginBottom: 20 },
  altarSection: { marginTop: 30, gap: 16 },
  altarCard: {
    backgroundColor: '#161618',
    borderRadius: 16,
    padding: 24,
    borderLeftWidth: 4,
    borderLeftColor: '#FFD700',
  },
  altarIcon: { fontSize: 32, marginBottom: 10 },
  altarTitle: { color: '#FFF', fontSize: 18, fontWeight: 'bold' },
  altarSubtitle: { color: '#888', fontSize: 13, marginTop: 4 },
});