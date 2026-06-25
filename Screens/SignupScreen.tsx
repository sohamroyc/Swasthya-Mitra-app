import React, { useState } from 'react';
import { StyleSheet, View, Text, TextInput, TouchableOpacity, ScrollView, Alert, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import { useAuth } from '../Hooks/useAuth';
import { COLORS, BORDER_RADIUS, SPACING, TYPOGRAPHY } from '../Theme';
import { MaterialSymbolsIcon } from '../Components/MaterialSymbolsIcon';

export const SignupScreen = ({ navigation }: any) => {
  const { signup } = useAuth();
  
  // Registration States
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  
  // Medical metadata states
  const [dob, setDob] = useState(''); // yyyy-mm-dd format
  const [gender, setGender] = useState('male');
  const [bloodType, setBloodType] = useState('O+');
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [allergies, setAllergies] = useState('');
  const [conditions, setConditions] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSignup = async () => {
    if (!name.trim() || !email.trim() || !password.trim()) {
      Alert.alert('Validation Error', 'Please complete the required fields: Name, Email, and Password.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await signup({
        name,
        email: email.trim(),
        phone,
        password,
        dob,
        gender,
        bloodType,
        height: height ? Number(height) : '',
        weight: weight ? Number(weight) : '',
        allergies,
        conditions
      });

      if (!res.success) {
        Alert.alert('Signup Failed', res.error || 'Check details and try again.');
      }
    } catch (err) {
      Alert.alert('Error', 'An unexpected error occurred during signup.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <Text style={styles.title}>Create Account</Text>
          <Text style={styles.subtitle}>Build your AI-enabled longitudinal medical record</Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.sectionHeader}>Required Fields</Text>
          
          {/* Full Name */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Full Name *</Text>
            <View style={styles.inputWrapper}>
              <MaterialSymbolsIcon name="person" size={18} color="#64748b" />
              <TextInput
                style={styles.input}
                placeholder="e.g. Rahul Sharma"
                value={name}
                onChangeText={setName}
                placeholderTextColor="#94a3b8"
              />
            </View>
          </View>

          {/* Email */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Email Address *</Text>
            <View style={styles.inputWrapper}>
              <MaterialSymbolsIcon name="person" size={18} color="#64748b" />
              <TextInput
                style={styles.input}
                placeholder="you@example.com"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                placeholderTextColor="#94a3b8"
              />
            </View>
          </View>

          {/* Password */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Password *</Text>
            <View style={styles.inputWrapper}>
              <MaterialSymbolsIcon name="lock" size={18} color="#64748b" />
              <TextInput
                style={styles.input}
                placeholder="Choose password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                placeholderTextColor="#94a3b8"
              />
            </View>
          </View>

          <Text style={[styles.sectionHeader, { marginTop: 16 }]}>Optional Medical ID</Text>

          {/* Phone */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Phone Number</Text>
            <View style={styles.inputWrapper}>
              <MaterialSymbolsIcon name="person" size={18} color="#64748b" />
              <TextInput
                style={styles.input}
                placeholder="+91 XXXXX XXXXX"
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
                placeholderTextColor="#94a3b8"
              />
            </View>
          </View>

          {/* DOB & Gender */}
          <View style={styles.formRow}>
            <View style={[styles.inputGroup, { flex: 1, marginRight: SPACING.stackSm }]}>
              <Text style={styles.label}>Date of Birth</Text>
              <View style={styles.inputWrapper}>
                <TextInput
                  style={[styles.input, { marginLeft: 0 }]}
                  placeholder="YYYY-MM-DD"
                  value={dob}
                  onChangeText={setDob}
                  placeholderTextColor="#94a3b8"
                />
              </View>
            </View>
            <View style={[styles.inputGroup, { flex: 1, marginLeft: SPACING.stackSm }]}>
              <Text style={styles.label}>Gender</Text>
              <View style={styles.pickerWrapper}>
                <TextInput
                  style={[styles.input, { marginLeft: 0 }]}
                  placeholder="e.g. male"
                  value={gender}
                  onChangeText={setGender}
                  autoCapitalize="none"
                  placeholderTextColor="#94a3b8"
                />
              </View>
            </View>
          </View>

          {/* Blood Type, Height, Weight */}
          <View style={styles.formRow}>
            <View style={[styles.inputGroup, { flex: 1, marginRight: SPACING.stackSm }]}>
              <Text style={styles.label}>Blood Type</Text>
              <View style={styles.inputWrapper}>
                <TextInput
                  style={[styles.input, { marginLeft: 0 }]}
                  placeholder="O+"
                  value={bloodType}
                  onChangeText={setBloodType}
                  placeholderTextColor="#94a3b8"
                />
              </View>
            </View>
            <View style={[styles.inputGroup, { flex: 1, marginHorizontal: 4 }]}>
              <Text style={styles.label}>Height (cm)</Text>
              <View style={styles.inputWrapper}>
                <TextInput
                  style={[styles.input, { marginLeft: 0 }]}
                  placeholder="175"
                  value={height}
                  onChangeText={setHeight}
                  keyboardType="numeric"
                  placeholderTextColor="#94a3b8"
                />
              </View>
            </View>
            <View style={[styles.inputGroup, { flex: 1, marginLeft: SPACING.stackSm }]}>
              <Text style={styles.label}>Weight (kg)</Text>
              <View style={styles.inputWrapper}>
                <TextInput
                  style={[styles.input, { marginLeft: 0 }]}
                  placeholder="70"
                  value={weight}
                  onChangeText={setWeight}
                  keyboardType="numeric"
                  placeholderTextColor="#94a3b8"
                />
              </View>
            </View>
          </View>

          {/* Allergies */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Allergies</Text>
            <View style={styles.inputWrapper}>
              <TextInput
                style={[styles.input, { marginLeft: 0 }]}
                placeholder="e.g. Penicillin, Peanuts"
                value={allergies}
                onChangeText={setAllergies}
                placeholderTextColor="#94a3b8"
              />
            </View>
          </View>

          {/* Conditions */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Chronic Conditions</Text>
            <View style={styles.inputWrapper}>
              <TextInput
                style={[styles.input, { marginLeft: 0 }]}
                placeholder="e.g. Hypertension, Asthma"
                value={conditions}
                onChangeText={setConditions}
                placeholderTextColor="#94a3b8"
              />
            </View>
          </View>

          {/* Signup Button */}
          <TouchableOpacity 
            style={styles.submitButton}
            onPress={handleSignup}
            disabled={isSubmitting}
            activeOpacity={0.8}
          >
            {isSubmitting ? (
              <ActivityIndicator color="#ffffff" size="small" />
            ) : (
              <Text style={styles.submitButtonText}>Create Account</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Footer Link */}
        <View style={styles.footerLinkRow}>
          <Text style={styles.footerLabel}>Already have an account? </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Login')}>
            <Text style={styles.footerLink}>Sign In</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f7f9fb',
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    marginBottom: 30,
  },
  title: {
    fontSize: 26,
    fontWeight: '900',
    color: COLORS.onBackground,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 13,
    color: COLORS.secondary,
    fontWeight: 'semibold',
    marginTop: 6,
    textAlign: 'center',
  },
  sectionHeader: {
    fontSize: 11,
    fontWeight: 'bold',
    color: COLORS.primary,
    textTransform: 'uppercase',
    letterSpacing: 1.0,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    paddingBottom: 4,
    marginBottom: 10,
  },
  form: {
    gap: 14,
  },
  inputGroup: {},
  label: {
    fontSize: 10,
    fontWeight: 'bold',
    color: COLORS.secondary,
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: BORDER_RADIUS.xl,
    paddingHorizontal: 16,
    height: 48,
  },
  pickerWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: BORDER_RADIUS.xl,
    paddingHorizontal: 12,
    height: 48,
  },
  input: {
    flex: 1,
    marginLeft: 8,
    fontSize: 13,
    color: COLORS.onBackground,
    fontWeight: 'semibold',
  },
  formRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  submitButton: {
    backgroundColor: COLORS.primaryContainer,
    borderRadius: BORDER_RADIUS.full,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
    shadowColor: COLORS.primaryContainer,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 4,
  },
  submitButtonText: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  footerLinkRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 30,
  },
  footerLabel: {
    fontSize: 12,
    color: COLORS.secondary,
    fontWeight: 'semibold',
  },
  footerLink: {
    fontSize: 12,
    color: COLORS.primary,
    fontWeight: 'bold',
  },
});

export default SignupScreen;
