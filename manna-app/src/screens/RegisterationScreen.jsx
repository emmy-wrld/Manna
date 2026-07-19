import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { supabase } from '../supabaseClient';
import { AGE_BRACKETS } from '../constants/ageBrackets';
import AgeBracketPicker from '../components/AgeBracketPicker';

export default function RegistrationScreen({ navigation }) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedBracket, setSelectedBracket] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!fullName || !email || !password || !selectedBracket) {
      Alert.alert('Incomplete', 'Please fill every field and select your age bracket.');
      return;
    }

    setLoading(true);

    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
    });

    if (authError) {
      setLoading(false);
      Alert.alert('Registration Error', authError.message);
      return;
    }

    const userId = authData.user?.id;
    if (!userId) {
      setLoading(false);
      Alert.alert('Registration Error', 'No user session returned. Check email confirmation settings.');
      return;
    }

    const bracketConfig = AGE_BRACKETS.find((b) => b.key === selectedBracket);

    const { error: profileError } = await supabase.from('profiles').insert([
      {
        id: userId,
        full_name: fullName,
        age_bracket: selectedBracket,
        current_book: bracketConfig.defaultBook,
        current_chapter: 1,
      },
    ]);

    const { error: streakError } = await supabase.from('user_streaks').insert([
      { user_id: userId },
    ]);

    setLoading(false);

    if (profileError || streakError) {
      Alert.alert('Profile Error', (profileError || streakError).message);
      return;
    }

    navigation.replace('Home', { userId });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Begin Your Manna Journey</Text>

      <TextInput
        style={styles.input}
        placeholder="Full Name"
        placeholderTextColor="#888"
        value={fullName}
        onChangeText={setFullName}
      />
      <TextInput
        style={styles.input}
        placeholder="Email"
        placeholderTextColor="#888"
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />
      <TextInput
        style={styles.input}
        placeholder="Password"
        placeholderTextColor="#888"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      <AgeBracketPicker selectedBracket={selectedBracket} onSelect={setSelectedBracket} />

      <TouchableOpacity
        style={styles.registerButton}
        onPress={handleRegister}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#0B0B0C" />
        ) : (
          <Text style={styles.registerButtonText}>Create My Altar</Text>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0B0B0C', padding: 24, justifyContent: 'center' },
  header: { color: '#FFF', fontSize: 24, fontWeight: 'bold', marginBottom: 24, textAlign: 'center' },
  input: {
    backgroundColor: '#161618',
    color: '#FFF',
    padding: 14,
    borderRadius: 8,
    marginBottom: 14,
  },
  registerButton: {
    backgroundColor: '#FFD700',
    paddingVertical: 16,
    borderRadius: 10,
    alignItems: 'center',
  },
  registerButtonText: { color: '#0B0B0C', fontWeight: 'bold', fontSize: 16 },
});