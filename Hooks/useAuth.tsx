import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { registerUser, findUserByEmail, authenticateUser, updateUser, UserFields } from '../Services/userDb';
import { supabase } from '../Services/supabaseClient';

export interface HealthMemory {
  personalInfo: {
    name: string;
    dob: string;
    gender: string;
    height: string;
    weight: string;
    bloodGroup: string;
    city: string;
    state: string;
    emergencyContactName: string;
    emergencyContactRelation: string;
    emergencyContactPhone: string;
  };
  conditions: string[];
  allergies: {
    drug: string;
    food: string;
    environmental: string;
    other: string;
  };
  medications: Array<{
    id: string;
    name: string;
    dosage: string;
    frequency: string;
    startDate: string;
    notes?: string;
  }>;
  familyHistory: string[];
  lifestyle: {
    smoking: string;
    alcohol: string;
    waterIntake: string;
    sleepDuration: string;
    physicalActivity: string;
    dietType: string;
    stressLevel: string;
  };
  conversations: Array<{
    id: string;
    date: string;
    symptoms: string;
    specialist: string;
    diagnosis: string;
    confidence: string;
    suggestedActions: string;
  }>;
  reports: Array<{
    id: string;
    name: string;
    category: string;
    date: string;
    summary: string;
  }>;
}

const DEFAULT_HEALTH_MEMORY: HealthMemory = {
  personalInfo: {
    name: '',
    dob: '',
    gender: '',
    height: '',
    weight: '',
    bloodGroup: '',
    city: '',
    state: '',
    emergencyContactName: '',
    emergencyContactRelation: '',
    emergencyContactPhone: ''
  },
  conditions: [],
  allergies: {
    drug: '',
    food: '',
    environmental: '',
    other: ''
  },
  medications: [],
  familyHistory: [],
  lifestyle: {
    smoking: 'non-smoker',
    alcohol: 'none',
    waterIntake: '4',
    sleepDuration: '7',
    physicalActivity: 'moderate',
    dietType: 'vegetarian',
    stressLevel: 'medium'
  },
  conversations: [],
  reports: []
};

interface AuthContextType {
  user: UserFields | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  loginWithGoogle: () => Promise<{ success: boolean }>;
  signup: (userData: UserFields) => Promise<{ success: boolean; error?: string }>;
  updateProfile: (email: string, fields: Partial<UserFields>) => Promise<void>;
  logout: () => Promise<void>;
  healthMemory: HealthMemory;
  updateHealthMemory: (fields: Partial<HealthMemory>) => void;
  addMedication: (med: Omit<HealthMemory['medications'][0], 'id'>) => void;
  deleteMedication: (id: string) => void;
  addReport: (report: Omit<HealthMemory['reports'][0], 'id'>) => void;
  addConversation: (chat: Omit<HealthMemory['conversations'][0], 'id'>) => void;
  clearHealthMemory: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

const mapProfile = (dbUser: any): UserFields | null => {
  if (!dbUser) return null;
  return {
    name: dbUser.name,
    email: dbUser.email,
    phone: dbUser.phone,
    password: dbUser.password,
    dob: dbUser.dob,
    gender: dbUser.gender,
    height: dbUser.height,
    weight: dbUser.weight,
    bloodType: dbUser.blood_type,
    allergies: dbUser.allergies,
    conditions: dbUser.conditions,
    createdAt: dbUser.created_at,
    photoUrl: dbUser.photo_url || undefined,
  };
};

const isSupabaseConfigured = () => {
  const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
  const key = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
  return (
    url && 
    key && 
    !url.includes('your_supabase_project_url') && 
    !key.includes('your_supabase_anon_key') && 
    !key.includes('xxxx')
  );
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserFields | null>(null);
  const [loading, setLoading] = useState(true);
  const [healthMemory, setHealthMemory] = useState<HealthMemory>(DEFAULT_HEALTH_MEMORY);

  // Load user from AsyncStorage on mount
  useEffect(() => {
    const loadSession = async () => {
      try {
        const stored = await AsyncStorage.getItem('pokedoc_user');
        if (stored) {
          setUser(JSON.parse(stored));
        }
      } catch (err) {
        console.error("Failed to load user session from AsyncStorage:", err);
      } finally {
        setLoading(false);
      }
    };
    loadSession();
  }, []);

  // Sync user state changes to AsyncStorage
  useEffect(() => {
    const syncUser = async () => {
      try {
        if (user) {
          await AsyncStorage.setItem('pokedoc_user', JSON.stringify(user));
        } else {
          await AsyncStorage.removeItem('pokedoc_user');
        }
      } catch (err) {
        console.error("Failed to sync user to AsyncStorage:", err);
      }
    };
    syncUser();
  }, [user]);

  // Load or seed health records based on user email
  useEffect(() => {
    const loadHealthMemory = async () => {
      if (user?.email) {
        const key = `swasthya_mitra_memory_${user.email.toLowerCase()}`;
        try {
          const stored = await AsyncStorage.getItem(key);
          if (stored) {
            setHealthMemory(JSON.parse(stored));
          } else {
            // Seed visual demo records
            const initial: HealthMemory = {
              ...DEFAULT_HEALTH_MEMORY,
              personalInfo: {
                ...DEFAULT_HEALTH_MEMORY.personalInfo,
                name: user.name || 'Rahul Sharma',
                dob: user.dob || '1994-04-12',
                gender: user.gender || 'male',
                height: String(user.height || '175'),
                weight: String(user.weight || '68'),
                bloodGroup: user.bloodType || 'O+',
                city: 'Kolkata',
                state: 'West Bengal',
                emergencyContactName: 'Priya Sharma',
                emergencyContactRelation: 'Spouse',
                emergencyContactPhone: '+91 98765 43210'
              },
              conditions: user.conditions ? user.conditions.split(',').map(c => c.trim()).filter(Boolean) : ["Mild Hypertension"],
              allergies: {
                drug: user.allergies || 'Sulfas',
                food: 'Gluten',
                environmental: 'Dust Mites',
                other: 'None'
              },
              medications: [
                { id: 'm1', name: 'Amlodipine', dosage: '5mg', frequency: '9:00 AM Daily', startDate: '2026-02-15', notes: 'Blood pressure control' },
                { id: 'm2', name: 'Multivitamin', dosage: '1 Tab', frequency: 'After lunch', startDate: '2026-03-01', notes: 'Daily health booster' }
              ],
              familyHistory: ['Diabetes', 'Asthma'],
              lifestyle: {
                smoking: 'non-smoker',
                alcohol: 'socially',
                waterIntake: '6',
                sleepDuration: '7.5',
                physicalActivity: 'moderate',
                dietType: 'non-vegetarian',
                stressLevel: 'low'
              },
              conversations: [
                { id: 'c1', date: '2026-04-10', symptoms: 'Fatigue and slight dizziness in high heat', specialist: 'General Physician AI', diagnosis: 'Heat Exhaustion & Mild Dehydration', confidence: '94%', suggestedActions: 'Drink ORS water immediately, rest in a cool environment.' },
                { id: 'c2', date: '2026-05-18', symptoms: 'Dry skin patch with minor itching on elbow', specialist: 'Dermatologist AI', diagnosis: 'Xerosis / Eczematous Patch', confidence: '87%', suggestedActions: 'Apply high-lipid moisturizer 3x daily. Avoid strong soaps.' }
              ],
              reports: [
                { id: 'r1', name: 'Annual Lipid Panel', category: 'Cholesterol Reports', date: '2026-03-12', summary: 'Total cholesterol 185 mg/dL. HDL/LDL ratios are well within ideal medical limits.' },
                { id: 'r2', name: 'Fasting Blood Glucose', category: 'Diabetes Reports', date: '2026-05-02', summary: 'Fasting glucose: 89 mg/dL. Completely normal.' }
              ]
            };
            setHealthMemory(initial);
            await AsyncStorage.setItem(key, JSON.stringify(initial));
          }
        } catch (err) {
          console.error("Failed to load health records:", err);
        }
      } else {
        setHealthMemory(DEFAULT_HEALTH_MEMORY);
      }
    };
    loadHealthMemory();
  }, [user]);

  // Sync session shifts via Supabase if active
  useEffect(() => {
    if (isSupabaseConfigured() && supabase.auth) {
      const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event: string, session: any) => {
        if (session?.user) {
          const email = session.user.email;
          try {
            const { data, error } = await supabase
              .from('profiles')
              .select('*')
              .eq('email', email.toLowerCase())
              .single();
            if (!error && data) {
              setUser(mapProfile(data));
            } else {
              setUser({
                name: session.user.user_metadata?.name || 'User',
                email: session.user.email,
                phone: session.user.user_metadata?.phone || '',
                createdAt: session.user.created_at,
              });
            }
          } catch (e) {
            console.warn("Real-time profile sync error:", e);
          }
        } else if (event === 'SIGNED_OUT') {
          setUser(null);
        }
      });

      const checkSession = async () => {
        try {
          const { data: { session } } = await supabase.auth.getSession();
          if (session?.user) {
            const email = session.user.email;
            const { data } = await supabase
              .from('profiles')
              .select('*')
              .eq('email', email.toLowerCase())
              .single();
            if (data) {
              setUser(mapProfile(data));
            }
          }
        } catch (err) {
          console.warn("Failed to get initial session:", err);
        }
      };
      checkSession();

      return () => {
        subscription?.unsubscribe();
      };
    }
  }, []);

  const login = async (email: string, password: string) => {
    const formattedEmail = email.toLowerCase();
    if (isSupabaseConfigured()) {
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: formattedEmail,
          password,
        });
        if (error) throw error;

        if (data?.user) {
          const { data: dbUser, error: dbError } = await supabase
            .from('profiles')
            .select('*')
            .eq('email', formattedEmail)
            .single();

          if (!dbError && dbUser) {
            const mapped = mapProfile(dbUser);
            if (mapped) {
              setUser(mapped);
              registerUser({ ...mapped, password }); // Sync locally
              return { success: true };
            }
          }
          const basic = {
            name: data.user.user_metadata?.name || 'User',
            email: data.user.email || formattedEmail,
            phone: data.user.user_metadata?.phone || '',
            createdAt: data.user.created_at,
          };
          setUser(basic);
          return { success: true };
        }
      } catch (err: any) {
        console.warn("Supabase auth login failed, falling back to local database:", err.message);
      }
    }

    // Fallback to local DB cache
    const found = findUserByEmail(formattedEmail);
    if (!found) {
      return { success: false, error: 'No account found with that email. Please sign up first.' };
    }
    const authedUser = authenticateUser(formattedEmail, password);
    if (!authedUser) {
      return { success: false, error: 'Incorrect password. Please try again.' };
    }
    setUser({ ...authedUser });
    return { success: true };
  };

  const loginWithGoogle = async () => {
    if (isSupabaseConfigured()) {
      try {
        const { data, error } = await supabase.auth.signInWithOAuth({
          provider: 'google'
        });
        if (error) throw error;
        return { success: true };
      } catch (err) {
        console.warn("Supabase Google Auth login failed, falling back to local mock:", err);
      }
    }

    // Local mock google sign-in
    const mockGoogleUser = {
      name: 'Google User',
      email: 'googleuser@gmail.com',
      phone: '',
      dob: '1995-05-15',
      gender: 'prefer-not-to-say',
      bloodType: 'O+',
      height: 175,
      weight: 70,
      allergies: 'None',
      conditions: 'None',
      createdAt: new Date().toISOString(),
      photoUrl: 'https://ui-avatars.com/api/?name=Google+User&background=0f6df0&color=fff',
    };
    setUser(mockGoogleUser);
    registerUser(mockGoogleUser);
    return { success: true };
  };

  const signup = async (userData: UserFields) => {
    const email = userData.email.toLowerCase();
    if (isSupabaseConfigured()) {
      try {
        const { data, error: authError } = await supabase.auth.signUp({
          email,
          password: userData.password,
          options: {
            data: {
              name: userData.name,
              phone: userData.phone,
            }
          }
        });
        if (authError) throw authError;

        const dbPayload = {
          email,
          name: userData.name,
          phone: userData.phone,
          dob: userData.dob || null,
          gender: userData.gender || '',
          blood_type: userData.bloodType || '',
          height: userData.height ? Number(userData.height) : null,
          weight: userData.weight ? Number(userData.weight) : null,
          allergies: userData.allergies || '',
          conditions: userData.conditions || '',
          password: userData.password
        };

        const { error: dbError } = await supabase.from('profiles').insert([dbPayload]);
        if (!dbError) {
          const created = { ...userData, email, createdAt: new Date().toISOString() };
          setUser(created);
          registerUser(userData);
          return { success: true };
        } else {
          if (dbError.code === '23505') {
            return { success: false, error: 'An account with that email already exists. Please log in instead.' };
          }
          throw dbError;
        }
      } catch (err: any) {
        console.warn("Supabase signup failed, falling back to local database:", err.message);
      }
    }

    // Local fallback signup
    const created = registerUser(userData);
    if (!created) {
      return { success: false, error: 'An account with that email already exists. Please log in instead.' };
    }
    setUser({ ...created });
    return { success: true };
  };

  const updateProfile = async (email: string, fields: Partial<UserFields>) => {
    const updated = { ...user, ...fields } as UserFields;
    setUser(updated);

    try {
      const dbFields: any = {
        name: fields.name,
        phone: fields.phone,
        dob: fields.dob || null,
        gender: fields.gender || '',
        blood_type: fields.bloodType || '',
        height: fields.height ? Number(fields.height) : null,
        weight: fields.weight ? Number(fields.weight) : null,
        allergies: fields.allergies || '',
        conditions: fields.conditions || '',
      };
      if (fields.photoUrl !== undefined) {
        dbFields.photo_url = fields.photoUrl;
      }
      await supabase.from('profiles').update(dbFields).eq('email', email.toLowerCase());
    } catch (err) {
      console.warn("Failed to sync profile update to Supabase, updating locally:", err);
    }

    updateUser(email, fields);
  };

  const updateHealthMemory = async (fields: Partial<HealthMemory>) => {
    if (!user?.email) return;
    const updated = { ...healthMemory, ...fields };
    setHealthMemory(updated);
    const key = `swasthya_mitra_memory_${user.email.toLowerCase()}`;
    try {
      await AsyncStorage.setItem(key, JSON.stringify(updated));
    } catch (e) {
      console.error("Failed to sync health memory:", e);
    }

    if (fields.personalInfo) {
      const p = fields.personalInfo;
      updateProfile(user.email, {
        name: p.name,
        gender: p.gender,
        dob: p.dob,
        bloodType: p.bloodGroup,
        height: p.height,
        weight: p.weight,
        phone: p.emergencyContactPhone
      });
    }
  };

  const addMedication = (med: Omit<HealthMemory['medications'][0], 'id'>) => {
    const medWithId = { ...med, id: `med_${Date.now()}` };
    const updatedMeds = [...(healthMemory.medications || []), medWithId];
    updateHealthMemory({ medications: updatedMeds });
  };

  const deleteMedication = (id: string) => {
    const updatedMeds = (healthMemory.medications || []).filter(m => m.id !== id);
    updateHealthMemory({ medications: updatedMeds });
  };

  const addReport = (report: Omit<HealthMemory['reports'][0], 'id'>) => {
    const reportWithId = { ...report, id: `rep_${Date.now()}` };
    const updatedReports = [...(healthMemory.reports || []), reportWithId];
    updateHealthMemory({ reports: updatedReports });
  };

  const addConversation = (chat: Omit<HealthMemory['conversations'][0], 'id'>) => {
    const chatWithId = { ...chat, id: `chat_${Date.now()}` };
    const updatedChats = [chatWithId, ...(healthMemory.conversations || [])];
    updateHealthMemory({ conversations: updatedChats });
  };

  const clearHealthMemory = async () => {
    if (!user?.email) return;
    setHealthMemory(DEFAULT_HEALTH_MEMORY);
    const key = `swasthya_mitra_memory_${user.email.toLowerCase()}`;
    await AsyncStorage.removeItem(key);
  };

  const logout = async () => {
    if (isSupabaseConfigured() && supabase.auth) {
      supabase.auth.signOut().catch((err: any) => {
        console.warn("Failed to sign out of Supabase session:", err);
      });
    }
    setUser(null);
    await AsyncStorage.removeItem('pokedoc_user');
  };

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      login,
      loginWithGoogle,
      signup,
      updateProfile,
      logout,
      healthMemory,
      updateHealthMemory,
      addMedication,
      deleteMedication,
      addReport,
      addConversation,
      clearHealthMemory
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
