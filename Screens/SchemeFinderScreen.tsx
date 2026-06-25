import React, { useState, useRef, useEffect } from 'react';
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
import * as ImagePicker from 'expo-image-picker';
import ScrollableNavBar from '../Components/ScrollableNavBar';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface Scheme {
  id: string;
  title: string;
  fullTitle?: string;
  tags: string[];
  description: string;
  eligibility: string[];
  icon: string;
  color: string;
}

const SCHEMES_LIST: Scheme[] = [
  {
    id: 'pm-jay',
    title: 'PM-JAY',
    fullTitle: 'Ayushman Bharat PM-JAY',
    tags: ['NATIONAL', 'FREE TREATMENT'],
    description: 'Free health coverage up to ₹5 Lakhs per family per year for secondary and tertiary care hospitalization.',
    eligibility: [
      'Listed in Socio-Economic Caste Census (SECC) 2011 deprivation criteria.',
      'Priority given to households with disabled members, SC/ST, and single earners.',
      'No cap on family size or age.'
    ],
    icon: 'verified_user',
    color: '#0058bd'
  },
  {
    id: 'jsy',
    title: 'JSY',
    tags: ['MATERNITY', 'CASH ASSISTANCE'],
    description: 'Financial assistance for institutional delivery to reduce maternal and neonatal mortality in BPL families.',
    eligibility: [
      'Pregnant women belonging to Below Poverty Line (BPL) households.',
      'Aged 19 years or above at delivery.',
      'Applicable for first two live births.'
    ],
    icon: 'child_care',
    color: '#ec4899'
  },
  {
    id: 'cghs',
    title: 'CGHS',
    tags: ['CENTRAL GOVT', 'EMPLOYEE'],
    description: 'Comprehensive health scheme for Central Government employees, pensioners, and direct dependents.',
    eligibility: [
      'All current Central Government employees drawing salary from civil estimates.',
      'Pensioners drawing civil pensions.',
      'Members of Parliament and former Judges.'
    ],
    icon: 'business_center',
    color: '#10b981'
  },
  {
    id: 'ma-scheme',
    title: 'MA Scheme',
    tags: ['GUJARAT', 'TERTIARY CARE'],
    description: 'Mukhyamantri Amrutam provides tertiary care for BPL families in Gujarat up to ₹3 Lakhs.',
    eligibility: [
      'Families belonging to BPL categories in Gujarat state.',
      'Annual household income must be less than ₹4 Lakhs.',
      'Possess active MA Card.'
    ],
    icon: 'location_on',
    color: '#f59e0b'
  },
  {
    id: 'indradhanush',
    title: 'Mission Indradhanush',
    tags: ['VACCINATION', 'CHILD CARE'],
    description: 'Universal immunization coverage for children and pregnant women against 12 vaccine-preventable diseases.',
    eligibility: [
      'All children up to 2 years of age unvaccinated or partially vaccinated.',
      'Pregnant women missing standard immunization shots.',
      'Residing in high-risk low coverage areas.'
    ],
    icon: 'vaccines',
    color: '#a855f7'
  },
];

export const SchemeFinderScreen = ({ navigation }: any) => {
  const { user } = useAuth();
  const [selectedScheme, setSelectedScheme] = useState<Scheme | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Custom AI Finder States
  const [isAiFinderOpen, setIsAiFinderOpen] = useState(false);
  const [aiFinderInput, setAiFinderInput] = useState('');
  const [isFindingSchemes, setIsFindingSchemes] = useState(false);
  const [aiRecommendations, setAiRecommendations] = useState<string[] | null>(null);

  // Scheme Chat States
  const [agentMessages, setAgentMessages] = useState<any[]>([
    { role: 'ai', content: "Hello! I'm your dedicated health scheme advisor. Select a scheme or ask me about eligibility criteria and documentation.", type: 'text' }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const chatScrollRef = useRef<ScrollView>(null);

  // Documents Tracker
  const [documents, setDocuments] = useState<any>({
    aadhaar: { status: 'uploaded', name: 'aadhaar_scan.jpg', size: '0.8 MB' },
    ration: { status: 'pending', name: '', size: '' },
    income: { status: 'pending', name: '', size: '' }
  });

  useEffect(() => {
    if (selectedScheme) {
      setTimeout(() => {
        chatScrollRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [agentMessages, selectedScheme]);

  const handlePickDocument = async (docType: string) => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Permission Denied', 'Gallery permission is required to choose files.');
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 0.8
      });

      if (!result.canceled && result.assets?.[0]) {
        const file = result.assets[0];
        setDocuments((prev: any) => ({
          ...prev,
          [docType]: {
            status: 'uploaded',
            name: file.fileName || `scanned_${docType}.jpg`,
            size: '1.2 MB'
          }
        }));
        Alert.alert('Success', `${docType.toUpperCase()} document uploaded successfully.`);
      }
    } catch (e) {
      Alert.alert('Error', 'Unable to upload file.');
    }
  };

  const handleDeleteDoc = (docType: string) => {
    setDocuments((prev: any) => ({
      ...prev,
      [docType]: { status: 'pending', name: '', size: '' }
    }));
  };

  const handleRunAiFinder = async () => {
    if (!aiFinderInput.trim()) return;
    setIsFindingSchemes(true);
    
    try {
      const apiKey = process.env.EXPO_PUBLIC_GEMINI_API_KEY;
      if (!apiKey) {
        // Fallback simulated recommendation
        setTimeout(() => {
          setAiRecommendations(['pm-jay', 'jsy']);
          setIsFindingSchemes(false);
          setIsAiFinderOpen(false);
          setAiFinderInput('');
        }, 1500);
        return;
      }

      const promptText = `You are an AI Scheme Finder for Indian Government Health Schemes.
Here are the available schemes:
${SCHEMES_LIST.map(s => `- ${s.id}: ${s.title} - ${s.description}`).join('\n')}

The user says: "${aiFinderInput}"

Based on the user's demographics, income, state, etc. (if provided), identify which scheme(s) are applicable.
Return ONLY a valid JSON array of the 'id's of the applicable schemes. Do not write markdown blocks or any other text. Avoid extra characters.
Example response: ["pm-jay", "jsy"]`;

      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: promptText }] }]
        })
      });

      if (!response.ok) throw new Error("API failed");
      const resData = await response.json();
      let textResponse = resData.candidates?.[0]?.content?.parts?.[0]?.text || "[]";
      
      textResponse = textResponse.replace(/```json/gi, '').replace(/```/g, '').trim();
      const ids = JSON.parse(textResponse);
      
      if (Array.isArray(ids)) {
        setAiRecommendations(ids);
      } else {
        setAiRecommendations([]);
      }
    } catch (e) {
      console.warn("AI Scheme finder failed, using fallback recommendations", e);
      setAiRecommendations(['pm-jay']);
    } finally {
      setIsFindingSchemes(false);
      setIsAiFinderOpen(false);
      setAiFinderInput('');
    }
  };

  const handleSendMessage = async () => {
    if (!chatInput.trim() || isThinking) return;
    const userMsg = chatInput.trim();
    setChatInput('');
    setAgentMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setIsThinking(true);

    try {
      const apiKey = process.env.EXPO_PUBLIC_GEMINI_API_KEY;
      if (!apiKey) {
        setTimeout(() => {
          setAgentMessages(prev => [...prev, { role: 'ai', content: "Based on offline guidelines, eligibility criteria is linked to poverty level (BPL status). Do you possess a valid BPL card?" }]);
          setIsThinking(false);
        }, 1000);
        return;
      }

      const systemPrompt = `You are the "Scheme AI Agent" acting as a helpful guide for Government Health Schemes in India, specifically for ${selectedScheme ? selectedScheme.fullTitle || selectedScheme.title : "Indian Government Schemes"}. 
CRITICAL RULE: You must ONLY answer questions related to health, wellness, the Swasthya Mitra project, or government health schemes. If the query is unrelated, firmly refuse to answer.
Keep your response extremely short, professional, and directly address the user's query about eligibility, documents, or procedure. Use markdown for bolding important parts.`;

      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: [{ parts: [{ text: userMsg }] }]
        })
      });

      if (!response.ok) throw new Error("API call failed");
      const resData = await response.json();
      const aiFeedback = resData.candidates?.[0]?.content?.parts?.[0]?.text || "Unable to consult scheme terms.";

      setAgentMessages(prev => [...prev, { role: 'ai', content: aiFeedback }]);
    } catch (e) {
      setAgentMessages(prev => [...prev, { role: 'ai', content: "Network error. Please review eligibility checklist listed above." }]);
    } finally {
      setIsThinking(false);
    }
  };

  const filteredSchemes = SCHEMES_LIST.filter(s => {
    if (aiRecommendations) {
      return aiRecommendations.includes(s.id);
    }
    return s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
           s.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
           s.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));
  });

  const uploadedCount = Object.values(documents).filter((d: any) => d.status === 'uploaded').length;

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => {
          if (selectedScheme) {
            setSelectedScheme(null);
            setAgentMessages([{ role: 'ai', content: "Hello! I'm your dedicated health scheme advisor. Select a scheme or ask me about eligibility criteria and documentation." }]);
          } else {
            navigation.goBack();
          }
        }}>
          <MaterialSymbolsIcon name="arrow_back" size={24} color={COLORS.onBackground} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {selectedScheme ? selectedScheme.title : 'Govt Health Schemes'}
        </Text>
        <View style={{ width: 40 }} />
      </View>

      {!selectedScheme ? (
        <>
          <ScrollableNavBar navigation={navigation} activeRoute="SchemeFinder" />
          <ScrollView style={styles.scrollMain} contentContainerStyle={styles.scrollContent}>
          <Text style={styles.mainTitle}>Ayushman Bharat & Schemes Finder</Text>
          <Text style={styles.mainDesc}>
            Check eligibility, upload verifying documents, and search Central or State welfare plans.
          </Text>

          {/* Search bar & AI Finder row */}
          <View style={styles.searchRow}>
            <TextInput 
              style={styles.searchInput}
              placeholder="Search schemes (e.g. PM-JAY, JSY)..."
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            <TouchableOpacity style={styles.btnAiFinder} onPress={() => setIsAiFinderOpen(!isAiFinderOpen)}>
              <MaterialSymbolsIcon name="psychology" size={22} color="#ffffff" />
            </TouchableOpacity>
          </View>

          {/* Inline AI recommendation banner if active */}
          {aiRecommendations && (
            <View style={styles.recBanner}>
              <View style={styles.recBannerLeft}>
                <MaterialSymbolsIcon name="verified" size={18} color="#34C759" fill={true} />
                <Text style={styles.recBannerText}>AI filtered {filteredSchemes.length} schemes matching your needs.</Text>
              </View>
              <TouchableOpacity onPress={() => setAiRecommendations(null)}>
                <Text style={styles.recBannerReset}>Reset</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* AI Scheme Finder Input block */}
          {isAiFinderOpen && (
            <GlassCard style={styles.aiFinderBox}>
              <Text style={styles.aiFinderTitle}>AI Scheme Assistant</Text>
              <Text style={styles.aiFinderDesc}>Describe your demographic details (e.g. state, household income, pregnancy, disabled status) to narrow down choices.</Text>
              <TextInput 
                style={styles.aiFinderInput}
                placeholder="e.g. I live in Gujarat with income under 2 lakhs, looking for maternity care."
                value={aiFinderInput}
                onChangeText={setAiFinderInput}
                multiline
              />
              {isFindingSchemes ? (
                <ActivityIndicator size="small" color={COLORS.primary} style={{ marginTop: 10 }} />
              ) : (
                <TouchableOpacity style={styles.btnRunFinder} onPress={handleRunAiFinder}>
                  <Text style={styles.btnRunFinderText}>Match Applicable Schemes</Text>
                </TouchableOpacity>
              )}
            </GlassCard>
          )}

          {/* Schemes grid list */}
          <View style={styles.schemesList}>
            {filteredSchemes.map(scheme => (
              <TouchableOpacity 
                key={scheme.id}
                onPress={() => setSelectedScheme(scheme)}
              >
                <GlassCard style={[styles.schemeCard, { borderLeftColor: scheme.color }]}>
                  <View style={styles.schemeCardHeader}>
                    <View style={[styles.iconCircle, { backgroundColor: `${scheme.color}15` }]}>
                      <MaterialSymbolsIcon name={scheme.icon} size={20} color={scheme.color} />
                    </View>
                    <View style={styles.schemeTitleBox}>
                      <Text style={styles.schemeTitle}>{scheme.title}</Text>
                      <View style={styles.tagRow}>
                        {scheme.tags.map(t => (
                          <View key={t} style={styles.tagBadge}>
                            <Text style={styles.tagText}>{t}</Text>
                          </View>
                        ))}
                      </View>
                    </View>
                  </View>
                  <Text style={styles.schemeDesc}>{scheme.description}</Text>
                </GlassCard>
              </TouchableOpacity>
            ))}
          </View>
          </ScrollView>
        </>
      ) : (
        <>
          <ScrollableNavBar navigation={navigation} activeRoute="SchemeFinder" />
          <ScrollView style={styles.scrollMain} contentContainerStyle={styles.scrollContent}>
          {/* Top Detail Card */}
          <GlassCard style={styles.schemeDetailCard}>
            <Text style={styles.detailHeading}>{selectedScheme.fullTitle || selectedScheme.title}</Text>
            <Text style={styles.detailDesc}>{selectedScheme.description}</Text>
            
            <View style={styles.divider} />
            
            <Text style={styles.subHeading}>Detailed Eligibility Criteria</Text>
            {selectedScheme.eligibility.map((el, i) => (
              <View key={i} style={styles.elBullet}>
                <Text style={styles.bulletSymbol}>•</Text>
                <Text style={styles.bulletText}>{el}</Text>
              </View>
            ))}
          </GlassCard>

          {/* Document Verification Checklist */}
          <View style={styles.docsSection}>
            <Text style={styles.sectionHeader}>Verification Credentials Checklist ({uploadedCount}/3)</Text>
            
            {/* Aadhaar card block */}
            <View style={styles.docRow}>
              <View style={styles.docLeft}>
                <MaterialSymbolsIcon name="badge" size={22} color={COLORS.primary} />
                <View>
                  <Text style={styles.docName}>Aadhaar Card (identity proof)</Text>
                  <Text style={styles.docStatus}>
                    {documents.aadhaar.status === 'uploaded' ? `Uploaded (${documents.aadhaar.name})` : 'Pending Upload'}
                  </Text>
                </View>
              </View>
              {documents.aadhaar.status === 'uploaded' ? (
                <TouchableOpacity onPress={() => handleDeleteDoc('aadhaar')}>
                  <MaterialSymbolsIcon name="delete" size={18} color={COLORS.error} />
                </TouchableOpacity>
              ) : (
                <TouchableOpacity style={styles.btnUploadDoc} onPress={() => handlePickDocument('aadhaar')}>
                  <Text style={styles.btnUploadDocText}>Upload</Text>
                </TouchableOpacity>
              )}
            </View>

            {/* Ration card block */}
            <View style={styles.docRow}>
              <View style={styles.docLeft}>
                <MaterialSymbolsIcon name="receipt" size={22} color={COLORS.primary} />
                <View>
                  <Text style={styles.docName}>Ration Card (income validation)</Text>
                  <Text style={styles.docStatus}>
                    {documents.ration.status === 'uploaded' ? `Uploaded (${documents.ration.name})` : 'Pending Upload'}
                  </Text>
                </View>
              </View>
              {documents.ration.status === 'uploaded' ? (
                <TouchableOpacity onPress={() => handleDeleteDoc('ration')}>
                  <MaterialSymbolsIcon name="delete" size={18} color={COLORS.error} />
                </TouchableOpacity>
              ) : (
                <TouchableOpacity style={styles.btnUploadDoc} onPress={() => handlePickDocument('ration')}>
                  <Text style={styles.btnUploadDocText}>Upload</Text>
                </TouchableOpacity>
              )}
            </View>

            {/* Family list / income status */}
            <View style={styles.docRow}>
              <View style={styles.docLeft}>
                <MaterialSymbolsIcon name="diversity_3" size={22} color={COLORS.primary} />
                <View>
                  <Text style={styles.docName}>Income Declaration / Family SECC ID</Text>
                  <Text style={styles.docStatus}>
                    {documents.income.status === 'uploaded' ? `Uploaded (${documents.income.name})` : 'Pending Upload'}
                  </Text>
                </View>
              </View>
              {documents.income.status === 'uploaded' ? (
                <TouchableOpacity onPress={() => handleDeleteDoc('income')}>
                  <MaterialSymbolsIcon name="delete" size={18} color={COLORS.error} />
                </TouchableOpacity>
              ) : (
                <TouchableOpacity style={styles.btnUploadDoc} onPress={() => handlePickDocument('income')}>
                  <Text style={styles.btnUploadDocText}>Upload</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>

          {/* Dedicated Agent Chat */}
          <View style={styles.chatSection}>
            <Text style={styles.sectionHeader}>Scheme Advisor AI Agent</Text>
            
            <View style={styles.chatFrame}>
              <ScrollView 
                ref={chatScrollRef}
                style={styles.chatScroller}
                contentContainerStyle={styles.chatContainer}
              >
                {agentMessages.map((msg, i) => (
                  <View 
                    key={i} 
                    style={[
                      styles.bubble, 
                      msg.role === 'user' ? styles.bubbleUser : styles.bubbleAi
                    ]}
                  >
                    <View style={styles.bubbleHeader}>
                      <MaterialSymbolsIcon 
                        name={msg.role === 'user' ? 'person' : 'smart_toy'} 
                        size={12} 
                        color={msg.role === 'user' ? '#adc6ff' : COLORS.primary} 
                      />
                      <Text style={[styles.senderName, msg.role === 'user' && styles.senderNameUser]}>
                        {msg.role === 'user' ? 'You' : 'Scheme Agent'}
                      </Text>
                    </View>
                    <Markdown style={msg.role === 'user' ? markdownUserStyles : markdownAiStyles}>
                      {msg.content}
                    </Markdown>
                  </View>
                ))}

                {isThinking && (
                  <View style={[styles.bubble, styles.bubbleAi]}>
                    <View style={styles.bubbleHeader}>
                      <MaterialSymbolsIcon name="smart_toy" size={12} color={COLORS.primary} />
                      <Text style={styles.senderName}>Scheme Agent</Text>
                    </View>
                    <ActivityIndicator size="small" color={COLORS.primary} style={styles.typingLoader} />
                  </View>
                )}
              </ScrollView>

              <View style={styles.inputRow}>
                <TextInput 
                  style={styles.chatInput}
                  value={chatInput}
                  onChangeText={setChatInput}
                  placeholder={`Ask if you qualify for ${selectedScheme.title}...`}
                  onSubmitEditing={handleSendMessage}
                />
                <TouchableOpacity style={styles.sendBtn} onPress={handleSendMessage}>
                  <MaterialSymbolsIcon name="send" size={18} color="#ffffff" />
                </TouchableOpacity>
              </View>
            </View>
          </View>
          
          <View style={{ height: 100 }} />
        </ScrollView>
        </>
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
  scrollMain: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    gap: 16,
  },
  mainTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: COLORS.onBackground,
    letterSpacing: -0.5,
  },
  mainDesc: {
    fontSize: 12,
    color: COLORS.secondary,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  searchRow: {
    flexDirection: 'row',
    gap: 8,
  },
  searchInput: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: BORDER_RADIUS.xl,
    paddingHorizontal: 16,
    height: 44,
    fontSize: 12,
    fontWeight: 'bold',
  },
  btnAiFinder: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recBanner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#e6f9ed',
    borderWidth: 1,
    borderColor: '#bbf7d0',
    borderRadius: BORDER_RADIUS.xl,
    padding: 12,
    alignItems: 'center',
  },
  recBannerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  recBannerText: {
    fontSize: 11,
    color: '#166534',
    fontWeight: 'bold',
  },
  recBannerReset: {
    fontSize: 11,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  aiFinderBox: {
    padding: 16,
  },
  aiFinderTitle: {
    fontSize: 13,
    fontWeight: 'bold',
    color: COLORS.onBackground,
    marginBottom: 4,
  },
  aiFinderDesc: {
    fontSize: 10,
    color: COLORS.secondary,
    lineHeight: 14,
    marginBottom: 10,
  },
  aiFinderInput: {
    backgroundColor: '#f1f5f9',
    borderRadius: BORDER_RADIUS.lg,
    padding: 10,
    fontSize: 11,
    height: 60,
    textAlignVertical: 'top',
  },
  btnRunFinder: {
    backgroundColor: COLORS.primary,
    paddingVertical: 10,
    borderRadius: BORDER_RADIUS.lg,
    alignItems: 'center',
    marginTop: 10,
  },
  btnRunFinderText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: 'bold',
  },
  schemesList: {
    gap: 12,
  },
  schemeCard: {
    borderLeftWidth: 4,
    padding: 16,
  },
  schemeCardHeader: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
    marginBottom: 10,
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  schemeTitleBox: {
    flex: 1,
  },
  schemeTitle: {
    fontSize: 14,
    fontWeight: '900',
    color: COLORS.onBackground,
  },
  tagRow: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 4,
  },
  tagBadge: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  tagText: {
    fontSize: 7,
    fontWeight: 'bold',
    color: COLORS.secondary,
  },
  schemeDesc: {
    fontSize: 11,
    color: COLORS.secondary,
    lineHeight: 15,
  },
  schemeDetailCard: {
    padding: 20,
  },
  detailHeading: {
    fontSize: 18,
    fontWeight: '900',
    color: COLORS.onBackground,
    marginBottom: 6,
  },
  detailDesc: {
    fontSize: 12,
    color: COLORS.secondary,
    lineHeight: 16,
  },
  divider: {
    height: 1,
    backgroundColor: '#e2e8f0',
    marginVertical: 16,
  },
  subHeading: {
    fontSize: 13,
    fontWeight: 'bold',
    color: COLORS.onBackground,
    marginBottom: 10,
  },
  elBullet: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 8,
  },
  bulletSymbol: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: 'bold',
  },
  bulletText: {
    flex: 1,
    fontSize: 11,
    color: COLORS.secondary,
    lineHeight: 15,
  },
  docsSection: {
    gap: 12,
  },
  sectionHeader: {
    fontSize: 14,
    fontWeight: '900',
    color: COLORS.onBackground,
  },
  docRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderWidth: 1.5,
    borderColor: '#e2e8f0',
    borderRadius: BORDER_RADIUS.card,
    padding: 16,
  },
  docLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  docName: {
    fontSize: 12,
    fontWeight: 'bold',
    color: COLORS.onBackground,
  },
  docStatus: {
    fontSize: 9,
    color: COLORS.secondary,
    marginTop: 2,
  },
  btnUploadDoc: {
    backgroundColor: '#eff6ff',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: BORDER_RADIUS.lg,
  },
  btnUploadDocText: {
    color: COLORS.primary,
    fontSize: 10,
    fontWeight: 'bold',
  },
  chatSection: {
    gap: 12,
  },
  chatFrame: {
    height: 380,
    backgroundColor: '#ffffff',
    borderRadius: BORDER_RADIUS.card,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    overflow: 'hidden',
  },
  chatScroller: {
    flex: 1,
  },
  chatContainer: {
    padding: 14,
    gap: 12,
  },
  bubble: {
    padding: 12,
    borderRadius: BORDER_RADIUS.xl,
    maxWidth: '85%',
  },
  bubbleUser: {
    backgroundColor: COLORS.primary,
    alignSelf: 'flex-end',
    borderBottomRightRadius: 4,
  },
  bubbleAi: {
    backgroundColor: '#f1f5f9',
    alignSelf: 'flex-start',
    borderBottomLeftRadius: 4,
  },
  bubbleHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 4,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
    paddingBottom: 2,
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
  typingLoader: {
    alignSelf: 'flex-start',
    marginTop: 6,
  },
  inputRow: {
    flexDirection: 'row',
    padding: 10,
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    alignItems: 'center',
    gap: 6,
  },
  chatInput: {
    flex: 1,
    backgroundColor: '#f1f5f9',
    borderRadius: BORDER_RADIUS.xl,
    paddingHorizontal: 12,
    height: 38,
    fontSize: 11,
    fontWeight: '500',
  },
  sendBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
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

export default SchemeFinderScreen;
