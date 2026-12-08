import { create } from "zustand";
import { storage } from "../utils/storage";
import type { User } from "../types";

// Older app versions saved the session token here; we now only clear it
export const LEGACY_TOKEN_KEY = "finapp_token";
export const DEVICE_KEY = "finapp_device";
// Fingerprint/face login secret, readable only after a biometric scan
export const BIO_KEY = "finapp_bio_token";

// A device registered with a login MPIN. The token is a random secret from
// the server (kept in secure storage); name/phone are for the greeting.
export type Device = {
  token: string;
  name: string;
  phone: string;
  biometric?: boolean; // fingerprint/face login turned on
};

type AuthState = {
  token: string | null; // session token, in memory only
  user: User | null;
  device: Device | null;
  hydrated: boolean;
  signIn: (token: string, user: User) => void;
  setUser: (user: User) => void;
  registerDevice: (deviceToken: string, user: User) => Promise<void>;
  setBiometric: (on: boolean) => Promise<void>;
  // Ends the session but keeps the device, so the MPIN screen shows next
  signOut: () => void;
  // Forgets this device too; the next login needs phone + password
  forgetDevice: () => Promise<void>;
};

export const useAuthStore = create<AuthState>((set) => ({
  token: null,
  user: null,
  device: null,
  hydrated: false,
  signIn: (token, user) => set({ token, user }),
  setUser: (user) => set({ user }),
  registerDevice: async (deviceToken, user) => {
    const device = { token: deviceToken, name: user.name, phone: user.phone };
    await storage.set(DEVICE_KEY, JSON.stringify(device));
    set({ device, user });
  },
  setBiometric: async (on) => {
    const device = useAuthStore.getState().device;
    if (!device) return;
    const next = { ...device, biometric: on };
    await storage.set(DEVICE_KEY, JSON.stringify(next));
    set({ device: next });
  },
  signOut: () => set({ token: null, user: null }),
  forgetDevice: async () => {
    await storage.remove(DEVICE_KEY);
    await storage.remove(BIO_KEY);
    set({ device: null, token: null, user: null });
  },
}));
