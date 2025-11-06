
import { createClient, Session, User } from '@supabase/supabase-js';
import { Project, Score } from '../types';

// --- Configuration ---
const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY;

const useLightweightDB = !SUPABASE_URL || !SUPABASE_ANON_KEY;

// --- Client Initialization ---
let supabase: any;
if (!useLightweightDB) {
    supabase = createClient(SUPABASE_URL!, SUPABASE_ANON_KEY!);
} else {
    console.warn("Supabase environment variables not found. The application is now running on a simple, lightweight local database using your browser's localStorage. All data will be saved on your device. Use judge@example.com / password123 to log in.");
}


// --- SIMPLE LIGHTWEIGHT DATABASE (using localStorage) ---
// This service acts as a local database when Supabase keys are not provided.
// It allows the app to be fully functional for demonstration purposes.

const MOCK_PROJECTS: Project[] = [
    { id: 1, name: 'Project Alpha', description: 'An innovative approach to sustainable energy.' },
    { id: 2, name: 'Project Beta', description: 'Developing a new framework for community healthcare.' },
    { id: 3, name: 'Project Gamma', description: 'AI-driven platform for personalized education.' },
];
const MOCK_JUDGE_USER: User = {
    id: 'db-judge-id',
    email: 'judge@example.com',
    app_metadata: {},
    user_metadata: {},
    aud: 'authenticated',
    created_at: new Date().toISOString(),
};

const getFromStorage = <T>(key: string, defaultValue: T): T => {
    try {
        const item = window.localStorage.getItem(key);
        return item ? JSON.parse(item) : defaultValue;
    } catch (error) { return defaultValue; }
};

const setToStorage = <T>(key:string, value: T) => {
    try { window.localStorage.setItem(key, JSON.stringify(value)); }
    catch (error) { console.warn(`Error writing to localStorage`, error); }
};

// Initialize lightweight DB on first load
if (useLightweightDB && !localStorage.getItem('db_projects')) {
    setToStorage('db_projects', MOCK_PROJECTS);
    setToStorage('db_scores', []);
    setToStorage('db_donors', []);
}

let onAuthStateChangeCallback: ((event: string, session: Session | null) => void) | null = null;

const lightweightDBService = {
    addDonor: async (donorData: any) => {
        const donors = getFromStorage('db_donors', []);
        const newDonor = { id: Date.now(), ...donorData, created_at: new Date().toISOString() };
        donors.push(newDonor);
        setToStorage('db_donors', donors);
        await new Promise(res => setTimeout(res, 300));
        return { data: [newDonor], error: null };
    },
    getSession: async () => {
        const session = getFromStorage<Session | null>('db_session', null);
        return { data: { session }, error: null };
    },
    signInWithPassword: async (email: string, password: string) => {
        await new Promise(res => setTimeout(res, 500));
        if (email === 'judge@example.com' && password === 'password123') {
            const session: Session = {
                access_token: 'db-token',
                token_type: 'bearer',
                expires_in: 3600,
                refresh_token: 'db-refresh-token',
                user: MOCK_JUDGE_USER,
            };
            setToStorage('db_session', session);
            if (onAuthStateChangeCallback) {
                onAuthStateChangeCallback('SIGNED_IN', session);
            }
            return { data: { session, user: MOCK_JUDGE_USER }, error: null };
        }
        return { data: { session: null, user: null }, error: { message: 'Invalid credentials. Use judge@example.com / password123' } };
    },
    signOut: async () => {
        localStorage.removeItem('db_session');
        if (onAuthStateChangeCallback) {
            onAuthStateChangeCallback('SIGNED_OUT', null);
        }
        await new Promise(res => setTimeout(res, 300));
        return { error: null };
    },
    onAuthStateChange: (callback: (event: string, session: Session | null) => void) => {
        onAuthStateChangeCallback = callback;
        const session = getFromStorage<Session | null>('db_session', null);
        callback('INITIAL_SESSION', session);
        return {
            data: { subscription: { unsubscribe: () => { onAuthStateChangeCallback = null; } } },
        };
    },
    getProjects: async () => {
        const projects = getFromStorage('db_projects', MOCK_PROJECTS);
        await new Promise(res => setTimeout(res, 400));
        return { data: projects, error: null };
    },
    getMyScores: async (judge_id: string) => {
        const allScores = getFromStorage<Score[]>('db_scores', []);
        const myScores = allScores.filter(s => s.judge_id === judge_id);
        await new Promise(res => setTimeout(res, 200));
        return { data: myScores, error: null };
    },
    submitOrUpdateScore: async (scoreData: Omit<Score, 'id'>) => {
        let allScores = getFromStorage<Score[]>('db_scores', []);
        const existingScoreIndex = allScores.findIndex(s => s.project_id === scoreData.project_id && s.judge_id === scoreData.judge_id);
        if (existingScoreIndex > -1) {
            allScores[existingScoreIndex] = { ...allScores[existingScoreIndex], ...scoreData };
        } else {
            allScores.push({ id: Date.now(), ...scoreData });
        }
        setToStorage('db_scores', allScores);
        await new Promise(res => setTimeout(res, 500));
        return { error: null };
    },
};

// --- Exported API ---

export const addDonor = async (donorData: {
    name: string;
    email: string;
    blood_type: string;
    city: string;
    last_donation_date: string | null;
}) => {
    if (useLightweightDB) return lightweightDBService.addDonor(donorData);
    return supabase.from('donors').insert([donorData]);
};

export const getSession = async () => {
    if (useLightweightDB) return lightweightDBService.getSession();
    return supabase.auth.getSession();
};

export const signInWithPassword = async (email: string, password: string) => {
    if (useLightweightDB) return lightweightDBService.signInWithPassword(email, password);
    return supabase.auth.signInWithPassword({ email, password });
};

export const signOut = async () => {
    if (useLightweightDB) return lightweightDBService.signOut();
    return supabase.auth.signOut();
};

export const onAuthStateChange = (callback: (event: string, session: Session | null) => void) => {
    if (useLightweightDB) return lightweightDBService.onAuthStateChange(callback);
    return supabase.auth.onAuthStateChange(callback);
};

export const getProjects = async (): Promise<{ data: Project[] | null, error: any }> => {
    if (useLightweightDB) return lightweightDBService.getProjects();
    return supabase.from('projects').select('*');
};

export const getMyScores = async (judge_id: string): Promise<{ data: Score[] | null, error: any }> => {
    if (useLightweightDB) return lightweightDBService.getMyScores(judge_id);
    return supabase.from('scores').select('*').eq('judge_id', judge_id);
};

export const submitOrUpdateScore = async (scoreData: Omit<Score, 'id'>) => {
    if (useLightweightDB) return lightweightDBService.submitOrUpdateScore(scoreData);
    return supabase.from('scores').upsert(scoreData, {
        onConflict: 'project_id, judge_id'
    });
};
