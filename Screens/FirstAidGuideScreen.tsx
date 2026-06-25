import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Platform,
  Linking
} from 'react-native';
import { COLORS, BORDER_RADIUS, SPACING, TYPOGRAPHY } from '../Theme';
import { MaterialSymbolsIcon } from '../Components/MaterialSymbolsIcon';
import GlassCard from '../Components/GlassCard';
import { LinearGradient } from 'expo-linear-gradient';
import ScrollableNavBar from '../Components/ScrollableNavBar';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface EmergencyGuide {
  id: string;
  name: string;
  icon: string;
  urgency: 'EMERGENCY' | 'HIGH' | 'MEDIUM';
  steps: string[];
  do_not: string[];
  warning_signs?: string[];
  response: string;
}

const FIRST_AID_DATA: EmergencyGuide[] = [
  {
    id: "fa_002",
    name: "Choking (Heimlich)",
    icon: "restaurant",
    urgency: "EMERGENCY",
    steps: [
      "Ask 'Are you choking?' — if they can speak or cough, encourage them to cough forcefully.",
      "If they cannot speak, cough, or breathe: Stand behind them, support their chest, and lean them forward.",
      "Give 5 firm back blows between the shoulder blades with the heel of your hand.",
      "If object is not dislodged, perform 5 abdominal thrusts (Heimlich Maneuver): place a fist just above the navel, grab it with the other hand, and pull sharply inward and upward.",
      "Alternate 5 back blows and 5 abdominal thrusts until the airway is clear or they lose consciousness.",
      "If unconscious, lay them flat, look in mouth, start CPR, and call 112 immediately."
    ],
    do_not: [
      "Do NOT perform abdominal thrusts on pregnant women or infants under 1 year (use chest thrusts instead).",
      "Do NOT stick your fingers blindly into the throat to swipe unless you can clearly see the object."
    ],
    response: "Choking is a critical breathing emergency. Act fast: alternated back blows and abdominal thrusts dislodge obstructions. Call 112 immediately if they lose consciousness."
  },
  {
    id: "fa_003",
    name: "Snake Bite Treatment",
    icon: "pest_control",
    urgency: "EMERGENCY",
    steps: [
      "Move the victim away from the snake. Do NOT try to catch or kill the snake.",
      "Keep the victim completely calm and still. Movement speeds up venom circulation.",
      "Remove rings, watches, or tight clothing around the bite area before swelling begins.",
      "Keep the bitten limb positioned at or below heart level.",
      "Gently wipe the bite area (do NOT wash vigorously).",
      "Apply a clean, loose bandage to protect the bite wound.",
      "Transport the patient immediately to the nearest hospital for anti-venom treatment."
    ],
    do_not: [
      "Do NOT cut the bite wound or try to squeeze out the blood.",
      "Do NOT suck the venom out by mouth.",
      "Do NOT apply a tight tourniquet (can cause limb damage).",
      "Do NOT apply ice, electricity, or traditional herbal pastes."
    ],
    warning_signs: [
      "Rapid swelling and pain around the bite.",
      "Difficulty breathing or speaking.",
      "Dizziness, double vision, or muscle paralysis."
    ],
    response: "Snake bites are emergencies. Anti-venom is available free of charge at all government hospitals in West Bengal (SSKM, NRS, etc.) and should be administered within 1-4 hours."
  },
  {
    id: "fa_001",
    name: "Burns & Scalds",
    icon: "local_fire_department",
    urgency: "MEDIUM",
    steps: [
      "Cool the burn immediately by holding it under cool (not cold or ice) running water for 10 to 20 minutes.",
      "Remove rings, watches, or tight clothing around the area before it begins to swell.",
      "Cover the cooled burn loosely with clean plastic wrap (cling film) or a clean, non-fluffy cloth.",
      "Take Paracetamol or Ibuprofen to relieve pain.",
      "Go to a clinic or hospital if the burn is larger than your palm, is deep, or is on the face, hands, feet, or genitals."
    ],
    do_not: [
      "Do NOT apply butter, ghee, toothpaste, coconut oil, or home remedies (these trap heat and introduce bacteria).",
      "Do NOT apply ice directly (causes tissue frostbite).",
      "Do NOT break blisters under any circumstances."
    ],
    response: "Cooling with running water is the single most important step for burns. Avoid oils or toothpaste which worsen skin damage."
  },
  {
    id: "fa_004",
    name: "Heat Stroke",
    icon: "sunny",
    urgency: "EMERGENCY",
    steps: [
      "Call 112 immediately. Heat stroke is a medical emergency.",
      "Move the person to a cool, shaded area or air-conditioned room.",
      "Remove excess clothing and lay them down with feet slightly elevated.",
      "Cool the body rapidly: spray or sponge them with cool water, fan them vigorously, and place ice packs on the neck, armpits, and groin.",
      "Give cool water or ORS ONLY if they are fully conscious and can swallow."
    ],
    do_not: [
      "Do NOT give fever-reducing medicines like paracetamol (they will not reduce environmental heat stroke).",
      "Do NOT give liquids if the person is drowsy, confused, or unconscious."
    ],
    warning_signs: [
      "Core body temperature above 104°F (40°C).",
      "Hot, red, dry skin (no sweating).",
      "Confusion, slurred speech, seizures, or loss of consciousness."
    ],
    response: "Intense heat in Indian summers can cause heat stroke. Cool the body immediately using wet sheets and fans. Do not give fluids if the patient is semi-conscious."
  },
  {
    id: "fa_005",
    name: "Drowning Rescue",
    icon: "water",
    urgency: "EMERGENCY",
    steps: [
      "Call 112 immediately.",
      "Remove the victim from the water safely without endangering yourself.",
      "Lay the person on their back on a flat surface and check for breathing.",
      "If not breathing, start CPR immediately: perform 30 chest compressions, then give 2 rescue breaths. Repeat.",
      "If breathing, place them in the recovery position (on their side) and wrap them in warm blankets to prevent hypothermia."
    ],
    do_not: [
      "Do NOT hold the person upside down or try to roll them on a barrel to drain water from the lungs (this wastes precious time).",
      "Do NOT delay starting chest compressions if they are not breathing."
    ],
    response: "Start CPR immediately if a drowning victim is not breathing. All drowning victims require clinical evaluation, even if they recover, due to delayed lung fluid risks."
  },
  {
    id: "fa_006",
    name: "Electric Shock",
    icon: "electric_bolt",
    urgency: "EMERGENCY",
    steps: [
      "Do NOT touch the victim if they are still touching the electrical current.",
      "Immediately turn off the main power supply or circuit breaker.",
      "If you cannot turn off the power, use a dry, non-conductive object (wooden broom handle, plastic chair) to separate the person from the current.",
      "Once safe, check for breathing and a pulse. If not breathing, begin CPR immediately.",
      "Call 112 and keep the victim warm and still until help arrives."
    ],
    do_not: [
      "Do NOT touch the person with wet hands or metallic objects.",
      "Do NOT move the person's head or neck if you suspect a fall, as spinal injuries may have occurred."
    ],
    response: "Turn off the main breaker first. Never touch the victim directly while current is flowing. Provide CPR once isolated."
  }
];

export const FirstAidGuideScreen = ({ navigation }: any) => {
  const [selectedGuide, setSelectedGuide] = useState<EmergencyGuide>(FIRST_AID_DATA[0]);

  const handleDialSOS = () => {
    Linking.openURL('tel:112');
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <MaterialSymbolsIcon name="arrow_back" size={24} color={COLORS.onBackground} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>First Aid Handbook</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollableNavBar navigation={navigation} activeRoute="FirstAidGuide" />

      {/* Swipeable / scrollable emergencies list */}
      <View style={styles.selectorContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.selectorScroll}>
          {FIRST_AID_DATA.map(guide => {
            const isActive = selectedGuide.id === guide.id;
            return (
              <TouchableOpacity
                key={guide.id}
                style={[styles.selectorChip, isActive && styles.selectorChipActive]}
                onPress={() => setSelectedGuide(guide)}
              >
                <MaterialSymbolsIcon 
                  name={guide.icon} 
                  size={16} 
                  color={isActive ? '#ffffff' : COLORS.secondary} 
                />
                <Text style={[styles.selectorChipText, isActive && styles.selectorChipTextActive]}>
                  {guide.name.split(' ')[0]}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Main active guide scroll */}
      <ScrollView style={styles.scrollMain} contentContainerStyle={styles.scrollContent}>
        
        {/* Urgent Call SOS bar */}
        <TouchableOpacity style={styles.sosBanner} onPress={handleDialSOS}>
          <LinearGradient 
            colors={['#ba1a1a', '#e63946']} 
            start={{ x: 0, y: 0 }} 
            end={{ x: 1, y: 1 }} 
            style={styles.sosGradient}
          >
            <MaterialSymbolsIcon name="emergency" size={24} color="#ffffff" fill={true} />
            <View style={styles.sosTextCol}>
              <Text style={styles.sosTitle}>EMERGENCY OUTBREAK? CALL 112</Text>
              <Text style={styles.sosSubtitle}>One-tap direct medical response dispatch</Text>
            </View>
            <MaterialSymbolsIcon name="chevron_right" size={20} color="#ffffff" />
          </LinearGradient>
        </TouchableOpacity>

        {/* Primary Guide details */}
        <GlassCard style={styles.guideCard}>
          <View style={styles.guideHeader}>
            <View style={styles.guideIconBg}>
              <MaterialSymbolsIcon name={selectedGuide.icon} size={24} color={COLORS.primary} />
            </View>
            <View style={styles.guideTitleCol}>
              <Text style={styles.guideName}>{selectedGuide.name}</Text>
              <View style={[
                styles.urgencyBadge, 
                selectedGuide.urgency === 'EMERGENCY' ? styles.badgeRed : 
                selectedGuide.urgency === 'HIGH' ? styles.badgeOrange : styles.badgeBlue
              ]}>
                <Text style={[
                  styles.urgencyText,
                  selectedGuide.urgency === 'EMERGENCY' ? styles.textRed :
                  selectedGuide.urgency === 'HIGH' ? styles.textOrange : styles.textBlue
                ]}>
                  {selectedGuide.urgency}
                </Text>
              </View>
            </View>
          </View>

          <Text style={styles.guideSummary}>{selectedGuide.response}</Text>

          <View style={styles.divider} />

          <Text style={styles.sectionHeading}>Emergency Action Steps</Text>
          {selectedGuide.steps.map((step, idx) => (
            <View key={idx} style={styles.stepRow}>
              <View style={styles.stepNumberCircle}>
                <Text style={styles.stepNumberText}>{idx + 1}</Text>
              </View>
              <Text style={styles.stepText}>{step}</Text>
            </View>
          ))}
        </GlassCard>

        {/* What NOT to do Box */}
        <View style={styles.warningBox}>
          <View style={styles.warningHeader}>
            <MaterialSymbolsIcon name="warning" size={20} color="#ba1a1a" fill={true} />
            <Text style={styles.warningTitle}>CRITICAL: WHAT NOT TO DO</Text>
          </View>
          {selectedGuide.do_not.map((item, idx) => (
            <View key={idx} style={styles.doNotRow}>
              <Text style={styles.doNotBullet}>❌</Text>
              <Text style={styles.doNotText}>{item}</Text>
            </View>
          ))}
        </View>

        {/* Warning signs check if present */}
        {selectedGuide.warning_signs && (
          <GlassCard style={styles.warningSignsCard}>
            <Text style={styles.signsHeading}>Signs of Deterioration</Text>
            {selectedGuide.warning_signs.map((sign, idx) => (
              <View key={idx} style={styles.signRow}>
                <MaterialSymbolsIcon name="arrow_forward" size={14} color={COLORS.error} />
                <Text style={styles.signText}>{sign}</Text>
              </View>
            ))}
          </GlassCard>
        )}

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
  selectorContainer: {
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    backgroundColor: '#ffffff',
  },
  selectorScroll: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    gap: 8,
  },
  selectorChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: BORDER_RADIUS.xl,
    gap: 6,
    backgroundColor: '#f1f5f9',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  selectorChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  selectorChipText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: COLORS.secondary,
  },
  selectorChipTextActive: {
    color: '#ffffff',
  },
  scrollMain: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    gap: 16,
  },
  sosBanner: {
    borderRadius: BORDER_RADIUS.card,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#ba1a1a',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
  },
  sosGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 12,
  },
  sosTextCol: {
    flex: 1,
  },
  sosTitle: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  sosSubtitle: {
    color: 'rgba(255, 255, 255, 0.85)',
    fontSize: 10,
    fontWeight: '500',
    marginTop: 2,
  },
  guideCard: {
    padding: 20,
  },
  guideHeader: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  guideIconBg: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#eff6ff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  guideTitleCol: {
    flex: 1,
  },
  guideName: {
    fontSize: 16,
    fontWeight: '900',
    color: COLORS.onBackground,
  },
  urgencyBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    marginTop: 4,
  },
  badgeRed: {
    backgroundColor: '#fee2e2',
  },
  badgeOrange: {
    backgroundColor: '#ffedd5',
  },
  badgeBlue: {
    backgroundColor: '#eff6ff',
  },
  urgencyText: {
    fontSize: 8,
    fontWeight: 'bold',
  },
  textRed: {
    color: '#ef4444',
  },
  textOrange: {
    color: '#f59e0b',
  },
  textBlue: {
    color: COLORS.primary,
  },
  guideSummary: {
    fontSize: 12,
    color: COLORS.secondary,
    lineHeight: 17,
    fontWeight: '500',
  },
  divider: {
    height: 1,
    backgroundColor: '#e2e8f0',
    marginVertical: 16,
  },
  sectionHeading: {
    fontSize: 13,
    fontWeight: 'bold',
    color: COLORS.onBackground,
    marginBottom: 12,
  },
  stepRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
    alignItems: 'flex-start',
  },
  stepNumberCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#eff6ff',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#dbeafe',
  },
  stepNumberText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  stepText: {
    flex: 1,
    fontSize: 12,
    color: COLORS.onBackground,
    lineHeight: 16,
    fontWeight: '500',
  },
  warningBox: {
    backgroundColor: 'rgba(186, 26, 26, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(186, 26, 26, 0.12)',
    borderRadius: BORDER_RADIUS.card,
    padding: 16,
    gap: 10,
  },
  warningHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  warningTitle: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#ba1a1a',
    letterSpacing: 0.5,
  },
  doNotRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'flex-start',
  },
  doNotBullet: {
    fontSize: 11,
    marginTop: 2,
  },
  doNotText: {
    flex: 1,
    fontSize: 11,
    color: COLORS.onBackground,
    lineHeight: 15,
    fontWeight: '500',
  },
  warningSignsCard: {
    padding: 16,
  },
  signsHeading: {
    fontSize: 12,
    fontWeight: 'bold',
    color: COLORS.onBackground,
    marginBottom: 10,
  },
  signRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    marginBottom: 8,
  },
  signText: {
    fontSize: 11,
    color: COLORS.secondary,
    fontWeight: '500',
  },
});

export default FirstAidGuideScreen;
