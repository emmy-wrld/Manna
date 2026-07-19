import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { AGE_BRACKETS } from '../constants/ageBrackets';

export default function AgeBracketPicker({ selectedBracket, onSelect }) {
  return (
    <View>
      <Text style={styles.subheader}>Select Your Age Bracket</Text>
      <View style={styles.grid}>
        {AGE_BRACKETS.map((bracket) => (
          <TouchableOpacity
            key={bracket.key}
            style={[
              styles.pill,
              selectedBracket === bracket.key && styles.pillActive,
            ]}
            onPress={() => onSelect(bracket.key)}
          >
            <Text
              style={[
                styles.text,
                selectedBracket === bracket.key && styles.textActive,
              ]}
            >
              {bracket.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  subheader: { color: '#FFD700', fontSize: 14, fontWeight: '600', marginTop: 10, marginBottom: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 24 },
  pill: {
    borderWidth: 1,
    borderColor: '#333',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
  },
  pillActive: { backgroundColor: '#FFD700', borderColor: '#FFD700' },
  text: { color: '#AAA', fontSize: 13 },
  textActive: { color: '#0B0B0C', fontWeight: '700' },
});