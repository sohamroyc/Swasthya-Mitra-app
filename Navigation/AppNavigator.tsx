import React from 'react';
import { View, StyleSheet, TouchableOpacity, Text, Platform } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useAuth } from '../Hooks/useAuth';
import { COLORS, BORDER_RADIUS, SPACING } from '../Theme';
import { MaterialSymbolsIcon } from '../Components/MaterialSymbolsIcon';

// Screens import
import SplashScreen from '../Screens/SplashScreen';
import LandingScreen from '../Screens/LandingScreen';
import LoginScreen from '../Screens/LoginScreen';
import SignupScreen from '../Screens/SignupScreen';
import DashboardScreen from '../Screens/DashboardScreen';
import MyHealthScreen from '../Screens/MyHealthScreen';
import AiSymptomChecker from '../Screens/AiSymptomChecker';
import AiDermatologist from '../Screens/AiDermatologist';
import AiXRayAnalysis from '../Screens/AiXRayAnalysis';
import SchemeFinderScreen from '../Screens/SchemeFinderScreen';
import ClinicLocatorScreen from '../Screens/ClinicLocatorScreen';
import FirstAidGuideScreen from '../Screens/FirstAidGuideScreen';
import ProfileSettingsScreen from '../Screens/ProfileSettingsScreen';
import WellnessAnalyticsScreen from '../Screens/WellnessAnalyticsScreen';
import MedicationManager from '../Screens/MedicationManager';

// Root stacks types
export type RootStackParamList = {
  Splash: undefined;
  Landing: undefined;
  Login: undefined;
  Signup: undefined;
  MainApp: undefined;
  AiSymptomChecker: undefined;
  AiDermatologist: undefined;
  AiXRayAnalysis: undefined;
  SchemeFinder: undefined;
  ClinicLocator: undefined;
  FirstAidGuide: undefined;
  ProfileSettings: undefined;
  WellnessAnalytics: undefined;
  MedicationManager: undefined;
  MyHealth: undefined;
};

export type TabParamList = {
  Home: undefined;
  AiTools: undefined;
  Clinics: undefined;
  Records: undefined;
  Profile: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

// Custom Floating Tab Bar to match Reference Design FOLDER A
const CustomTabBar = ({ state, descriptors, navigation }: any) => {
  return (
    <View style={styles.tabBarContainer}>
      <View style={styles.floatingTabBar}>
        {state.routes.map((route: any, index: number) => {
          const { options } = descriptors[route.key];
          const isFocused = state.index === index;

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate({ name: route.name, mergeStatus: true });
            }
          };

          let iconName = 'home';
          let label = 'Home';
          if (route.name === 'Home') {
            iconName = 'home';
            label = 'Home';
          } else if (route.name === 'AiTools') {
            iconName = 'smart_toy';
            label = 'AI Tools';
          } else if (route.name === 'Clinics') {
            iconName = 'local_hospital';
            label = 'Clinics';
          } else if (route.name === 'Records') {
            iconName = 'folder_shared';
            label = 'Records';
          } else if (route.name === 'Profile') {
            iconName = 'person';
            label = 'Profile';
          }

          return (
            <TouchableOpacity
              key={route.key}
              onPress={onPress}
              style={styles.tabButton}
              activeOpacity={0.7}
            >
              <MaterialSymbolsIcon
                name={iconName}
                size={22}
                color={isFocused ? COLORS.primary : COLORS.secondary}
                fill={isFocused}
              />
              <Text style={[
                styles.tabLabel,
                { color: isFocused ? COLORS.primary : COLORS.secondary }
              ]}>
                {label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const TabNavigator = () => {
  return (
    <Tab.Navigator
      tabBar={props => <CustomTabBar {...props} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tab.Screen name="Home" component={DashboardScreen} />
      <Tab.Screen name="AiTools" component={WellnessAnalyticsScreen} />
      <Tab.Screen name="Clinics" component={ClinicLocatorScreen} />
      <Tab.Screen name="Records" component={MyHealthScreen} />
      <Tab.Screen name="Profile" component={ProfileSettingsScreen} />
    </Tab.Navigator>
  );
};

export const AppNavigator: React.FC = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return <SplashScreen />;
  }

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
      }}
    >
      {user === null ? (
        // Auth Stack
        <>
          <Stack.Screen name="Landing" component={LandingScreen} />
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Signup" component={SignupScreen} />
        </>
      ) : (
        // Authenticated App Stack
        <>
          <Stack.Screen name="MainApp" component={TabNavigator} />
          <Stack.Screen name="AiSymptomChecker" component={AiSymptomChecker} />
          <Stack.Screen name="AiDermatologist" component={AiDermatologist} />
          <Stack.Screen name="AiXRayAnalysis" component={AiXRayAnalysis} />
          <Stack.Screen name="SchemeFinder" component={SchemeFinderScreen} />
          <Stack.Screen name="ClinicLocator" component={ClinicLocatorScreen} />
          <Stack.Screen name="FirstAidGuide" component={FirstAidGuideScreen} />
          <Stack.Screen name="ProfileSettings" component={ProfileSettingsScreen} />
          <Stack.Screen name="WellnessAnalytics" component={WellnessAnalyticsScreen} />
          <Stack.Screen name="MedicationManager" component={MedicationManager} />
          <Stack.Screen name="MyHealth" component={MyHealthScreen} />
        </>
      )}
    </Stack.Navigator>
  );
};

const styles = StyleSheet.create({
  tabBarContainer: {
    position: 'absolute',
    bottom: 20,
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
    elevation: 0,
  },
  floatingTabBar: {
    flexDirection: 'row',
    width: '90%',
    maxWidth: 420,
    height: 72,
    backgroundColor: 'rgba(255, 255, 255, 0.88)',
    borderRadius: BORDER_RADIUS.full,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.5)',
    justifyContent: 'space-around',
    alignItems: 'center',
    shadowColor: '#2d7ff9',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    ...Platform.select({
      android: {
        elevation: 6,
        backgroundColor: '#ffffff',
      },
    }),
    paddingHorizontal: SPACING.stackSm,
  },
  tabButton: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    height: '100%',
    paddingVertical: SPACING.stackSm,
  },
  tabLabel: {
    fontSize: 9,
    fontWeight: 'bold',
    marginTop: 3,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
});
