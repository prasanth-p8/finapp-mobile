import { create } from "zustand";
import { storage } from "../utils/storage";
import type { User } from "../types";

export const TOKEN_KEY = "finapp_token";

type AuthState = {
  token: string | null;
  user: User | null;
  hydrated: boolean;
  signIn: (token: string, user: User) => Promise<void>;
  setUser: (user: User) => void;
  signOut: () => Promise<void>;
};

export const useAuthStore = create<AuthState>((set) => ({
  token: null,
  user: null,
  hydrated: false,
  signIn: async (token, user) => {
    await storage.set(TOKEN_KEY, token);
    set({ token, user });
  },
  setUser: (user) => set({ user }),
  signOut: async () => {
    await storage.remove(TOKEN_KEY);
    set({ token: null, user: null });
  },
}));
