// Fingerprint / face login for a registered device.
//
// Turning it on asks the server for a second secret (bioToken) and saves it
// in SecureStore with `requireAuthentication`, so the phone only releases it
// after a successful biometric scan. Logging in reads it (which shows the
// system fingerprint/face prompt) and sends it with the device token.
// The MPIN itself is never stored on the phone.
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";
import { api } from "../api/client";
import { useAuthStore, BIO_KEY } from "../store/auth";
import { biometricsAvailable } from "./biometrics";
import type { User } from "../types";

const READ_PROMPT = "Log in to FinApp";

// Set once the user has been asked about fingerprint login on this phone
export const BIO_OFFERED_KEY = "finapp_bio_offered";

// True when this phone can keep a biometric-protected secret
export async function canUseBiometricLogin() {
  if (Platform.OS === "web") return false;
  try {
    return (
      SecureStore.canUseBiometricAuthentication() &&
      (await biometricsAvailable())
    );
  } catch {
    return false;
  }
}

// Needs a logged-in session (after MPIN or password login)
export async function enableBiometricLogin() {
  const { device, setBiometric } = useAuthStore.getState();
  if (!device) throw new Error("Log in with your MPIN first");

  const { data } = await api.post<{ bioToken: string }>(
    "/auth/biometric/enable",
    { deviceToken: device.token },
  );
  await SecureStore.setItemAsync(BIO_KEY, data.bioToken, {
    requireAuthentication: true,
    authenticationPrompt: "Confirm to turn on fingerprint login",
  });
  await setBiometric(true);
}

export async function disableBiometricLogin() {
  const { device, token, setBiometric } = useAuthStore.getState();
  if (device && token) {
    await api
      .post("/auth/biometric/disable", { deviceToken: device.token })
      .catch(() => {}); // still turn it off on this phone
  }
  await SecureStore.deleteItemAsync(BIO_KEY).catch(() => {});
  await setBiometric(false);
}

export type BiometricResult =
  | { ok: true; token: string; user: User }
  | { ok: false; reason: "cancelled" | "unavailable" };

// Shows the fingerprint/face prompt, then logs in. "unavailable" means the
// stored secret is gone (e.g. a new fingerprint was added), so we turn the
// feature off and the user falls back to the MPIN.
export async function biometricLogin(): Promise<BiometricResult> {
  const device = useAuthStore.getState().device;
  if (!device?.biometric) return { ok: false, reason: "unavailable" };

  let bioToken: string | null;
  try {
    bioToken = await SecureStore.getItemAsync(BIO_KEY, {
      requireAuthentication: true,
      authenticationPrompt: READ_PROMPT,
    });
  } catch (e) {
    const message = e instanceof Error ? e.message.toLowerCase() : "";
    // Cancelling the prompt is not an error; anything else means the
    // biometric key can no longer be used
    if (message.includes("cancel")) return { ok: false, reason: "cancelled" };
    await disableBiometricLogin();
    return { ok: false, reason: "unavailable" };
  }
  if (!bioToken) {
    await disableBiometricLogin();
    return { ok: false, reason: "unavailable" };
  }

  const { data } = await api.post<{ token: string; user: User }>(
    "/auth/biometric-login",
    { deviceToken: device.token, bioToken },
  );
  return { ok: true, token: data.token, user: data.user };
}
