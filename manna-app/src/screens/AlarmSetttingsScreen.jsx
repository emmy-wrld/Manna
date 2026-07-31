import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Switch,
  ActivityIndicator,
  Platform,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import {
  getScheduledAlarms,
  scheduleDailyAlarm,
  cancelAlarm,
} from '../services/notificationService';

// Turns an expo-notifications calendar trigger back into a JS Date so the
// time picker has something to display, defaulting to a sensible hour if
// nothing's scheduled yet.
function triggerToDate(trigger, fallbackHour) {
  const date = new Date();
  date.setHours(trigger?.hour ?? fallbackHour, trigger?.minute ?? 0, 0, 0);
  return date;
}

function formatTime(date) {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export default function AlarmSettingsScreen() {
  const [loading, setLoading] = useState(true);
  const [familyAltarEnabled, setFamilyAltarEnabled] = useState(false);
  const [quietTimeEnabled, setQuietTimeEnabled] = useState(false);
  const [familyAltarTime, setFamilyAltarTime] = useState(triggerToDate(null, 6));
  const [quietTimeTime, setQuietTimeTime] = useState(triggerToDate(null, 5));
  const [activePicker, setActivePicker] = useState(null); // 'familyAltar' | 'quietTime' | null

  useEffect(() => {
    (async () => {
      const scheduled = await getScheduledAlarms();

      if (scheduled.familyAltar) {
        setFamilyAltarEnabled(true);
        setFamilyAltarTime(triggerToDate(scheduled.familyAltar, 6));
      }
      if (scheduled.quietTime) {
        setQuietTimeEnabled(true);
        setQuietTimeTime(triggerToDate(scheduled.quietTime, 5));
      }

      setLoading(false);
    })();
  }, []);

  const handleToggle = async (type, value) => {
    if (type === 'familyAltar') {
      setFamilyAltarEnabled(value);
    } else {
      setQuietTimeEnabled(value);
    }

    if (value) {
      const time = type === 'familyAltar' ? familyAltarTime : quietTimeTime;
      await scheduleDailyAlarm(type, time.getHours(), time.getMinutes());
    } else {
      await cancelAlarm(type);
    }
  };

  const handleTimeChange = async (type, event, selectedDate) => {
    setActivePicker(null);

    if (!selectedDate) return; // user dismissed the picker

    if (type === 'familyAltar') {
      setFamilyAltarTime(selectedDate);
      if (familyAltarEnabled) {
        await scheduleDailyAlarm('familyAltar', selectedDate.getHours(), selectedDate.getMinutes());
      }
    } else {
      setQuietTimeTime(selectedDate);
      if (quietTimeEnabled) {
        await scheduleDailyAlarm('quietTime', selectedDate.getHours(), selectedDate.getMinutes());
      }
    }
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator color="#FFD700" size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Habit Anchors</Text>
      <Text style={styles.subheader}>
        Set a daily local alarm so Manna wakes you for your altar time, even
        with the app closed.
      </Text>

      <View style={styles.card}>
        <View style={styles.rowHeader}>
          <Text style={styles.rowTitle}>🕊️ Family Morning Altar</Text>
          <Switch
            value={familyAltarEnabled}
            onValueChange={(value) => handleToggle('familyAltar', value)}
            trackColor={{ true: '#FFD700' }}
          />
        </View>
        <TouchableOpacity
          style={styles.timeButton}
          onPress={() => setActivePicker('familyAltar')}
          disabled={!familyAltarEnabled}
        >
          <Text style={[styles.timeText, !familyAltarEnabled && styles.timeTextDisabled]}>
            {formatTime(familyAltarTime)}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <View style={styles.rowHeader}>
          <Text style={styles.rowTitle}>🔥 Personal Quiet Time</Text>
          <Switch
            value={quietTimeEnabled}
            onValueChange={(value) => handleToggle('quietTime', value)}
            trackColor={{ true: '#FFD700' }}
          />
        </View>
        <TouchableOpacity
          style={styles.timeButton}
          onPress={() => setActivePicker('quietTime')}
          disabled={!quietTimeEnabled}
        >
          <Text style={[styles.timeText, !quietTimeEnabled && styles.timeTextDisabled]}>
            {formatTime(quietTimeTime)}
          </Text>
        </TouchableOpacity>
      </View>

      {activePicker && (
        <DateTimePicker
          value={activePicker === 'familyAltar' ? familyAltarTime : quietTimeTime}
          mode="time"
          is24Hour={false}
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={(event, date) => handleTimeChange(activePicker, event, date)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0B0B0C', padding: 24 },
  centered: { flex: 1, backgroundColor: '#0B0B0C', justifyContent: 'center', alignItems: 'center' },
  header: { color: '#FFF', fontSize: 24, fontWeight: 'bold', marginTop: 10 },
  subheader: { color: '#AAA', fontSize: 14, lineHeight: 20, marginTop: 8, marginBottom: 24 },
  card: {
    backgroundColor: '#161618',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#FFD700',
  },
  rowHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  rowTitle: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
  timeButton: { marginTop: 14, alignSelf: 'flex-start' },
  timeText: { color: '#FFD700', fontSize: 22, fontWeight: 'bold' },
  timeTextDisabled: { color: '#555' },
});