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
import ChurchVerificationCard from '../components/ChurchVerificationCard';

export default function RegistrationScreen({ navigation }) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedBracket, setSelectedBracket] = useState(null);
  const [loading, setLoading] = useState(false);

  // Once the account exists, we move to an optional second step so the
  // ChurchVerificationCard has a real userId to attach to.
  const [createdUserId, setCreatedUserId] = useState(null);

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

    // Move to the optional church-linking step rather than navigating away yet.
    setCreatedUserId(userId);
  };

  const goToHome = () => {
    navigation.replace('Home', { userId: createdUserId });
  };

  if (createdUserId) {
    return (
      <View style={styles.container}>
        <Text style={styles.header}>One Last Thing</Text>
        <Text style={styles.subheader}>
          If your household or ministry uses Manna, link your account to your
          regional altar — or skip this and do it later.
        </Text>

        <ChurchVerificationCard
          userId={createdUserId}
          onVerificationSuccess={(branchName) => {
            Alert.alert('Connected', `Linked to ${branchName}.`);
            goToHome();
          }}
        />

        <TouchableOpacity style={styles.skipButton} onPress={goToHome}>
          <Text style={styles.skipButtonText}>Skip for now</Text>
        </TouchableOpacity>
      </View>
    );
  }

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
  subheader: { color: '#AAA', fontSize: 14, textAlign: 'center', lineHeight: 20, marginBottom: 20 },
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
  skipButton: { alignItems: 'center', marginTop: 10, padding: 10 },
  skipButtonText: { color: '#888', fontSize: 14, textDecorationLine: 'underline' },
});