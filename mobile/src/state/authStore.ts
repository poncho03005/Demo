import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

const TOKEN_STORAGE_KEY = 'auth.token';

export interface AuthUser {
  id: string;
  email: string;
  displayName: string;
}

interface AuthState {
  token: string | null;
  user: AuthUser | null;
  isHydrated: boolean;
  hydrate: () => Promise<void>;
  setSession: (token: string, user: AuthUser) => Promise<void>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  token: null,
  user: null,
  isHydrated: false,

  hydrate: async () => {
    const token = await AsyncStorage.getItem(TOKEN_STORAGE_KEY);
    set({ token, isHydrated: true });
  },

  setSession: async (token, user) => {
    await AsyncStorage.setItem(TOKEN_STORAGE_KEY, token);
    set({ token, user });
  },

  logout: async () => {
    await AsyncStorage.removeItem(TOKEN_STORAGE_KEY);
    set({ token: null, user: null });
  },
}));
