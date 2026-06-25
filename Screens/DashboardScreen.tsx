import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert, Dimensions, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../Hooks/useAuth';
import { COLORS, BORDER_RADIUS, SPACING, TYPOGRAPHY } from '../Theme';
import { MaterialSymbolsIcon } from '../Components/MaterialSymbolsIcon';
import Svg, { Circle } from 'react-native-svg';
import ScrollableNavBar from '../Components/ScrollableNavBar';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export const DashboardScreen = ({ navigation }: any) => {
  const { user, healthMemory, updateHealthMemory, addConversation } = useAuth();
  
  // Vitals states
  const [bp, setBp] = useState('120/80');
  const [sugar, setSugar] = useState('95');
  const [weight, setWeight] = useState('72.5');
  const [isLoggingVitals, setIsLoggingVitals] = useState(false);
  const [tempBp, setTempBp] = useState('120/80');
  const [tempSugar, setTempSugar] = useState('95');
  const [tempWeight, setTempWeight] = useState('72.5');

  // Hydration state
  const [waterGlasses, setWaterGlasses] = useState(4);

  // Medications state
  const [meds, setMeds] = useState([
    { id: '1', name: 'Amlodipine 5mg', dosage: '1 tablet, Daily', time: '09:00 AM', taken: false, icon: 'medical_services' },
    { id: '2', name: 'Multivitamin', dosage: '1 Tab, After Lunch', time: '02:00 PM', taken: true, icon: 'vaccines' },
    { id: '3', name: 'Omega-3 Capsule', dosage: '1 capsule, Evening', time: '08:30 PM', taken: false, icon: 'recipe_long' }
  ]);

  // Health tip
  const healthTips = [
    "Drinking a glass of water first thing in the morning rehydrates your body and fires up your metabolism.",
    "Take a 5-minute stretch break every hour of desk work to keep your spine healthy and blood circulation active.",
    "Include fermented foods like yogurt or lassi in your meals to naturally optimize your gut microbiome and digestion.",
    "Dimming home lights 1 hour before bed increases melatonin production, helping you sleep significantly deeper.",
    "Cardiovascular exercise for just 20 minutes a day can boost your cognitive health, clear stress, and strengthen your heart."
  ];
  const [dailyTip, setDailyTip] = useState('');

  useEffect(() => {
    setDailyTip(healthTips[Math.floor(Math.random() * healthTips.length)]);
    if (healthMemory?.personalInfo) {
      const p = healthMemory.personalInfo;
      if (p.bloodGroup) {
        setWeight(p.weight || '72.5');
      }
    }
  }, [healthMemory]);

  const handleLogVitals = () => {
    setBp(tempBp);
    setSugar(tempSugar);
    setWeight(tempWeight);
    setIsLoggingVitals(false);
    
    // Sync back to health timeline
    if (user?.email) {
      const parsedWeight = parseFloat(tempWeight);
      updateHealthMemory({
        personalInfo: {
          ...healthMemory.personalInfo,
          weight: tempWeight,
        }
      });
      addConversation({
        date: new Date().toISOString().split('T')[0],
        symptoms: 'Logged daily vitals',
        specialist: 'Health Tracker',
        diagnosis: `BP: ${tempBp}, Sugar: ${tempSugar} mg/dL, Weight: ${tempWeight} kg`,
        confidence: '100%',
        suggestedActions: 'All metrics recorded successfully in your medical history.'
      });
    }
  };

  const toggleMed = (id: string) => {
    setMeds(meds.map(m => m.id === id ? { ...m, taken: !m.taken } : m));
  };

  const medsTakenCount = meds.filter(m => m.taken).length;
  const medsTotalCount = meds.length;
  const medsPct = medsTotalCount > 0 ? medsTakenCount / medsTotalCount : 0;

  const getFormattedDate = () => {
    const options: any = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    return new Date().toLocaleDateString('en-US', options);
  };

  // SVG Circular progress configs
  const radius = 36;
  const strokeWidth = 6;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - medsPct * circumference;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      {/* Header bar */}
      <View style={styles.topHeader}>
        <View style={styles.userInfo}>
          <View style={styles.avatarCircle}>
            <MaterialSymbolsIcon name="person" size={20} color={COLORS.primary} />
          </View>
          <View>
            <Text style={styles.greetingSub}>Good Morning,</Text>
            <Text style={styles.username}>{user?.name || 'Patient'}</Text>
          </View>
        </View>
        <TouchableOpacity style={styles.notificationBtn} onPress={() => Alert.alert('Notifications', 'No new notifications.')}>
          <MaterialSymbolsIcon name="notifications" size={22} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      <ScrollableNavBar navigation={navigation} activeRoute="Home" />

      {/* Premium Welcome Hero Banner */}
      <View style={styles.heroCard}>
        <LinearGradient 
          colors={['#001a41', '#0c70ea']} 
          start={{ x: 0, y: 0 }} 
          end={{ x: 1, y: 1 }} 
          style={styles.heroGradient}
        >
          <View style={styles.heroTextContent}>
            <Text style={styles.heroDate}>{getFormattedDate()}</Text>
            <Text style={styles.heroTitle}>Welcome Back, {user?.name?.split(' ')[0] || 'User'}! 👋</Text>
            <Text style={styles.heroDesc}>
              Vitals logged are stable. You have completed {medsTakenCount} of {medsTotalCount} daily medications.
            </Text>

            {/* Health Tip */}
            <View style={styles.tipRow}>
              <MaterialSymbolsIcon name="info" size={16} color="#fbbf24" fill={true} />
              <View style={styles.tipTextCol}>
                <Text style={styles.tipHeading}>Health Tip of the Day</Text>
                <Text style={styles.tipBody}>{dailyTip}</Text>
              </View>
            </View>
          </View>

          {/* Meds circle widget */}
          <View style={styles.heroCircleWidget}>
            <View style={styles.svgWrapper}>
              <Svg width="88" height="88" viewBox="0 0 88 88">
                <Circle 
                  cx="44" 
                  cy="44" 
                  r={radius} 
                  stroke="rgba(255, 255, 255, 0.15)" 
                  strokeWidth={strokeWidth} 
                  fill="none" 
                />
                <Circle 
                  cx="44" 
                  cy="44" 
                  r={radius} 
                  stroke="#34C759" 
                  strokeWidth={strokeWidth} 
                  fill="none" 
                  strokeDasharray={`${circumference} ${circumference}`}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                />
              </Svg>
              <View style={styles.circleTextCenter}>
                <Text style={styles.circlePct}>{Math.round(medsPct * 100)}%</Text>
                <Text style={styles.circleLabel}>Taken</Text>
              </View>
            </View>
          </View>
        </LinearGradient>
      </View>

      {/* Clinical AI Services Bento Grid */}
      <View style={styles.section}>
        <Text style={styles.sectionHeader}>AI Wellness Services</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.servicesGrid}>
          {/* AI Consultation */}
          <TouchableOpacity 
            style={[styles.serviceCard, { borderColor: '#dbeafe' }]} 
            onPress={() => navigation.navigate('AiSymptomChecker')}
          >
            <View style={[styles.serviceIconBg, { backgroundColor: '#eff6ff' }]}>
              <MaterialSymbolsIcon name="smart_toy" size={24} color="#0058bd" />
            </View>
            <Text style={styles.serviceTitle}>AI Consult</Text>
            <Text style={styles.serviceDesc}>Specialist symptoms checker chat.</Text>
          </TouchableOpacity>

          {/* AI X-Ray */}
          <TouchableOpacity 
            style={[styles.serviceCard, { borderColor: '#e9d5ff' }]} 
            onPress={() => navigation.navigate('AiXRayAnalysis')}
          >
            <View style={[styles.serviceIconBg, { backgroundColor: '#faf5ff' }]}>
              <MaterialSymbolsIcon name="radiology" size={24} color="#a855f7" />
            </View>
            <Text style={styles.serviceTitle}>AI X-Ray</Text>
            <Text style={styles.serviceDesc}>Analyze chest scans explains indicators.</Text>
          </TouchableOpacity>

          {/* AI Derma */}
          <TouchableOpacity 
            style={[styles.serviceCard, { borderColor: '#fbcfe8' }]} 
            onPress={() => navigation.navigate('AiDermatologist')}
          >
            <View style={[styles.serviceIconBg, { backgroundColor: '#fdf2f8' }]}>
              <MaterialSymbolsIcon name="face" size={24} color="#ec4899" />
            </View>
            <Text style={styles.serviceTitle}>AI Derma</Text>
            <Text style={styles.serviceDesc}>Upload photo skin assessment reports.</Text>
          </TouchableOpacity>

          {/* Scheme Finder */}
          <TouchableOpacity 
            style={[styles.serviceCard, { borderColor: '#fef3c7' }]} 
            onPress={() => navigation.navigate('SchemeFinder')}
          >
            <View style={[styles.serviceIconBg, { backgroundColor: '#fffbeb' }]}>
              <MaterialSymbolsIcon name="verified_user" size={24} color="#d97706" />
            </View>
            <Text style={styles.serviceTitle}>Govt Schemes</Text>
            <Text style={styles.serviceDesc}>Verify Ayushman Bharat eligibility card.</Text>
          </TouchableOpacity>

          {/* First Aid Handbook */}
          <TouchableOpacity 
            style={[styles.serviceCard, { borderColor: '#ccfbf1' }]} 
            onPress={() => navigation.navigate('FirstAidGuide')}
          >
            <View style={[styles.serviceIconBg, { backgroundColor: '#f0fdfa' }]}>
              <MaterialSymbolsIcon name="volunteer_activism" size={24} color="#0d9488" />
            </View>
            <Text style={styles.serviceTitle}>First Aid</Text>
            <Text style={styles.serviceDesc}>Swipe guidelines emergency CPR steps.</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>

      {/* Vitals Section */}
      <View style={styles.section}>
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionHeader}>Daily Health Indicators</Text>
          <TouchableOpacity 
            style={styles.vitalsEditBtn} 
            onPress={() => {
              setTempBp(bp);
              setTempSugar(sugar);
              setTempWeight(weight);
              setIsLoggingVitals(!isLoggingVitals);
            }}
          >
            <MaterialSymbolsIcon name="add" size={14} color={COLORS.primary} />
            <Text style={styles.vitalsEditBtnText}>{isLoggingVitals ? 'Cancel' : 'Log'}</Text>
          </TouchableOpacity>
        </View>

        {isLoggingVitals && (
          <View style={styles.vitalsForm}>
            <View style={styles.formRow}>
              <View style={styles.formCol}>
                <Text style={styles.formLabel}>Blood Pressure</Text>
                <TextInput style={styles.formInput} value={tempBp} onChangeText={setTempBp} placeholder="e.g. 120/80" />
              </View>
              <View style={styles.formCol}>
                <Text style={styles.formLabel}>Sugar (mg/dL)</Text>
                <TextInput style={styles.formInput} value={tempSugar} onChangeText={setTempSugar} placeholder="e.g. 95" keyboardType="numeric" />
              </View>
              <View style={styles.formCol}>
                <Text style={styles.formLabel}>Weight (kg)</Text>
                <TextInput style={styles.formInput} value={tempWeight} onChangeText={setTempWeight} placeholder="e.g. 72.5" keyboardType="numeric" />
              </View>
            </View>
            <TouchableOpacity style={styles.formSaveBtn} onPress={handleLogVitals}>
              <Text style={styles.formSaveBtnText}>Save Indicators</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.vitalsRow}>
          {/* BP */}
          <View style={[styles.vitalCard, { borderLeftColor: '#f43f5e' }]}>
            <Text style={styles.vitalLabel}>BLOOD PRESSURE</Text>
            <View style={styles.vitalValRow}>
              <Text style={styles.vitalVal}>{bp}</Text>
              <Text style={styles.vitalUnit}>mmHg</Text>
            </View>
            <Text style={styles.vitalStatus}>Normal Sys/Dias</Text>
          </View>

          {/* Sugar */}
          <View style={[styles.vitalCard, { borderLeftColor: '#f59e0b' }]}>
            <Text style={styles.vitalLabel}>BLOOD SUGAR</Text>
            <View style={styles.vitalValRow}>
              <Text style={styles.vitalVal}>{sugar}</Text>
              <Text style={styles.vitalUnit}>mg/dL</Text>
            </View>
            <Text style={styles.vitalStatus}>Fasting Optimal</Text>
          </View>

          {/* Weight */}
          <View style={[styles.vitalCard, { borderLeftColor: '#0058bd' }]}>
            <Text style={styles.vitalLabel}>WEIGHT</Text>
            <View style={styles.vitalValRow}>
              <Text style={styles.vitalVal}>{weight}</Text>
              <Text style={styles.vitalUnit}>kg</Text>
            </View>
            <Text style={styles.vitalStatus}>BMI: Healthy</Text>
          </View>
        </View>
      </View>

      {/* Hydration Tracker */}
      <View style={styles.section}>
        <View style={styles.hydrationCard}>
          <View style={styles.hydrationHeader}>
            <MaterialSymbolsIcon name="water_drop" size={24} color="#00d4ff" />
            <View>
              <Text style={styles.hydrationTitle}>Hydration Tracker</Text>
              <Text style={styles.hydrationSubtitle}>Keep organs fully hydrated. Daily goal: 8 glasses.</Text>
            </View>
          </View>

          <View style={styles.hydrationControlRow}>
            <View style={styles.glassesIndicatorCol}>
              <Text style={styles.waterCount}>{waterGlasses} <Text style={styles.waterCountSub}>/ 8 gl</Text></Text>
              <View style={styles.glassesRow}>
                {Array.from({ length: 8 }).map((_, i) => (
                  <View 
                    key={i} 
                    style={[
                      styles.waterDot, 
                      { backgroundColor: i < waterGlasses ? '#00c3ff' : '#e2e8f0' }
                    ]} 
                  />
                ))}
              </View>
            </View>

            <View style={styles.waterActions}>
              <TouchableOpacity 
                style={styles.waterBtn} 
                onPress={() => setWaterGlasses(prev => Math.max(0, prev - 1))}
              >
                <MaterialSymbolsIcon name="remove" size={16} color="#64748b" />
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.waterBtn, { backgroundColor: '#0058bd' }]} 
                onPress={() => setWaterGlasses(prev => Math.min(8, prev + 1))}
              >
                <MaterialSymbolsIcon name="add" size={16} color="#ffffff" />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>

      {/* Medications Section */}
      <View style={styles.section}>
        <View style={styles.medsHeaderRow}>
          <Text style={styles.sectionHeader}>Today's Reminders</Text>
          <TouchableOpacity onPress={() => navigation.navigate('MedicationManager')}>
            <Text style={styles.medsLink}>Schedule</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.medsList}>
          {meds.map(med => (
            <TouchableOpacity 
              key={med.id} 
              style={[
                styles.medItem, 
                med.taken ? styles.medItemTaken : styles.medItemActive
              ]}
              onPress={() => toggleMed(med.id)}
              activeOpacity={0.8}
            >
              <View style={styles.medLeft}>
                <View style={[
                  styles.medIconWrapper, 
                  { backgroundColor: med.taken ? '#e6f9ed' : '#f1f5f9' }
                ]}>
                  <MaterialSymbolsIcon 
                    name={med.icon} 
                    size={20} 
                    color={med.taken ? '#10b981' : '#64748b'} 
                  />
                </View>
                <View>
                  <Text style={[
                    styles.medName, 
                    med.taken && styles.medNameTaken
                  ]}>
                    {med.name}
                  </Text>
                  <Text style={styles.medDosage}>{med.dosage}</Text>
                </View>
              </View>

              <View style={styles.medRight}>
                <View style={styles.medTimeBadge}>
                  <Text style={styles.medTimeText}>{med.time}</Text>
                </View>
                <MaterialSymbolsIcon 
                  name={med.taken ? 'check_circle' : 'radio_button_unchecked'} 
                  size={20} 
                  color={med.taken ? '#10b981' : '#cbd5e1'} 
                  fill={med.taken}
                />
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </View>
      
      {/* Safety padding for floating bar */}
      <View style={{ height: 100 }} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f7f9fb',
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 50,
  },
  topHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.stackLg,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatarCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#d8e4ed',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#b9d2e1',
  },
  greetingSub: {
    fontSize: 10,
    fontWeight: 'bold',
    color: COLORS.secondary,
    textTransform: 'uppercase',
  },
  username: {
    fontSize: 18,
    fontWeight: '900',
    color: COLORS.onBackground,
    letterSpacing: -0.5,
  },
  notificationBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroCard: {
    borderRadius: BORDER_RADIUS.card,
    overflow: 'hidden',
    marginBottom: SPACING.stackLg,
    shadowColor: '#001a41',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 6,
  },
  heroGradient: {
    flexDirection: 'row',
    padding: 24,
    justifyContent: 'space-between',
  },
  heroTextContent: {
    flex: 1,
    marginRight: 10,
  },
  heroDate: {
    fontSize: 9,
    fontWeight: 'bold',
    color: '#adc6ff',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    marginBottom: 4,
  },
  heroTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: '#ffffff',
    marginBottom: 8,
    letterSpacing: -0.5,
  },
  heroDesc: {
    fontSize: 12,
    color: '#c3daf5',
    lineHeight: 18,
    fontWeight: '500',
    marginBottom: 16,
  },
  tipRow: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: BORDER_RADIUS.xl,
    padding: 12,
    alignItems: 'flex-start',
    gap: 8,
  },
  tipTextCol: {
    flex: 1,
  },
  tipHeading: {
    fontSize: 9,
    fontWeight: 'bold',
    color: '#fef08a',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  tipBody: {
    fontSize: 11,
    color: '#ffffff',
    marginTop: 2,
    lineHeight: 15,
    fontWeight: '500',
  },
  heroCircleWidget: {
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
  },
  svgWrapper: {
    position: 'relative',
    width: 88,
    height: 88,
    justifyContent: 'center',
    alignItems: 'center',
  },
  circleTextCenter: {
    position: 'absolute',
    alignItems: 'center',
  },
  circlePct: {
    fontSize: 18,
    fontWeight: '900',
    color: '#ffffff',
  },
  circleLabel: {
    fontSize: 8,
    color: '#94a3b8',
    textTransform: 'uppercase',
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  section: {
    marginBottom: SPACING.stackLg,
  },
  sectionHeader: {
    fontSize: TYPOGRAPHY.fontSize.bodyMd,
    fontWeight: '900',
    color: COLORS.onBackground,
    marginBottom: 12,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  vitalsEditBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#eff6ff',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: BORDER_RADIUS.lg,
  },
  vitalsEditBtnText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginLeft: 4,
  },
  servicesGrid: {
    gap: 12,
    paddingRight: 16,
  },
  serviceCard: {
    width: 140,
    backgroundColor: '#ffffff',
    borderRadius: BORDER_RADIUS.card,
    borderWidth: 1.5,
    padding: 16,
  },
  serviceIconBg: {
    width: 44,
    height: 44,
    borderRadius: BORDER_RADIUS.xl,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  serviceTitle: {
    fontSize: 13,
    fontWeight: 'bold',
    color: COLORS.onBackground,
    marginBottom: 4,
  },
  serviceDesc: {
    fontSize: 10,
    color: COLORS.secondary,
    lineHeight: 14,
  },
  vitalsForm: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: BORDER_RADIUS.card,
    padding: 16,
    marginBottom: 14,
  },
  formRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  formCol: {
    flex: 1,
  },
  formLabel: {
    fontSize: 9,
    fontWeight: 'bold',
    color: COLORS.secondary,
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  formInput: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: BORDER_RADIUS.lg,
    paddingHorizontal: 8,
    height: 40,
    fontSize: 12,
    color: COLORS.onBackground,
    fontWeight: 'bold',
  },
  formSaveBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.lg,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  formSaveBtnText: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 12,
  },
  vitalsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  vitalCard: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    borderLeftWidth: 4,
    borderRadius: 16,
    padding: 12,
  },
  vitalLabel: {
    fontSize: 8,
    fontWeight: 'bold',
    color: COLORS.secondary,
    letterSpacing: 0.5,
  },
  vitalValRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginTop: 6,
  },
  vitalVal: {
    fontSize: 20,
    fontWeight: '900',
    color: COLORS.onBackground,
  },
  vitalUnit: {
    fontSize: 9,
    color: COLORS.secondary,
    marginLeft: 2,
    fontWeight: 'bold',
  },
  vitalStatus: {
    fontSize: 9,
    color: '#10b981',
    fontWeight: 'bold',
    marginTop: 4,
  },
  hydrationCard: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    borderRadius: BORDER_RADIUS.card,
    padding: 16,
  },
  hydrationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  hydrationTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.onBackground,
  },
  hydrationSubtitle: {
    fontSize: 11,
    color: COLORS.secondary,
  },
  hydrationControlRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  glassesIndicatorCol: {
    flex: 1,
  },
  waterCount: {
    fontSize: 22,
    fontWeight: '900',
    color: COLORS.primary,
  },
  waterCountSub: {
    fontSize: 11,
    color: COLORS.secondary,
    fontWeight: 'bold',
  },
  glassesRow: {
    flexDirection: 'row',
    gap: 4,
    marginTop: 8,
  },
  waterDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
  },
  waterActions: {
    flexDirection: 'row',
    gap: 8,
  },
  waterBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  medsHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  medsLink: {
    fontSize: 12,
    color: COLORS.primary,
    fontWeight: 'bold',
  },
  medsList: {
    gap: 10,
  },
  medItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
    borderRadius: 18,
    borderWidth: 1.5,
  },
  medItemActive: {
    backgroundColor: '#ffffff',
    borderColor: '#f1f5f9',
  },
  medItemTaken: {
    backgroundColor: '#f8fafc',
    borderColor: '#e2e8f0',
  },
  medLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  medIconWrapper: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  medName: {
    fontSize: 13,
    fontWeight: 'bold',
    color: COLORS.onBackground,
  },
  medNameTaken: {
    color: '#94a3b8',
    textDecorationLine: 'line-through',
  },
  medDosage: {
    fontSize: 10,
    color: COLORS.secondary,
    marginTop: 2,
  },
  medRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  medTimeBadge: {
    backgroundColor: '#e0e7ff',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  medTimeText: {
    fontSize: 9,
    fontWeight: 'bold',
    color: '#4f46e5',
  },
});

export default DashboardScreen;
