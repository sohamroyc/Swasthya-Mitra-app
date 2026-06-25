import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
  Dimensions,
  Platform,
  KeyboardAvoidingView
} from 'react-native';
import { useAuth } from '../Hooks/useAuth';
import { COLORS, BORDER_RADIUS, SPACING, TYPOGRAPHY } from '../Theme';
import { MaterialSymbolsIcon } from '../Components/MaterialSymbolsIcon';
import GlassCard from '../Components/GlassCard';
import Markdown from 'react-native-markdown-display';
import { generateLocalFallbackResponse, generateSystemPromptFromKB } from '../Utils/aiFallback';
import { supabase } from '../Services/supabaseClient';
import ScrollableNavBar from '../Components/ScrollableNavBar';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface Specialist {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  isTrending?: boolean;
}

const SPECIALISTS: Specialist[] = [
  { id: 'cardiologist', name: 'Cardiologist AI', description: 'Heart health assessment and cardiovascular risk analysis.', icon: 'monitor_heart', color: '#3b82f6', isTrending: true },
  { id: 'neurologist', name: 'Neurologist AI', description: 'Expertise in brain, spine, and nervous system disorders.', icon: 'psychiatry', color: '#a855f7' },
  { id: 'orthopedic', name: 'Orthopedic AI', description: 'Diagnosis of musculoskeletal systems, joints, and bones.', icon: 'skeleton', color: '#f59e0b' },
  { id: 'ophthalmologist', name: 'Ophthalmologist AI', description: 'Specialized vision care and ocular health examinations.', icon: 'visibility', color: '#10b981' },
  { id: 'physician', name: 'General Physician AI', description: 'Comprehensive primary care for overall wellness concerns.', icon: 'medical_services', color: '#2563eb' },
  { id: 'dermatologist', name: 'Dermatologist AI', description: 'Diagnosis and treatment of skin, hair, and nail conditions.', icon: 'dermatology', color: '#ec4899' },
  { id: 'radiologist', name: 'Radiologist AI', description: 'Advanced analysis of medical imaging and scan results.', icon: 'radiology', color: '#8b5cf6' },
  { id: 'urologist', name: 'Urologist AI', description: 'Urinary tract and male reproductive system specialist.', icon: 'water_drop', color: '#f59e0b' },
];

export const AiSymptomChecker = ({ navigation }: any) => {
  const { user, healthMemory, addConversation } = useAuth();
  const [viewState, setViewState] = useState<'specialist_selection' | 'active_chat'>('specialist_selection');
  const [activeSpecialist, setActiveSpecialist] = useState<Specialist | null>(null);

  // Chat State
  const [messages, setMessages] = useState<any[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const chatScrollRef = useRef<ScrollView>(null);

  useEffect(() => {
    if (viewState === 'active_chat') {
      setTimeout(() => {
        chatScrollRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages, isTyping, viewState]);

  const startConsultation = async (specialist: Specialist) => {
    setActiveSpecialist(specialist);
    setViewState('active_chat');

    const welcomeMsg = {
      id: `welcome_${Date.now()}`,
      role: 'ai',
      content: `Hello. I am the virtual ${specialist.name} assistant. Please describe the exact symptoms you are experiencing, and I'll analyze them for you.`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    // Try loading past conversations for this specialist from Supabase if online
    try {
      if (user?.email) {
        const { data, error } = await supabase
          .from('symptom_chats')
          .select('*')
          .eq('user_email', user.email.toLowerCase())
          .eq('specialist_id', specialist.id)
          .order('created_at', { ascending: true });

        if (!error && data && data.length > 0) {
          const history = data.map((chat: any) => ({
            id: String(chat.id),
            role: chat.role,
            content: chat.content,
            timestamp: new Date(chat.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }));
          setMessages([welcomeMsg, ...history]);
          return;
        }
      }
    } catch (err) {
      console.warn("Failed to load historical consultation from Supabase:", err);
    }

    setMessages([welcomeMsg]);
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim() || !activeSpecialist) return;

    const userMsgContent = inputValue.trim();
    const newMsg = {
      id: `usr_${Date.now()}`,
      role: 'user',
      content: userMsgContent,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, newMsg]);
    setInputValue("");
    setIsTyping(true);

    // Save user chat to Supabase if active
    if (user?.email) {
      try {
        await supabase.from('symptom_chats').insert([{
          user_email: user.email.toLowerCase(),
          specialist_id: activeSpecialist.id,
          role: 'user',
          content: userMsgContent
        }]);
      } catch (err) {
        console.error("Failed to save user chat turn to Supabase:", err);
      }
    }

    // Call Gemini AI
    try {
      const apiKey = process.env.EXPO_PUBLIC_GEMINI_API_KEY;
      if (!apiKey) throw new Error("Gemini Key Missing");

      // Build patient contextual history
      let patientContext = "";
      if (healthMemory) {
        const info = healthMemory.personalInfo || {};
        const conds = healthMemory.conditions || [];
        const allergies = healthMemory.allergies || {};
        const meds = healthMemory.medications || [];
        const fam = healthMemory.familyHistory || [];
        const life = healthMemory.lifestyle || {};
        const pastConvs = healthMemory.conversations || [];
        const age = info.dob ? (new Date().getFullYear() - new Date(info.dob).getFullYear()) : 'N/A';

        patientContext = `
=== [PATIENT HISTORICAL HEALTH CONTEXT] ===
- Patient Name: ${info.name || 'User'}
- Age: ${age} (DOB: ${info.dob || 'N/A'})
- Gender: ${info.gender || 'N/A'}
- Physical Stats: Height ${info.height || 'N/A'} cm, Weight ${info.weight || 'N/A'} kg
- Blood Group: ${info.bloodGroup || 'N/A'}
- Known Chronic Diseases/Conditions: ${conds.length > 0 ? conds.join(', ') : 'None reported'}
- Allergies:
  * Drug Allergies: ${allergies.drug || 'None reported'}
  * Food Allergies: ${allergies.food || 'None reported'}
  * Environmental: ${allergies.environmental || 'None reported'}
- Active Medications: ${meds.length > 0 ? meds.map(m => `${m.name} (${m.dosage}, ${m.frequency})`).join('; ') : 'None'}
- Family Medical History: ${fam.length > 0 ? fam.join(', ') : 'None reported'}
- Lifestyle Habits: Smoking: ${life.smoking || 'N/A'}, Alcohol: ${life.alcohol || 'N/A'}, Daily Water: ${life.waterIntake || 'N/A'} glasses
- Past AI Consultation Outcomes: ${pastConvs.slice(0, 3).map(c => `[Date: ${c.date || 'N/A'}, Symptoms: ${c.symptoms || 'N/A'}, Diagnosis: ${c.diagnosis || 'N/A'}]`).join('; ')}
==========================================

INSTRUCTION: You MUST use this historical patient record to contextualize your assessment. Check specifically for potential drug-allergy interactions (using their drug allergies list) or drug-drug interactions with their active medications. If symptoms relate to their chronic conditions or lifestyle factors, explicitly mention those correlations in your reasoning trace.`;
      }

      const systemPrompt = `You are an expert clinical ${activeSpecialist.name} acting as an Explainable AI (XAI) engine for the Swasthya Mitra platform.

CRITICAL RULE 1: You are strictly a medical/health assistant. You MUST ONLY answer questions that are directly related to the health domain.
CRITICAL RULE 2: You MUST ONLY answer questions that are directly related to your specific medical specialty (${activeSpecialist.name}). If the user asks a health question that is outside of your specific medical domain, politely inform them to select the correct specialist, and you MUST refuse to answer the question.
CRITICAL RULE 3: If the user asks ANY question outside of the health domain entirely, firmly refuse to answer. Say: "I am a medical AI and can only answer health-related questions."

${patientContext}

EXPLAINABLE AI (XAI) SYSTEM SPECIFICATION:
You must provide a structured clinical reasoning output in a valid raw JSON object. The response must contain exactly four keys:
1. "analysis": "A concise, conversational preliminary assessment formatted in Markdown (maximum 3 sentences). Must outline possible conditions and next steps."
2. "confidence": "A percentage representing the confidence score (e.g., '85%')."
3. "reasoningTrace": "A bulleted reasoning trace explaining the key clinical factors, patient-reported symptoms, and medical indicators supporting the assessment. Explicitly refer to the patient's medical history, allergies, chronic conditions, and active medications if they are relevant to their current symptoms."
4. "differentialDiagnosis": ["List of 2-3 potential secondary conditions considered during reasoning."]

Do not prescribe serious medication. Ensure the JSON is completely valid and free of \`\`\`json wrappers. Just return the raw JSON object string.`;

      // Build context turns
      const geminiContents = [];
      const historyTurns = messages.filter((m, idx) => idx > 0 || m.role === 'user');
      historyTurns.forEach(msg => {
        geminiContents.push({
          role: msg.role === 'user' ? 'user' : 'model',
          parts: [{ text: msg.content }]
        });
      });

      geminiContents.push({
        role: 'user',
        parts: [{ text: `Analyze the patient's symptoms: "${userMsgContent}". Always return the raw JSON object string with analysis, confidence, reasoningTrace, and differentialDiagnosis keys.` }]
      });

      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: systemPrompt }]
          },
          contents: geminiContents,
          generationConfig: {
            responseMimeType: "application/json"
          }
        })
      });

      if (!response.ok) throw new Error("API Failure");

      const data = await response.json();
      let aiResponseText = data.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
      aiResponseText = aiResponseText.replace(/```json/gi, '').replace(/```/g, '').trim();

      let displayContent = "";
      try {
        const parsed = JSON.parse(aiResponseText);
        if (parsed.analysis) {
          displayContent = `### 🩺 Specialist Assessment\n${parsed.analysis}\n\n`;
          displayContent += `**Confidence Score**: \`${parsed.confidence || 'N/A'}\`\n\n`;
          if (parsed.reasoningTrace) {
            displayContent += `#### 🧠 AI Reasoning Trace & Clinical Indicators\n${parsed.reasoningTrace}\n\n`;
          }
          if (parsed.differentialDiagnosis && parsed.differentialDiagnosis.length > 0) {
            displayContent += `#### 📋 Differential Diagnosis\n`;
            parsed.differentialDiagnosis.forEach((item: string) => {
              displayContent += `- ${item}\n`;
            });
          }

          // Append to longitudinal timeline
          addConversation({
            date: new Date().toISOString().split('T')[0],
            symptoms: userMsgContent,
            specialist: activeSpecialist.name,
            diagnosis: parsed.analysis,
            confidence: parsed.confidence || 'N/A',
            suggestedActions: parsed.reasoningTrace || 'N/A'
          });
        } else {
          displayContent = aiResponseText;
        }
      } catch (e) {
        displayContent = aiResponseText;
      }

      // Save to Supabase
      if (user?.email) {
        try {
          await supabase.from('symptom_chats').insert([{
            user_email: user.email.toLowerCase(),
            specialist_id: activeSpecialist.id,
            role: 'ai',
            content: displayContent
          }]);
        } catch (err) {
          console.error("Failed to save AI response to Supabase:", err);
        }
      }

      setMessages(prev => [...prev, {
        id: `ai_${Date.now()}`,
        role: 'ai',
        content: displayContent,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);

    } catch (error) {
      // Fallback
      console.warn("AI Symptom Checker Gemini call failed, running local search engine", error);
      const fallbackText = generateLocalFallbackResponse(userMsgContent, activeSpecialist.name);

      addConversation({
        date: new Date().toISOString().split('T')[0],
        symptoms: userMsgContent,
        specialist: activeSpecialist.name,
        diagnosis: `Consultation on: ${userMsgContent}`,
        confidence: '80%',
        suggestedActions: fallbackText
      });

      if (user?.email) {
        try {
          await supabase.from('symptom_chats').insert([{
            user_email: user.email.toLowerCase(),
            specialist_id: activeSpecialist.id,
            role: 'ai',
            content: fallbackText
          }]);
        } catch (err) {
          console.error("Failed to save offline fallback response to Supabase:", err);
        }
      }

      setMessages(prev => [...prev, {
        id: `ai_${Date.now()}`,
        role: 'ai',
        content: fallbackText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      {/* Header bar */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => {
          if (viewState === 'active_chat') {
            setViewState('specialist_selection');
            setActiveSpecialist(null);
            setMessages([]);
          } else {
            navigation.goBack();
          }
        }}>
          <MaterialSymbolsIcon name="arrow_back" size={24} color={COLORS.onBackground} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {viewState === 'active_chat' ? activeSpecialist?.name : 'AI Specialists Consult'}
        </Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Specialist Grid selection view */}
      {viewState === 'specialist_selection' && (
        <>
          <ScrollableNavBar navigation={navigation} activeRoute="AiSymptomChecker" />
          <ScrollView contentContainerStyle={styles.selectionContainer}>
          <Text style={styles.mainHeading}>Select Clinical Domain Specialist</Text>
          <Text style={styles.subHeading}>
            Discuss active symptoms with expert domain-focused medical assistants.
          </Text>

          <View style={styles.grid}>
            {SPECIALISTS.map(spec => (
              <TouchableOpacity 
                key={spec.id}
                style={styles.gridCard}
                onPress={() => startConsultation(spec)}
              >
                <GlassCard style={[styles.glassCardInner, { borderLeftColor: spec.color }]}>
                  <View style={[styles.iconBg, { backgroundColor: `${spec.color}10` }]}>
                    <MaterialSymbolsIcon name={spec.icon} size={28} color={spec.color} />
                  </View>
                  <View style={styles.cardHeaderRow}>
                    <Text style={styles.cardTitle}>{spec.name}</Text>
                    {spec.isTrending && (
                      <View style={styles.trendingBadge}>
                        <Text style={styles.trendingText}>NEW</Text>
                      </View>
                    )}
                  </View>
                  <Text style={styles.cardDesc}>{spec.description}</Text>
                </GlassCard>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
        </>
      )}

      {/* Active consultation chat view */}
      {viewState === 'active_chat' && (
        <View style={styles.chatContainer}>
          <ScrollView 
            ref={chatScrollRef}
            style={styles.messagesScroll}
            contentContainerStyle={styles.messagesContent}
          >
            {messages.map(msg => (
              <View 
                key={msg.id} 
                style={[
                  styles.msgBubble, 
                  msg.role === 'user' ? styles.msgBubbleUser : styles.msgBubbleAi
                ]}
              >
                <View style={styles.bubbleHeader}>
                  <MaterialSymbolsIcon 
                    name={msg.role === 'user' ? 'person' : 'smart_toy'} 
                    size={12} 
                    color={msg.role === 'user' ? '#adc6ff' : COLORS.primary} 
                  />
                  <Text style={[styles.senderName, msg.role === 'user' && styles.senderNameUser]}>
                    {msg.role === 'user' ? 'You' : activeSpecialist?.name}
                  </Text>
                  <Text style={[styles.timestamp, msg.role === 'user' && styles.timestampUser]}>
                    {msg.timestamp}
                  </Text>
                </View>
                <Markdown style={msg.role === 'user' ? markdownUserStyles : markdownAiStyles}>
                  {msg.content}
                </Markdown>
              </View>
            ))}

            {isTyping && (
              <View style={[styles.msgBubble, styles.msgBubbleAi]}>
                <View style={styles.bubbleHeader}>
                  <MaterialSymbolsIcon name="smart_toy" size={12} color={COLORS.primary} />
                  <Text style={styles.senderName}>{activeSpecialist?.name}</Text>
                </View>
                <ActivityIndicator size="small" color={COLORS.primary} style={styles.loaderIndicator} />
              </View>
            )}
          </ScrollView>

          {/* Message input */}
          <View style={styles.inputContainer}>
            <TextInput 
              style={styles.chatInput}
              value={inputValue}
              onChangeText={setInputValue}
              placeholder={`Describe symptoms for ${activeSpecialist?.name}...`}
              onSubmitEditing={handleSendMessage}
            />
            <TouchableOpacity style={styles.sendButton} onPress={handleSendMessage}>
              <MaterialSymbolsIcon name="send" size={18} color="#ffffff" />
            </TouchableOpacity>
          </View>
        </View>
      )}
    </KeyboardAvoidingView>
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
  selectionContainer: {
    padding: 16,
    paddingBottom: 120,
  },
  mainHeading: {
    fontSize: 22,
    fontWeight: '900',
    color: COLORS.onBackground,
    marginBottom: 6,
    letterSpacing: -0.5,
  },
  subHeading: {
    fontSize: 12,
    color: COLORS.secondary,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  gridCard: {
    width: (SCREEN_WIDTH - 44) / 2,
    marginVertical: 4,
  },
  glassCardInner: {
    borderLeftWidth: 4,
    padding: 16,
    minHeight: 180,
  },
  iconBg: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  cardTitle: {
    fontSize: 12,
    fontWeight: '900',
    color: COLORS.onBackground,
    flex: 1,
    marginRight: 4,
  },
  trendingBadge: {
    backgroundColor: '#ec4899',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: BORDER_RADIUS.default,
  },
  trendingText: {
    color: '#ffffff',
    fontSize: 7,
    fontWeight: 'bold',
  },
  cardDesc: {
    fontSize: 9,
    color: COLORS.secondary,
    lineHeight: 13,
    fontWeight: '500',
  },
  chatContainer: {
    flex: 1,
  },
  messagesScroll: {
    flex: 1,
  },
  messagesContent: {
    padding: 16,
    gap: 16,
  },
  msgBubble: {
    padding: 14,
    borderRadius: BORDER_RADIUS.card,
    maxWidth: '85%',
  },
  msgBubbleUser: {
    backgroundColor: COLORS.primary,
    alignSelf: 'flex-end',
    borderBottomRightRadius: 4,
  },
  msgBubbleAi: {
    backgroundColor: '#ffffff',
    alignSelf: 'flex-start',
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  bubbleHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
    paddingBottom: 4,
  },
  senderName: {
    fontSize: 9,
    fontWeight: 'bold',
    color: COLORS.secondary,
    flex: 1,
  },
  senderNameUser: {
    color: '#adc6ff',
  },
  timestamp: {
    fontSize: 8,
    color: COLORS.secondary,
  },
  timestampUser: {
    color: '#adc6ff',
  },
  loaderIndicator: {
    alignSelf: 'flex-start',
    marginTop: 6,
  },
  inputContainer: {
    flexDirection: 'row',
    padding: 12,
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    alignItems: 'center',
    gap: 8,
  },
  chatInput: {
    flex: 1,
    backgroundColor: '#f1f5f9',
    borderRadius: BORDER_RADIUS.xl,
    paddingHorizontal: 16,
    height: 42,
    fontSize: 12,
    fontWeight: '500',
  },
  sendButton: {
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
    lineHeight: 16,
  },
});

const markdownAiStyles = StyleSheet.create({
  body: {
    fontSize: 12,
    color: COLORS.onBackground,
    fontWeight: '500',
    lineHeight: 16,
  },
  heading3: {
    fontSize: 13,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginTop: 8,
    marginBottom: 4,
  },
  heading4: {
    fontSize: 11,
    fontWeight: 'bold',
    color: COLORS.onBackground,
    marginTop: 8,
    marginBottom: 4,
  },
});

export default AiSymptomChecker;
