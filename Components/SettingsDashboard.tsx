import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { COLORS, BORDER_RADIUS, SPACING, TYPOGRAPHY } from '../Theme';
import { MaterialSymbolsIcon } from './MaterialSymbolsIcon';

export const SettingsDashboard: React.FC = () => {
  const [firstName, setFirstName] = useState('Rahul');
  const [lastName, setLastName] = useState('Sharma');
  const [email, setEmail] = useState('rahul.sharma@example.com');
  const [phone, setPhone] = useState('+91 98765 43210');

  const [isSaving, setIsSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'profile' | 'notifications' | 'privacy'>('profile');

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      Alert.alert('Success', 'Profile settings updated successfully!');
    }, 1000);
  };

  const handleReset = () => {
    setFirstName('Rahul');
    setLastName('Sharma');
    setEmail('rahul.sharma@example.com');
    setPhone('+91 98765 43210');
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Account Settings</Text>
        <Text style={styles.subtitle}>Manage your profile, preferences, and privacy.</Text>
      </View>

      <View style={styles.card}>
        {/* Settings Navigation Tabs */}
        <View style={styles.tabHeader}>
          <TouchableOpacity
            style={[styles.tabButton, activeTab === 'profile' && styles.activeTabButton]}
            onPress={() => setActiveTab('profile')}
          >
            <MaterialSymbolsIcon name="person" size={16} color={activeTab === 'profile' ? COLORS.primary : COLORS.secondary} />
            <Text style={[styles.tabButtonText, activeTab === 'profile' && styles.activeTabButtonText]}>Profile</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tabButton, activeTab === 'notifications' && styles.activeTabButton]}
            onPress={() => setActiveTab('notifications')}
          >
            <MaterialSymbolsIcon name="notifications" size={16} color={activeTab === 'notifications' ? COLORS.primary : COLORS.secondary} />
            <Text style={[styles.tabButtonText, activeTab === 'notifications' && styles.activeTabButtonText]}>Alerts</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tabButton, activeTab === 'privacy' && styles.activeTabButton]}
            onPress={() => setActiveTab('privacy')}
          >
            <MaterialSymbolsIcon name="lock" size={16} color={activeTab === 'privacy' ? COLORS.primary : COLORS.secondary} />
            <Text style={[styles.tabButtonText, activeTab === 'privacy' && styles.activeTabButtonText]}>Privacy</Text>
          </TouchableOpacity>
        </View>

        {/* Tab Content */}
        <View style={styles.tabContent}>
          {activeTab === 'profile' && (
            <View style={styles.formContainer}>
              <View style={styles.avatarRow}>
                <View style={styles.avatarCircle}>
                  <MaterialSymbolsIcon name="person" size={36} color={COLORS.primary} />
                </View>
                <View>
                  <Text style={styles.avatarName}>{firstName} {lastName}</Text>
                  <Text style={styles.avatarEmail}>{email}</Text>
                </View>
              </View>

              <View style={styles.formRow}>
                <View style={[styles.formGroup, { flex: 1, marginRight: SPACING.stackSm }]}>
                  <Text style={styles.label}>First Name</Text>
                  <TextInput
                    style={styles.input}
                    value={firstName}
                    onChangeText={setFirstName}
                  />
                </View>
                <View style={[styles.formGroup, { flex: 1, marginLeft: SPACING.stackSm }]}>
                  <Text style={styles.label}>Last Name</Text>
                  <TextInput
                    style={styles.input}
                    value={lastName}
                    onChangeText={setLastName}
                  />
                </View>
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Email Address</Text>
                <TextInput
                  style={styles.input}
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Phone Number</Text>
                <TextInput
                  style={styles.input}
                  value={phone}
                  onChangeText={setPhone}
                  keyboardType="phone-pad"
                />
              </View>

              <View style={styles.actionRow}>
                <TouchableOpacity style={styles.saveButton} onPress={handleSave} disabled={isSaving}>
                  {isSaving ? (
                    <ActivityIndicator size="small" color="#ffffff" />
                  ) : (
                    <Text style={styles.saveText}>Save Changes</Text>
                  )}
                </TouchableOpacity>
                <TouchableOpacity style={styles.resetButton} onPress={handleReset}>
                  <Text style={styles.resetText}>Reset</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {activeTab === 'notifications' && (
            <View style={styles.emptyContent}>
              <MaterialSymbolsIcon name="notifications" size={48} color="#cbd5e1" />
              <Text style={styles.emptyTitle}>Notification Preferences</Text>
              <Text style={styles.emptyDesc}>Configure your email and push notifications here. We are working on adding these controls shortly.</Text>
            </View>
          )}

          {activeTab === 'privacy' && (
            <View style={styles.emptyContent}>
              <MaterialSymbolsIcon name="lock" size={48} color="#cbd5e1" />
              <Text style={styles.emptyTitle}>Privacy & Security</Text>
              <Text style={styles.emptyDesc}>Manage your password, two-factor authentication, and sharing limits here. Available in the next release.</Text>
            </View>
          )}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: SPACING.stackLg,
  },
  header: {
    marginBottom: SPACING.stackMd,
  },
  title: {
    fontSize: TYPOGRAPHY.fontSize.headlineSm,
    fontWeight: '900',
    color: COLORS.onBackground,
  },
  subtitle: {
    fontSize: TYPOGRAPHY.fontSize.labelSm,
    color: COLORS.secondary,
    marginTop: 2,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: BORDER_RADIUS.card,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    overflow: 'hidden',
  },
  tabHeader: {
    flexDirection: 'row',
    backgroundColor: '#f8fafc',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.outlineVariant,
  },
  tabButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    gap: 6,
  },
  activeTabButton: {
    backgroundColor: '#ffffff',
    borderBottomWidth: 2,
    borderBottomColor: COLORS.primary,
  },
  tabButtonText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: COLORS.secondary,
  },
  activeTabButtonText: {
    color: COLORS.primary,
  },
  tabContent: {
    padding: SPACING.stackMd,
  },
  formContainer: {
    gap: 12,
  },
  avatarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: SPACING.stackSm,
  },
  avatarCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#eff6ff',
    borderWidth: 1,
    borderColor: '#bfdbfe',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarName: {
    fontSize: 16,
    fontWeight: '900',
    color: COLORS.onBackground,
  },
  avatarEmail: {
    fontSize: 11,
    color: COLORS.secondary,
    fontWeight: 'bold',
    marginTop: 2,
  },
  formRow: {
    flexDirection: 'row',
  },
  formGroup: {
    marginBottom: SPACING.stackSm,
  },
  label: {
    fontSize: 10,
    fontWeight: 'bold',
    color: COLORS.secondary,
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  input: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: BORDER_RADIUS.xl,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 13,
    color: COLORS.onBackground,
    fontWeight: 'semibold',
  },
  actionRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: SPACING.stackSm,
  },
  saveButton: {
    flex: 1.5,
    backgroundColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.xl,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveText: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 13,
  },
  resetButton: {
    flex: 1,
    backgroundColor: '#f1f5f9',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: BORDER_RADIUS.xl,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resetText: {
    color: COLORS.secondary,
    fontWeight: 'bold',
    fontSize: 13,
  },
  emptyContent: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    paddingHorizontal: 20,
  },
  emptyTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.onBackground,
    marginTop: 12,
  },
  emptyDesc: {
    fontSize: 11,
    color: COLORS.secondary,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 16,
  },
});

export default SettingsDashboard;
