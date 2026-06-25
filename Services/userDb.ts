import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'pokedoc_users';

export interface UserFields {
  name: string;
  email: string;
  phone?: string;
  password?: string;
  dob?: string;
  gender?: string;
  height?: number | string;
  weight?: number | string;
  bloodType?: string;
  allergies?: string;
  conditions?: string;
  createdAt?: string;
  photoUrl?: string;
}

let usersCache: UserFields[] = [];

// Load users from storage into memory cache on start
export async function initializeUserDb(): Promise<void> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (raw) {
      usersCache = JSON.parse(raw);
    }
  } catch (err) {
    console.error('Failed to load user database from AsyncStorage:', err);
  }
}

async function saveCache(): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(usersCache));
  } catch (err) {
    console.error('Failed to write user database to AsyncStorage:', err);
  }
}

/** Register a new user. Returns the created user object or null if email already exists. */
export function registerUser(fields: UserFields): UserFields | null {
  const email = fields.email.toLowerCase();
  if (usersCache.find(u => u.email.toLowerCase() === email)) {
    return null; // already registered
  }
  const user: UserFields = {
    ...fields,
    email,
    createdAt: fields.createdAt || new Date().toISOString(),
  };
  usersCache.push(user);
  saveCache();
  return user;
}

/** Authenticate a user by email and password. Returns the user object or null. */
export function authenticateUser(email: string, password: string): UserFields | null {
  const user = usersCache.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (user && user.password === password) {
    return user;
  }
  return null;
}

/** Look up a registered user by email. Returns the user object or null. */
export function findUserByEmail(email: string): UserFields | null {
  return usersCache.find(u => u.email.toLowerCase() === email.toLowerCase()) || null;
}

/** Update an existing user record by email. Merges provided fields. Returns updated user or null. */
export function updateUser(email: string, fields: Partial<UserFields>): UserFields | null {
  const idx = usersCache.findIndex(u => u.email.toLowerCase() === email.toLowerCase());
  if (idx === -1) return null;
  usersCache[idx] = { ...usersCache[idx], ...fields };
  saveCache();
  return usersCache[idx];
}
