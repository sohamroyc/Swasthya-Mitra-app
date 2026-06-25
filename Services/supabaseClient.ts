import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || '';
const supabaseKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '';

const isValidUrl = (url: string) => {
    try {
        new URL(url);
        return url.startsWith('http');
    } catch {
        return false;
    }
};

let supabaseClient: any;

// Initialize Supabase only if the URL is valid and keys are not placeholders
if (isValidUrl(supabaseUrl) && supabaseKey && !supabaseKey.includes('your_supabase_anon_key') && !supabaseKey.includes('xxxx')) {
    try {
        supabaseClient = createClient(supabaseUrl, supabaseKey);
    } catch (err) {
        console.warn("Failed to initialize Supabase client:", err);
    }
}

// Fallback to a mock/noop client if not properly configured yet
if (!supabaseClient) {
    console.warn("Supabase is not configured or configured with placeholders. Using mock fallback client.");
    
    // Chainable proxy that is also Thenable to prevent crashes when chaining filters (like .eq() or .order()) after select/insert/update/delete.
    const createChainableMock = () => {
        const mock: any = {
            then: (resolve: any) => resolve({ data: [], error: null }),
            select: function() { return this; },
            insert: function() { return this; },
            update: function() { return this; },
            delete: function() { return this; },
            eq: function() { return this; },
            order: function() { return this; },
            single: function() {
                this.then = (resolve: any) => resolve({ data: null, error: null });
                return this;
            }
        };
        return mock;
    };

    supabaseClient = {
        from: () => createChainableMock(),
        auth: {
            signUp: async ({ email, password, options }: any) => {
                return { data: { user: { email, user_metadata: options?.data } }, error: null };
            },
            signInWithPassword: async ({ email, password }: any) => {
                return { data: { user: { email } }, error: null };
            },
            signInWithOAuth: async ({ provider, options }: any) => {
                return { data: { provider: 'google', url: '#' }, error: null };
            },
            signOut: async () => {
                return { error: null };
            },
            getSession: async () => {
                return { data: { session: null }, error: null };
            },
            onAuthStateChange: (callback: any) => {
                return { data: { subscription: { unsubscribe: () => {} } } };
            }
        }
    };
}

export const supabase = supabaseClient;
