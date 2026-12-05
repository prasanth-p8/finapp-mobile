import { useCallback, useEffect, useRef } from "react";
import { AppState, View, Text, StyleSheet } from "react-native";
import { useLockStore } from "../store/lock";
import { useAuthStore } from "../store/auth";
import { authenticate } from "../utils/biometrics";
import { Button } from "./ui";

const LOCK_AFTER_MS = 30_000; // lock if the app was in the background 30s+

export function AppLock() {
  const enabled = useLockStore((s) => s.enabled);
  const locked = useLockStore((s) => s.locked);
  const lock = useLockStore((s) => s.lock);
  const unlock = useLockStore((s) => s.unlock);
  const disable = useLockStore((s) => s.disable);
  const signOut = useAuthStore((s) => s.signOut);

  const backgroundedAt = useRef<number | null>(null);
  const prompting = useRef(false);

  useEffect(() => {
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "background") {
        backgroundedAt.current = Date.now();
      } else if (state === "active" && backgroundedAt.current) {
        if (Date.now() - backgroundedAt.current > LOCK_AFTER_MS) lock();
        backgroundedAt.current = null;
      }
    });
    return () => sub.remove();
  }, [lock]);

  const tryUnlock = useCallback(async () => {
    if (prompting.current) return;
    prompting.current = true;
    try {
      if (await authenticate()) unlock();
    } finally {
      prompting.current = false;
    }
  }, [unlock]);

  useEffect(() => {
    if (enabled && locked) tryUnlock();
  }, [enabled, locked, tryUnlock]);

  if (!enabled || !locked) return null;

  return (
    <View style={[StyleSheet.absoluteFill, s.overlay]}>
      <Text style={s.title}>FinApp is locked</Text>
      <Text style={s.sub}>Use your fingerprint, face or phone passcode</Text>
      <View style={{ width: "100%", marginTop: 28 }}>
        <Button title="Unlock" onPress={tryUnlock} />
        <View style={{ marginTop: 10 }}>
          <Button
            title="Log out"
            onPress={async () => {
              await disable();
              await signOut();
            }}
          />
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  overlay: {
    backgroundColor: "#fff",
    zIndex: 100,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  title: { fontSize: 26, fontWeight: "800", color: "#4f46e5" },
  sub: { fontSize: 15, color: "#6b7280", marginTop: 8, textAlign: "center" },
});
