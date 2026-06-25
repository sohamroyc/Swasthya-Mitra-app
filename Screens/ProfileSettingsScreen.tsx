import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  Switch,
  Alert,
  Dimensions,
  Platform
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '../Hooks/useAuth';
import { COLORS, BORDER_RADIUS, SPACING, TYPOGRAPHY } from '../Theme';
import { MaterialSymbolsIcon } from '../Components/MaterialSymbolsIcon';
import GlassCard from '../Components/GlassCard';
import ScrollableNavBar from '../Components/ScrollableNavBar';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export const ProfileSettingsScreen = ({ navigation }: any) => {
  const { user, updateProfile, logout } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [organDonor, setOrganDonor] = useState(false);
  const [photoSrc, setPhotoSrc] = useState<string | null>(user?.photoUrl || null);

  // Form states
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [gender, setGender] = useState(user?.gender || '');
  const [dob, setDob] = useState(user?.dob || '');
  const [bloodType, setBloodType] = useState(user?.bloodType || '');
  const [height, setHeight] = useState(String(user?.height || ''));
  const [weight, setWeight] = useState(String(user?.weight || ''));
  const [allergies, setAllergies] = useState(user?.allergies || '');
  const [conditions, setConditions] = useState(user?.conditions || '');

  const initials = name
    ? name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : 'U';

  const handlePhotoPick = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Permission Denied', 'Gallery access is required to upload profile photo.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 0.8,
        allowsEditing: true,
        aspect: [1, 1],
      });

      if (!result.canceled && result.assets?.[0]) {
        const uri = result.assets[0].uri;
        setPhotoSrc(uri);
        if (user?.email) {
          updateProfile(user.email, { photoUrl: uri });
        }
      }
    } catch (e) {
      Alert.alert('Error', 'Unable to pick profile photo.');
    }
  };

  const handleSaveProfile = async () => {
    if (!name.trim()) {
      Alert.alert('Error', 'Name field is required.');
      return;
    }

    if (user?.email) {
      try {
        await updateProfile(user.email, {
          name: name.trim(),
          phone: phone.trim(),
          gender: gender.trim(),
          dob: dob.trim(),
          bloodType: bloodType.trim(),
          height: height ? Number(height) : undefined,
          weight: weight ? Number(weight) : undefined,
          allergies: allergies.trim(),
          conditions: conditions.trim()
        });
        setIsEditing(false);
        Alert.alert('Success', 'Medical Profile ID updated.');
      } catch (err) {
        Alert.alert('Error', 'Failed to save changes.');
      }
    }
  };

  const handleDownloadReport = () => {
    const textReport = `
=== SWASTHYA MITRA PATIENT SUMMARY ===
Generated: ${new Date().toLocaleString()}
Name: ${name || 'N/A'}
Email: ${user?.email || 'N/A'}
Phone: ${phone || 'N/A'}
Gender: ${gender || 'N/A'}
DOB: ${dob || 'N/A'}
Blood Group: ${bloodType || 'N/A'}
Height: ${height ? height + ' cm' : 'N/A'}
Weight: ${weight ? weight + ' kg' : 'N/A'}
Allergies: ${allergies || 'No known allergies'}
Chronic Conditions: ${conditions || 'No known chronic conditions'}
Organ Donor Status: ${organDonor ? 'Registered' : 'Not registered'}
======================================
    `;
    Alert.alert('Medical Summary Exported', textReport);
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <MaterialSymbolsIcon name="arrow_back" size={24} color={COLORS.onBackground} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Patient Medical ID</Text>
        <TouchableOpacity 
          style={styles.editBtn} 
          onPress={() => {
            if (isEditing) handleSaveProfile();
            else setIsEditing(true);
          }}
        >
          <Text style={styles.editBtnText}>{isEditing ? 'Save' : 'Edit'}</Text>
        </TouchableOpacity>
      </View>

      <ScrollableNavBar navigation={navigation} activeRoute="ProfileSettings" />

      <ScrollView style={styles.scrollMain} contentContainerStyle={styles.scrollContent}>
        {/* Profile Card Summary */}
        <GlassCard style={styles.profileSummaryCard}>
          <View style={styles.profileMainRow}>
            <TouchableOpacity style={styles.avatarWrapper} onPress={handlePhotoPick}>
              {photoSrc ? (
                <Image source={{ uri: photoSrc }} style={styles.avatarImage as any} />
              ) : (
                <Text style={styles.avatarText}>{initials}</Text>
              )}
              <View style={styles.cameraIconBadge}>
                <MaterialSymbolsIcon name="photo_camera" size={12} color="#ffffff" />
              </View>
            </TouchableOpacity>

            <View style={styles.profileMetaCol}>
              <View style={styles.badgeRow}>
                <Text style={styles.nameText}>{name || 'Patient Profile'}</Text>
                <View style={styles.statusBadge}>
                  <Text style={styles.statusBadgeText}>PRO PATIENT</Text>
                </View>
              </View>
              <Text style={styles.emailText}>{user?.email}</Text>
              <View style={styles.verifiedRow}>
                <MaterialSymbolsIcon name="verified" size={14} color="#10b981" fill={true} />
                <Text style={styles.verifiedText}>EHR Database Sync Active</Text>
              </View>
            </View>
          </View>
        </GlassCard>

        {/* Medical Passport Form details */}
        <View style={styles.formContainer}>
          <Text style={styles.sectionHeader}>Demographics & Medical Parameters</Text>
          
          <GlassCard style={styles.formCard}>
            <View style={styles.formRow}>
              <View style={styles.formCol}>
                <Text style={styles.fieldLabel}>Full Name</Text>
                <TextInput 
                  style={[styles.inputField, !isEditing && styles.inputFieldDisabled]}
                  value={name}
                  editable={isEditing}
                  onChangeText={setName}
                />
              </View>
              <View style={styles.formCol}>
                <Text style={styles.fieldLabel}>Mobile Phone</Text>
                <TextInput 
                  style={[styles.inputField, !isEditing && styles.inputFieldDisabled]}
                  value={phone}
                  editable={isEditing}
                  keyboardType="phone-pad"
                  onChangeText={setPhone}
                />
              </View>
            </View>

            <View style={styles.formRow}>
              <View style={styles.formCol}>
                <Text style={styles.fieldLabel}>Date of Birth</Text>
                <TextInput 
                  style={[styles.inputField, !isEditing && styles.inputFieldDisabled]}
                  value={dob}
                  editable={isEditing}
                  placeholder="YYYY-MM-DD"
                  onChangeText={setDob}
                />
              </View>
              <View style={styles.formCol}>
                <Text style={styles.fieldLabel}>Gender</Text>
                <TextInput 
                  style={[styles.inputField, !isEditing && styles.inputFieldDisabled]}
                  value={gender}
                  editable={isEditing}
                  onChangeText={setGender}
                />
              </View>
            </View>

            <View style={styles.formRow}>
              <View style={styles.formCol}>
                <Text style={styles.fieldLabel}>Blood Group</Text>
                <TextInput 
                  style={[styles.inputField, !isEditing && styles.inputFieldDisabled]}
                  value={bloodType}
                  editable={isEditing}
                  placeholder="e.g. B+"
                  onChangeText={setBloodType}
                />
              </View>
              <View style={styles.formCol}>
                <Text style={styles.fieldLabel}>Height (cm)</Text>
                <TextInput 
                  style={[styles.inputField, !isEditing && styles.inputFieldDisabled]}
                  value={height}
                  editable={isEditing}
                  keyboardType="numeric"
                  onChangeText={setHeight}
                />
              </View>
              <View style={styles.formCol}>
                <Text style={styles.fieldLabel}>Weight (kg)</Text>
                <TextInput 
                  style={[styles.inputField, !isEditing && styles.inputFieldDisabled]}
                  value={weight}
                  editable={isEditing}
                  keyboardType="numeric"
                  onChangeText={setWeight}
                />
              </View>
            </View>

            <View style={styles.inputBlock}>
              <Text style={styles.fieldLabel}>Drug & Food Allergies</Text>
              <TextInput 
                style={[styles.inputField, !isEditing && styles.inputFieldDisabled]}
                value={allergies}
                editable={isEditing}
                placeholder="e.g. Penicillin, Gluten"
                onChangeText={setAllergies}
              />
            </View>

            <View style={styles.inputBlock}>
              <Text style={styles.fieldLabel}>Diagnosed Chronic Conditions</Text>
              <TextInput 
                style={[styles.inputField, !isEditing && styles.inputFieldDisabled]}
                value={conditions}
                editable={isEditing}
                placeholder="e.g. Hypertension, Asthma"
                onChangeText={setConditions}
              />
            </View>
          </GlassCard>
        </View>

        {/* Organ donor switch card */}
        <GlassCard style={styles.donorCard}>
          <View style={styles.donorRow}>
            <View style={styles.donorMeta}>
              <Text style={styles.donorTitle}>Register Organ Donor Status</Text>
              <Text style={styles.donorDesc}>Adds donor details to EHR emergency card.</Text>
            </View>
            <Switch 
              value={organDonor} 
              onValueChange={setOrganDonor} 
              trackColor={{ false: '#cbd5e1', true: '#93c5fd' }}
              thumbColor={organDonor ? COLORS.primary : '#f4f4f5'}
            />
          </View>
        </GlassCard>

        {/* Export & Actions button */}
        <View style={styles.actionBlock}>
          <TouchableOpacity style={styles.btnExport} onPress={handleDownloadReport}>
            <MaterialSymbolsIcon name="download_for_offline" size={18} color={COLORS.primary} />
            <Text style={styles.btnExportText}>Download EHR Medical ID Card</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.btnLogout} onPress={() => {
            Alert.alert('Sign Out', 'Are you sure you want to log out?', [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Log Out', style: 'destructive', onPress: logout }
            ]);
          }}>
            <MaterialSymbolsIcon name="logout" size={18} color="#ffffff" />
            <Text style={styles.btnLogoutText}>Log Out Patient Session</Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f7f9fb',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingBottom: 16,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: COLORS.onBackground,
  },
  editBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: BORDER_RADIUS.lg,
    backgroundColor: '#eff6ff',
  },
  editBtnText: {
    color: COLORS.primary,
    fontSize: 11,
    fontWeight: 'bold',
  },
  scrollMain: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    gap: 16,
  },
  profileSummaryCard: {
    padding: 16,
  },
  profileMainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  avatarWrapper: {
    width: 72,
    height: 72,
    borderRadius: 16,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  avatarText: {
    color: '#ffffff',
    fontSize: 24,
    fontWeight: '900',
  },
  cameraIconBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.6)',
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileMetaCol: {
    flex: 1,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  nameText: {
    fontSize: 16,
    fontWeight: '900',
    color: COLORS.onBackground,
  },
  statusBadge: {
    backgroundColor: '#eff6ff',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  statusBadgeText: {
    color: COLORS.primary,
    fontSize: 7,
    fontWeight: 'bold',
  },
  emailText: {
    fontSize: 11,
    color: COLORS.secondary,
    marginTop: 2,
    fontWeight: 'bold',
  },
  verifiedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 6,
  },
  verifiedText: {
    fontSize: 10,
    color: '#10b981',
    fontWeight: 'bold',
  },
  formContainer: {
    gap: 12,
  },
  sectionHeader: {
    fontSize: 14,
    fontWeight: '900',
    color: COLORS.onBackground,
  },
  formCard: {
    padding: 16,
  },
  formRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  formCol: {
    flex: 1,
  },
  fieldLabel: {
    fontSize: 9,
    fontWeight: 'bold',
    color: COLORS.secondary,
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  inputField: {
    backgroundColor: '#ffffff',
    borderWidth: 1.5,
    borderColor: '#e2e8f0',
    borderRadius: BORDER_RADIUS.lg,
    paddingHorizontal: 12,
    height: 42,
    fontSize: 12,
    fontWeight: 'bold',
    color: COLORS.onBackground,
  },
  inputFieldDisabled: {
    backgroundColor: '#f8fafc',
    borderColor: '#f1f5f9',
    color: COLORS.secondary,
  },
  inputBlock: {
    marginBottom: 12,
  },
  donorCard: {
    padding: 16,
  },
  donorRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  donorMeta: {
    flex: 1,
    marginRight: 10,
  },
  donorTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: COLORS.onBackground,
  },
  donorDesc: {
    fontSize: 10,
    color: COLORS.secondary,
    marginTop: 2,
  },
  actionBlock: {
    gap: 12,
  },
  btnExport: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#eff6ff',
    borderWidth: 1,
    borderColor: '#bfdbfe',
    borderRadius: BORDER_RADIUS.xl,
    height: 48,
    gap: 8,
  },
  btnExportText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: 'bold',
  },
  btnLogout: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ba1a1a',
    borderRadius: BORDER_RADIUS.xl,
    height: 48,
    gap: 8,
  },
  btnLogoutText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
  },
});

export default ProfileSettingsScreen;
