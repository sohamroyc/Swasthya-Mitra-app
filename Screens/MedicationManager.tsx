import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
  Dimensions,
  Platform
} from 'react-native';
import { useAuth } from '../Hooks/useAuth';
import { COLORS, BORDER_RADIUS, SPACING, TYPOGRAPHY } from '../Theme';
import { MaterialSymbolsIcon } from '../Components/MaterialSymbolsIcon';
import GlassCard from '../Components/GlassCard';
import ScrollableNavBar from '../Components/ScrollableNavBar';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface LocalMedType {
  id: string;
  name: string;
  dosage: string;
  indication: string;
  schedule: string;
  remaining: string;
  type: string;
  status: string;
  icon: string;
}

const INITIAL_MEDS: LocalMedType[] = [
  { id: 'm1', name: 'Lisinopril', dosage: '10mg', indication: 'Blood Pressure', schedule: 'Daily (Morning)', remaining: '14 / 30', type: 'pills', status: 'Refill Now', icon: 'pill' },
  { id: 'm2', name: 'Metformin', dosage: '500mg', indication: 'Type 2 Diabetes', schedule: 'Twice Daily', remaining: '45 / 60', type: 'pills', status: 'Refill Not Ready', icon: 'pill' },
  { id: 'm3', name: 'Atorvastatin', dosage: '20mg', indication: 'Cholesterol', schedule: 'Daily (Night)', remaining: '5 / 30', type: 'pills', status: 'Refill Urgent', icon: 'pill' }
];

export const MedicationManager = ({ navigation }: any) => {
  const { user, healthMemory, addMedication, deleteMedication } = useAuth();
  const [activeTab, setActiveTab] = useState<'Month' | 'Week' | 'Day'>('Month');
  const [baseDate, setBaseDate] = useState(new Date());
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Form State
  const [newMedName, setNewMedName] = useState('');
  const [newMedDosage, setNewMedDosage] = useState('');
  const [newMedIndication, setNewMedIndication] = useState('');
  const [newMedSchedule, setNewMedSchedule] = useState('');

  const [prescriptions, setPrescriptions] = useState<LocalMedType[]>(INITIAL_MEDS);

  // Sync prescriptions with EHR medications if available
  useEffect(() => {
    if (healthMemory?.medications) {
      const ehrMeds = healthMemory.medications.map((m, idx) => ({
        id: m.id || `m_${idx}`,
        name: m.name,
        dosage: m.dosage,
        indication: m.notes || 'General Health',
        schedule: m.frequency || 'Daily',
        remaining: '30 / 30',
        type: 'pills',
        status: 'Refill Not Ready',
        icon: 'pill'
      }));
      if (ehrMeds.length > 0) {
        setPrescriptions(ehrMeds);
      }
    }
  }, [healthMemory]);

  const handleAddMedication = () => {
    if (!newMedName.trim()) {
      Alert.alert('Error', 'Please enter a medication name.');
      return;
    }

    const payload = {
      name: newMedName.trim(),
      dosage: newMedDosage.trim() || 'N/A',
      frequency: newMedSchedule.trim() || 'Daily',
      startDate: new Date().toISOString().split('T')[0],
      notes: newMedIndication.trim() || 'General'
    };

    // Save in Auth Context EHR memory
    addMedication(payload);

    // Update locally
    const localPayload: LocalMedType = {
      id: `m_${Date.now()}`,
      name: newMedName.trim(),
      dosage: newMedDosage.trim() || 'N/A',
      indication: newMedIndication.trim() || 'General',
      schedule: newMedSchedule.trim() || 'Daily',
      remaining: '30 / 30',
      type: 'pills',
      status: 'Refill Not Ready',
      icon: 'pill'
    };

    setPrescriptions(prev => [localPayload, ...prev]);
    setIsModalOpen(false);
    
    // Reset Form
    setNewMedName('');
    setNewMedDosage('');
    setNewMedIndication('');
    setNewMedSchedule('');

    Alert.alert('Success', 'New medication logged in calendar manager.');
  };

  const handleRefill = (id: string, currentType: string) => {
    const newRemaining = currentType === 'pills' ? '30 / 30' : '24 / 24';
    setPrescriptions(prescriptions.map(p => 
      p.id === id ? { ...p, remaining: newRemaining, status: 'Refill Not Ready' } : p
    ));
    Alert.alert('Refill Ordered', 'Refill registered successfully.');
  };

  const handleDeleteMed = (id: string) => {
    deleteMedication(id);
    setPrescriptions(prescriptions.filter(p => p.id !== id));
  };

  const nextTime = () => {
    const newDate = new Date(baseDate);
    if (activeTab === 'Month') newDate.setMonth(newDate.getMonth() + 1);
    else if (activeTab === 'Week') newDate.setDate(newDate.getDate() + 7);
    else newDate.setDate(newDate.getDate() + 1);
    setBaseDate(newDate);
  };

  const prevTime = () => {
    const newDate = new Date(baseDate);
    if (activeTab === 'Month') newDate.setMonth(newDate.getMonth() - 1);
    else if (activeTab === 'Week') newDate.setDate(newDate.getDate() - 7);
    else newDate.setDate(newDate.getDate() - 1);
    setBaseDate(newDate);
  };

  const getMonthName = (date: Date) => {
    return date.toLocaleString('default', { month: 'long', year: 'numeric' });
  };

  // Calendar cells generation
  const renderCalendar = () => {
    if (activeTab === 'Day') {
      return (
        <View style={styles.viewPlaceholder}>
          <MaterialSymbolsIcon name="calendar_view_day" size={48} color="#93c5fd" />
          <Text style={styles.viewHeading}>Daily Schedule</Text>
          <Text style={styles.viewText}>{baseDate.toLocaleDateString()}</Text>
          <View style={styles.doseScheduleBox}>
            <View style={[styles.doseBadge, styles.badgeTaken]}><Text style={styles.doseTextWhite}>Morning Dose - Taken ✓</Text></View>
            <View style={[styles.doseBadge, styles.badgePending]}><Text style={styles.doseTextBlue}>Noon Dose - 02:00 PM</Text></View>
          </View>
        </View>
      );
    }
    if (activeTab === 'Week') {
      return (
        <View style={styles.viewPlaceholder}>
          <MaterialSymbolsIcon name="calendar_view_week" size={48} color="#93c5fd" />
          <Text style={styles.viewHeading}>Weekly Adherence Plan</Text>
          <Text style={styles.viewText}>Week starting: {baseDate.toLocaleDateString()}</Text>
        </View>
      );
    }

    const year = baseDate.getFullYear();
    const month = baseDate.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();
    const prevMonthDays = new Date(year, month, 0).getDate();

    const cells: any[] = [];
    
    // Add trailing days from prev month
    for (let i = 0; i < firstDay; i++) {
      cells.push({ day: prevMonthDays - firstDay + i + 1, current: false });
    }

    // Add current month days
    for (let i = 1; i <= totalDays; i++) {
      cells.push({ day: i, current: true });
    }

    // Pad until grid contains exactly 35 or 42 cells
    const remaining = 35 - cells.length;
    const endCount = remaining >= 0 ? remaining : 42 - cells.length;
    for (let i = 1; i <= endCount; i++) {
      cells.push({ day: i, current: false });
    }

    const today = new Date();

    return (
      <View style={styles.calendarGrid}>
        {cells.map((cell, idx) => {
          const isToday = cell.current && 
                          cell.day === today.getDate() && 
                          month === today.getMonth() && 
                          year === today.getFullYear();

          const hasMeds = cell.current && (cell.day === 2 || cell.day === today.getDate());

          return (
            <View 
              key={idx} 
              style={[
                styles.calendarCell, 
                !cell.current && styles.cellFaded,
                isToday && styles.cellToday
              ]}
            >
              <Text style={[styles.cellDayText, isToday && styles.cellDayTextToday]}>
                {cell.day}
              </Text>
              
              {hasMeds && (
                <View style={styles.medDotRow}>
                  <View style={[styles.medDot, isToday ? styles.medDotTaken : styles.medDotActive]} />
                  <View style={[styles.medDot, styles.medDotWarning]} />
                </View>
              )}
            </View>
          );
        })}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <MaterialSymbolsIcon name="arrow_back" size={24} color={COLORS.onBackground} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Medication Manager</Text>
        <TouchableOpacity style={styles.addBtn} onPress={() => setIsModalOpen(true)}>
          <MaterialSymbolsIcon name="add" size={20} color="#ffffff" />
        </TouchableOpacity>
      </View>

      <ScrollableNavBar navigation={navigation} activeRoute="MedicationManager" />

      <ScrollView style={styles.scrollMain} contentContainerStyle={styles.scrollContent}>
        
        {/* Adherence Score */}
        <GlassCard style={styles.scoreCard}>
          <Text style={styles.scoreTitle}>Dose Adherence Score</Text>
          <View style={styles.scoreRow}>
            <Text style={styles.scorePct}>95%</Text>
            <View style={styles.scoreTextCol}>
              <Text style={styles.scoreLabel}>EXCELLENT COMPLIANCE</Text>
              <Text style={styles.scoreDesc}>Stable hypertension and sugar levels matching plans.</Text>
            </View>
          </View>
        </GlassCard>

        {/* Date Selector bar */}
        <View style={styles.calendarControlBar}>
          <View style={styles.dateNavRow}>
            <Text style={styles.baseMonthLabel}>{getMonthName(baseDate)}</Text>
            <View style={styles.navArrows}>
              <TouchableOpacity style={styles.arrowBtn} onPress={prevTime}>
                <MaterialSymbolsIcon name="chevron_left" size={20} color={COLORS.secondary} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.arrowBtn} onPress={nextTime}>
                <MaterialSymbolsIcon name="chevron_right" size={20} color={COLORS.secondary} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Month/Week/Day tabs */}
          <View style={styles.modeTabs}>
            {(['Month', 'Week', 'Day'] as const).map(tab => (
              <TouchableOpacity 
                key={tab} 
                style={[styles.modeTab, activeTab === tab && styles.modeTabActive]}
                onPress={() => setActiveTab(tab)}
              >
                <Text style={[styles.modeTabText, activeTab === tab && styles.modeTabTextActive]}>
                  {tab}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Calendar View Container */}
        <GlassCard style={styles.calendarCard}>
          {activeTab === 'Month' && (
            <View style={styles.daysHeader}>
              {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(day => (
                <Text key={day} style={styles.dayLabelText}>{day}</Text>
              ))}
            </View>
          )}
          {renderCalendar()}
        </GlassCard>

        {/* Drug Interactions AI Panel */}
        <View style={styles.alertBox}>
          <View style={styles.alertHeader}>
            <View style={styles.alertIconBg}>
              <MaterialSymbolsIcon name="warning" size={20} color="#ba1a1a" fill={true} />
            </View>
            <Text style={styles.alertTitle}>Drug Interaction Warning AI</Text>
          </View>
          <View style={styles.alertBody}>
            <View style={{ marginTop: 2 }}>
              <MaterialSymbolsIcon name="shield" size={16} color="#ba1a1a" />
            </View>
            <Text style={styles.alertBodyText}>
              <Text style={{ fontWeight: 'bold' }}>Lisinopril + Potassium Supplements:</Text> Can lead to elevated potassium levels (hyperkalemia) causing cardiac stress. Advise checks with GP.
            </Text>
          </View>
        </View>

        {/* Active Prescriptions list */}
        <View style={styles.listSection}>
          <Text style={styles.listSectionTitle}>Active Prescriptions</Text>
          {prescriptions.map(med => (
            <GlassCard key={med.id} style={styles.prescriptionCard}>
              <View style={styles.medHeaderRow}>
                <View style={styles.medIconWrapper}>
                  <MaterialSymbolsIcon name="pill" size={22} color={COLORS.primary} />
                </View>
                <View style={styles.medMetaCol}>
                  <View style={styles.medTitleRow}>
                    <Text style={styles.medNameText}>{med.name}</Text>
                    <View style={styles.dosageBadge}>
                      <Text style={styles.dosageBadgeText}>{med.dosage}</Text>
                    </View>
                  </View>
                  <Text style={styles.medIndicationText}>{med.indication}</Text>
                  <View style={styles.medTimeRow}>
                    <MaterialSymbolsIcon name="schedule" size={12} color={COLORS.secondary} />
                    <Text style={styles.medTimeText}>{med.schedule}</Text>
                  </View>
                </View>
              </View>

              <View style={styles.medFooterRow}>
                <View>
                  <Text style={styles.refillSub}>REMAINING</Text>
                  <Text style={styles.refillCount}>
                    {med.remaining.split('/')[0]} <Text style={styles.refillTotal}>/ {med.remaining.split('/')[1]} pills</Text>
                  </Text>
                </View>
                
                <View style={styles.medActions}>
                  <TouchableOpacity 
                    style={[
                      styles.btnRefill, 
                      med.status === 'Refill Urgent' && styles.btnRefillUrgent,
                      med.status === 'Refill Now' && styles.btnRefillNow,
                      med.status === 'Refill Not Ready' && styles.btnRefillFaded
                    ]}
                    disabled={med.status === 'Refill Not Ready'}
                    onPress={() => handleRefill(med.id, med.type)}
                  >
                    <Text style={[
                      styles.btnRefillText,
                      med.status === 'Refill Urgent' && styles.btnTextUrgent,
                      med.status === 'Refill Now' && styles.btnTextNow,
                      med.status === 'Refill Not Ready' && styles.btnTextFaded
                    ]}>
                      {med.status}
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity onPress={() => handleDeleteMed(med.id)}>
                    <MaterialSymbolsIcon name="delete" size={18} color={COLORS.error} />
                  </TouchableOpacity>
                </View>
              </View>
            </GlassCard>
          ))}
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Add Medication Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={isModalOpen}
        onRequestClose={() => setIsModalOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Medication</Text>
              <TouchableOpacity onPress={() => setIsModalOpen(false)}>
                <MaterialSymbolsIcon name="close" size={24} color={COLORS.secondary} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalForm}>
              <View style={styles.inputBlock}>
                <Text style={styles.inputLabel}>Medication Name</Text>
                <TextInput 
                  style={styles.modalInput}
                  placeholder="e.g. Lisinopril"
                  value={newMedName}
                  onChangeText={setNewMedName}
                />
              </View>

              <View style={styles.inputBlock}>
                <Text style={styles.inputLabel}>Dosage</Text>
                <TextInput 
                  style={styles.modalInput}
                  placeholder="e.g. 10mg"
                  value={newMedDosage}
                  onChangeText={setNewMedDosage}
                />
              </View>

              <View style={styles.inputBlock}>
                <Text style={styles.inputLabel}>Schedule</Text>
                <TextInput 
                  style={styles.modalInput}
                  placeholder="e.g. Twice Daily"
                  value={newMedSchedule}
                  onChangeText={setNewMedSchedule}
                />
              </View>

              <View style={styles.inputBlock}>
                <Text style={styles.inputLabel}>Indication (Optional)</Text>
                <TextInput 
                  style={styles.modalInput}
                  placeholder="e.g. Blood Pressure"
                  value={newMedIndication}
                  onChangeText={setNewMedIndication}
                />
              </View>

              <TouchableOpacity style={styles.btnSaveMed} onPress={handleAddMedication}>
                <Text style={styles.btnSaveMedText}>Save Medication</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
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
  addBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollMain: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    gap: 16,
  },
  scoreCard: {
    padding: 16,
  },
  scoreTitle: {
    fontSize: 11,
    fontWeight: 'bold',
    color: COLORS.secondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  scorePct: {
    fontSize: 32,
    fontWeight: '900',
    color: '#10b981',
  },
  scoreTextCol: {
    flex: 1,
  },
  scoreLabel: {
    fontSize: 9,
    fontWeight: 'bold',
    color: '#10b981',
    letterSpacing: 0.5,
  },
  scoreDesc: {
    fontSize: 11,
    color: COLORS.secondary,
    fontWeight: '500',
    marginTop: 2,
  },
  calendarControlBar: {
    backgroundColor: '#ffffff',
    borderRadius: BORDER_RADIUS.card,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    padding: 16,
    gap: 12,
  },
  dateNavRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  baseMonthLabel: {
    fontSize: 16,
    fontWeight: '900',
    color: COLORS.onBackground,
  },
  navArrows: {
    flexDirection: 'row',
    gap: 4,
  },
  arrowBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f8fafc',
  },
  modeTabs: {
    flexDirection: 'row',
    backgroundColor: '#f1f5f9',
    borderRadius: BORDER_RADIUS.lg,
    padding: 2,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  modeTab: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 6,
  },
  modeTabActive: {
    backgroundColor: '#ffffff',
  },
  modeTabText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: COLORS.secondary,
  },
  modeTabTextActive: {
    color: COLORS.onBackground,
  },
  calendarCard: {
    padding: 12,
  },
  daysHeader: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
    paddingBottom: 6,
  },
  dayLabelText: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.secondary,
    textTransform: 'uppercase',
    width: (SCREEN_WIDTH - 56) / 7,
    textAlign: 'center',
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  calendarCell: {
    width: (SCREEN_WIDTH - 56) / 7,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 0.5,
    borderColor: '#f1f5f9',
    borderRadius: 8,
    position: 'relative',
  },
  cellFaded: {
    opacity: 0.3,
  },
  cellToday: {
    backgroundColor: 'rgba(12, 112, 234, 0.08)',
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  cellDayText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: COLORS.onBackground,
  },
  cellDayTextToday: {
    color: COLORS.primary,
  },
  medDotRow: {
    flexDirection: 'row',
    position: 'absolute',
    bottom: 6,
    gap: 3,
  },
  medDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },
  medDotActive: {
    backgroundColor: COLORS.primary,
  },
  medDotTaken: {
    backgroundColor: '#10b981',
  },
  medDotWarning: {
    backgroundColor: '#ff9500',
  },
  viewPlaceholder: {
    padding: 30,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 180,
  },
  viewHeading: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.onBackground,
    marginTop: 10,
  },
  viewText: {
    fontSize: 11,
    color: COLORS.secondary,
    marginTop: 2,
    fontWeight: 'bold',
  },
  doseScheduleBox: {
    marginTop: 12,
    gap: 8,
    width: '100%',
  },
  doseBadge: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  badgeTaken: {
    backgroundColor: '#10b981',
  },
  badgePending: {
    backgroundColor: '#eff6ff',
    borderWidth: 1,
    borderColor: '#dbeafe',
  },
  doseTextWhite: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: 'bold',
  },
  doseTextBlue: {
    color: COLORS.primary,
    fontSize: 11,
    fontWeight: 'bold',
  },
  alertBox: {
    backgroundColor: 'rgba(186, 26, 26, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(186, 26, 26, 0.12)',
    borderRadius: BORDER_RADIUS.card,
    padding: 16,
    gap: 8,
  },
  alertHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  alertIconBg: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#ffdad6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  alertTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#ba1a1a',
    letterSpacing: 0.5,
  },
  alertBody: {
    flexDirection: 'row',
    gap: 6,
    paddingLeft: 4,
  },
  alertBodyText: {
    flex: 1,
    fontSize: 11,
    color: COLORS.onBackground,
    lineHeight: 15,
  },
  listSection: {
    gap: 12,
  },
  listSectionTitle: {
    fontSize: 14,
    fontWeight: '900',
    color: COLORS.onBackground,
    marginBottom: 4,
  },
  prescriptionCard: {
    padding: 16,
  },
  medHeaderRow: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  medIconWrapper: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#eff6ff',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#dbeafe',
  },
  medMetaCol: {
    flex: 1,
  },
  medTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  medNameText: {
    fontSize: 13,
    fontWeight: '900',
    color: COLORS.onBackground,
  },
  dosageBadge: {
    backgroundColor: '#eff6ff',
    borderWidth: 1,
    borderColor: '#dbeafe',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  dosageBadgeText: {
    color: COLORS.primary,
    fontSize: 10,
    fontWeight: 'bold',
  },
  medIndicationText: {
    fontSize: 11,
    color: COLORS.secondary,
    fontWeight: 'bold',
    marginTop: 2,
  },
  medTimeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 6,
  },
  medTimeText: {
    fontSize: 10,
    color: COLORS.secondary,
    fontWeight: 'bold',
  },
  medFooterRow: {
    marginTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
    paddingTop: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  refillSub: {
    fontSize: 8,
    color: COLORS.secondary,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  refillCount: {
    fontSize: 14,
    fontWeight: '900',
    color: COLORS.onBackground,
    marginTop: 2,
  },
  refillTotal: {
    fontSize: 10,
    color: COLORS.secondary,
    fontWeight: 'bold',
  },
  medActions: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  btnRefill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  btnRefillUrgent: {
    backgroundColor: '#fee2e2',
    borderWidth: 1,
    borderColor: '#fca5a5',
  },
  btnRefillNow: {
    backgroundColor: '#eff6ff',
    borderWidth: 1,
    borderColor: '#bfdbfe',
  },
  btnRefillFaded: {
    backgroundColor: '#f1f5f9',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  btnRefillText: {
    fontSize: 10,
    fontWeight: 'bold',
  },
  btnTextUrgent: {
    color: '#ef4444',
  },
  btnTextNow: {
    color: COLORS.primary,
  },
  btnTextFaded: {
    color: COLORS.secondary,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: BORDER_RADIUS.card,
    borderTopRightRadius: BORDER_RADIUS.card,
    padding: 24,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: COLORS.onBackground,
  },
  modalForm: {
    gap: 16,
  },
  inputBlock: {
    marginBottom: 12,
  },
  inputLabel: {
    fontSize: 10,
    fontWeight: 'bold',
    color: COLORS.secondary,
    textTransform: 'uppercase',
    marginBottom: 6,
    letterSpacing: 0.5,
  },
  modalInput: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: BORDER_RADIUS.xl,
    paddingHorizontal: 16,
    height: 44,
    fontSize: 12,
    fontWeight: 'bold',
    color: COLORS.onBackground,
  },
  btnSaveMed: {
    backgroundColor: COLORS.primary,
    paddingVertical: 12,
    borderRadius: BORDER_RADIUS.xl,
    alignItems: 'center',
    marginTop: 12,
    marginBottom: 24,
  },
  btnSaveMedText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
  },
});

export default MedicationManager;
