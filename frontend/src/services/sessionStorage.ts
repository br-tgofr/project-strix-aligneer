import { Platform } from 'react-native';

import { AuthUser } from './authService';

const SESSION_STORAGE_KEY = 'strix_erp_session';

export interface StoredSession {
  user: AuthUser;
  token: string;
}

let memorySession: StoredSession | null = null;

export function loadStoredSession(): StoredSession | null {
  if (Platform.OS === 'web' && typeof window !== 'undefined' && window.localStorage) {
    try {
      const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as StoredSession;
      if (parsed?.token && parsed?.user?.id) {
        return parsed;
      }
      return null;
    } catch {
      return null;
    }
  }
  return memorySession;
}

export function saveStoredSession(session: StoredSession): void {
  memorySession = session;
  if (Platform.OS === 'web' && typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
    } catch {
      // Ignore storage quota errors
    }
  }
}

export function clearStoredSession(): void {
  memorySession = null;
  if (Platform.OS === 'web' && typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }
}
