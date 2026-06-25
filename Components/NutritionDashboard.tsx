import React, { useState } from 'react';
import { View, Text, StyleSheet, Modal, TextInput, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { COLORS, BORDER_RADIUS, SPACING, TYPOGRAPHY } from '../Theme';
import { MaterialSymbolsIcon } from './MaterialSymbolsIcon';

interface Meal {
  id: number;
  name: string;
  description: string;
  calories: number;
}

export const NutritionDashboard: React.FC = () => {
  const [waterGlasses, setWaterGlasses] = useState(5);
  const maxGlasses = 8;

  const [meals, setMeals] = useState<Meal[]>([
    { id: 1, name: 'Breakfast', description: 'Oatmeal, Banana', calories: 350 },
    { id: 2, name: 'Lunch', description: 'Chicken Salad', calories: 450 }
  ]);
  const [showAddMealForm, setShowAddMealForm] = useState(false);
  const [mealName, setMealName] = useState('');
  const [mealDescription, setMealDescription] = useState('');
  const [mealCalories, setMealCalories] = useState('');

  const handleGlassClick = (index: number) => {
    setWaterGlasses(index + 1);
  };

  const handleAddMeal = () => {
    if (!mealName.trim() || !mealCalories.trim()) {
      Alert.alert('Error', 'Please fill out required fields.');
      return;
    }
    setMeals([
      ...meals,
      {
        id: Date.now(),
        name: mealName,
        description: mealDescription,
        calories: parseInt(mealCalories, 10)
      }
    ]);
    setShowAddMealForm(false);
    setMealName('');
    setMealDescription('');
    setMealCalories('');
  };

  const totalConsumed = meals.reduce((sum, meal) => sum + meal.calories, 0);
  const goal = 2200;
  const remaining = Math.max(0, goal - totalConsumed);
  const progress = Math.min((totalConsumed / goal) * 100, 100);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Nutrition Tracker</Text>
          <Text style={styles.subtitle}>Monitor your diet, caloric intake, and hydration.</Text>
        </View>
      </View>

      {/* Calories Budget */}
      <View style={styles.budgetCard}>
        <View style={styles.budgetMain}>
          <Text style={styles.budgetTitle}>Calories Budget</Text>
          <Text style={styles.budgetSub}>You have {remaining} kcal left today.</Text>

          <View style={styles.goalRow}>
            <View>
              <Text style={styles.goalValue}>{totalConsumed}</Text>
              <Text style={styles.goalLabel}>Consumed</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={styles.goalValue}>{goal}</Text>
              <Text style={styles.goalLabel}>Goal</Text>
            </View>
          </View>
          <View style={styles.progressContainer}>
            <View style={[styles.progressBar, { width: `${progress}%` }]} />
          </View>
        </View>

        {/* Macros */}
        <View style={styles.macrosContainer}>
          <View style={styles.macroItem}>
            <View style={styles.macroHeader}>
              <Text style={styles.macroLabel}>Carbs ({(200 - (progress / 100) * 200).toFixed(0)}g left)</Text>
              <Text style={styles.macroValue}>{((progress / 100) * 200).toFixed(0)} / 200g</Text>
            </View>
            <View style={styles.miniProgress}>
              <View style={[styles.miniProgressBar, { width: `${progress}%`, backgroundColor: '#3b82f6' }]} />
            </View>
          </View>

          <View style={styles.macroItem}>
            <View style={styles.macroHeader}>
              <Text style={styles.macroLabel}>Proteins ({(120 - (progress / 100) * 120).toFixed(0)}g left)</Text>
              <Text style={styles.macroValue}>{((progress / 100) * 120).toFixed(0)} / 120g</Text>
            </View>
            <View style={styles.miniProgress}>
              <View style={[styles.miniProgressBar, { width: `${progress}%`, backgroundColor: '#f43f5e' }]} />
            </View>
          </View>

          <View style={styles.macroItem}>
            <View style={styles.macroHeader}>
              <Text style={styles.macroLabel}>Fats ({(50 - (progress / 100) * 50).toFixed(0)}g left)</Text>
              <Text style={styles.macroValue}>{((progress / 100) * 50).toFixed(0)} / 50g</Text>
            </View>
            <View style={styles.miniProgress}>
              <View style={[styles.miniProgressBar, { width: `${progress}%`, backgroundColor: '#eab308' }]} />
            </View>
          </View>
        </View>
      </View>

      <View style={styles.grid}>
        {/* Hydration */}
        <View style={[styles.gridCard, { marginRight: SPACING.stackSm }]}>
          <View style={styles.gridHeader}>
            <Text style={styles.gridTitle}>Hydration</Text>
            <MaterialSymbolsIcon name="water_drop" size={20} color="#06b6d4" />
          </View>
          <View style={styles.hydrationValueRow}>
            <Text style={styles.hydrationValue}>{(waterGlasses * 0.25).toFixed(1)}</Text>
            <Text style={styles.hydrationGoal}>/ 2.0 L</Text>
          </View>
          <View style={styles.glassesContainer}>
            {Array.from({ length: maxGlasses }).map((_, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.glassButton,
                  index < waterGlasses ? styles.glassActive : styles.glassInactive
                ]}
                onPress={() => handleGlassClick(index)}
                activeOpacity={0.8}
              />
            ))}
          </View>
        </View>

        {/* Meals */}
        <View style={[styles.gridCard, { marginLeft: SPACING.stackSm }]}>
          <View style={styles.gridHeader}>
            <Text style={styles.gridTitle}>Meals Today</Text>
            <TouchableOpacity style={styles.addMealButton} onPress={() => setShowAddMealForm(true)}>
              <MaterialSymbolsIcon name="add" size={12} color="#0058bd" />
              <Text style={styles.addMealText}>Add</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.mealList} nestedScrollEnabled={true}>
            {meals.length === 0 ? (
              <View style={styles.mealEmpty}>
                <MaterialSymbolsIcon name="favorite" size={24} color="#cbd5e1" />
                <Text style={styles.mealEmptyText}>No meals logged.</Text>
              </View>
            ) : (
              meals.map(meal => (
                <View key={meal.id} style={styles.mealItem}>
                  <View style={styles.mealTextInfo}>
                    <Text style={styles.mealName}>{meal.name}</Text>
                    <Text style={styles.mealDesc} numberOfLines={1}>{meal.description || '—'}</Text>
                  </View>
                  <View style={styles.mealAction}>
                    <Text style={styles.mealCalories}>{meal.calories} kcal</Text>
                    <TouchableOpacity onPress={() => setMeals(meals.filter(m => m.id !== meal.id))}>
                      <MaterialSymbolsIcon name="delete" size={14} color="#ef4444" />
                    </TouchableOpacity>
                  </View>
                </View>
              ))
            )}
          </ScrollView>
        </View>
      </View>

      {/* Add Meal Modal */}
      <Modal visible={showAddMealForm} transparent={true} animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Meal Log</Text>
              <TouchableOpacity onPress={() => setShowAddMealForm(false)}>
                <MaterialSymbolsIcon name="close" size={20} color="#64748b" />
              </TouchableOpacity>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Meal Name</Text>
              <TextInput
                style={styles.input}
                value={mealName}
                onChangeText={setMealName}
                placeholder="e.g. Dinner"
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Description</Text>
              <TextInput
                style={styles.input}
                value={mealDescription}
                onChangeText={setMealDescription}
                placeholder="e.g. Grilled Salmon & Veggies"
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Calories (kcal)</Text>
              <TextInput
                style={styles.input}
                value={mealCalories}
                onChangeText={setMealCalories}
                keyboardType="numeric"
                placeholder="e.g. 400"
              />
            </View>

            <TouchableOpacity style={styles.saveButton} onPress={handleAddMeal}>
              <Text style={styles.saveButtonText}>Save Meal</Text>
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
  budgetCard: {
    backgroundColor: '#ffffff',
    borderRadius: BORDER_RADIUS.card,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    padding: SPACING.stackMd,
    marginBottom: SPACING.stackMd,
  },
  budgetMain: {
    marginBottom: SPACING.stackMd,
  },
  budgetTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.onBackground,
  },
  budgetSub: {
    fontSize: 12,
    color: COLORS.secondary,
    marginTop: 2,
    marginBottom: SPACING.stackMd,
  },
  goalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  goalValue: {
    fontSize: 18,
    fontWeight: '900',
    color: COLORS.onBackground,
  },
  goalLabel: {
    fontSize: 9,
    fontWeight: 'bold',
    color: '#94a3b8',
    textTransform: 'uppercase',
  },
  progressContainer: {
    height: 6,
    backgroundColor: '#f1f5f9',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#f97316',
    borderRadius: 3,
  },
  macrosContainer: {
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
    paddingTop: SPACING.stackMd,
    gap: 12,
  },
  macroItem: {},
  macroHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  macroLabel: {
    fontSize: 10,
    fontWeight: 'bold',
    color: COLORS.secondary,
  },
  macroValue: {
    fontSize: 10,
    fontWeight: '900',
    color: COLORS.onBackground,
  },
  miniProgress: {
    height: 4,
    backgroundColor: '#f1f5f9',
    borderRadius: 2,
    overflow: 'hidden',
  },
  miniProgressBar: {
    height: '100%',
    borderRadius: 2,
  },
  grid: {
    flexDirection: 'row',
  },
  gridCard: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderRadius: BORDER_RADIUS.card,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    padding: SPACING.stackMd,
    height: 180,
  },
  gridHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.stackSm,
  },
  gridTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: COLORS.onBackground,
  },
  hydrationValueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: SPACING.stackSm,
  },
  hydrationValue: {
    fontSize: 24,
    fontWeight: '900',
    color: COLORS.onBackground,
  },
  hydrationGoal: {
    fontSize: 12,
    color: COLORS.secondary,
    fontWeight: 'bold',
    marginLeft: 2,
  },
  glassesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 4,
  },
  glassButton: {
    width: 22,
    height: 32,
    borderRadius: BORDER_RADIUS.lg,
  },
  glassActive: {
    backgroundColor: '#06b6d4',
  },
  glassInactive: {
    backgroundColor: '#ecfeff',
    borderWidth: 1,
    borderColor: '#cffafe',
  },
  addMealButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#eff6ff',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: BORDER_RADIUS.lg,
  },
  addMealText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginLeft: 2,
  },
  mealList: {
    flex: 1,
  },
  mealEmpty: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
  },
  mealEmptyText: {
    fontSize: 10,
    color: COLORS.secondary,
    fontWeight: 'bold',
    marginTop: 4,
  },
  mealItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f8fafc',
  },
  mealTextInfo: {
    flex: 1,
    marginRight: 6,
  },
  mealName: {
    fontSize: 12,
    fontWeight: 'bold',
    color: COLORS.onBackground,
  },
  mealDesc: {
    fontSize: 10,
    color: COLORS.secondary,
  },
  mealAction: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  mealCalories: {
    fontSize: 11,
    fontWeight: '900',
    color: COLORS.onBackground,
    marginRight: 8,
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

export default NutritionDashboard;
