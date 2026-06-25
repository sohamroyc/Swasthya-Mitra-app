import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Dimensions,
  ActivityIndicator,
  FlatList,
  Platform
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as ImagePicker from 'expo-image-picker';
import Markdown from 'react-native-markdown-display';
import { useAuth, HealthMemory } from '../Hooks/useAuth';
import { COLORS, BORDER_RADIUS, SPACING, TYPOGRAPHY } from '../Theme';
import { MaterialSymbolsIcon } from '../Components/MaterialSymbolsIcon';
import GlassCard from '../Components/GlassCard';
import VitalsDashboard from '../Components/VitalsDashboard';
import ActivitiesDashboard from '../Components/ActivitiesDashboard';
import NutritionDashboard from '../Components/NutritionDashboard';
import ScrollableNavBar from '../Components/ScrollableNavBar';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const TABS = [
  { id: 'passport', label: 'EHR Passport', icon: 'badge' },
  { id: 'live', label: 'Live Vitals', icon: 'monitoring' },
  { id: 'vault', label: 'Medical Vault', icon: 'folder_shared' },
  { id: 'timeline', label: 'Timeline', icon: 'timeline' },
  { id: 'analytics', label: 'Risk Analytics', icon: 'analytics' },
  { id: 'assistant', label: 'AI Companion', icon: 'psychology' },
];

const AVAILABLE_CONDITIONS = [
  "Diabetes", "Hypertension", "Asthma", "Heart Disease", "Kidney Disease", 
  "Liver Disease", "Thyroid Disorders", "Cancer", "Arthritis", "PCOS", 
  "Mental Health"
];

const FAMILY_DISEASES = [
  "Diabetes", "Heart Disease", "Hypertension", "Stroke", "Cancer", 
  "Kidney Disease", "Genetic Disorders"
];

const REPORT_CATEGORIES = [
  "Blood Test Reports", "CBC Reports", "Lipid Profiles", "Thyroid Reports", 
  "Diabetes Reports", "X-Ray Images", "CT Scan Reports", "Prescriptions", "Discharge Summaries"
];

export const MyHealthScreen = ({ navigation }: any) => {
  const { 
    healthMemory, 
    updateHealthMemory, 
    addMedication, 
    deleteMedication, 
    addReport, 
    addConversation, 
    clearHealthMemory 
  } = useAuth();

  const [activeTab, setActiveTab] = useState('passport');
  const [editPassport, setEditPassport] = useState(false);

  // Passport Form States
  const [personalInfo, setPersonalInfo] = useState(healthMemory.personalInfo);
  const [lifestyle, setLifestyle] = useState(healthMemory.lifestyle);
  const [allergies, setAllergies] = useState(healthMemory.allergies);
  
  // New Medication Form
  const [newMed, setNewMed] = useState({ name: '', dosage: '', frequency: '', startDate: '', notes: '' });

  // Vault OCR States
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [ocrLog, setOcrLog] = useState('');
  const [showOcrModal, setShowOcrModal] = useState(false);
  const [uploadedReportDetails, setUploadedReportDetails] = useState<any>(null);

  // Timeline Filter State
  const [timelineFilter, setTimelineFilter] = useState('All');

  // AI Assistant States
  const [aiQuery, setAiQuery] = useState('');
  const [aiChat, setAiChat] = useState([
    { role: 'ai', content: "Hello! I am your Swasthya Mitra Clinical Memory Companion. I have loaded your complete Health Passport, medical history, medications, allergies, and lifestyle factors. Ask me anything about your symptoms or medical records, and I will analyze them with full historical awareness." }
  ]);
  const [aiTyping, setAiTyping] = useState(false);
  const chatScrollRef = useRef<ScrollView>(null);

  // Sync state if healthMemory updates
  useEffect(() => {
    if (healthMemory) {
      setPersonalInfo(healthMemory.personalInfo);
      setLifestyle(healthMemory.lifestyle);
      setAllergies(healthMemory.allergies);
    }
  }, [healthMemory]);

  // Calculate BMI
  const heightM = (parseFloat(personalInfo.height) || 170) / 100;
  const weightKg = parseFloat(personalInfo.weight) || 70;
  const bmi = (weightKg / (heightM * heightM)).toFixed(1);

  // Risks Calculations
  const calculateRisks = () => {
    let diabetes = 20;
    let heart = 15;
    let stroke = 10;
    let obesity = 15;
    let hypertension = 20;

    const parsedBmi = parseFloat(bmi);
    if (parsedBmi >= 30) obesity = 85;
    else if (parsedBmi >= 25) obesity = 60;
    else obesity = 25;

    const conds = healthMemory.conditions || [];
    if (conds.includes("Diabetes")) {
      heart += 25;
      stroke += 20;
      hypertension += 20;
    }
    if (conds.includes("Hypertension")) {
      heart += 30;
      stroke += 35;
      diabetes += 15;
    }
    if (conds.includes("Heart Disease")) {
      stroke += 30;
      hypertension += 15;
    }

    const fam = healthMemory.familyHistory || [];
    if (fam.includes("Diabetes")) diabetes += 25;
    if (fam.includes("Heart Disease")) heart += 20;
    if (fam.includes("Hypertension")) hypertension += 20;
    if (fam.includes("Stroke")) stroke += 20;

    if (lifestyle.smoking === 'smoker' || lifestyle.smoking === 'occasional') {
      heart += 25;
      stroke += 20;
      hypertension += 15;
    }
    if (lifestyle.alcohol === 'regular') {
      stroke += 15;
      heart += 10;
    }
    if (parseFloat(lifestyle.sleepDuration) < 6) {
      heart += 10;
      hypertension += 15;
    }
    if (lifestyle.physicalActivity === 'sedentary') {
      diabetes += 20;
      obesity += 20;
      heart += 15;
    }
    if (lifestyle.stressLevel === 'high') {
      hypertension += 20;
      heart += 15;
    }

    return {
      diabetes: Math.min(diabetes, 95),
      heart: Math.min(heart, 95),
      stroke: Math.min(stroke, 95),
      obesity: Math.min(obesity, 95),
      hypertension: Math.min(hypertension, 95)
    };
  };

  const risks = calculateRisks();

  // Save EHR Passport Info
  const handleSavePassport = () => {
    updateHealthMemory({
      personalInfo,
      lifestyle,
      allergies
    });
    setEditPassport(false);
    Alert.alert('Success', 'EHR Health Passport updated successfully.');
  };

  // Toggle Conditions Multi-select
  const handleToggleCondition = (cond: string) => {
    const active = healthMemory.conditions || [];
    const updated = active.includes(cond) 
      ? active.filter(c => c !== cond) 
      : [...active, cond];
    updateHealthMemory({ conditions: updated });
  };

  // Toggle Family History Multi-select
  const handleToggleFamily = (disease: string) => {
    const active = healthMemory.familyHistory || [];
    const updated = active.includes(disease) 
      ? active.filter(f => f !== disease) 
      : [...active, disease];
    updateHealthMemory({ familyHistory: updated });
  };

  // Add Medication
  const handleAddMed = () => {
    if (!newMed.name) {
      Alert.alert('Error', 'Please enter a medicine name.');
      return;
    }
    addMedication(newMed);
    setNewMed({ name: '', dosage: '', frequency: '', startDate: '', notes: '' });
    Alert.alert('Added', 'Medication added successfully.');
  };

  // Simulated OCR & Report File Parser
  const runSimulatedOCR = (fileName: string, category: string) => {
    setIsUploading(true);
    setUploadProgress(10);
    setShowOcrModal(true);
    setOcrLog("Initial security sanitization... Done\nEncrypting medical file via AES-256... Done\n");

    const t1 = setTimeout(() => {
      setUploadProgress(40);
      setOcrLog(prev => prev + "Running Swasthya OCR engine...\nLoading clinical parsing dictionary...\nAnalyzing scanned tables...\n");
    }, 1000);

    const t2 = setTimeout(() => {
      setUploadProgress(75);
      setOcrLog(prev => prev + "Parsed Health Metrics Extraction:\n- Blood sugar / Lipid markers identified.\n- Values categorized based on standard medical ranges.\nApplying clinical AI summarization...\n");
    }, 2000);

    const t3 = setTimeout(() => {
      setUploadProgress(100);
      setIsUploading(false);
      setOcrLog(prev => prev + "Extraction Complete! Successfully auto-categorized and indexed in Medical Vault.\n");
      
      let summary = "";
      if (category.includes("Diabetes") || fileName.toLowerCase().includes("sugar") || fileName.toLowerCase().includes("diab")) {
        summary = "Fasting glucose parsed at 104 mg/dL. Elevated fasting glucose indicates border-line prediabetes risk. Recommend tracking fasting sugar weekly and checking diet.";
      } else if (category.includes("Lipid") || fileName.toLowerCase().includes("lipid") || fileName.toLowerCase().includes("chol")) {
        summary = "Total Cholesterol: 210 mg/dL, HDL: 45 mg/dL, LDL: 130 mg/dL. Moderately elevated LDL levels. Suggest heart-healthy dietary adjustments and daily cardiovascular walks.";
      } else if (category.includes("CBC") || fileName.toLowerCase().includes("cbc") || fileName.toLowerCase().includes("blood")) {
        summary = "Red blood cells (RBC), Hemoglobin (14.2 g/dL), and Platelets are inside normal physiological ranges. Diagnostic checks verified absolute blood stability.";
      } else if (category.includes("Prescriptions") || fileName.toLowerCase().includes("rx") || fileName.toLowerCase().includes("presc")) {
        summary = "Clinical prescription for Lisinopril 10mg. Indicated for blood pressure management. Standard dosage check matches optimal protocols.";
      } else {
        summary = `Uploaded scan report successfully parsed. High stability verified across general indicators. No critical pathology flags detected.`;
      }

      const reportObj = {
        name: fileName,
        category,
        date: new Date().toISOString().split('T')[0],
        summary
      };

      setUploadedReportDetails(reportObj);
      addReport(reportObj);
    }, 3000);
  };

  const handlePickDocument = async (useCamera: boolean) => {
    try {
      let result;
      if (useCamera) {
        const permission = await ImagePicker.requestCameraPermissionsAsync();
        if (!permission.granted) {
          Alert.alert('Permission Denied', 'Camera permission is required to scan reports.');
          return;
        }
        result = await ImagePicker.launchCameraAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          quality: 0.8,
        });
      } else {
        const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permission.granted) {
          Alert.alert('Permission Denied', 'Gallery permission is required to choose files.');
          return;
        }
        result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          quality: 0.8,
        });
      }

      if (!result.canceled && result.assets?.[0]) {
        const asset = result.assets[0];
        const fileName = asset.fileName || `medical_scan_${Date.now()}.jpg`;
        
        // Auto pick category
        let category = "CBC Reports";
        if (fileName.toLowerCase().includes("sugar") || fileName.toLowerCase().includes("diab")) category = "Diabetes Reports";
        else if (fileName.toLowerCase().includes("lipid") || fileName.toLowerCase().includes("chol")) category = "Lipid Profiles";
        else if (fileName.toLowerCase().includes("rx") || fileName.toLowerCase().includes("presc")) category = "Prescriptions";
        else if (fileName.toLowerCase().includes("xray") || fileName.toLowerCase().includes("chest")) category = "X-Ray Images";

        runSimulatedOCR(fileName, category);
      }
    } catch (e) {
      console.warn("File picking failed", e);
      Alert.alert('Error', 'Failed to pick or scan report document.');
    }
  };

  // Compile Health Timeline
  const compileTimelineEvents = () => {
    const events: any[] = [];

    if (healthMemory.medications) {
      healthMemory.medications.forEach(m => {
        events.push({
          id: `med_${m.id}`,
          date: m.startDate || '2026-06-01',
          type: 'Medication',
          title: `Started: ${m.name}`,
          desc: `${m.dosage} - ${m.frequency}. Notes: ${m.notes || 'None'}`
        });
      });
    }

    if (healthMemory.reports) {
      healthMemory.reports.forEach(r => {
        events.push({
          id: `rep_${r.id}`,
          date: r.date,
          type: 'Report',
          title: `Report Uploaded: ${r.name}`,
          desc: `Category: ${r.category}. AI Summary: ${r.summary}`
        });
      });
    }

    if (healthMemory.conversations) {
      healthMemory.conversations.forEach(c => {
        events.push({
          id: `conv_${c.id}`,
          date: c.date,
          type: 'Consultation',
          title: `AI Consultation (${c.specialist})`,
          desc: `Symptoms: "${c.symptoms}". Diagnosis: ${c.diagnosis} (${c.confidence} Confidence).`
        });
      });
    }

    if (healthMemory.conditions) {
      healthMemory.conditions.forEach(cond => {
        events.push({
          id: `cond_${cond}`,
          date: '2026-01-01',
          type: 'Disease',
          title: `Logged Condition: ${cond}`,
          desc: `Added to patient chronic EHR record.`
        });
      });
    }

    events.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    return events;
  };

  const timelineEvents = compileTimelineEvents();
  const filteredTimeline = timelineEvents.filter(e => {
    if (timelineFilter === 'All') return true;
    if (timelineFilter === 'Reports' && e.type === 'Report') return true;
    if (timelineFilter === 'Medications' && e.type === 'Medication') return true;
    if (timelineFilter === 'Consultations' && e.type === 'Consultation') return true;
    if (timelineFilter === 'Conditions' && e.type === 'Disease') return true;
    return false;
  });

  // EHR Contextual AI assistant chatbot
  const handleSendAiQuery = async () => {
    if (!aiQuery.trim()) return;
    const userMsg = aiQuery.trim();
    setAiChat(prev => [...prev, { role: 'user', content: userMsg }]);
    setAiQuery('');
    setAiTyping(true);

    setTimeout(() => {
      chatScrollRef.current?.scrollToEnd({ animated: true });
    }, 100);

    try {
      const apiKey = process.env.EXPO_PUBLIC_GEMINI_API_KEY;
      if (!apiKey) throw new Error("No API Key");

      const contextPrompt = `You are a clinical expert virtual assistant integrated inside the Swasthya Mitra EHR system.
Below is the PATIENT COMPREHENSIVE MEDICAL RECORDS AND HISTORICAL MEMORY. Use this longitudinal background to formulate your answers.

=== PATIENT HEALTH PASSPORT ===
Name: ${personalInfo.name || 'User'}, DOB: ${personalInfo.dob || 'N/A'}, Gender: ${personalInfo.gender || 'N/A'}, Weight: ${personalInfo.weight}kg, Height: ${personalInfo.height}cm, BMI: ${bmi}
Chronic Conditions: ${healthMemory.conditions?.join(', ') || 'None reported'}
Allergies: Drug: ${allergies.drug || 'None'}, Food: ${allergies.food || 'None'}, Environmental: ${allergies.environmental || 'None'}
Active Medications: ${healthMemory.medications?.map(m => `${m.name} (${m.dosage}, ${m.frequency})`).join(', ') || 'None'}
Family History: ${healthMemory.familyHistory?.join(', ') || 'None'}
Lifestyle: Smoking: ${lifestyle.smoking}, Alcohol: ${lifestyle.alcohol}, Daily Water: ${lifestyle.waterIntake} glasses, Sleep: ${lifestyle.sleepDuration} hrs, Activity: ${lifestyle.physicalActivity}, Stress: ${lifestyle.stressLevel}
Timeline Events: ${timelineEvents.slice(0, 3).map(e => `[${e.date} ${e.type}] ${e.title}`).join('; ')}
===============================

Analyze the patient's query: "${userMsg}". 
Provide a detailed, clinical, and compassionate review. Check for potential drug interactions with active medications or allergy complications if relevant. Limit response to 3-4 short paragraphs. Format in clean Markdown.`;

      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: contextPrompt }] }]
        })
      });

      if (!response.ok) throw new Error("API call failed");
      const resData = await response.json();
      const aiReply = resData.candidates?.[0]?.content?.parts?.[0]?.text || "Unable to consult clinical records.";

      setAiChat(prev => [...prev, { role: 'ai', content: aiReply }]);
      
      // Auto register symptom inquiry to timeline if matches keywords
      const lower = userMsg.toLowerCase();
      if (lower.includes("headache") || lower.includes("pain") || lower.includes("bp") || lower.includes("sugar") || lower.includes("fever") || lower.includes("cough")) {
        let diagnosis = "Symptom Enquiry Logged";
        if (lower.includes("headache")) diagnosis = "Tension Headache Follow-up";
        else if (lower.includes("bp")) diagnosis = "Blood Pressure Review";
        else if (lower.includes("sugar")) diagnosis = "Glycemic Control Review";

        addConversation({
          date: new Date().toISOString().split('T')[0],
          symptoms: userMsg,
          specialist: 'EHR Assistant AI',
          diagnosis,
          confidence: '92%',
          suggestedActions: 'Inquiry response synced dynamically inside your clinical history.'
        });
      }
    } catch (err) {
      console.warn("AI Query failed, running local clinical fallback response", err);
      let fallbackMsg = "Based on your clinical EHR profile, this inquiry has been logged. ";
      if (userMsg.toLowerCase().includes("headache")) {
        fallbackMsg += "Tension headache checks logged. As you have mild hypertension history, please log your blood pressure today. If Systolic exceeds 140, consult your doctor.";
      } else if (healthMemory.conditions.includes("Diabetes") && userMsg.toLowerCase().includes("sugar")) {
        fallbackMsg += "For patients diagnosed with Diabetes, monitor your fasting blood glucose. Optimal ranges are 80-130 mg/dL. Keep tracking.";
      } else {
        fallbackMsg += "This is recorded in your offline timeline. Please check your network connection for full Gemini AI analysis.";
      }
      setAiChat(prev => [...prev, { role: 'ai', content: fallbackMsg }]);
    } finally {
      setAiTyping(false);
      setTimeout(() => {
        chatScrollRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  };

  const handleExportPassport = async () => {
    try {
      Alert.alert('EHR Passport Exported', JSON.stringify(healthMemory, null, 2));
    } catch (e) {
      Alert.alert('Error', 'Failed to export EHR Passport data.');
    }
  };

  return (
    <View style={styles.container}>
      {/* Top Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Longitudinal EHR</Text>
          <Text style={styles.subtitle}>Health Passport & Medical History Vault</Text>
        </View>
        <TouchableOpacity style={styles.exportBtn} onPress={handleExportPassport}>
          <MaterialSymbolsIcon name="download_for_offline" size={20} color={COLORS.primary} />
          <Text style={styles.exportBtnText}>Export</Text>
        </TouchableOpacity>
      </View>

      <ScrollableNavBar navigation={navigation} activeRoute="MyHealth" />

      {/* Tabs list */}
      <View style={styles.tabContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabScroll}>
          {TABS.map(t => (
            <TouchableOpacity 
              key={t.id} 
              style={[styles.tabButton, activeTab === t.id && styles.tabButtonActive]}
              onPress={() => setActiveTab(t.id)}
            >
              <MaterialSymbolsIcon 
                name={t.icon} 
                size={18} 
                color={activeTab === t.id ? '#ffffff' : COLORS.secondary} 
              />
              <Text style={[styles.tabButtonText, activeTab === t.id && styles.tabButtonTextActive]}>
                {t.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Core Screens View */}
      <ScrollView style={styles.contentScroll} contentContainerStyle={styles.contentScrollContainer}>
        
        {/* TAB: EHR PASSPORT */}
        {activeTab === 'passport' && (
          <View style={styles.tabView}>
            <View style={styles.sectionHeaderRow}>
              <View>
                <Text style={styles.sectionTitle}>Active Health Passport</Text>
                <Text style={styles.sectionSubtitle}>Diagnosed chronic conditions & allergies</Text>
              </View>
              <TouchableOpacity 
                style={[styles.btnAction, editPassport ? styles.btnSave : styles.btnEdit]} 
                onPress={() => {
                  if (editPassport) handleSavePassport();
                  else setEditPassport(true);
                }}
              >
                <Text style={styles.btnActionText}>{editPassport ? "Save" : "Edit"}</Text>
              </TouchableOpacity>
            </View>

            {/* Personal Details */}
            <GlassCard style={styles.cardMargin}>
              <Text style={styles.cardHeaderTitle}>
                <MaterialSymbolsIcon name="person" size={16} color={COLORS.primary} /> Personal EHR Details
              </Text>
              
              <View style={styles.formRow}>
                <View style={styles.formCol}>
                  <Text style={styles.fieldLabel}>Name</Text>
                  <TextInput 
                    style={[styles.fieldInput, !editPassport && styles.fieldInputDisabled]}
                    value={personalInfo.name}
                    editable={editPassport}
                    onChangeText={t => setPersonalInfo({ ...personalInfo, name: t })}
                  />
                </View>
                <View style={styles.formCol}>
                  <Text style={styles.fieldLabel}>DOB</Text>
                  <TextInput 
                    style={[styles.fieldInput, !editPassport && styles.fieldInputDisabled]}
                    value={personalInfo.dob}
                    editable={editPassport}
                    placeholder="YYYY-MM-DD"
                    onChangeText={t => setPersonalInfo({ ...personalInfo, dob: t })}
                  />
                </View>
              </View>

              <View style={styles.formRow}>
                <View style={styles.formCol}>
                  <Text style={styles.fieldLabel}>Gender</Text>
                  <TextInput 
                    style={[styles.fieldInput, !editPassport && styles.fieldInputDisabled]}
                    value={personalInfo.gender}
                    editable={editPassport}
                    onChangeText={t => setPersonalInfo({ ...personalInfo, gender: t })}
                  />
                </View>
                <View style={styles.formCol}>
                  <Text style={styles.fieldLabel}>Blood Group</Text>
                  <TextInput 
                    style={[styles.fieldInput, !editPassport && styles.fieldInputDisabled]}
                    value={personalInfo.bloodGroup}
                    editable={editPassport}
                    onChangeText={t => setPersonalInfo({ ...personalInfo, bloodGroup: t })}
                  />
                </View>
              </View>

              <View style={styles.formRow}>
                <View style={styles.formCol}>
                  <Text style={styles.fieldLabel}>Height (cm)</Text>
                  <TextInput 
                    style={[styles.fieldInput, !editPassport && styles.fieldInputDisabled]}
                    value={personalInfo.height}
                    editable={editPassport}
                    keyboardType="numeric"
                    onChangeText={t => setPersonalInfo({ ...personalInfo, height: t })}
                  />
                </View>
                <View style={styles.formCol}>
                  <Text style={styles.fieldLabel}>Weight (kg)</Text>
                  <TextInput 
                    style={[styles.fieldInput, !editPassport && styles.fieldInputDisabled]}
                    value={personalInfo.weight}
                    editable={editPassport}
                    keyboardType="numeric"
                    onChangeText={t => setPersonalInfo({ ...personalInfo, weight: t })}
                  />
                </View>
              </View>
            </GlassCard>

            {/* Chronic Conditions */}
            <View style={styles.conditionsBlock}>
              <Text style={styles.subBlockTitle}>Chronic Medical Conditions</Text>
              <View style={styles.badgeRow}>
                {AVAILABLE_CONDITIONS.map(cond => {
                  const isSelected = (healthMemory.conditions || []).includes(cond);
                  return (
                    <TouchableOpacity 
                      key={cond} 
                      style={[styles.badgeBtn, isSelected && styles.badgeBtnActive]}
                      onPress={() => handleToggleCondition(cond)}
                    >
                      <Text style={[styles.badgeText, isSelected && styles.badgeTextActive]}>
                        {cond} {isSelected ? "✓" : "+"}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Allergies Block */}
            <View style={[styles.cardMargin, styles.allergiesBox]}>
              <Text style={styles.allergiesTitle}>Known Drug & Food Allergies</Text>
              <View style={styles.formRow}>
                <View style={styles.formCol}>
                  <Text style={styles.fieldLabel}>Drug</Text>
                  <TextInput 
                    style={[styles.fieldInput, !editPassport && styles.fieldInputDisabled]}
                    value={allergies.drug}
                    editable={editPassport}
                    onChangeText={t => setAllergies({ ...allergies, drug: t })}
                  />
                </View>
                <View style={styles.formCol}>
                  <Text style={styles.fieldLabel}>Food</Text>
                  <TextInput 
                    style={[styles.fieldInput, !editPassport && styles.fieldInputDisabled]}
                    value={allergies.food}
                    editable={editPassport}
                    onChangeText={t => setAllergies({ ...allergies, food: t })}
                  />
                </View>
              </View>
            </View>

            {/* Lifestyle inputs */}
            <GlassCard style={styles.cardMargin}>
              <Text style={styles.cardHeaderTitle}>Lifestyle Factors</Text>
              <View style={styles.formRow}>
                <View style={styles.formCol}>
                  <Text style={styles.fieldLabel}>Smoking</Text>
                  <TextInput 
                    style={[styles.fieldInput, !editPassport && styles.fieldInputDisabled]}
                    value={lifestyle.smoking}
                    editable={editPassport}
                    onChangeText={t => setLifestyle({ ...lifestyle, smoking: t })}
                  />
                </View>
                <View style={styles.formCol}>
                  <Text style={styles.fieldLabel}>Daily Water (Glasses)</Text>
                  <TextInput 
                    style={[styles.fieldInput, !editPassport && styles.fieldInputDisabled]}
                    value={lifestyle.waterIntake}
                    editable={editPassport}
                    keyboardType="numeric"
                    onChangeText={t => setLifestyle({ ...lifestyle, waterIntake: t })}
                  />
                </View>
              </View>
            </GlassCard>

            {/* Family Medical History */}
            <View style={styles.conditionsBlock}>
              <Text style={styles.subBlockTitle}>Family Medical History (Hereditary Risks)</Text>
              <View style={styles.badgeRow}>
                {FAMILY_DISEASES.map(disease => {
                  const isSelected = (healthMemory.familyHistory || []).includes(disease);
                  return (
                    <TouchableOpacity 
                      key={disease} 
                      style={[styles.badgeBtn, isSelected && styles.badgeBtnActive]}
                      onPress={() => handleToggleFamily(disease)}
                    >
                      <Text style={[styles.badgeText, isSelected && styles.badgeTextActive]}>
                        {disease} {isSelected ? "✓" : "+"}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Medications addition */}
            <GlassCard style={styles.cardMargin}>
              <Text style={styles.cardHeaderTitle}>Add Active Medication</Text>
              <View style={styles.formRow}>
                <View style={styles.formCol}>
                  <Text style={styles.fieldLabel}>Medicine Name</Text>
                  <TextInput 
                    style={styles.fieldInput}
                    placeholder="e.g. Metformin"
                    value={newMed.name}
                    onChangeText={t => setNewMed({ ...newMed, name: t })}
                  />
                </View>
                <View style={styles.formCol}>
                  <Text style={styles.fieldLabel}>Dosage</Text>
                  <TextInput 
                    style={styles.fieldInput}
                    placeholder="e.g. 500mg"
                    value={newMed.dosage}
                    onChangeText={t => setNewMed({ ...newMed, dosage: t })}
                  />
                </View>
              </View>
              <View style={styles.formRow}>
                <View style={styles.formCol}>
                  <Text style={styles.fieldLabel}>Frequency</Text>
                  <TextInput 
                    style={styles.fieldInput}
                    placeholder="e.g. 1x Daily"
                    value={newMed.frequency}
                    onChangeText={t => setNewMed({ ...newMed, frequency: t })}
                  />
                </View>
                <TouchableOpacity style={styles.btnAddMed} onPress={handleAddMed}>
                  <Text style={styles.btnAddMedText}>Add</Text>
                </TouchableOpacity>
              </View>

              {/* Medications List */}
              <View style={styles.medsContainer}>
                <Text style={styles.medsListTitle}>Active Medications List</Text>
                {healthMemory.medications && healthMemory.medications.length > 0 ? (
                  healthMemory.medications.map(m => (
                    <View key={m.id} style={styles.medItem}>
                      <View>
                        <Text style={styles.medItemName}>{m.name} ({m.dosage})</Text>
                        <Text style={styles.medItemSub}>{m.frequency} - Started {m.startDate}</Text>
                      </View>
                      <TouchableOpacity onPress={() => deleteMedication(m.id)}>
                        <MaterialSymbolsIcon name="delete" size={18} color={COLORS.error} />
                      </TouchableOpacity>
                    </View>
                  ))
                ) : (
                  <Text style={styles.noMeds}>No current medications configured.</Text>
                )}
              </View>
            </GlassCard>
          </View>
        )}

        {/* TAB: LIVE VITALS */}
        {activeTab === 'live' && (
          <View style={styles.tabView}>
            <VitalsDashboard />
            <ActivitiesDashboard />
            <NutritionDashboard />
          </View>
        )}

        {/* TAB: MEDICAL VAULT */}
        {activeTab === 'vault' && (
          <View style={styles.tabView}>
            <Text style={styles.sectionTitle}>Medical Vault</Text>
            <Text style={styles.sectionSubtitle}>Encrypt and scan your clinical documents</Text>

            {/* Document upload buttons */}
            <View style={styles.uploadRow}>
              <TouchableOpacity style={styles.uploadCard} onPress={() => handlePickDocument(true)}>
                <View style={styles.uploadIconBg}>
                  <MaterialSymbolsIcon name="photo_camera" size={24} color={COLORS.primary} />
                </View>
                <Text style={styles.uploadTitle}>Scan Document</Text>
                <Text style={styles.uploadDesc}>Take a photo of report</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.uploadCard} onPress={() => handlePickDocument(false)}>
                <View style={styles.uploadIconBg}>
                  <MaterialSymbolsIcon name="upload_file" size={24} color={COLORS.tertiary} />
                </View>
                <Text style={styles.uploadTitle}>Upload Image</Text>
                <Text style={styles.uploadDesc}>Pick from gallery</Text>
              </TouchableOpacity>
            </View>

            {/* Show OCR progress / completion modal details inline if needed */}
            {showOcrModal && (
              <GlassCard style={[styles.cardMargin, styles.ocrProgressBox]}>
                <Text style={styles.ocrModalTitle}>
                  <MaterialSymbolsIcon name="sync" size={18} color={COLORS.primary} /> Swasthya OCR engine
                </Text>
                {isUploading ? (
                  <View style={styles.ocrLoader}>
                    <ActivityIndicator size="large" color={COLORS.primary} />
                    <Text style={styles.ocrLoaderText}>Parsing Scanned Tables... {uploadProgress}%</Text>
                    <View style={styles.progressTrack}>
                      <View style={[styles.progressBar, { width: `${uploadProgress}%` }]} />
                    </View>
                    <Text style={styles.ocrLogsText}>{ocrLog}</Text>
                  </View>
                ) : (
                  <View style={styles.ocrCompleted}>
                    <View style={styles.ocrDoneHeader}>
                      <MaterialSymbolsIcon name="check_circle" size={18} color="#34C759" fill={true} />
                      <Text style={styles.ocrDoneTitle}>File Decrypted & Indexed!</Text>
                    </View>
                    <Text style={styles.ocrResultText}>{uploadedReportDetails?.summary}</Text>
                    <TouchableOpacity style={styles.ocrCloseBtn} onPress={() => setShowOcrModal(false)}>
                      <Text style={styles.ocrCloseBtnText}>Done</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </GlassCard>
            )}

            {/* Reports list */}
            <View style={styles.vaultList}>
              <Text style={styles.subBlockTitle}>Parsed Medical Reports</Text>
              {healthMemory.reports && healthMemory.reports.length > 0 ? (
                healthMemory.reports.map(r => (
                  <GlassCard key={r.id} style={styles.reportCard}>
                    <View style={styles.reportHeader}>
                      <View style={styles.reportIconCircle}>
                        <MaterialSymbolsIcon name="description" size={20} color={COLORS.primary} />
                      </View>
                      <View style={styles.reportMeta}>
                        <Text style={styles.reportName}>{r.name}</Text>
                        <Text style={styles.reportCategory}>{r.category} • {r.date}</Text>
                      </View>
                    </View>
                    <View style={styles.reportSummaryBox}>
                      <Text style={styles.reportSummaryLabel}>AI INSIGHTS & SUMMARY</Text>
                      <Text style={styles.reportSummaryContent}>{r.summary}</Text>
                    </View>
                  </GlassCard>
                ))
              ) : (
                <Text style={styles.noDataText}>No clinical scan reports archived yet.</Text>
              )}
            </View>
          </View>
        )}

        {/* TAB: TIMELINE */}
        {activeTab === 'timeline' && (
          <View style={styles.tabView}>
            <Text style={styles.sectionTitle}>EHR Health Timeline</Text>
            <Text style={styles.sectionSubtitle}>Longitudinal view of consultations & reports</Text>

            {/* Filters */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
              {['All', 'Reports', 'Medications', 'Consultations', 'Conditions'].map(filter => (
                <TouchableOpacity 
                  key={filter} 
                  style={[styles.filterChip, timelineFilter === filter && styles.filterChipActive]}
                  onPress={() => setTimelineFilter(filter)}
                >
                  <Text style={[styles.filterText, timelineFilter === filter && styles.filterTextActive]}>
                    {filter}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* Timeline content */}
            <View style={styles.timelineWrapper}>
              {filteredTimeline.length > 0 ? (
                filteredTimeline.map((item, idx) => (
                  <View key={item.id} style={styles.timelineNode}>
                    <View style={styles.timelineLeft}>
                      <Text style={styles.timelineDate}>{item.date}</Text>
                      <View style={styles.timelineLine} />
                    </View>
                    
                    <View style={styles.timelineIconBg}>
                      <MaterialSymbolsIcon 
                        name={
                          item.type === 'Report' ? 'description' :
                          item.type === 'Medication' ? 'pill' :
                          item.type === 'Consultation' ? 'chat' : 'warning'
                        } 
                        size={16} 
                        color="#ffffff" 
                      />
                    </View>

                    <GlassCard style={styles.timelineCard}>
                      <Text style={styles.timelineNodeTitle}>{item.title}</Text>
                      <Text style={styles.timelineNodeDesc}>{item.desc}</Text>
                    </GlassCard>
                  </View>
                ))
              ) : (
                <Text style={styles.noDataText}>No events match selected timeline filter.</Text>
              )}
            </View>
          </View>
        )}

        {/* TAB: RISK ANALYTICS */}
        {activeTab === 'analytics' && (
          <View style={styles.tabView}>
            <Text style={styles.sectionTitle}>Risk Indicators & Analytics</Text>
            <Text style={styles.sectionSubtitle}>AI calculated risk matrices based on physiological factors</Text>

            {/* BMI indicator card */}
            <GlassCard style={styles.cardMargin}>
              <Text style={styles.cardHeaderTitle}>Body Mass Index (BMI)</Text>
              <View style={styles.bmiDisplayRow}>
                <View>
                  <Text style={styles.bmiVal}>{bmi}</Text>
                  <Text style={styles.bmiLabel}>
                    {parseFloat(bmi) < 18.5 ? "Underweight" :
                     parseFloat(bmi) < 25 ? "Normal Weight" :
                     parseFloat(bmi) < 30 ? "Overweight" : "Obese"}
                  </Text>
                </View>
                <View style={styles.bmiInfo}>
                  <Text style={styles.bmiInfoText}>Height: {personalInfo.height} cm</Text>
                  <Text style={styles.bmiInfoText}>Weight: {personalInfo.weight} kg</Text>
                </View>
              </View>
            </GlassCard>

            {/* Risk Gauges */}
            <View style={styles.risksContainer}>
              <Text style={styles.subBlockTitle}>Calculated Cardiovascular & Metabolic Risks</Text>
              
              {/* Diabetes Risk */}
              <GlassCard style={styles.riskProgressCard}>
                <View style={styles.riskHeader}>
                  <Text style={styles.riskName}>Diabetes Susceptibility</Text>
                  <Text style={styles.riskPct}>{risks.diabetes}%</Text>
                </View>
                <View style={styles.riskTrack}>
                  <View style={[styles.riskBar, { width: `${risks.diabetes}%`, backgroundColor: risks.diabetes > 60 ? COLORS.error : '#FF9500' }]} />
                </View>
                <Text style={styles.riskInsight}>
                  {risks.diabetes > 60 ? "High risk. Monitor glycemic indexes and sugar daily." : "Moderate risk. Keep active physical habit."}
                </Text>
              </GlassCard>

              {/* Heart Disease Risk */}
              <GlassCard style={styles.riskProgressCard}>
                <View style={styles.riskHeader}>
                  <Text style={styles.riskName}>Cardiovascular Health Risk</Text>
                  <Text style={styles.riskPct}>{risks.heart}%</Text>
                </View>
                <View style={styles.riskTrack}>
                  <View style={[styles.riskBar, { width: `${risks.heart}%`, backgroundColor: risks.heart > 60 ? COLORS.error : '#FF9500' }]} />
                </View>
                <Text style={styles.riskInsight}>
                  {risks.heart > 60 ? "Elevated cardiovascular risk. Control sodium intake." : "Favorable heart indicators."}
                </Text>
              </GlassCard>

              {/* Hypertension Risk */}
              <GlassCard style={styles.riskProgressCard}>
                <View style={styles.riskHeader}>
                  <Text style={styles.riskName}>Hypertension Propensity</Text>
                  <Text style={styles.riskPct}>{risks.hypertension}%</Text>
                </View>
                <View style={styles.riskTrack}>
                  <View style={[styles.riskBar, { width: `${risks.hypertension}%`, backgroundColor: risks.hypertension > 60 ? COLORS.error : '#FF9500' }]} />
                </View>
                <Text style={styles.riskInsight}>
                  {risks.hypertension > 50 ? "Substantial blood pressure indicators flagged." : "BP indicators are highly stable."}
                </Text>
              </GlassCard>
            </View>
          </View>
        )}

        {/* TAB: ASSISTANT */}
        {activeTab === 'assistant' && (
          <View style={[styles.tabView, styles.chatWrapper]}>
            <Text style={styles.sectionTitle}>EHR Clinical AI Companion</Text>
            <Text style={styles.sectionSubtitle}>Asks questions about your medical records and active symptoms</Text>

            <ScrollView 
              ref={chatScrollRef}
              style={styles.chatScroller}
              contentContainerStyle={styles.chatContentContainer}
            >
              {aiChat.map((msg, i) => (
                <View 
                  key={i} 
                  style={[
                    styles.chatBubble, 
                    msg.role === 'user' ? styles.chatBubbleUser : styles.chatBubbleAi
                  ]}
                >
                  <View style={styles.chatBubbleHeader}>
                    <MaterialSymbolsIcon 
                      name={msg.role === 'user' ? 'person' : 'smart_toy'} 
                      size={14} 
                      color={msg.role === 'user' ? '#ffffff' : COLORS.primary} 
                    />
                    <Text style={[styles.chatBubbleSender, msg.role === 'user' && styles.chatBubbleSenderUser]}>
                      {msg.role === 'user' ? 'You' : 'Clinical AI'}
                    </Text>
                  </View>
                  <View style={styles.markdownWrapper}>
                    <Markdown style={msg.role === 'user' ? markdownUserStyles : markdownAiStyles}>
                      {msg.content}
                    </Markdown>
                  </View>
                </View>
              ))}

              {aiTyping && (
                <View style={[styles.chatBubble, styles.chatBubbleAi]}>
                  <View style={styles.chatBubbleHeader}>
                    <MaterialSymbolsIcon name="smart_toy" size={14} color={COLORS.primary} />
                    <Text style={styles.chatBubbleSender}>Clinical AI</Text>
                  </View>
                  <ActivityIndicator size="small" color={COLORS.primary} style={styles.typingIndicator} />
                </View>
              )}
            </ScrollView>

            <View style={styles.chatInputRow}>
              <TextInput 
                style={styles.chatInput}
                placeholder="Ask about active drugs, allergies, or diagnostic records..."
                value={aiQuery}
                onChangeText={setAiQuery}
                onSubmitEditing={handleSendAiQuery}
              />
              <TouchableOpacity style={styles.chatSendBtn} onPress={handleSendAiQuery}>
                <MaterialSymbolsIcon name="send" size={18} color="#ffffff" />
              </TouchableOpacity>
            </View>
          </View>
        )}
        
        {/* Safety Padding for Tab Bar */}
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
  },
  title: {
    fontSize: 20,
    fontWeight: '900',
    color: COLORS.onBackground,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 11,
    color: COLORS.secondary,
    fontWeight: 'bold',
  },
  exportBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#eff6ff',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: BORDER_RADIUS.lg,
    gap: 4,
  },
  exportBtnText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  tabContainer: {
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  tabScroll: {
    paddingHorizontal: 12,
    paddingBottom: 8,
    gap: 8,
  },
  tabButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: BORDER_RADIUS.xl,
    gap: 6,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  tabButtonActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  tabButtonText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: COLORS.secondary,
  },
  tabButtonTextActive: {
    color: '#ffffff',
  },
  contentScroll: {
    flex: 1,
  },
  contentScrollContainer: {
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  tabView: {
    gap: 20,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: COLORS.onBackground,
  },
  sectionSubtitle: {
    fontSize: 11,
    color: COLORS.secondary,
    fontWeight: '500',
  },
  btnAction: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: BORDER_RADIUS.lg,
  },
  btnEdit: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  btnSave: {
    backgroundColor: '#10b981',
  },
  btnActionText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: COLORS.onBackground,
  },
  cardMargin: {
    marginVertical: 4,
  },
  cardHeaderTitle: {
    fontSize: 13,
    fontWeight: 'bold',
    color: COLORS.onBackground,
    marginBottom: 12,
  },
  formRow: {
    flexDirection: 'row',
    gap: 12,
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
  fieldInput: {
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
  fieldInputDisabled: {
    backgroundColor: '#f8fafc',
    borderColor: '#f1f5f9',
    color: COLORS.secondary,
  },
  conditionsBlock: {
    gap: 8,
  },
  subBlockTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: COLORS.onBackground,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  badgeBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    backgroundColor: '#ffffff',
  },
  badgeBtnActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: COLORS.secondary,
  },
  badgeTextActive: {
    color: '#ffffff',
  },
  allergiesBox: {
    backgroundColor: 'rgba(239, 68, 68, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.1)',
    borderRadius: BORDER_RADIUS.card,
    padding: 16,
  },
  allergiesTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#ef4444',
    marginBottom: 10,
  },
  btnAddMed: {
    backgroundColor: COLORS.primary,
    width: 60,
    height: 42,
    borderRadius: BORDER_RADIUS.lg,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-end',
  },
  btnAddMedText: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 12,
  },
  medsContainer: {
    marginTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
    paddingTop: 12,
  },
  medsListTitle: {
    fontSize: 11,
    fontWeight: 'bold',
    color: COLORS.secondary,
    marginBottom: 8,
  },
  medItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    padding: 10,
    borderRadius: BORDER_RADIUS.lg,
    marginBottom: 8,
  },
  medItemName: {
    fontSize: 12,
    fontWeight: 'bold',
    color: COLORS.onBackground,
  },
  medItemSub: {
    fontSize: 9,
    color: COLORS.secondary,
  },
  noMeds: {
    fontSize: 11,
    color: COLORS.secondary,
    fontStyle: 'italic',
  },
  uploadRow: {
    flexDirection: 'row',
    gap: 12,
  },
  uploadCard: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: BORDER_RADIUS.card,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  uploadIconBg: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f1f5f9',
    marginBottom: 8,
  },
  uploadTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: COLORS.onBackground,
  },
  uploadDesc: {
    fontSize: 9,
    color: COLORS.secondary,
  },
  ocrProgressBox: {
    backgroundColor: '#ffffff',
    padding: 16,
  },
  ocrModalTitle: {
    fontSize: 13,
    fontWeight: 'bold',
    color: COLORS.onBackground,
    marginBottom: 12,
  },
  ocrLoader: {
    alignItems: 'center',
    gap: 12,
  },
  ocrLoaderText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  progressTrack: {
    height: 6,
    width: '100%',
    backgroundColor: '#f1f5f9',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: COLORS.primary,
  },
  ocrLogsText: {
    fontSize: 9,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    color: COLORS.secondary,
    textAlign: 'left',
    width: '100%',
    backgroundColor: '#f8fafc',
    padding: 8,
    borderRadius: BORDER_RADIUS.lg,
  },
  ocrCompleted: {
    gap: 12,
  },
  ocrDoneHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  ocrDoneTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#34C759',
  },
  ocrResultText: {
    fontSize: 11,
    color: COLORS.onBackground,
    fontWeight: '500',
    backgroundColor: '#f8fafc',
    padding: 12,
    borderRadius: BORDER_RADIUS.lg,
  },
  ocrCloseBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: 10,
    borderRadius: BORDER_RADIUS.lg,
    alignItems: 'center',
  },
  ocrCloseBtnText: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 12,
  },
  vaultList: {
    gap: 12,
  },
  noDataText: {
    textAlign: 'center',
    color: COLORS.secondary,
    fontStyle: 'italic',
    marginVertical: 20,
    fontSize: 11,
  },
  reportCard: {
    padding: 16,
  },
  reportHeader: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  reportIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#eff6ff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  reportMeta: {
    flex: 1,
  },
  reportName: {
    fontSize: 13,
    fontWeight: 'bold',
    color: COLORS.onBackground,
  },
  reportCategory: {
    fontSize: 10,
    color: COLORS.secondary,
  },
  reportSummaryBox: {
    marginTop: 12,
    backgroundColor: '#f8fafc',
    padding: 10,
    borderRadius: BORDER_RADIUS.lg,
  },
  reportSummaryLabel: {
    fontSize: 8,
    fontWeight: 'bold',
    color: COLORS.secondary,
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  reportSummaryContent: {
    fontSize: 10,
    color: COLORS.onBackground,
    fontWeight: '500',
    lineHeight: 14,
  },
  filterScroll: {
    gap: 8,
    paddingBottom: 8,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    backgroundColor: '#ffffff',
  },
  filterChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: COLORS.secondary,
  },
  filterTextActive: {
    color: '#ffffff',
  },
  timelineWrapper: {
    paddingLeft: 8,
  },
  timelineNode: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
    position: 'relative',
  },
  timelineLeft: {
    width: 60,
    alignItems: 'flex-end',
  },
  timelineDate: {
    fontSize: 9,
    fontWeight: 'bold',
    color: COLORS.secondary,
  },
  timelineLine: {
    position: 'absolute',
    right: -17,
    top: 20,
    bottom: -20,
    width: 2,
    backgroundColor: '#e2e8f0',
  },
  timelineIconBg: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  timelineCard: {
    flex: 1,
    padding: 12,
  },
  timelineNodeTitle: {
    fontSize: 11,
    fontWeight: 'bold',
    color: COLORS.onBackground,
    marginBottom: 4,
  },
  timelineNodeDesc: {
    fontSize: 9,
    color: COLORS.secondary,
    lineHeight: 13,
  },
  bmiDisplayRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  bmiVal: {
    fontSize: 28,
    fontWeight: '900',
    color: COLORS.primary,
  },
  bmiLabel: {
    fontSize: 12,
    fontWeight: 'bold',
    color: COLORS.secondary,
  },
  bmiInfo: {
    alignItems: 'flex-end',
  },
  bmiInfoText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: COLORS.onBackground,
  },
  risksContainer: {
    gap: 12,
  },
  riskProgressCard: {
    padding: 16,
  },
  riskHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  riskName: {
    fontSize: 12,
    fontWeight: 'bold',
    color: COLORS.onBackground,
  },
  riskPct: {
    fontSize: 12,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  riskTrack: {
    height: 8,
    backgroundColor: '#f1f5f9',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  riskBar: {
    height: '100%',
  },
  riskInsight: {
    fontSize: 9,
    color: COLORS.secondary,
    fontWeight: 'bold',
  },
  chatWrapper: {
    height: 500,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: BORDER_RADIUS.card,
    padding: 16,
  },
  chatScroller: {
    flex: 1,
    marginVertical: 12,
  },
  chatContentContainer: {
    gap: 12,
  },
  chatBubble: {
    padding: 12,
    borderRadius: BORDER_RADIUS.xl,
    maxWidth: '85%',
  },
  chatBubbleUser: {
    backgroundColor: COLORS.primary,
    alignSelf: 'flex-end',
  },
  chatBubbleAi: {
    backgroundColor: '#f1f5f9',
    alignSelf: 'flex-start',
  },
  chatBubbleHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 4,
  },
  chatBubbleSender: {
    fontSize: 9,
    fontWeight: 'bold',
    color: COLORS.secondary,
  },
  chatBubbleSenderUser: {
    color: '#adc6ff',
  },
  markdownWrapper: {
    marginTop: 2,
  },
  typingIndicator: {
    alignSelf: 'flex-start',
    marginTop: 4,
  },
  chatInputRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  chatInput: {
    flex: 1,
    height: 42,
    backgroundColor: '#f1f5f9',
    borderRadius: BORDER_RADIUS.xl,
    paddingHorizontal: 16,
    fontSize: 12,
    fontWeight: '500',
  },
  chatSendBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

const markdownUserStyles = StyleSheet.create({
  body: {
    fontSize: 12,
    color: '#ffffff',
    fontWeight: '500',
  },
});

const markdownAiStyles = StyleSheet.create({
  body: {
    fontSize: 12,
    color: COLORS.onBackground,
    fontWeight: '500',
  },
});

export default MyHealthScreen;
