import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function StreakBadge({ current, highest }) {
  return (
    <View style={styles.badge}>
      <Text style={styles.flame}>🔥</Text>
      <View>
        <Text style={styles.current}>{current} day streak</Text>
        <Text style={styles.highest}>Best: {highest}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#161618',
    borderRadius: 12,
    padding: 12,
    borderLeftWidth: 3,
    borderLeftColor: '#FFD700',
  },
  flame: { fontSize: 24, marginRight: 10 },
  current: { color: '#FFF', fontWeight: '600', fontSize: 15 },
  highest: { color: '#888', fontSize: 12, marginTop: 2 },
});