import React, { useState } from 'react';
import { View, Text, StyleSheet, Modal, TextInput, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { COLORS, BORDER_RADIUS, SPACING, TYPOGRAPHY } from '../Theme';
import { MaterialSymbolsIcon } from './MaterialSymbolsIcon';

interface Exercise {
  id: number;
  name: string;
  details: string;
  calories: number;
  icon: string;
  iconBg: string;
  iconColor: string;
}

export const ActivitiesDashboard: React.FC = () => {
  const [exercises, setExercises] = useState<Exercise[]>([
    { id: 1, name: 'Running', details: '3.2 km • 25 mins', calories: 320, icon: 'directions_walk', iconBg: '#eff6ff', iconColor: '#0058bd' },
    { id: 2, name: 'Cycling', details: '5.0 km • 30 mins', calories: 410, icon: 'bolt', iconBg: '#eef2ff', iconColor: '#4f46e5' }
  ]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newExName, setNewExName] = useState('Yoga');
  const [duration, setDuration] = useState('30');
  const [calories, setCalories] = useState('150');

  const predefinedIcons: Record<string, { icon: string; bg: string; color: string }> = {
    'Yoga': { icon: 'favorite', bg: '#f3e8ff', color: '#a855f7' },
    'Running': { icon: 'directions_walk', bg: '#eff6ff', color: '#0058bd' },
    'Cycling': { icon: 'bolt', bg: '#eef2ff', color: '#4f46e5' },
    'Swimming': { icon: 'water_drop', bg: '#ecfeff', color: '#06b6d4' },
    'Weightlifting': { icon: 'skeleton', bg: '#ffeef0', color: '#f43f5e' }
  };

  const handleAdd = () => {
    if (!duration.trim() || !calories.trim()) {
      Alert.alert('Error', 'Please fill out all fields.');
      return;
    }
    const style = predefinedIcons[newExName] || predefinedIcons['Running'];
    setExercises([
      {
        id: Date.now(),
        name: newExName,
        details: `${duration} mins`,
        calories: parseInt(calories, 10),
        icon: style.icon,
        iconBg: style.bg,
        iconColor: style.color
      },
      ...exercises
    ]);
    setShowAddForm(false);
    setDuration('30');
    setCalories('150');
  };

  const totalActiveMinutes = exercises.reduce((sum, e) => {
    const mins = parseInt(e.details.match(/\d+/)?.[0] || '0', 10);
    return sum + mins;
  }, 0);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Activity Log</Text>
          <Text style={styles.subtitle}>Review your physical activity, workouts, and calories burned.</Text>
        </View>
      </View>

      <View style={styles.statsContainer}>
        {/* Steps card */}
        <View style={[styles.statCard, { backgroundColor: '#eff6ff', borderColor: '#dbeafe', marginRight: SPACING.stackSm }]}>
          <MaterialSymbolsIcon name="directions_walk" size={28} color="#0058bd" />
          <Text style={[styles.statValue, { color: '#1e3a8a', fontWeight: '900' }]}>8,432</Text>
          <Text style={[styles.statLabel, { color: '#3b82f6' }]}>Steps Today</Text>
          <View style={styles.progressContainer}>
            <View style={[styles.progressBar, { width: '84%', backgroundColor: '#0058bd' }]} />
          </View>
        </View>

        {/* Minutes card */}
        <View style={[styles.statCard, { backgroundColor: '#e6f9ed', borderColor: '#d1fae5', marginLeft: SPACING.stackSm }]}>
          <MaterialSymbolsIcon name="schedule" size={28} color="#006a47" />
          <Text style={[styles.statValue, { color: '#064e3b', fontWeight: '900' }]}>{totalActiveMinutes}</Text>
          <Text style={[styles.statLabel, { color: '#10b981' }]}>Active Mins</Text>
          <View style={styles.progressContainer}>
            <View style={[styles.progressBar, { width: `${Math.min(100, (totalActiveMinutes / 60) * 100)}%`, backgroundColor: '#006a47' }]} />
          </View>
        </View>
      </View>

      <View style={styles.listHeader}>
        <Text style={styles.sectionTitle}>Recent Exercises</Text>
        <TouchableOpacity style={styles.addButton} onPress={() => setShowAddForm(true)}>
          <MaterialSymbolsIcon name="add" size={14} color="#0058bd" />
          <Text style={styles.addButtonText}>Log Activity</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.listContainer}>
        {exercises.length === 0 ? (
          <View style={styles.emptyState}>
            <MaterialSymbolsIcon name="skeleton" size={32} color="#cbd5e1" />
            <Text style={styles.emptyStateText}>No exercises logged yet.</Text>
          </View>
        ) : (
          exercises.map(ex => (
            <View key={ex.id} style={styles.exerciseItem}>
              <View style={styles.exerciseInfo}>
                <View style={[styles.iconWrapper, { backgroundColor: ex.iconBg }]}>
                  <MaterialSymbolsIcon name={ex.icon} size={20} color={ex.iconColor} />
                </View>
                <View style={styles.textWrapper}>
                  <Text style={styles.exerciseName}>{ex.name}</Text>
                  <Text style={styles.exerciseDetails}>{ex.details}</Text>
                </View>
              </View>
              <View style={styles.exerciseRight}>
                <Text style={styles.caloriesText}>{ex.calories} kcal</Text>
                <TouchableOpacity onPress={() => setExercises(exercises.filter(e => e.id !== ex.id))}>
                  <MaterialSymbolsIcon name="delete" size={18} color="#ef4444" />
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
      </View>

      {/* Log Exercise Modal */}
      <Modal visible={showAddForm} transparent={true} animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Log Exercise</Text>
              <TouchableOpacity onPress={() => setShowAddForm(false)}>
                <MaterialSymbolsIcon name="close" size={20} color="#64748b" />
              </TouchableOpacity>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Activity Type</Text>
              <View style={styles.selectorRow}>
                {Object.keys(predefinedIcons).map(type => (
                  <TouchableOpacity
                    key={type}
                    style={[
                      styles.selectorChip,
                      newExName === type && styles.selectedChip
                    ]}
                    onPress={() => setNewExName(type)}
                  >
                    <Text style={[
                      styles.chipText,
                      newExName === type && styles.selectedChipText
                    ]}>
                      {type}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Duration (minutes)</Text>
              <TextInput
                style={styles.input}
                value={duration}
                onChangeText={setDuration}
                keyboardType="numeric"
                placeholder="e.g. 30"
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Calories Burned (kcal)</Text>
              <TextInput
                style={styles.input}
                value={calories}
                onChangeText={setCalories}
                keyboardType="numeric"
                placeholder="e.g. 150"
              />
            </View>

            <TouchableOpacity style={styles.saveButton} onPress={handleAdd}>
              <Text style={styles.saveButtonText}>Log Activity</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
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
  statsContainer: {
    flexDirection: 'row',
    marginBottom: SPACING.stackMd,
  },
  statCard: {
    flex: 1,
    borderRadius: BORDER_RADIUS.card,
    borderWidth: 1,
    padding: SPACING.stackMd,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 28,
    fontWeight: '900',
    marginTop: SPACING.stackSm,
  },
  statLabel: {
    fontSize: 12,
    fontWeight: 'bold',
    marginTop: 2,
  },
  progressContainer: {
    width: '100%',
    height: 4,
    backgroundColor: 'rgba(0, 0, 0, 0.05)',
    borderRadius: 2,
    marginTop: SPACING.stackMd,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    borderRadius: 2,
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.stackMd,
  },
  sectionTitle: {
    fontSize: TYPOGRAPHY.fontSize.bodyMd,
    fontWeight: 'bold',
    color: COLORS.onBackground,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#eff6ff',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: BORDER_RADIUS.lg,
  },
  addButtonText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginLeft: 4,
  },
  listContainer: {
    backgroundColor: '#ffffff',
    borderRadius: BORDER_RADIUS.card,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    padding: SPACING.stackMd,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  emptyStateText: {
    fontSize: 12,
    color: COLORS.secondary,
    fontWeight: 'bold',
    marginTop: 8,
  },
  exerciseItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  exerciseInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconWrapper: {
    padding: 8,
    borderRadius: BORDER_RADIUS.xl,
    marginRight: 12,
  },
  textWrapper: {
    justifyContent: 'center',
  },
  exerciseName: {
    fontSize: 13,
    fontWeight: 'bold',
    color: COLORS.onBackground,
  },
  exerciseDetails: {
    fontSize: 11,
    color: COLORS.secondary,
    marginTop: 2,
  },
  exerciseRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  caloriesText: {
    fontSize: 13,
    fontWeight: '900',
    color: COLORS.onBackground,
    marginRight: 12,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#ffffff',
    borderRadius: BORDER_RADIUS.card,
    width: '100%',
    maxWidth: 340,
    padding: SPACING.stackLg,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 8,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.stackLg,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: COLORS.onBackground,
  },
  formGroup: {
    marginBottom: SPACING.stackMd,
  },
  formLabel: {
    fontSize: 11,
    fontWeight: 'bold',
    color: COLORS.secondary,
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  selectorRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  selectorChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#f1f5f9',
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  selectedChip: {
    backgroundColor: '#eff6ff',
    borderColor: '#bfdbfe',
  },
  chipText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: COLORS.secondary,
  },
  selectedChipText: {
    color: COLORS.primary,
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
  },
  saveButton: {
    backgroundColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.xl,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: SPACING.stackSm,
  },
  saveButtonText: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 13,
  },
});

export default ActivitiesDashboard;
