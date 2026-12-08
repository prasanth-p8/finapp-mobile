import { create } from "zustand";
import { storage } from "../utils/storage";

const KEY = "finapp_biometric_lock";

type LockState = {
  enabled: boolean;
  locked: boolean;
  load: () => Promise<void>;
  enable: () => Promise<void>;
  disable: () => Promise<void>;
  lock: () => void;
  unlock: () => void;
};

export const useLockStore = create<LockState>((set) => ({
  enabled: false,
  locked: false,
  load: async () => {
    const on = (await storage.get(KEY)) === "1";
    // Not locked at launch: the MPIN screen already guards app start.
    // The lock kicks in when the app returns from the background.
    set({ enabled: on, locked: false });
  },
  enable: async () => {
    await storage.set(KEY, "1");
    set({ enabled: true, locked: false });
  },
  disable: async () => {
    await storage.remove(KEY);
    set({ enabled: false, locked: false });
  },
  lock: () => set((s) => ({ locked: s.enabled })),
  unlock: () => set({ locked: false }),
}));
