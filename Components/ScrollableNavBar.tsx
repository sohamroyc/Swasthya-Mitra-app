import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, BORDER_RADIUS, SPACING } from '../Theme';
import { MaterialSymbolsIcon } from './MaterialSymbolsIcon';

interface NavItem {
  id: string;
  label: string;
  icon: string;
  target: string;
  isTab: boolean;
  tabName?: string;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'Home', label: 'Home', icon: 'home', target: 'Home', isTab: true, tabName: 'Home' },
  { id: 'AiSymptomChecker', label: 'AI Consult', icon: 'smart_toy', target: 'AiSymptomChecker', isTab: false },
  { id: 'AiXRayAnalysis', label: 'AI X-Ray', icon: 'radiology', target: 'AiXRayAnalysis', isTab: false },
  { id: 'AiDermatologist', label: 'AI Skin', icon: 'face', target: 'AiDermatologist', isTab: false },
  { id: 'SchemeFinder', label: 'Govt Schemes', icon: 'verified_user', target: 'SchemeFinder', isTab: false },
  { id: 'ClinicLocator', label: 'Clinics Map', icon: 'local_hospital', target: 'Clinics', isTab: true, tabName: 'Clinics' },
  { id: 'FirstAidGuide', label: 'First Aid', icon: 'volunteer_activism', target: 'FirstAidGuide', isTab: false },
  { id: 'MedicationManager', label: 'Meds Track', icon: 'pill', target: 'MedicationManager', isTab: false },
  { id: 'MyHealth', label: 'Health Vault', icon: 'folder_shared', target: 'Records', isTab: true, tabName: 'Records' },
  { id: 'WellnessAnalytics', label: 'Analytics', icon: 'track_changes', target: 'AiTools', isTab: true, tabName: 'AiTools' },
  { id: 'ProfileSettings', label: 'Profile ID', icon: 'person', target: 'Profile', isTab: true, tabName: 'Profile' },
];

interface ScrollableNavBarProps {
  navigation: any;
  activeRoute: string;
}

export const ScrollableNavBar: React.FC<ScrollableNavBarProps> = ({ navigation, activeRoute }) => {
  const handlePress = (item: NavItem) => {
    if (item.isTab) {
      navigation.navigate('MainApp', { screen: item.tabName });
    } else {
      navigation.navigate(item.target);
    }
  };

  return (
    <View style={styles.wrapper}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContainer}
        keyboardShouldPersistTaps="handled"
      >
        {NAV_ITEMS.map(item => {
          const isActive = item.id === activeRoute;
          if (isActive) {
            return (
              <TouchableOpacity
                key={item.id}
                onPress={() => handlePress(item)}
                activeOpacity={0.8}
                style={styles.touchableActive}
              >
                <LinearGradient
                  colors={['#0058bd', '#0c70ea'] as const}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.activeGradient}
                >
                  <MaterialSymbolsIcon name={item.icon} size={15} color="#ffffff" />
                  <Text style={styles.activeText}>{item.label}</Text>
                </LinearGradient>
              </TouchableOpacity>
            );
          }

          return (
            <TouchableOpacity
              key={item.id}
              onPress={() => handlePress(item)}
              activeOpacity={0.7}
              style={styles.inactiveChip}
            >
              <MaterialSymbolsIcon name={item.icon} size={15} color={COLORS.secondary} />
              <Text style={styles.inactiveText}>{item.label}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    paddingVertical: 4,
    backgroundColor: 'transparent',
  },
  scrollContainer: {
    paddingHorizontal: 16,
    gap: 8,
    alignItems: 'center',
    height: 48,
  },
  touchableActive: {
    borderRadius: BORDER_RADIUS.full,
    shadowColor: '#0c70ea',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  activeGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: BORDER_RADIUS.full,
    gap: 6,
  },
  activeText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: 'bold',
  },
  inactiveChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: 'rgba(255, 255, 255, 0.75)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.45)',
    gap: 6,
  },
  inactiveText: {
    color: COLORS.secondary,
    fontSize: 11,
    fontWeight: 'bold',
  },
});

export default ScrollableNavBar;
