import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { supabase } from '../supabaseClient';

export default function ChurchVerificationCard({ userId, onVerificationSuccess }) {
  const [accessCode, setAccessCode] = useState('');
  const [verifying, setVerifying] = useState(false);

  const handleChurchConnection = async () => {
    if (!accessCode.trim()) return;
    setVerifying(true);

    const { data: church, error } = await supabase
      .from('churches')
      .select('*')
      .eq('verification_access_code', accessCode.trim().toUpperCase())
      .single();

    if (error || !church) {
      setVerifying(false);
      Alert.alert(
        'Invalid Verification Token',
        "Please double-check your regional assembly's Manna code and try again."
      );
      return;
    }

    const { error: updateError } = await supabase
      .from('profiles')
      .update({ administrative_church_id: church.id })
      .eq('id', userId);

    setVerifying(false);

    if (updateError) {
      Alert.alert('Connection Failed', 'Your profile could not be linked. Please try again.');
      return;
    }

    onVerificationSuccess(church.regional_branch_name);
  };

  return (
    <View style={styles.card}>
      <Text style={styles.label}>⛪ Link to Your Regional Corporate Altar</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter Church Token (e.g. RCCG-LAGOS-01)"
        placeholderTextColor="#666"
        value={accessCode}
        onChangeText={setAccessCode}
        autoCapitalize="characters"
      />
      <TouchableOpacity
        style={styles.btn}
        onPress={handleChurchConnection}
        disabled={verifying}
      >
        <Text style={styles.btnText}>
          {verifying ? 'Verifying...' : 'Validate and Connect Branch'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: '#1C1C1E', padding: 20, borderRadius: 12, marginVertical: 15 },
  label: { color: '#FFF', fontSize: 15, fontWeight: 'bold', marginBottom: 10 },
  input: { backgroundColor: '#2C2C2E', color: '#FFF', padding: 12, borderRadius: 8, fontSize: 14, marginBottom: 15 },
  btn: { backgroundColor: '#FFD700', padding: 14, borderRadius: 8, alignItems: 'center' },
  btnText: { color: '#000', fontWeight: 'bold', fontSize: 14 },
});